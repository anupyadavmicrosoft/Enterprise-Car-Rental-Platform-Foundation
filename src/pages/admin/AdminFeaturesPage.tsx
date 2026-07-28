import React, { useState, useEffect } from 'react';
import { VehicleFeature } from '../../types/vehicle';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';

interface AdminFeaturesPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const AdminFeaturesPage: React.FC<AdminFeaturesPageProps> = ({ onNavigate }) => {
  const [features, setFeatures] = useState<VehicleFeature[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingFeature, setEditingFeature] = useState<VehicleFeature | null>(null);
  const [name, setName] = useState<string>('');
  const [code, setCode] = useState<string>('');
  const [category, setCategory] = useState<string>('Comfort');
  const [description, setDescription] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    fetchFeatures();
  }, []);

  const fetchFeatures = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/features');
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to fetch features');
      }
      setFeatures(json.data || []);
    } catch (err: any) {
      setError(err.message || 'Error loading features.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = (feat?: VehicleFeature) => {
    if (feat) {
      setEditingFeature(feat);
      setName(feat.name);
      setCode(feat.code);
      setCategory(feat.category || 'Comfort');
      setDescription(feat.description || '');
    } else {
      setEditingFeature(null);
      setName('');
      setCode('');
      setCategory('Comfort');
      setDescription('');
    }
    setIsModalOpen(true);
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingFeature) {
      setCode(
        val
          .toUpperCase()
          .replace(/[^A-Z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '')
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) {
      setError('Name and Code are required.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const url = editingFeature ? `/api/v1/features/${editingFeature.id}` : '/api/v1/features';
      const method = editingFeature ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': 'ADMIN',
        },
        body: JSON.stringify({ name, code, category, description }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to save feature');
      }

      setIsModalOpen(false);
      fetchFeatures();
    } catch (err: any) {
      setError(err.message || 'Feature submission failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, featName: string) => {
    if (!window.confirm(`Are you sure you want to delete feature '${featName}'?`)) return;

    try {
      const res = await fetch(`/api/v1/features/${id}`, {
        method: 'DELETE',
        headers: { 'x-user-role': 'ADMIN' },
      });

      if (res.ok) {
        fetchFeatures();
      }
    } catch (err) {
      console.error('Failed to delete feature', err);
    }
  };

  const categoriesList = Array.from(new Set(features.map((f) => f.category)));

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-2xl shadow-xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Button size="sm" variant="outline" className="text-white border-slate-700 hover:bg-slate-800" onClick={() => onNavigate('admin-vehicles')}>
              ← Back to Fleet
            </Button>
            <Badge variant="purple">ADMIN FEATURES</Badge>
          </div>
          <h1 className="text-2xl font-black text-white">Vehicle Features & Options Catalog</h1>
          <p className="text-xs text-slate-300 mt-1">
            Define amenity tags, safety features, performance options, and infotainment specs.
          </p>
        </div>

        <Button size="sm" variant="primary" onClick={() => handleOpenModal()}>
          ➕ Add Feature Tag
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-bold">
          ⚠️ {error}
        </div>
      )}

      {/* Features Directory */}
      <Card>
        <CardHeader>
          <CardTitle>Features Master List ({features.length})</CardTitle>
          <CardDescription>Grouped by option tier</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-xs text-slate-500 py-10 text-center">Loading features catalog...</p>
          ) : features.length === 0 ? (
            <p className="text-xs text-slate-500 py-10 text-center">No features configured yet.</p>
          ) : (
            <div className="space-y-6">
              {categoriesList.map((catGroup) => {
                const groupFeatures = features.filter((f) => f.category === catGroup);

                return (
                  <div key={catGroup} className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1.5">
                      {catGroup} ({groupFeatures.length})
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {groupFeatures.map((f) => (
                        <div
                          key={f.id}
                          className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between shadow-xs hover:border-slate-300 transition-all"
                        >
                          <div>
                            <span className="font-bold text-slate-900 text-xs block">{f.name}</span>
                            <span className="text-[10px] font-mono text-slate-400 block">{f.code}</span>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleOpenModal(f)}
                              className="p-1 hover:bg-slate-100 rounded text-slate-600 text-xs cursor-pointer"
                              title="Edit Feature"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleDelete(f.id, f.name)}
                              className="p-1 hover:bg-rose-50 rounded text-rose-600 text-xs cursor-pointer"
                              title="Delete Feature"
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                {editingFeature ? 'Edit Feature' : 'Create New Feature'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Feature Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Heated Steering Wheel"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Feature Code *</label>
                <input
                  type="text"
                  placeholder="HEATED_STEERING_WHEEL"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono uppercase focus:ring-2 focus:ring-blue-500 outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category Group *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                >
                  <option value="Performance">Performance</option>
                  <option value="Comfort">Comfort</option>
                  <option value="Safety">Safety</option>
                  <option value="Technology">Technology</option>
                  <option value="Exterior">Exterior</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Brief overview..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save Feature'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
