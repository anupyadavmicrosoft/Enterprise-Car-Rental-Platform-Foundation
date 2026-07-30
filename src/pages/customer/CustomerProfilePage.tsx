import React, { useState, useEffect, useRef } from 'react';
import { CustomerLayout } from '../../components/layouts/CustomerLayout';
import { useAuth } from '../../hooks/useAuth';
import { userRepository } from '../../repositories/user.repository';
import { customerService } from '../../services/customer.service';
import { storageService } from '../../supabase/storage';
import { CustomerEmergencyContact } from '../../types/customer';
import { Camera, Upload, Trash2, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';

export const CustomerProfilePage: React.FC<{ onNavigate?: (s: string) => void }> = ({ onNavigate }) => {
  const { user, setUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80');

  // Photo upload states
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Emergency contact
  const [emergency, setEmergency] = useState<CustomerEmergencyContact>({
    name: '',
    relationship: '',
    phone: '',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (user) {
      setFirstName(user.profile?.firstName || '');
      setLastName(user.profile?.lastName || '');
      setPhoneNumber(user.profile?.phoneNumber || '');
      setLicenseNo(user.profile?.licenseNo || '');
      setAddress(user.profile?.address || '');
      setCity(user.profile?.city || '');
      setCountry(user.profile?.country || 'United States');
      setAvatarUrl(user.profile?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80');

      if (user.id) {
        customerService.getEmergencyContact(user.id).then((e) => {
          if (e) setEmergency(e);
        });
      }
    }
  }, [user]);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoError(null);

    // Validate type: JPG, JPEG, PNG, WEBP
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      setPhotoError('Invalid file format. Only JPG, JPEG, PNG, and WEBP formats are allowed.');
      return;
    }

    // Validate size: 5MB maximum
    const maxSizeBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setPhotoError(`File size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds the maximum allowed limit of 5MB.`);
      return;
    }

    setIsUploadingPhoto(true);
    setUploadProgress(20);

    try {
      // Simulate progress & read file
      const timer = setInterval(() => {
        setUploadProgress((prev) => (prev < 80 ? prev + 20 : prev));
      }, 100);

      // Convert to Data URL for instant high-fidelity preview
      const reader = new FileReader();
      const dataUrlPromise = new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(file);
      });

      const dataUrl = await dataUrlPromise;
      clearInterval(timer);
      setUploadProgress(90);

      // Try uploading to storage service
      let uploadedUrl = dataUrl;
      try {
        if (user?.id) {
          const remoteUrl = await storageService.uploadDocument(file, user.id, 'profilePhoto');
          if (remoteUrl && !remoteUrl.includes('placeholder-supabase')) {
            uploadedUrl = remoteUrl;
          }
        }
      } catch (err) {
        console.warn('Storage upload warning, using local preview data URL:', err);
      }

      setAvatarUrl(uploadedUrl);
      setUploadProgress(100);

      // Persist directly to profile if user logged in
      if (user?.id) {
        const updatedUser = await userRepository.updateProfile(user.id, {
          avatarUrl: uploadedUrl,
        });
        setUser(updatedUser);
      }

      setMessage({ type: 'success', text: 'Profile photo updated successfully!' });
    } catch (err: any) {
      setPhotoError(err.message || 'Error processing photo upload');
    } finally {
      setTimeout(() => {
        setIsUploadingPhoto(false);
        setUploadProgress(0);
      }, 400);

      // Clear input value so re-selecting same file triggers onChange
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemovePhoto = async () => {
    const defaultPlaceholder = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80';
    setAvatarUrl(defaultPlaceholder);
    setPhotoError(null);

    if (user?.id) {
      try {
        const updatedUser = await userRepository.updateProfile(user.id, {
          avatarUrl: defaultPlaceholder,
        });
        setUser(updatedUser);
        setMessage({ type: 'success', text: 'Profile photo removed.' });
      } catch (err: any) {
        setMessage({ type: 'error', text: 'Failed to update profile image state.' });
      }
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    setIsSaving(true);
    setMessage(null);

    try {
      const updatedUser = await userRepository.updateProfile(user.id, {
        firstName,
        lastName,
        phoneNumber,
        licenseNo,
        address,
        city,
        country,
        avatarUrl,
      });

      await customerService.updateEmergencyContact(user.id, emergency);

      setUser(updatedUser);
      setMessage({ type: 'success', text: 'Driver profile successfully updated!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to update profile' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <CustomerLayout activeSection="customer-profile" onNavigate={onNavigate}>
      <div className="space-y-6 pb-12 max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Driver Profile</h1>
            <p className="text-xs text-slate-500 mt-1">Manage your official driver profile and contact credentials.</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
            Verified Client
          </span>
        </div>

        {message && (
          <div
            className={`p-4 rounded-xl text-xs font-bold border ${
              message.type === 'success' ? 'bg-emerald-100 border-emerald-300 text-emerald-900' : 'bg-red-100 border-red-300 text-red-900'
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-6">
          {/* Personal Info Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">
              Personal Information
            </h2>

            {/* Profile Photo Upload Module */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pb-4 border-b border-slate-100">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handlePhotoSelect}
                className="hidden"
              />

              <div className="relative group">
                <img
                  src={avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
                  alt="Driver Avatar"
                  className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md ring-2 ring-blue-500/20"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80';
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingPhoto}
                  className="absolute bottom-0 right-0 p-2 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-500 transition-all cursor-pointer disabled:opacity-50"
                  title="Upload / Change Photo"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 uppercase">Driver Profile Photo</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Clear facial photo required for license verification. Formats: JPG, JPEG, PNG, WEBP (Max 5MB).
                    </p>
                  </div>
                </div>

                {/* Progress bar during upload */}
                {isUploadingPhoto && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-blue-600">
                      <span className="flex items-center gap-1">
                        <RefreshCw className="w-3 h-3 animate-spin" /> Uploading photo...
                      </span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 h-full transition-all duration-200"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Validation error notice */}
                {photoError && (
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{photoError}</span>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingPhoto}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {avatarUrl && !avatarUrl.includes('unsplash') ? 'Replace Photo' : 'Upload Profile Photo'}
                  </button>

                  {avatarUrl && !avatarUrl.includes('unsplash') && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      disabled={isUploadingPhoto}
                      className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-red-50 hover:text-red-600 text-slate-600 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove Photo
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">First Name</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Last Name</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Email Address (Primary)</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-slate-100 text-slate-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Driving Credentials Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">
              Driver License Credentials
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Driver License Number</label>
                <input
                  type="text"
                  value={licenseNo}
                  onChange={(e) => setLicenseNo(e.target.value)}
                  placeholder="E.g. DL-NY-9823145"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono font-bold focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Street Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">
              Emergency Contact
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Contact Name</label>
                <input
                  type="text"
                  value={emergency.name}
                  onChange={(e) => setEmergency({ ...emergency, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Relationship</label>
                <input
                  type="text"
                  value={emergency.relationship}
                  onChange={(e) => setEmergency({ ...emergency, relationship: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Emergency Phone</label>
                <input
                  type="text"
                  value={emergency.phone}
                  onChange={(e) => setEmergency({ ...emergency, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/20 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSaving ? 'Saving Profile...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>
    </CustomerLayout>
  );
};
