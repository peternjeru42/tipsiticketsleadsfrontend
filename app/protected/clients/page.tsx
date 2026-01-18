'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { clientsApi } from '@/lib/api';
import { Client } from '@/lib/types';
import { DataTable, Column } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EmptyState } from '@/components/ui/empty-state';
import { Loader2, Eye } from 'lucide-react';

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        setLoading(true);
        const data = await clientsApi.list({
          page,
          page_size: pageSize,
          search: searchQuery || undefined,
          filters: {
            ...(statusFilter !== 'all' && { status: statusFilter }),
          },
        });
        setClients(data.clients);
        setTotal(data.pagination.total);
      } catch (err) {
        console.error('Failed to load clients:', err);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(fetchClients, 300);
    return () => clearTimeout(timeoutId);
  }, [page, pageSize, searchQuery, statusFilter]);

  const columns: Column<Client>[] = [
    {
      key: 'organizer_company',
      label: 'Company',
      width: '250px',
    },
    {
      key: 'email',
      label: 'Email',
      width: '200px',
    },
    {
      key: 'website',
      label: 'Domain',
      render: (value) =>
        value ? (
          <span className="text-sm">
            {new URL(value).hostname}
          </span>
        ) : (
          <span className="text-muted-foreground text-sm">—</span>
        ),
    },
    {
      key: 'status',
      label: 'Status',
      width: '120px',
      render: (value) => <StatusBadge status={value} />,
    },
    {
      key: 'last_proposal_sent_at',
      label: 'Last Proposal',
      render: (value) =>
        value ? new Date(value).toLocaleDateString() : <span className="text-muted-foreground">—</span>,
    },
    {
      key: 'total_proposals_sent',
      label: 'Total Sent',
      width: '100px',
    },
  ];

  if (loading && clients.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading clients...</p>
        </div>
      </div>
    );
  }

  if (clients.length === 0 && searchQuery === '' && statusFilter === 'all') {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Clients</h1>
          <p className="text-muted-foreground mt-1">Your client database</p>
        </div>
        <EmptyState
          title="No clients yet"
          description="Upload leads to start building your client database"
          action={{
            label: 'Upload Leads',
            onClick: () => window.location.href = '/protected/imports/new',
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Clients</h1>
        <p className="text-muted-foreground mt-1">Your client database</p>
      </div>

      {/* Filters */}
      <div className="grid gap-4 md:grid-cols-3">
        <Input
          placeholder="Search by company or email..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setPage(1);
          }}
        />
        <Select value={statusFilter} onValueChange={(value) => {
          setStatusFilter(value);
          setPage(1);
        }}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by status..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="NEW">New</SelectItem>
            <SelectItem value="ENRICHED">Enriched</SelectItem>
            <SelectItem value="CONTACTED">Contacted</SelectItem>
            <SelectItem value="DO_NOT_CONTACT">Do Not Contact</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={clients.map((client) => ({ ...client, id: client.client_id }))}
        loading={loading}
        pagination={{
          page,
          page_size: pageSize,
          total,
          onPageChange: setPage,
          onPageSizeChange: setPageSize,
        }}
        actions={(row) => (
          <Link href={`/protected/clients/${row.client_id}`}>
            <Button variant="outline" size="sm">
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
        )}
      />
    </div>
  );
}
