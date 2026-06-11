const API =
  import.meta.env.VITE_API_URL ??
  'http://localhost:3000';

export async function createAudit(url: string) {
  const res = await fetch(`${API}/audit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url }),
  });

  return res.json();
}

export async function getAudit(id: string) {
  const res = await fetch(`${API}/audit/${id}`);
  return res.json();
}

export async function listAudits() {
  const res = await fetch(`${API}/audits`);
  return res.json();
}