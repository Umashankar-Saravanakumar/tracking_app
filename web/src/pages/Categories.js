import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Plus, Edit, Trash2, Palette } from 'lucide-react';
import { categoriesAPI } from '../utils/api';
import { cn } from '../utils/cn';
import toast from 'react-hot-toast';

const PRESET_COLORS = [
  '#EF4444', '#F97316', '#F59E0B', '#EAB308', '#84CC16', '#22C55E',
  '#10B981', '#14B8A6', '#06B6D4', '#0EA5E9', '#3B82F6', '#6366F1',
  '#8B5CF6', '#A855F7', '#D946EF', '#EC4899', '#F43F5E', '#64748B'
];

const PRESET_ICONS = [
  'activity', 'briefcase', 'book', 'coffee', 'dumbbell', 'gamepad2',
  'headphones', 'heart', 'home', 'laptop', 'moon', 'music',
  'palette', 'phone', 'plane', 'shopping-cart', 'star', 'utensils'
];

function CategoryModal({ category, isOpen, onClose, onSave }) {
  const [name, setName] = useState(category?.name || '');
  const [color, setColor] = useState(category?.color || '#3B82F6');
  const [icon, setIcon] = useState(category?.icon || 'activity');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Category name is required');
      return;
    }

    setLoading(true);
    try {
      await onSave({
        name: name.trim(),
        color,
        icon
      });
      onClose();
      setName('');
      setColor('#3B82F6');
      setIcon('activity');
    } catch (error) {
      console.error('Save error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-lg border max-w-md w-full">
        <div className="p-6">
          <h2 className="text-lg font-semibold mb-4">
            {category ? 'Edit Category' : 'New Category'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Category name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Color</label>
              <div className="flex items-center space-x-3 mb-3">
                <div 
                  className="w-8 h-8 rounded-full border-2 border-border"
                  style={{ backgroundColor: color }}
                />
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-12 h-8 border border-input rounded cursor-pointer"
                />
              </div>
              <div className="grid grid-cols-9 gap-2">
                {PRESET_COLORS.map((presetColor) => (
                  <button
                    key={presetColor}
                    type="button"
                    onClick={() => setColor(presetColor)}
                    className={cn(
                      "w-6 h-6 rounded-full border-2",
                      color === presetColor ? "border-foreground" : "border-transparent"
                    )}
                    style={{ backgroundColor: presetColor }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Icon</label>
              <div className="grid grid-cols-6 gap-2 max-h-32 overflow-y-auto">
                {PRESET_ICONS.map((presetIcon) => (
                  <button
                    key={presetIcon}
                    type="button"
                    onClick={() => setIcon(presetIcon)}
                    className={cn(
                      "p-2 border rounded-md hover:bg-accent",
                      icon === presetIcon ? "border-primary bg-primary/10" : "border-input"
                    )}
                  >
                    <span className="text-sm">{presetIcon}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-input rounded-md hover:bg-accent"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function CategoryCard({ category, onEdit, onDelete }) {
  const { data: stats } = useQuery(
    ['categoryStats', category.uuid],
    () => categoriesAPI.getCategoryStats(category.uuid),
    {
      select: (response) => response.data.stats
    }
  );

  return (
    <div className="bg-card rounded-lg border p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div 
            className="w-6 h-6 rounded-full"
            style={{ backgroundColor: category.color }}
          />
          <div>
            <h3 className="font-medium">{category.name}</h3>
            <p className="text-sm text-muted-foreground">{category.icon}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-1">
          <button
            onClick={() => onEdit(category)}
            className="p-1 hover:bg-accent rounded"
            title="Edit category"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(category)}
            className="p-1 hover:bg-accent rounded"
            title="Delete category"
          >
            <Trash2 className="w-4 h-4 text-destructive" />
          </button>
        </div>
      </div>

      {stats && (
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex justify-between">
            <span>Total Activities:</span>
            <span className="font-medium text-foreground">{stats.total_activities}</span>
          </div>
          {stats.total_duration > 0 && (
            <div className="flex justify-between">
              <span>Total Time:</span>
              <span className="font-medium text-foreground">
                {Math.floor(stats.total_duration / 3600)}h {Math.floor((stats.total_duration % 3600) / 60)}m
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span>This Week:</span>
            <span className="font-medium text-foreground">{stats.activities_this_week}</span>
          </div>
          <div className="flex justify-between">
            <span>Today:</span>
            <span className="font-medium text-foreground">{stats.activities_today}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Categories() {
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const queryClient = useQueryClient();

  const { data: categories, isLoading } = useQuery(
    'categories',
    categoriesAPI.getCategories,
    {
      select: (response) => response.data.categories
    }
  );

  const createCategoryMutation = useMutation(
    (data) => categoriesAPI.createCategory(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('categories');
        toast.success('Category created!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to create category');
      }
    }
  );

  const updateCategoryMutation = useMutation(
    ({ uuid, data }) => categoriesAPI.updateCategory(uuid, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('categories');
        toast.success('Category updated!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to update category');
      }
    }
  );

  const deleteCategoryMutation = useMutation(
    (uuid) => categoriesAPI.deleteCategory(uuid),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('categories');
        toast.success('Category deleted!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to delete category');
      }
    }
  );

  const handleCreateCategory = () => {
    setEditingCategory(null);
    setShowModal(true);
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setShowModal(true);
  };

  const handleSaveCategory = async (data) => {
    if (editingCategory) {
      await updateCategoryMutation.mutateAsync({ uuid: editingCategory.uuid, data });
    } else {
      await createCategoryMutation.mutateAsync(data);
    }
  };

  const handleDeleteCategory = (category) => {
    if (window.confirm(`Are you sure you want to delete "${category.name}"? This action cannot be undone.`)) {
      deleteCategoryMutation.mutate(category.uuid);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Categories</h1>
          <p className="text-muted-foreground">Organize your activities with custom categories</p>
        </div>
        <button
          onClick={handleCreateCategory}
          className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
        >
          <Plus className="w-4 h-4" />
          <span>New Category</span>
        </button>
      </div>

      {/* Categories Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-card rounded-lg border p-4 animate-pulse">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-6 h-6 bg-muted rounded-full"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-muted rounded"></div>
                <div className="h-3 bg-muted rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      ) : categories?.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Palette className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-2">No categories yet</h3>
          <p className="text-muted-foreground mb-4">
            Create your first category to start organizing your activities
          </p>
          <button
            onClick={handleCreateCategory}
            className="inline-flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            <Plus className="w-4 h-4" />
            <span>Create Category</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {categories.map((category) => (
            <CategoryCard
              key={category.uuid}
              category={category}
              onEdit={handleEditCategory}
              onDelete={handleDeleteCategory}
            />
          ))}
        </div>
      )}

      {/* Category Modal */}
      <CategoryModal
        category={editingCategory}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleSaveCategory}
      />
    </div>
  );
}
