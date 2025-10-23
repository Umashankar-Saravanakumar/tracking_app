import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { 
  Calendar, 
  Clock, 
  TrendingUp, 
  Award,
  Download,
  Filter
} from 'lucide-react';
import { analyticsAPI } from '../utils/api';
import { formatDuration, formatDate } from '../utils/format';
import { cn } from '../utils/cn';

function StatCard({ title, value, subtitle, icon: Icon, trend }) {
  return (
    <div className="bg-card rounded-lg border p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          )}
          {trend && (
            <div className={cn(
              "flex items-center space-x-1 mt-2 text-xs",
              trend.positive ? "text-green-600" : "text-red-600"
            )}>
              <TrendingUp className={cn(
                "w-3 h-3",
                !trend.positive && "rotate-180"
              )} />
              <span>{trend.value}</span>
            </div>
          )}
        </div>
        <div className="p-3 bg-primary/10 text-primary rounded-full">
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}

function CategoryBreakdownChart({ data }) {
  const COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

  return (
    <div className="bg-card rounded-lg border p-6">
      <h3 className="text-lg font-semibold mb-4">Category Breakdown</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percentage }) => `${name} (${percentage}%)`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="total_duration"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value) => [formatDuration(value), 'Duration']}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function TimeSeriesChart({ data, period }) {
  return (
    <div className="bg-card rounded-lg border p-6">
      <h3 className="text-lg font-semibold mb-4">Activity Trends</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="period" 
              tick={{ fontSize: 12 }}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip 
              labelFormatter={(label) => `Period: ${label}`}
              formatter={(value, name) => [
                name === 'total_duration' ? formatDuration(value) : value,
                name === 'total_duration' ? 'Duration' : 'Activities'
              ]}
            />
            <Line 
              type="monotone" 
              dataKey="activity_count" 
              stroke="#3B82F6" 
              strokeWidth={2}
              name="Activities"
            />
            <Line 
              type="monotone" 
              dataKey="total_duration" 
              stroke="#10B981" 
              strokeWidth={2}
              name="Duration"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function ProductivityInsights({ insights }) {
  if (!insights) return null;

  const { productive_days, productive_hours, longest_activities, streaks } = insights;

  return (
    <div className="space-y-6">
      {/* Streaks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard
          title="Current Streak"
          value={`${streaks.current_streak} days`}
          subtitle="Consecutive days with activities"
          icon={Award}
        />
        <StatCard
          title="Best Streak"
          value={`${streaks.max_streak} days`}
          subtitle="Your longest streak"
          icon={TrendingUp}
        />
      </div>

      {/* Most Productive Days */}
      {productive_days && productive_days.length > 0 && (
        <div className="bg-card rounded-lg border p-6">
          <h3 className="text-lg font-semibold mb-4">Most Productive Days</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productive_days}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day_of_week" />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [
                    name === 'total_duration' ? formatDuration(value) : value,
                    name === 'total_duration' ? 'Duration' : 'Activities'
                  ]}
                />
                <Bar dataKey="total_duration" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Longest Activities */}
      {longest_activities && longest_activities.length > 0 && (
        <div className="bg-card rounded-lg border p-6">
          <h3 className="text-lg font-semibold mb-4">Longest Activities</h3>
          <div className="space-y-3">
            {longest_activities.slice(0, 5).map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: activity.category_color }}
                  />
                  <div>
                    <p className="font-medium">{activity.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {activity.category_name} • {formatDate(activity.start_time)}
                    </p>
                  </div>
                </div>
                <div className="font-mono font-bold">
                  {formatDuration(activity.duration)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Analytics() {
  const [period, setPeriod] = useState('week');
  const [categoryPeriod, setCategoryPeriod] = useState('week');

  const { data: dashboardData } = useQuery(
    'dashboard',
    analyticsAPI.getDashboard
  );

  const { data: timeSeriesData } = useQuery(
    ['timeseries', period],
    () => analyticsAPI.getTimeSeries({ period: 'day', days: period === 'week' ? 7 : period === 'month' ? 30 : 90 }),
    {
      select: (response) => response.data.timeseries
    }
  );

  const { data: categoryData } = useQuery(
    ['categoryBreakdown', categoryPeriod],
    () => analyticsAPI.getCategoryBreakdown({ period: categoryPeriod }),
    {
      select: (response) => response.data.categories
    }
  );

  const { data: insights } = useQuery(
    'insights',
    analyticsAPI.getInsights,
    {
      select: (response) => response.data
    }
  );

  const handleExport = async () => {
    try {
      const response = await analyticsAPI.exportData({ format: 'csv' });
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'activities-export.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const stats = dashboardData?.data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-muted-foreground">Insights into your activity patterns</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center space-x-2 px-4 py-2 border border-input rounded-md hover:bg-accent"
        >
          <Download className="w-4 h-4" />
          <span>Export Data</span>
        </button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Activities"
          value={stats?.month?.activities_this_month || 0}
          subtitle="This month"
          icon={Calendar}
        />
        <StatCard
          title="Total Time"
          value={formatDuration(stats?.month?.total_duration_month || 0)}
          subtitle="This month"
          icon={Clock}
        />
        <StatCard
          title="Weekly Average"
          value={Math.round((stats?.month?.activities_this_month || 0) / 4)}
          subtitle="Activities per week"
          icon={TrendingUp}
        />
        <StatCard
          title="Daily Average"
          value={Math.round((stats?.month?.activities_this_month || 0) / 30)}
          subtitle="Activities per day"
          icon={Award}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Time Series Chart */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Activity Trends</h3>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="px-3 py-1 border border-input rounded-md text-sm"
            >
              <option value="week">Last 7 days</option>
              <option value="month">Last 30 days</option>
              <option value="quarter">Last 90 days</option>
            </select>
          </div>
          {timeSeriesData && (
            <TimeSeriesChart data={timeSeriesData} period={period} />
          )}
        </div>

        {/* Category Breakdown */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Category Distribution</h3>
            <select
              value={categoryPeriod}
              onChange={(e) => setCategoryPeriod(e.target.value)}
              className="px-3 py-1 border border-input rounded-md text-sm"
            >
              <option value="today">Today</option>
              <option value="week">This week</option>
              <option value="month">This month</option>
              <option value="all">All time</option>
            </select>
          </div>
          {categoryData && categoryData.length > 0 && (
            <CategoryBreakdownChart data={categoryData} />
          )}
        </div>
      </div>

      {/* Category Details Table */}
      {categoryData && categoryData.length > 0 && (
        <div className="bg-card rounded-lg border p-6">
          <h3 className="text-lg font-semibold mb-4">Category Details</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Category</th>
                  <th className="text-right py-2">Activities</th>
                  <th className="text-right py-2">Duration</th>
                  <th className="text-right py-2">Percentage</th>
                  <th className="text-right py-2">Avg Duration</th>
                </tr>
              </thead>
              <tbody>
                {categoryData.map((category) => (
                  <tr key={category.uuid} className="border-b">
                    <td className="py-3">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: category.color }}
                        />
                        <span className="font-medium">{category.name}</span>
                      </div>
                    </td>
                    <td className="text-right py-3">{category.activity_count}</td>
                    <td className="text-right py-3">{formatDuration(category.total_duration)}</td>
                    <td className="text-right py-3">{category.percentage}%</td>
                    <td className="text-right py-3">{formatDuration(category.avg_duration)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Productivity Insights */}
      <ProductivityInsights insights={insights} />
    </div>
  );
}
