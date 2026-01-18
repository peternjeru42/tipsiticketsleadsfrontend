// Auth types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface User {
  id: string;
  email: string;
  name?: string;
}

// Import types
export type MatchStatus = 'NEW' | 'EXISTING' | 'UPDATED';
export type ProposalStatus = 'NOT_SENT' | 'DRAFT_PENDING' | 'SENT' | 'FAILED' | 'QUEUED';
export type ClientStatus = 'NEW' | 'ENRICHED' | 'CONTACTED' | 'DO_NOT_CONTACT';
export type DraftStatus = 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
export type EmailStatus = 'QUEUED' | 'SENT' | 'FAILED';

export interface ImportBatch {
  import_id: string;
  uploaded_at: string;
  uploaded_by: string;
  stats: {
    rows_parsed_total: number;
    rows_valid_total: number;
    new_clients_count: number;
    existing_clients_count: number;
    updated_clients_count: number;
    new_clients_already_proposed_count: number;
    new_clients_not_yet_proposed_count: number;
  };
}

export interface ImportRow {
  row_id: string;
  organizer_company: string;
  website: string;
  email: string;
  phone: string;
  upcoming_events: string;
  about: string;
  match_status: MatchStatus;
  proposal_status: ProposalStatus;
  client_id: string;
}

export interface ImportRowsResponse {
  rows: ImportRow[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
  };
}

export interface Client {
  client_id: string;
  organizer_company: string;
  website: string;
  email: string;
  phone: string;
  upcoming_events: string;
  about: string;
  status: ClientStatus;
  last_proposal_sent_at?: string;
  total_proposals_sent?: number;
  email_history_count?: number;
}

export interface ClientsResponse {
  clients: Client[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
  };
}

export interface Draft {
  draft_id: string;
  client_id: string;
  client_name: string;
  campaign: string;
  status: DraftStatus;
  created_at: string;
  subject: string;
  body: string;
  enrichment_summary?: string;
}

export interface DraftsResponse {
  drafts: Draft[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
  };
}

export interface EmailLog {
  email_id: string;
  sent_at: string;
  client_id: string;
  client_name: string;
  to_email: string;
  subject: string;
  campaign: string;
  status: EmailStatus;
  error?: string;
  message_id?: string;
}

export interface EmailsResponse {
  emails: EmailLog[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
  };
}

export interface DashboardStats {
  total_clients: number;
  new_clients_7d: number;
  proposals_sent_7d: number;
  pending_review_count: number;
  failed_sends_7d: number;
  latest_import?: ImportBatch;
  recent_activity: ActivityItem[];
}

export interface ActivityItem {
  activity_id: string;
  type: 'import' | 'enrichment' | 'draft' | 'send' | 'failed';
  description: string;
  timestamp: string;
}

export interface Enrichment {
  client_id: string;
  website_summary: string;
  key_points: string[];
  pages_visited: string[];
  last_enriched_at: string;
}

export interface EnrichmentResponse extends Enrichment {}

export interface ListParams {
  page?: number;
  page_size?: number;
  search?: string;
  filters?: Record<string, string | string[]>;
  sort?: string;
}
