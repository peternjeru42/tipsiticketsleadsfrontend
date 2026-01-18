'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { dashboardApi, importsApi } from '@/lib/api';
import { DashboardStats, ImportBatch } from '@/lib/types';
import { KpiCard } from '@/components/ui/KpiCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Loader2, TrendingUp, Users, Mail, AlertCircle } from 'lucide-react';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await dashboardApi.getStats();
        setStats(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-red-900">Error</h3>
              <p className="text-sm text-red-800 mt-1">{error}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back! Here's what's happening with your outreach.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <KpiCard
          title="Total Clients"
          value={stats?.total_clients || 0}
          icon={<Users className="h-4 w-4" />}
        />
        <KpiCard
          title="New Clients (7d)"
          value={stats?.new_clients_7d || 0}
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <KpiCard
          title="Proposals Sent (7d)"
          value={stats?.proposals_sent_7d || 0}
          icon={<Mail className="h-4 w-4" />}
        />
        <KpiCard
          title="Pending Review"
          value={stats?.pending_review_count || 0}
          icon={<AlertCircle className="h-4 w-4" />}
        />
        <KpiCard
          title="Failed Sends (7d)"
          value={stats?.failed_sends_7d || 0}
          icon={<AlertCircle className="h-4 w-4" />}
        />
      </div>

      {/* Main Panels */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Latest Import Summary */}
        <div className="lg:col-span-2">
          {stats?.latest_import ? (
            <Card>
              <CardHeader>
                <CardTitle>Latest Import Summary</CardTitle>
                <CardDescription>
                  Uploaded on{' '}
                  {new Date(stats.latest_import.uploaded_at).toLocaleDateString()} by{' '}
                  {stats.latest_import.uploaded_by}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Stats Grid */}
                <div className="grid gap-4 grid-cols-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Parsed Rows</p>
                    <p className="text-2xl font-bold">{stats.latest_import.stats.rows_parsed_total}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Valid Rows</p>
                    <p className="text-2xl font-bold">{stats.latest_import.stats.rows_valid_total}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">New Clients</p>
                    <p className="text-2xl font-bold">{stats.latest_import.stats.new_clients_count}</p>
                  </div>
                </div>

                <div className="grid gap-4 grid-cols-3 pt-4 border-t">
                  <div>
                    <p className="text-sm text-muted-foreground">Existing</p>
                    <p className="text-2xl font-bold">{stats.latest_import.stats.existing_clients_count}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Updated</p>
                    <p className="text-2xl font-bold">{stats.latest_import.stats.updated_clients_count}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Already Proposed</p>
                    <p className="text-2xl font-bold">{stats.latest_import.stats.new_clients_already_proposed_count}</p>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm font-medium mb-2">New clients not yet proposed: <span className="text-primary font-bold">{stats.latest_import.stats.new_clients_not_yet_proposed_count}</span></p>
                  <Link href={`/protected/imports/${stats.latest_import.import_id}`}>
                    <Button className="w-full">View Import Results</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <EmptyState
              title="No imports yet"
              description="Upload your first batch of leads to get started"
              action={{
                label: 'Upload Leads',
                onClick: () => window.location.href = '/protected/imports/new',
              }}
            />
          )}
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/protected/imports/new">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  Upload Leads
                </Button>
              </Link>
              <Link href="/protected/drafts">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  View Pending Drafts ({stats?.pending_review_count || 0})
                </Button>
              </Link>
              <Link href="/protected/emails">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  View Failed Sends ({stats?.failed_sends_7d || 0})
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {stats?.recent_activity && stats.recent_activity.length > 0 ? (
                <div className="space-y-3">
                  {stats.recent_activity.slice(0, 5).map((activity) => (
                    <div key={activity.activity_id} className="text-sm py-2 border-b last:border-b-0">
                      <p className="text-foreground">{activity.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(activity.timestamp).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No activity yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
