'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { importsApi } from '@/lib/api';
import { ImportBatch } from '@/lib/types';
import { DataTable, Column } from '@/components/ui/data-table';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Loader2, Eye } from 'lucide-react';

export default function ImportsPage() {
  const [imports, setImports] = useState<ImportBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  useEffect(() => {
    const fetchImports = async () => {
      try {
        setLoading(true);
        const data = await importsApi.list({ page, page_size: pageSize });
        setImports(data);
      } catch (err) {
        console.error('Failed to load imports:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchImports();
  }, [page, pageSize]);

  const columns: Column<ImportBatch>[] = [
    {
      key: 'import_id',
      label: 'Import ID',
      width: '120px',
    },
    {
      key: 'uploaded_at',
      label: 'Uploaded At',
      render: (value) => new Date(value).toLocaleDateString(),
    },
    {
      key: 'uploaded_by',
      label: 'Uploaded By',
    },
    {
      key: 'stats',
      label: 'Parsed Rows',
      render: (stats: any) => stats.rows_parsed_total,
    },
    {
      key: 'stats',
      label: 'Status',
      render: (stats: any) => (
        <div className="text-sm space-y-1">
          <div>
            <span className="font-medium text-green-600">{stats.new_clients_count}</span>{' '}
            <span className="text-muted-foreground">new</span>
          </div>
          <div>
            <span className="font-medium text-gray-600">{stats.existing_clients_count}</span>{' '}
            <span className="text-muted-foreground">existing</span>
          </div>
        </div>
      ),
    },
    {
      key: 'stats',
      label: 'Proposed',
      render: (stats: any) => `${stats.new_clients_already_proposed_count} / ${stats.new_clients_count}`,
    },
  ];

  if (loading && imports.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading imports...</p>
        </div>
      </div>
    );
  }

  if (imports.length === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Imports</h1>
          <p className="text-muted-foreground mt-1">Manage your lead imports</p>
        </div>
        <EmptyState
          title="No imports yet"
          description="Upload your first batch of leads to get started"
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Imports</h1>
          <p className="text-muted-foreground mt-1">Manage your lead imports</p>
        </div>
        <Link href="/protected/imports/new">
          <Button>Upload New Leads</Button>
        </Link>
      </div>

      <DataTable
        columns={columns}
        data={imports.map((imp) => ({ ...imp, id: imp.import_id }))}
        loading={loading}
        actions={(row) => (
          <Link href={`/protected/imports/${row.import_id}`}>
            <Button variant="outline" size="sm">
              <Eye className="h-4 w-4 mr-2" />
              View
            </Button>
          </Link>
        )}
      />
    </div>
  );
}
