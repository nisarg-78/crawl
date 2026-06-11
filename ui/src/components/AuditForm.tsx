import { useState } from 'react';

interface Props {
  loading: boolean;
  onSubmit: (url: string) => void;
}

export default function AuditForm({
  loading,
  onSubmit,
}: Props) {
  const [url, setUrl] = useState('');

  const submit = () => {
    try {
      new URL(url);
      onSubmit(url);
    } catch {
      alert('Invalid URL');
    }
  };

  return (
    <div className="card mb-3">
      <div className="card-body d-flex gap-2">
        <input
          className="form-control"
          placeholder="https://example.com"
          value={url}
          onChange={(e) =>
            setUrl(e.target.value)
          }
        />

        <button
          className="btn btn-primary"
          disabled={loading}
          onClick={submit}
        >
          {loading ? 'Starting...' : 'Run Audit'}
        </button>
      </div>
    </div>
  );
}