export type AuditStatus =
  | 'PENDING'
  | 'RUNNING'
  | 'COMPLETED'
  | 'FAILED';

export interface CreateAuditDto {
  url: string;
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