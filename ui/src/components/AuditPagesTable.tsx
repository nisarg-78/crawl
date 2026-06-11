import { useState } from 'react';
import type { AuditPage } from '../types/audit';

interface Props {
  pages: AuditPage[];
}

export default function AuditPagesTable({
  pages,
}: Props) {
  const [open, setOpen] =
    useState<string>('');

  const severity = (
    issues: string[],
  ) => {
    if (issues.length >= 5)
      return 'danger';

    if (issues.length >= 2)
      return 'warning';

    return 'success';
  };

  return (
    <table className="table">
      <thead>
        <tr>
          <th>URL</th>
          <th>Status</th>
          <th>Issues</th>
        </tr>
      </thead>

      <tbody>
        {pages.map((page) => (
          <>
            <tr
              key={page.url}
              style={{
                cursor: 'pointer',
              }}
              onClick={() =>
                setOpen(
                  open === page.url
                    ? ''
                    : page.url,
                )
              }
            >
              <td>{page.url}</td>

              <td>
                {page.status_code}
              </td>

              <td>
                <span
                  className={`badge bg-${severity(
                    page.issues,
                  )}`}
                >
                  {page.issues.length}
                </span>
              </td>
            </tr>

            {open === page.url && (
              <tr>
                <td colSpan={3}>
                  <div>
                    <strong>
                      Issues
                    </strong>

                    <ul>
                      {page.issues.map(
                        (issue) => (
                          <li key={issue}>
                            {issue.replaceAll('_', ' ')}
                          </li>
                        ),
                      )}
                    </ul>

                    {MetricsTable(page)}
                  </div>
                </td>
              </tr>
            )}
          </>
        ))}
      </tbody>
    </table>
  );
}

const MetricsTable = ({
  metrics,
}: {
  metrics: AuditPage['metrics'];
}) => {
  return (
    <pre>
      <table className="table table-sm w-auto">
        <tbody>
          {Object.entries(metrics).map(
            ([key, value]) => (
              <tr key={key}>
                <td>{key.replaceAll('_', ' ')}</td>

                <td>{value}</td>
              </tr>
            ),
          )}
        </tbody>
      </table>
    </pre>
  );
};