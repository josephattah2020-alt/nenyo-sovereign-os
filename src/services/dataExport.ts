// Utilitaire réutilisable d'export audit (CSV / JSON) — NENYO v29.2.0

function escapeCsvCell(value: unknown): string {
  const s = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r;]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function triggerDownload(content: string, filename: string, mimeType: string): void {
  if (typeof document === 'undefined' || typeof Blob === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportRowsToJson(rows: Record<string, unknown>[], filename: string): void {
  const payload = JSON.stringify(
    {
      exported_at: new Date().toISOString(),
      count: rows.length,
      rows,
    },
    null,
    2
  );
  triggerDownload(payload, filename.endsWith('.json') ? filename : `${filename}.json`, 'application/json;charset=utf-8');
}

export function exportRowsToCsv(rows: Record<string, unknown>[], filename: string): void {
  if (!rows.length) {
    triggerDownload('', filename.endsWith('.csv') ? filename : `${filename}.csv`, 'text/csv;charset=utf-8');
    return;
  }
  const headers = Array.from(
    rows.reduce<Set<string>>((set, row) => {
      Object.keys(row).forEach((k) => set.add(k));
      return set;
    }, new Set<string>())
  );
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => headers.map((h) => escapeCsvCell(row[h])).join(',')),
  ];
  triggerDownload(
    `\uFEFF${lines.join('\r\n')}`,
    filename.endsWith('.csv') ? filename : `${filename}.csv`,
    'text/csv;charset=utf-8'
  );
}
