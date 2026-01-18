import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type StatusType =
  | 'NEW'
  | 'EXISTING'
  | 'UPDATED'
  | 'NOT_SENT'
  | 'DRAFT_PENDING'
  | 'SENT'
  | 'FAILED'
  | 'QUEUED'
  | 'ENRICHED'
  | 'CONTACTED'
  | 'DO_NOT_CONTACT'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'REJECTED';

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

const STATUS_CONFIG: Record<
  StatusType,
  { label: string; className: string }
> = {
  NEW: {
    label: 'New',
    className: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
  },
  EXISTING: {
    label: 'Existing',
    className: 'bg-gray-100 text-gray-800 hover:bg-gray-100',
  },
  UPDATED: {
    label: 'Updated',
    className: 'bg-purple-100 text-purple-800 hover:bg-purple-100',
  },
  NOT_SENT: {
    label: 'Not Sent',
    className: 'bg-gray-100 text-gray-800 hover:bg-gray-100',
  },
  DRAFT_PENDING: {
    label: 'Draft Pending',
    className: 'bg-amber-100 text-amber-800 hover:bg-amber-100',
  },
  SENT: {
    label: 'Sent',
    className: 'bg-green-100 text-green-800 hover:bg-green-100',
  },
  FAILED: {
    label: 'Failed',
    className: 'bg-red-100 text-red-800 hover:bg-red-100',
  },
  QUEUED: {
    label: 'Queued',
    className: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
  },
  ENRICHED: {
    label: 'Enriched',
    className: 'bg-green-100 text-green-800 hover:bg-green-100',
  },
  CONTACTED: {
    label: 'Contacted',
    className: 'bg-indigo-100 text-indigo-800 hover:bg-indigo-100',
  },
  DO_NOT_CONTACT: {
    label: 'Do Not Contact',
    className: 'bg-red-100 text-red-800 hover:bg-red-100',
  },
  PENDING_REVIEW: {
    label: 'Pending Review',
    className: 'bg-amber-100 text-amber-800 hover:bg-amber-100',
  },
  APPROVED: {
    label: 'Approved',
    className: 'bg-green-100 text-green-800 hover:bg-green-100',
  },
  REJECTED: {
    label: 'Rejected',
    className: 'bg-red-100 text-red-800 hover:bg-red-100',
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.NEW;

  return (
    <Badge className={cn(config.className, className)} variant="secondary">
      {config.label}
    </Badge>
  );
}
