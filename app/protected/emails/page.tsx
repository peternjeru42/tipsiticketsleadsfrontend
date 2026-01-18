'use client';

import { useEffect, useState } from 'react';
import { emailsApi } from '@/lib/api';
import { EmailLog } from '@/lib/types';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Loader2, Eye } from 'lucide-react';

export default function EmailsPage() {
  const [emails, setEmails] = useState<EmailLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [total, setTotal] = useState(0);
  const [selectedEmail, setSelectedEmail] = useState<EmailLog | null>(null);

  useEffect(() => {
    const fetchEmails = async () => {
      try {
        setLoading(true);
        const data = await emailsApi.list({
          page,
          page_size: pageSize,
          filters: {
            ...(statusFilter !== 'all' && { status: statusFilter }),
          },
        });
        setEmails(data.emails);
        setTotal(data.pagination.total);
      } catch (err) {
        console.error('Failed to load emails:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEmails();
  }, [page, pageSize, statusFilter]);

  const columns: Column<EmailLog>[] = [
    {
      key: 'sent_at',
      label: 'Sent At',
      width: '160px',
      render: (value) => new Date(value).toLocaleString(),
    },
    {
      key: 'client_name',
      label: 'Client',
      width: '200px',
    },
    {
      key: 'to_email',
      label: 'To Email',
      width: '200px',
    },
    {
      key: 'subject',
      label: 'Subject',
      render: (value) => <span className="line-clamp-1">{value}</span>,
    },
    {
      key: 'campaign',
      label: 'Campaign',
      width: '120px',
    },
    {
      key: 'status',
      label: 'Status',
      width: '120px',
      render: (value) => <StatusBadge status={value as any} />,
    },
  ];

  if (loading && emails.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading emails...</p>
        </div>
      </div>
    );
  }

  if (emails.length === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Email Log</h1>
          <p className="text-muted-foreground mt-1">Track all outbound proposals</p>
        </div>
        <EmptyState
          title="No emails sent yet"
          description="Email logs will appear here once you start sending proposals"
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
        <h1 className="text-3xl font-bold">Email Log</h1>
        <p className="text-muted-foreground mt-1">Track all outbound proposals</p>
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
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="QUEUED">Queued</SelectItem>
            <SelectItem value="SENT">Sent</SelectItem>
            <SelectItem value="FAILED">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={emails.map((email) => ({ ...email, id: email.email_id }))}
        loading={loading}
        pagination={{
          page,
          page_size: pageSize,
          total,
          onPageChange: setPage,
          onPageSizeChange: setPageSize,
        }}
        actions={(row) => (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedEmail(row)}
              >
                <Eye className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Email Details</DialogTitle>
                <DialogDescription>
                  Sent to {selectedEmail?.client_name} on{' '}
                  {selectedEmail && new Date(selectedEmail.sent_at).toLocaleString()}
                </DialogDescription>
              </DialogHeader>

              {selectedEmail && (
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">To</p>
                      <p className="text-sm">{selectedEmail.to_email}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">Subject</p>
                      <p className="text-sm">{selectedEmail.subject}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">Campaign</p>
                      <p className="text-sm">{selectedEmail.campaign}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">Status</p>
                      <div className="mt-1">
                        <StatusBadge status={selectedEmail.status as any} />
                      </div>
                    </div>

                    {selectedEmail.message_id && (
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">
                          Message ID
                        </p>
                        <p className="text-sm font-mono">{selectedEmail.message_id}</p>
                      </div>
                    )}

                    {selectedEmail.error && (
                      <div className="border-l-2 border-red-500 bg-red-50 p-3 rounded">
                        <p className="text-xs font-medium text-red-900">Error</p>
                        <p className="text-sm text-red-800 mt-1">{selectedEmail.error}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        )}
      />
    </div>
  );
}
