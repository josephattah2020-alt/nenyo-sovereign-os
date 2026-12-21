import React from 'react';
import { FileSpreadsheet, Printer } from 'lucide-react';
import { ProjectRecord } from '../../types/nenyo';

interface DonorReportExporterProps {
  projects: ProjectRecord[];
  territoryName?: string;
}

export const DonorReportExporter: React.FC<DonorReportExporterProps> = ({
  projects,
  territoryName = 'NENYO — Périmètre Global',
}) => {
  const exportExcelCsv = () => {
    const headers = ['Titre', 'Statut', 'Budget_Cible_XOF', 'Collecte_XOF', 'Avancement_Pct'];
    const rows = projects.map((p) => {
      const target = Number(p.targetAmount || 0);
      const raised = Number(p.mobilizedAmount || 0);
      const pct = target > 0 ? Math.round((raised / target) * 100) : 0;
      return [
        `"${String(p.title || '').replace(/"/g, '""')}"`,
        `"${String(p.stage || 'en_cours')}"`,
        target,
        raised,
        pct,
      ].join(';');
    });
    const csv = '\uFEFF' + [headers.join(';'), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nenyo-rapport-bailleurs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPrintablePdf = () => {
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) {
      window.print();
      return;
    }
    const rowsHtml = projects
      .map((p) => {
        const target = Number(p.targetAmount || 0);
        const raised = Number(p.mobilizedAmount || 0);
        const pct = target > 0 ? Math.round((raised / target) * 100) : 0;
        return `<tr><td>${p.title}</td><td>${p.stage || 'en_cours'}</td><td style="text-align:right">${target.toLocaleString('fr-FR')}</td><td style="text-align:right">${raised.toLocaleString('fr-FR')}</td><td style="text-align:right">${pct} %</td></tr>`;
      })
      .join('');
    win.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"/><title>Rapport Bailleurs NENYO</title>
      <style>body{font-family:Inter,Arial,sans-serif;padding:28px;color:#0f172a}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #cbd5e1;padding:8px;font-size:12px}th{background:#f1f5f9;text-align:left}.meta{color:#475569;font-size:12px}</style>
      </head><body>
      <h1>Rapport Exécutif Bailleurs — ${territoryName}</h1>
      <p class="meta">Généré le ${new Date().toLocaleString('fr-FR')} · Infrastructure NENYO · Propriété d'HorizonXpert</p>
      <table><thead><tr><th>Projet</th><th>Statut</th><th>Budget cible (XOF)</th><th>Collecté (XOF)</th><th>Avancement</th></tr></thead><tbody>${rowsHtml}</tbody></table>
      <script>window.onload=()=>window.print();</script></body></html>`);
    win.document.close();
  };

  return (
    <div className="v6-card" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div className="v6-kicker">RAPPORTS BAILLEURS &amp; OBSERVATOIRE</div>
          <h3 className="v6-h3" style={{ margin: '2px 0' }}>Exports Excel (CSV UTF-8) &amp; PDF imprimable</h3>
          <p className="v6-muted" style={{ fontSize: '0.74rem', margin: 0 }}>
            {projects.length} projet(s) consolidé(s) · Zéro API payante requise · Compatible Excel &amp; LibreOffice.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="v6-btn-ghost" onClick={exportExcelCsv} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', padding: '7px 12px', border: '1px solid #059669', color: '#047857' }}>
            <FileSpreadsheet size={14} /> Exporter Excel (.csv)
          </button>
          <button type="button" className="v6-btn-primary" onClick={exportPrintablePdf} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', padding: '7px 12px' }}>
            <Printer size={14} /> Générer PDF bailleurs
          </button>
        </div>
      </div>
    </div>
  );
};
