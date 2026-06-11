import type { AuditResult } from "../types/audit";

interface Props {
  audit: AuditResult;
}

export default function AuditSummary({
  audit,
}: Props) {
  if (!audit.summary) return null;

  return (
    <div className="row mb-4">
      <div className="col">
        <div className="card">
          <div className="card-body">
            Missing Titles

            <h3>
              {audit.summary.missing_titles}
            </h3>
          </div>
        </div>
      </div>

      <div className="col">
        <div className="card">
          <div className="card-body">
            Multiple H1

            <h3>
              {audit.summary.multiple_h1}
            </h3>
          </div>
        </div>
      </div>

      <div className="col">
        <div className="card">
          <div className="card-body">
            Noindex

            <h3>
              {audit.summary.noindex_pages}
            </h3>
          </div>
        </div>
      </div>

      <div className="col">
        <div className="card">
          <div className="card-body">
            Non 200

            <h3>
              {audit.summary.non_200_pages}
            </h3>
          </div>
        </div>
      </div>
    </div>
  );
}