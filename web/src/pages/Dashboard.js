import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  Play, 
  Square, 
  Plus, 
  Clock, 
  Activity as ActivityIcon, 
  TrendingUp,
  Calendar,
  Target
} from 'lucide-react';
import { analyticsAPI, activitiesAPI, categoriesAPI } from '../utils/api';
import { formatDuration, formatTime, formatDate } from '../utils/format';
import { cn } from '../utils/cn';
import toast from 'react-hot-toast';

function StatCard({ title, value, subtitle, icon: Icon, color = 'primary' }) {
  return (
    <div className="bg-card rounded-lg border p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
        <div className={cn(
          "p-3 rounded-full",
          color === 'primary' && "bg-primary/10 text-primary",
          color === 'green' && "bg-green-100 text-green-600",
          color === 'blue' && "bg-blue-100 text-blue-600",
          color === 'purple' && "bg-purple-100 text-purple-600"
        )}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}

function QuickStartActivity() {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [title, setTitle] = useState('');
  const [isStarting, setIsStarting] = useState(false);
  const queryClient = useQueryClient();

  const { data: categories } = useQuery(
    'categories',
    categoriesAPI.getCategories,
    {
      select: (response) => response.data.categories
    }
  );

  const { data: currentActivity } = useQuery(
    'currentActivity',
    activitiesAPI.getCurrentActivity,
    {
      select: (response) => response.data.activity
    }
  );

  const startActivityMutation = useMutation(
    (data) => activitiesAPI.createActivity(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('currentActivity');
        queryClient.invalidateQueries('dashboard');
        setTitle('');
        setSelectedCategory('');
        toast.success('Activity started!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to start activity');
      },
      onSettled: () => {
        setIsStarting(false);
      }
    }
  );

  const stopActivityMutation = useMutation(
    (uuid) => activitiesAPI.stopActivity(uuid, {}),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('currentActivity');
        queryClient.invalidateQueries('dashboard');
        toast.success('Activity stopped!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to stop activity');
      }
    }
  );

  const handleStartActivity = async (e) => {
    e.preventDefault();
    if (!title.trim() || !selectedCategory) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsStarting(true);
    startActivityMutation.mutate({
      title: title.trim(),
      category_id: parseInt(selectedCategory)
    });
  };

  const handleStopActivity = () => {
    if (currentActivity) {
      stopActivityMutation.mutate(currentActivity.uuid);
    }
  };

  if (currentActivity) {
    return (
      <div className="bg-card rounded-lg border p-6">
        <h3 className="text-lg font-semibold mb-4">Current Activity</h3>
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div 
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: currentActivity.category_color }}
            />
            <div>
              <p className="font-medium">{currentActivity.title}</p>
              <p className="text-sm text-muted-foreground">
                {currentActivity.category_name} • Started at {formatTime(currentActivity.start_time)}
              </p>
            </div>
          </div>
          <button
            onClick={handleStopActivity}
            disabled={stopActivityMutation.isLoading}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90 disabled:opacity-50"
          >
            <Square className="w-4 h-4" />
            <span>Stop Activity</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border p-6">
      <h3 className="text-lg font-semibold mb-4">Quick Start</h3>
      <form onSubmit={handleStartActivity} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Activity Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What are you working on?"
            className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Category</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Select a category</option>
            {categories?.map((category) => (
              <option key={category.uuid} value={category.uuid}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={isStarting}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
        >
          <Play className="w-4 h-4" />
          <span>{isStarting ? 'Starting...' : 'Start Activity'}</span>
        </button>
      </form>
    </div>
  );
}

function RecentActivities() {
  const { data: dashboardData, isLoading } = useQuery(
    'dashboard',
    analyticsAPI.getDashboard
  );

  if (isLoading) {
    return (
      <div className="bg-card rounded-lg border p-6">
        <h3 className="text-lg font-semibold mb-4">Recent Activities</h3>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const recentActivities = dashboardData?.data?.recent_activities || [];

  return (
    <div className="bg-card rounded-lg border p-6">
      <h3 className="text-lg font-semibold mb-4">Recent Activities</h3>
      <div className="space-y-3">
        {recentActivities.length === 0 ? (
          <p className="text-muted-foreground text-sm">No activities yet</p>
        ) : (
          recentActivities.slice(0, 5).map((activity) => (
            <div key={activity.uuid} className="flex items-center space-x-3">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: activity.category_color }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{activity.title}</p>
                <p className="text-xs text-muted-foreground">
                  {activity.category_name} • {formatDate(activity.start_time)}
                  {activity.duration && ` • ${formatDuration(activity.duration)}`}
                </p>
              </div>
              {activity.is_active && (
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: dashboardData, isLoading } = useQuery(
    'dashboard',
    analyticsAPI.getDashboard
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-card rounded-lg border p-6 animate-pulse">
              <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
              <div className="h-8 bg-muted rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const stats = dashboardData?.data;
  
  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Today's Activities"
          value={stats?.today?.activities_today || 0}
          subtitle={`${formatDuration(stats?.today?.total_duration_today || 0)} total`}
          icon={ActivityIcon}
          color="primary"
        />
        <StatCard
          title="This Week"
          value={stats?.week?.activities_this_week || 0}
          subtitle={`${formatDuration(stats?.week?.total_duration_week || 0)} total`}
          icon={Calendar}
          color="green"
        />
        <StatCard
          title="This Month"
          value={stats?.month?.activities_this_month || 0}
          subtitle={`${formatDuration(stats?.month?.total_duration_month || 0)} total`}
          icon={TrendingUp}
          color="blue"
        />
        <StatCard
          title="Active Now"
          value={stats?.today?.active_activities || 0}
          subtitle="Running activities"
          icon={Clock}
          color="purple"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Start */}
        <div className="lg:col-span-1">
          <QuickStartActivity />
        </div>

        {/* Recent Activities */}
        <div className="lg:col-span-2">
          <RecentActivities />
        </div>
      </div>

      {/* Top Categories */}
      {stats?.top_categories && stats.top_categories.length > 0 && (
        <div className="bg-card rounded-lg border p-6">
          <h3 className="text-lg font-semibold mb-4">Top Categories This Week</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.top_categories.map((category) => (
              <div key={category.name} className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                <div 
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{category.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {category.activity_count} activities • {formatDuration(category.total_duration)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
