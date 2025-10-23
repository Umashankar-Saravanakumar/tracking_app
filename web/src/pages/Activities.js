import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  Plus, 
  Play, 
  Square, 
  Edit, 
  Trash2, 
  Filter,
  Search,
  Calendar,
  Clock
} from 'lucide-react';
import { activitiesAPI, categoriesAPI } from '../utils/api';
import { formatDuration, formatTime, formatDate, formatDateTime } from '../utils/format';
import { cn } from '../utils/cn';
import toast from 'react-hot-toast';

function ActivityModal({ activity, isOpen, onClose, onSave }) {
  const [title, setTitle] = useState(activity?.title || '');
  const [description, setDescription] = useState(activity?.description || '');
  const [categoryId, setCategoryId] = useState(activity?.category_id || '');
  const [startTime, setStartTime] = useState(
    activity?.start_time ? new Date(activity.start_time).toISOString().slice(0, 16) : ''
  );
  const [endTime, setEndTime] = useState(
    activity?.end_time ? new Date(activity.end_time).toISOString().slice(0, 16) : ''
  );
  const [loading, setLoading] = useState(false);

  const { data: categories } = useQuery(
    'categories',
    categoriesAPI.getCategories,
    {
      select: (response) => response.data.categories
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !categoryId) {
      toast.error('Please fill in required fields');
      return;
    }

    setLoading(true);
    try {
      const data = {
        title: title.trim(),
        description: description.trim() || undefined,
        category_id: parseInt(categoryId),
        start_time: startTime ? new Date(startTime).toISOString() : undefined,
        end_time: endTime ? new Date(endTime).toISOString() : undefined
      };

      await onSave(data);
      onClose();
    } catch (error) {
      console.error('Save error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-lg border max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-lg font-semibold mb-4">
            {activity ? 'Edit Activity' : 'New Activity'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Activity title"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Optional description"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                required
              >
                <option value="">Select a category</option>
                {categories?.map((category) => (
                  <option key={category.uuid} value={category.uuid}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Start Time</label>
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">End Time</label>
              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
              />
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

function ActivityCard({ activity, onEdit, onDelete, onStop }) {
  const isActive = activity.is_active;
  
  return (
    <div className="bg-card rounded-lg border p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div 
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: activity.category_color }}
          />
          <div>
            <h3 className="font-medium">{activity.title}</h3>
            <p className="text-sm text-muted-foreground">{activity.category_name}</p>
          </div>
          {isActive && (
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          )}
        </div>
        
        <div className="flex items-center space-x-1">
          {isActive && (
            <button
              onClick={() => onStop(activity)}
              className="p-1 hover:bg-accent rounded"
              title="Stop activity"
            >
              <Square className="w-4 h-4 text-destructive" />
            </button>
          )}
          <button
            onClick={() => onEdit(activity)}
            className="p-1 hover:bg-accent rounded"
            title="Edit activity"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(activity)}
            className="p-1 hover:bg-accent rounded"
            title="Delete activity"
          >
            <Trash2 className="w-4 h-4 text-destructive" />
          </button>
        </div>
      </div>

      {activity.description && (
        <p className="text-sm text-muted-foreground mb-3">{activity.description}</p>
      )}

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <Calendar className="w-3 h-3" />
            <span>{formatDate(activity.start_time)}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Clock className="w-3 h-3" />
            <span>
              {formatTime(activity.start_time)}
              {activity.end_time && ` - ${formatTime(activity.end_time)}`}
            </span>
          </div>
        </div>
        
        {activity.duration && (
          <div className="font-medium text-foreground">
            {formatDuration(activity.duration)}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Activities() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data: categories } = useQuery(
    'categories',
    categoriesAPI.getCategories,
    {
      select: (response) => response.data.categories
    }
  );

  const { data: activitiesData, isLoading } = useQuery(
    ['activities', { page, category_id: selectedCategory, search: searchTerm }],
    () => activitiesAPI.getActivities({
      page,
      limit: 20,
      category_id: selectedCategory || undefined
    }),
    {
      keepPreviousData: true
    }
  );

  const createActivityMutation = useMutation(
    (data) => activitiesAPI.createActivity(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('activities');
        queryClient.invalidateQueries('currentActivity');
        toast.success('Activity created!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to create activity');
      }
    }
  );

  const updateActivityMutation = useMutation(
    ({ uuid, data }) => activitiesAPI.updateActivity(uuid, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('activities');
        toast.success('Activity updated!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to update activity');
      }
    }
  );

  const stopActivityMutation = useMutation(
    (uuid) => activitiesAPI.stopActivity(uuid, {}),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('activities');
        queryClient.invalidateQueries('currentActivity');
        toast.success('Activity stopped!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to stop activity');
      }
    }
  );

  const deleteActivityMutation = useMutation(
    (uuid) => activitiesAPI.deleteActivity(uuid),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('activities');
        toast.success('Activity deleted!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to delete activity');
      }
    }
  );

  const handleCreateActivity = () => {
    setEditingActivity(null);
    setShowModal(true);
  };

  const handleEditActivity = (activity) => {
    setEditingActivity(activity);
    setShowModal(true);
  };

  const handleSaveActivity = async (data) => {
    if (editingActivity) {
      await updateActivityMutation.mutateAsync({ uuid: editingActivity.uuid, data });
    } else {
      await createActivityMutation.mutateAsync(data);
    }
  };

  const handleStopActivity = (activity) => {
    stopActivityMutation.mutate(activity.uuid);
  };

  const handleDeleteActivity = (activity) => {
    if (window.confirm('Are you sure you want to delete this activity?')) {
      deleteActivityMutation.mutate(activity.uuid);
    }
  };

  const activities = activitiesData?.data?.activities || [];
  const pagination = activitiesData?.data?.pagination;

  // Filter activities by search term
  const filteredActivities = activities.filter(activity =>
    activity.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    activity.category_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (activity.description && activity.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Activities</h1>
        <button
          onClick={handleCreateActivity}
          className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
        >
          <Plus className="w-4 h-4" />
          <span>New Activity</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search activities..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All Categories</option>
          {categories?.map((category) => (
            <option key={category.uuid} value={category.uuid}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {/* Activities Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-card rounded-lg border p-4 animate-pulse">
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/2 mb-4"></div>
              <div className="h-3 bg-muted rounded w-full"></div>
            </div>
          ))}
        </div>
      ) : filteredActivities.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-2">No activities found</h3>
          <p className="text-muted-foreground mb-4">
            {searchTerm || selectedCategory 
              ? 'Try adjusting your filters or search terms'
              : 'Start tracking your first activity'
            }
          </p>
          <button
            onClick={handleCreateActivity}
            className="inline-flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            <Plus className="w-4 h-4" />
            <span>Create Activity</span>
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredActivities.map((activity) => (
              <ActivityCard
                key={activity.uuid}
                activity={activity}
                onEdit={handleEditActivity}
                onDelete={handleDeleteActivity}
                onStop={handleStopActivity}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-center space-x-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="px-3 py-1 border border-input rounded disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-muted-foreground">
                Page {page} of {pagination.pages}
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === pagination.pages}
                className="px-3 py-1 border border-input rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Activity Modal */}
      <ActivityModal
        activity={editingActivity}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleSaveActivity}
      />
    </div>
  );
}
