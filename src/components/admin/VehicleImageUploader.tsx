import React, { useState } from 'react';
import { VehicleImage } from '../../types/vehicle';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface VehicleImageUploaderProps {
  images: VehicleImage[];
  onChange: (images: VehicleImage[]) => void;
  maxFiles?: number;
}

export const VehicleImageUploader: React.FC<VehicleImageUploaderProps> = ({
  images,
  onChange,
  maxFiles = 10,
}) => {
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [customUrlInput, setCustomUrlInput] = useState<string>('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      const newImagesList = [...images];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        if (file.size > 10 * 1024 * 1024) {
          throw new Error(`File '${file.name}' exceeds maximum 10MB size limit.`);
        }

        // Upload to server API endpoint (/api/v1/upload)
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch('/api/v1/upload', {
          method: 'POST',
          headers: {
            'x-user-role': 'ADMIN',
          },
          body: formData,
        });

        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || `Failed to upload file '${file.name}'`);
        }

        const uploadedUrl = json.data.url;
        const newImg: VehicleImage = {
          id: `img-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          url: uploadedUrl,
          isPrimary: newImagesList.length === 0,
          sortOrder: newImagesList.length,
          altText: file.name,
          fileName: json.data.fileName || file.name,
          fileSize: json.data.fileSize || file.size,
        };

        newImagesList.push(newImg);
      }

      onChange(newImagesList);
    } catch (err: any) {
      setUploadError(err.message || 'Image upload failed');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleAddCustomUrl = () => {
    if (!customUrlInput.trim()) return;
    try {
      new URL(customUrlInput);
    } catch {
      setUploadError('Invalid Image URL provided.');
      return;
    }

    setUploadError(null);
    const newImg: VehicleImage = {
      id: `img-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      url: customUrlInput.trim(),
      isPrimary: images.length === 0,
      sortOrder: images.length,
      altText: 'Custom vehicle photo URL',
    };

    onChange([...images, newImg]);
    setCustomUrlInput('');
  };

  const handleSetPrimary = (index: number) => {
    const updated = images.map((img, i) => ({
      ...img,
      isPrimary: i === index,
    }));
    onChange(updated);
  };

  const handleDeleteImage = (index: number) => {
    const filtered = images.filter((_, i) => i !== index);
    // If deleted primary image, set first remaining image as primary
    const reordered = filtered.map((img, i) => ({
      ...img,
      sortOrder: i,
      isPrimary: i === 0 ? true : img.isPrimary,
    }));
    onChange(reordered);
  };

  const handleMoveImage = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === images.length - 1)
    ) {
      return;
    }

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const reordered = [...images];
    const temp = reordered[index];
    reordered[index] = reordered[targetIndex];
    reordered[targetIndex] = temp;

    const updated = reordered.map((img, i) => ({
      ...img,
      sortOrder: i,
    }));

    onChange(updated);
  };

  const handleReplaceImage = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/v1/upload', {
        method: 'POST',
        headers: { 'x-user-role': 'ADMIN' },
        body: formData,
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Image replacement upload failed.');
      }

      const updated = [...images];
      updated[index] = {
        ...updated[index],
        url: json.data.url,
        fileName: json.data.fileName || file.name,
      };

      onChange(updated);
    } catch (err: any) {
      setUploadError(err.message || 'Image replace failed.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-bold text-slate-900">Vehicle Photos & Gallery</h4>
          <p className="text-xs text-slate-500">
            Upload high-resolution vehicle photos. Drag or reorder to adjust display sequence. Set a primary thumbnail photo.
          </p>
        </div>
        <Badge variant="blue">Supabase WebP Storage</Badge>
      </div>

      {/* Upload Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Upload Local Files (JPEG, PNG, WebP)
          </label>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={isUploading || images.length >= maxFiles}
            onChange={handleFileUpload}
            className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Or Add Image URL (CDN / Unsplash)
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="https://images.unsplash.com/..."
              value={customUrlInput}
              onChange={(e) => setCustomUrlInput(e.target.value)}
              className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 outline-hidden"
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!customUrlInput.trim() || images.length >= maxFiles}
              onClick={handleAddCustomUrl}
            >
              Add URL
            </Button>
          </div>
        </div>
      </div>

      {uploadError && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium">
          ⚠️ {uploadError}
        </div>
      )}

      {/* Image Gallery Grid */}
      {images.length === 0 ? (
        <div className="p-8 border-2 border-dashed border-slate-200 rounded-xl text-center text-slate-400">
          <span className="text-2xl block mb-1">📷</span>
          <p className="text-xs font-semibold">No vehicle images uploaded yet.</p>
          <p className="text-[11px] text-slate-400">Upload at least 1 primary image for public listing cards.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 pt-2">
          {images.map((img, idx) => (
            <div
              key={img.id || idx}
              className={`relative group bg-white border rounded-xl overflow-hidden shadow-xs transition-all ${
                img.isPrimary ? 'ring-2 ring-blue-600 border-blue-600' : 'border-slate-200'
              }`}
            >
              <div className="aspect-video relative bg-slate-900/5 overflow-hidden">
                <img
                  src={img.url || 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=400&q=80'}
                  alt={img.altText || `Vehicle ${idx + 1}`}
                  className="w-[#100%] h-full object-cover"
                />
                {img.isPrimary && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 bg-blue-600 text-white font-bold text-[10px] rounded-md shadow-xs uppercase tracking-wider">
                    PRIMARY THUMBNAIL
                  </span>
                )}
                <span className="absolute top-2 right-2 px-1.5 py-0.5 bg-slate-900/80 text-white text-[10px] rounded-md font-mono">
                  #{idx + 1}
                </span>
              </div>

              {/* Actions Bar */}
              <div className="p-2 space-y-1.5 bg-slate-50 border-t border-slate-100">
                <div className="flex items-center justify-between text-[11px]">
                  {!img.isPrimary && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(idx)}
                      className="text-blue-600 hover:text-blue-800 font-semibold cursor-pointer"
                    >
                      ★ Set Primary
                    </button>
                  )}
                  {img.isPrimary && (
                    <span className="text-emerald-600 font-bold">✓ Primary</span>
                  )}

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveImage(idx, 'up')}
                      className="p-1 hover:bg-slate-200 rounded text-slate-600 disabled:opacity-30 cursor-pointer"
                      title="Move Left"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => handleMoveImage(idx, 'down')}
                      className="p-1 hover:bg-slate-200 rounded text-slate-600 disabled:opacity-30 cursor-pointer"
                      title="Move Right"
                    >
                      →
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-200/60">
                  <label className="text-[10px] text-slate-500 hover:text-blue-600 cursor-pointer font-medium">
                    🔄 Replace
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleReplaceImage(idx, e)}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => handleDeleteImage(idx)}
                    className="text-[10px] text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
