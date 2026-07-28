import React, { useState, useEffect } from 'react';
import { VehicleCategory } from '../../types/vehicle';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';

interface AdminCategoriesPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const AdminCategoriesPage: React.FC<AdminCategoriesPageProps> = ({ onNavigate }) => {
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingCategory, setEditingCategory] = useState<VehicleCategory | null>(null);
  const [name, setName] = useState<string>('');
  const [slug, setSlug] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [icon, setIcon] = useState<string>('🚗');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/categories');
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to fetch categories');
      }
      setCategories(json.data || []);
    } catch (err: any) {
      setError(err.message || 'Error loading categories.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = (cat?: VehicleCategory) => {
    if (cat) {
      setEditingCategory(cat);
      setName(cat.name);
      setSlug(cat.slug);
      setDescription(cat.description || '');
      setIcon(cat.icon || '🚗');
    } else {
      setEditingCategory(null);
      setName('');
      setSlug('');
      setDescription('');
      setIcon('🚗');
    }
    setIsModalOpen(true);
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingCategory) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) {
      setError('Name and Slug are required.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const url = editingCategory ? `/api/v1/categories/${editingCategory.id}` : '/api/v1/categories';
      const method = editingCategory ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': 'ADMIN',
        },
        body: JSON.stringify({ name, slug, description, icon }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to save category');
      }

      setIsModalOpen(false);
      fetchCategories();
    } catch (err: any) {
      setError(err.message || 'Category submission failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, catName: string) => {
    if (!window.confirm(`Are you sure you want to delete category '${catName}'?`)) return;

    try {
      const res = await fetch(`/api/v1/categories/${id}`, {
        method: 'DELETE',
        headers: { 'x-user-role': 'ADMIN' },
      });

      if (res.ok) {
        fetchCategories();
      }
    } catch (err) {
      console.error('Failed to delete category', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-2xl shadow-xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Button size="sm" variant="outline" className="text-white border-slate-700 hover:bg-slate-800" onClick={() => onNavigate('admin-vehicles')}>
              ← Back to Fleet
            </Button>
            <Badge variant="blue">ADMIN CATEGORIES</Badge>
          </div>
          <h1 className="text-2xl font-black text-white">Vehicle Categories Management</h1>
          <p className="text-xs text-slate-300 mt-1">
            Organize fleet inventory into executive, sports, SUV, electric, and luxury tiers.
          </p>
        </div>

        <Button size="sm" variant="primary" onClick={() => handleOpenModal()}>
          ➕ Add Category
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-bold">
          ⚠️ {error}
        </div>
      )}

      {/* Categories Grid */}
      <Card>
        <CardHeader>
          <CardTitle>Categories Directory ({categories.length})</CardTitle>
          <CardDescription>Live counts and taxonomy settings</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-xs text-slate-500 py-10 text-center">Loading categories...</p>
          ) : categories.length === 0 ? (
            <p className="text-xs text-slate-500 py-10 text-center">No categories configured yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl p-2.5 bg-slate-100 rounded-xl">{c.icon || '🚗'}</span>
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">{c.name}</h3>
                        <span className="text-[11px] font-mono text-slate-400">/{c.slug}</span>
                      </div>
                    </div>
                    <Badge variant="blue">{c.vehicleCount || 0} Vehicles</Badge>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2">
                    {c.description || 'No detailed category description specified.'}
                  </p>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleOpenModal(c)}>
                      ✏️ Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-rose-600 border-rose-200 hover:bg-rose-50"
                      onClick={() => handleDelete(c.id, c.name)}
                    >
                      🗑️ Delete
                    </Button>
                  </div>
                </div>
              ))}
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
                {editingCategory ? 'Edit Category' : 'Create New Category'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Electric & Hybrid"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Slug (URL identifier) *</label>
                <input
                  type="text"
                  placeholder="electric-hybrid"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-blue-500 outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Icon / Emoji</label>
                <input
                  type="text"
                  placeholder="⚡"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  placeholder="Summary of vehicle class..."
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
                  {isSubmitting ? 'Saving...' : 'Save Category'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
