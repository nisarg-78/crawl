import { useEffect, useState } from 'react';

import AuditForm from './components/AuditForm';
import AuditList from './components/AuditList';
import AuditSummary from './components/AuditSummary';
import AuditPagesTable from './components/AuditPagesTable';

import {
  createAudit,
  getAudit,
  listAudits,
} from './api/auditApi';

function App() {
  const [audits, setAudits] = useState<any[]>([]);
  const [selectedAuditId, setSelectedAuditId] = useState('');
  const [audit, setAudit] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function loadAudits() {
    const result = await listAudits();
    setAudits(result.items || result);
  }

  async function runAudit(url: string) {
    setLoading(true);

    try {
      const result = await createAudit(url);

      setSelectedAuditId(result.audit_id);
      await loadAudits();
    } finally {
      setLoading(false);
    }
  }

  async function loadAudit(id: string) {
    const result = await getAudit(id);
    setAudit(result);
  }

  useEffect(() => {
    loadAudits();
  }, []);

  useEffect(() => {
    if (!selectedAuditId) {
      return;
    }

    loadAudit(selectedAuditId);

    const timer = setInterval(() => {
      loadAudit(selectedAuditId);
    }, 3000);

    return () => clearInterval(timer);
  }, [selectedAuditId]);

  return (
    <div className="container-fluid p-3">
      <AuditForm
        loading={loading}
        onSubmit={runAudit}
      />

      <div className="row">
        <div className="col-3">
          <AuditList
            audits={audits}
            selected={selectedAuditId}
            onSelect={setSelectedAuditId}
          />
        </div>

        <div className="col-9">
          {!audit && (
            <div className="alert alert-secondary">
              Select an audit
            </div>
          )}

          {audit?.status === 'running' && (
            <div className="alert alert-info">
              Audit running...
            </div>
          )}

          {audit?.summary && (
            <>
              <AuditSummary audit={audit} />

              <div className="mb-3">
                <strong>Total Pages:</strong>{' '}
                {audit.pages?.length ?? 0}
              </div>

              <AuditPagesTable
                pages={audit.pages || []}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;