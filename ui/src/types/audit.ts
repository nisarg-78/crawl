export interface AuditSummary {
  missing_titles: number;
  multiple_h1: number;
  noindex_pages: number;
  non_200_pages: number;
}

export interface AuditPage {
  url: string;
  status_code: number;
  issues: string[];

  metrics: {
    title_length: number;
    meta_description_length: number;
    h1_count: number;
    page_size_kb: number;
    internal_link_count: number;
  };
}

export interface AuditResult {
  audit_id: string;
  status: string;
  url?: string;
  summary?: AuditSummary;
  pages?: AuditPage[];
}

export interface AuditListItem {
  id: string;
  url: string;
  status: string;
}