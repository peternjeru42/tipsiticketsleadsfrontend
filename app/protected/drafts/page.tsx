'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { draftsApi } from '@/lib/api';
import { Draft } from '@/lib/types';
import { DataTable, Column } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EmptyState } from '@/components/ui/empty-state';
import { Loader2, Eye } from 'lucide-react';

export default function DraftsPage() {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [statusFilter, setStatusFilter] = useState<string>('PENDING_REVIEW');
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchDrafts = async () => {
      try {
        setLoading(true);
        const data = await draftsApi.list({
          page,
          page_size: pageSize,
          filters: {
            ...(statusFilter && { status: statusFilter }),
          },
        });
        setDrafts(data.drafts);
        setTotal(data.pagination.total);
      } catch (err) {
        console.error('Failed to load drafts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDrafts();
  }, [page, pageSize, statusFilter]);

  const columns: Column<Draft>[] = [
    {
      key: 'client_name',
      label: 'Client',
      width: '250px',
    },
    {
      key: 'subject',
      label: 'Subject',
      render: (value) => <span className="line-clamp-1">{value}</span>,
    },
    {
      key: 'campaign',
      label: 'Campaign',
      width: '150px',
    },
    {
      key: 'status',
      label: 'Status',
      width: '140px',
      render: (value) => <StatusBadge status={value} />,
    },
    {
      key: 'created_at',
      label: 'Created',
      width: '140px',
      render: (value) => new Date(value).toLocaleDateString(),
    },
  ];

  if (loading && drafts.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading drafts...</p>
        </div>
      </div>
    );
  }

  if (drafts.length === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Drafts</h1>
          <p className="text-muted-foreground mt-1">Review and approve proposal drafts</p>
        </div>
        <EmptyState
          title="No pending drafts"
          description="Drafts will appear here once they've been generated from imported leads"
          action={{
            label: 'View All Drafts',
            onClick: () => setStatusFilter(''),
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Drafts</h1>
        <p className="text-muted-foreground mt-1">Review and approve proposal drafts</p>
      </div>

      {/* Filter */}
      <div className="flex gap-4">
        <Select value={statusFilter} onValueChange={(value) => {
          setStatusFilter(value);
          setPage(1);
        }}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="PENDING_REVIEW">Pending Review</SelectItem>
            <SelectItem value="APPROVED">Approved</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={drafts.map((draft) => ({ ...draft, id: draft.draft_id }))}
        loading={loading}
        pagination={{
          page,
          page_size: pageSize,
          total,
          onPageChange: setPage,
          onPageSizeChange: setPageSize,
        }}
        actions={(row) => (
          <Link href={`/protected/drafts/${row.draft_id}`}>
            <Button variant="outline" size="sm">
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
        )}
      />
    </div>
  );
}
