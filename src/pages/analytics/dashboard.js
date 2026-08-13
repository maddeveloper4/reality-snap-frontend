import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '@/services/api';
import AnalyticsCard from '@/components/analytics/AnalyticsCard';

export default function AnalyticsDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await analyticsAPI.getDashboard();
        setData(res.data.data);
      } catch (err) {
        console.error(err);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-100 to-purple-100">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-red-600">
        {error}
      </div>
    );
  }

  const stats = data || {};

  return (
    <main className="max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Analytics Dashboard</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <AnalyticsCard title="Users" value={stats.totalUsers ?? '—'} />
        <AnalyticsCard title="Properties" value={stats.totalProperties ?? '—'} />
        <AnalyticsCard title="Revenue" value={stats.revenue ? `$${stats.revenue}` : '—'} />
        <AnalyticsCard title="Subscriptions" value={stats.activeSubscriptions ?? '—'} />
      </div>
    </main>
  );
}
