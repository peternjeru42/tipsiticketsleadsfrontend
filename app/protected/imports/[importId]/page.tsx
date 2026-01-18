'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { importsApi, actionsApi } from '@/lib/api';
import { ImportBatch, ImportRow } from '@/lib/types';
import { DataTable, Column } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Loader2, Eye, Zap, FileText, Send } from 'lucide-react';

interface PageProps {
  params: {
    importId: string;
  };
}

export default function ImportResultsPage({ params }: PageProps) {
  const [importData, setImportData] = useState<ImportBatch | null>(null);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [searchQuery, setSearchQuery] = useState('');
  const [matchStatusFilter, setMatchStatusFilter] = useState<string>('ALL_STATUSES');
  const [proposalStatusFilter, setProposalStatusFilter] = useState<string>('ALL_STATUSES');
  const [selectedRows, setSelectedRows] = useState<ImportRow[]>([]);
  const [bulkLoading, setBulkLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [importInfo, rowsData] = await Promise.all([
          importsApi.get(params.importId),
          importsApi.listRows(params.importId, {
            page,
            page_size: pageSize,
            search: searchQuery || undefined,
            filters: {
              ...(matchStatusFilter !== 'ALL_STATUSES' && { match_status: matchStatusFilter }),
              ...(proposalStatusFilter !== 'ALL_STATUSES' && { proposal_status: proposalStatusFilter }),
            },
          }),
        ]);
        setImportData(importInfo);
        setRows(rowsData.rows);
      } catch (err) {
        console.error('Failed to load import data:', err);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(fetchData, 300);
    return () => clearTimeout(timeoutId);
  }, [params.importId, page, pageSize, searchQuery, matchStatusFilter, proposalStatusFilter]);

  const handleBulkEnrich = async () => {
    if (selectedRows.length === 0) return;
    try {
      setBulkLoading(true);
      await actionsApi.enqueueEnrichment(selectedRows.map((r) => r.client_id));
      setSelectedRows([]);
      // Refresh data
      const rowsData = await importsApi.listRows(params.importId, {
        page,
        page_size: pageSize,
      });
      setRows(rowsData.rows);
    } catch (err) {
      console.error('Enrichment failed:', err);
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkGenerateDrafts = async () => {
    if (selectedRows.length === 0) return;
    try {
      setBulkLoading(true);
      await actionsApi.generateDrafts(selectedRows.map((r) => r.client_id));
      setSelectedRows([]);
      const rowsData = await importsApi.listRows(params.importId, {
        page,
        page_size: pageSize,
      });
      setRows(rowsData.rows);
    } catch (err) {
      console.error('Draft generation failed:', err);
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkMarkDNC = async () => {
    if (selectedRows.length === 0) return;
    try {
      setBulkLoading(true);
      await actionsApi.markDoNotContact(selectedRows.map((r) => r.client_id));
      setSelectedRows([]);
      const rowsData = await importsApi.listRows(params.importId, {
        page,
        page_size: pageSize,
      });
      setRows(rowsData.rows);
    } catch (err) {
      console.error('Mark DNC failed:', err);
    } finally {
      setBulkLoading(false);
    }
  };

  const columns: Column<ImportRow>[] = [
    {
      key: 'organizer_company',
      label: 'Company',
      width: '200px',
    },
    {
      key: 'email',
      label: 'Email',
      width: '200px',
    },
    {
      key: 'website',
      label: 'Website',
      render: (value) =>
        value ? (
          <a href={value} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm truncate block">
            {new URL(value).hostname}
          </a>
        ) : (
          <span className="text-muted-foreground text-sm">—</span>
        ),
    },
    {
      key: 'phone',
      label: 'Phone',
      width: '140px',
    },
    {
      key: 'match_status',
      label: 'Status',
      width: '100px',
      render: (value) => <StatusBadge status={value} />,
    },
    {
      key: 'proposal_status',
      label: 'Proposal',
      width: '140px',
      render: (value) => <StatusBadge status={value} />,
    },
  ];

  if (loading && !importData) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading import details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Import Results</h1>
        {importData && (
          <p className="text-muted-foreground mt-1">
            {new Date(importData.uploaded_at).toLocaleString()} • uploaded by{' '}
            {importData.uploaded_by}
          </p>
        )}
      </div>

      {/* KPI Chips */}
      {importData && (
        <div className="grid gap-3 grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
          <Card>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">Parsed</p>
              <p className="text-2xl font-bold">{importData.stats.rows_parsed_total}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">Valid</p>
              <p className="text-2xl font-bold">{importData.stats.rows_valid_total}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">New</p>
              <p className="text-2xl font-bold text-green-600">{importData.stats.new_clients_count}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">Existing</p>
              <p className="text-2xl font-bold">{importData.stats.existing_clients_count}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">Updated</p>
              <p className="text-2xl font-bold">{importData.stats.updated_clients_count}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">Proposed</p>
              <p className="text-2xl font-bold">
                {importData.stats.new_clients_already_proposed_count}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold">
                {importData.stats.new_clients_not_yet_proposed_count}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Bulk Actions */}
      {selectedRows.length > 0 && (
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="pt-4">
            <div className="flex flex-col md:flex-row gap-2 md:gap-4 items-start md:items-center justify-between">
              <span className="text-sm font-medium">
                {selectedRows.length} row{selectedRows.length !== 1 ? 's' : ''} selected
              </span>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleBulkEnrich}
                  disabled={bulkLoading}
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Enrich
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleBulkGenerateDrafts}
                  disabled={bulkLoading}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Generate Drafts
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleBulkMarkDNC}
                  disabled={bulkLoading}
                >
                  Block
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="grid gap-4 md:grid-cols-4">
        <Input
          placeholder="Search by company or email..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setPage(1);
          }}
        />
        <Select value={matchStatusFilter} onValueChange={(value) => {
          setMatchStatusFilter(value);
          setPage(1);
        }}>
          <SelectTrigger>
            <SelectValue placeholder="Match status..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL_STATUSES">All statuses</SelectItem>
            <SelectItem value="NEW">New</SelectItem>
            <SelectItem value="EXISTING">Existing</SelectItem>
            <SelectItem value="UPDATED">Updated</SelectItem>
          </SelectContent>
        </Select>
        <Select value={proposalStatusFilter} onValueChange={(value) => {
          setProposalStatusFilter(value);
          setPage(1);
        }}>
          <SelectTrigger>
            <SelectValue placeholder="Proposal status..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL_STATUSES">All statuses</SelectItem>
            <SelectItem value="NOT_SENT">Not Sent</SelectItem>
            <SelectItem value="DRAFT_PENDING">Draft Pending</SelectItem>
            <SelectItem value="SENT">Sent</SelectItem>
            <SelectItem value="FAILED">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={rows}
        loading={loading}
        selectable
        onRowsSelected={setSelectedRows}
        pagination={{
          page,
          page_size: pageSize,
          total: importData?.stats.rows_valid_total || 0,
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
