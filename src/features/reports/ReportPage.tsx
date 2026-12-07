import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Download, FileText, ArrowRight } from 'lucide-react';
import { useAnalysisStore } from '@/stores/analysisStore';

export function ReportPage() {
  const reports = useAnalysisStore((s) => s.reports);
  const activeReportId = useAnalysisStore((s) => s.activeReportId);
  const setActiveReportId = useAnalysisStore((s) => s.setActiveReportId);

  const activeReport = useMemo(
    () => reports.find((r) => r.id === activeReportId) ?? reports[0] ?? null,
    [reports, activeReportId]
  );

  const handleExportCSV = () => {
    if (!activeReport) return;
    const rows = [
      ['Metric', 'Value'],
      ['Title', activeReport.title],
      ['Module', activeReport.module],
      ['Study Area', activeReport.studyArea],
      ['CRS', activeReport.crs],
      ...activeReport.statistics.map((s) => [s.label, s.value]),
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeReport.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportGeoJSON = () => {
    if (!activeReport?.resultGeoJSON) return;
    const blob = new Blob([JSON.stringify(activeReport.resultGeoJSON, null, 2)], {
      type: 'application/geo+json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeReport.id}.geojson`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    if (!activeReport) return;
    const doc = new jsPDF();
    let y = 16;

    doc.setFontSize(14);
    doc.text(activeReport.title, 14, y);
    y += 7;
    doc.setFontSize(9);
    doc.text(`Geointelligence Lab · ${activeReport.module} · ${activeReport.createdAt}`, 14, y);
    y += 8;

    const lines = [
      `Wilayah Studi: ${activeReport.studyArea}`,
      `CRS: ${activeReport.crs}`,
      `Resolusi: ${activeReport.spatialResolution}`,
      `Metodologi: ${activeReport.methodology}`,
      '',
      'Statistik:',
      ...activeReport.statistics.map((s) => `- ${s.label}: ${s.value}`),
      '',
      `Interpretasi: ${activeReport.interpretation}`,
      '',
      'Keterbatasan:',
      ...activeReport.limitations.map((l) => `- ${l}`),
    ];

    doc.setFontSize(10);
    for (const line of lines) {
      const wrapped = doc.splitTextToSize(line, 180) as string[];
      doc.text(wrapped, 14, y);
      y += wrapped.length * 5.2;
      if (y > 275) {
        doc.addPage();
        y = 16;
      }
    }

    doc.save(`${activeReport.id}.pdf`);
  };

  if (!activeReport) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md text-center space-y-3 bg-white border border-slate-200 rounded-xl p-6">
          <FileText className="w-8 h-8 text-teal-600 mx-auto" />
          <h1 className="text-base font-semibold text-slate-900">
            Belum Ada Laporan Analisis
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            Jalankan analisis di menu Analisis lalu klik <strong>Buat Laporan</strong> untuk
            menyusun laporan terstruktur dan mengekspornya ke CSV, GeoJSON, atau PDF.
          </p>
          <Link
            to="/analyze"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-800"
          >
            <span>Buka Analisis</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto geo-scroll bg-slate-50 p-6 md:p-8">
      <div className="max-w-4xl mx-auto space-y-5">
        {reports.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {reports.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveReportId(r.id)}
                className={`px-3 py-1.5 rounded-lg text-xs border ${
                  r.id === activeReport.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {r.title}
              </button>
            ))}
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700">
                {activeReport.module}
              </span>
              <h1 className="text-lg font-semibold text-slate-900 mt-2">
                {activeReport.title}
              </h1>
              <div className="font-mono-geo text-[11px] text-slate-400 mt-0.5">
                {activeReport.createdAt}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportCSV}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>
              {activeReport.resultGeoJSON && (
                <button
                  type="button"
                  onClick={handleExportGeoJSON}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>GeoJSON</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleExportPDF}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-800"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <div className="text-slate-400 text-[11px]">Wilayah Studi</div>
              <div className="text-slate-900 font-medium mt-0.5">{activeReport.studyArea}</div>
            </div>
            <div>
              <div className="text-slate-400 text-[11px]">CRS &amp; Resolusi</div>
              <div className="font-mono-geo text-slate-900 mt-0.5">
                {activeReport.crs} · {activeReport.spatialResolution}
              </div>
            </div>
            <div className="sm:col-span-2">
              <div className="text-slate-400 text-[11px]">Metodologi</div>
              <div className="text-slate-700 mt-0.5 leading-relaxed">{activeReport.methodology}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {activeReport.statistics.map((s) => (
              <div key={s.label} className="bg-slate-50 border border-slate-200/80 rounded-lg p-3">
                <div className="text-[11px] text-slate-500">{s.label}</div>
                <div className="font-mono-geo text-sm font-semibold text-slate-900 mt-0.5">
                  {s.value}
                </div>
              </div>
            ))}
          </div>

          {activeReport.chartData && activeReport.chartData.length > 0 && (
            <div className="h-64 border border-slate-200/80 rounded-lg p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activeReport.chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#0D9488" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="space-y-2 border-t border-slate-100 pt-4 text-xs">
            <div className="font-semibold text-slate-900">Interpretasi</div>
            <p className="text-slate-600 leading-relaxed">{activeReport.interpretation}</p>
          </div>

          <div className="space-y-1.5 bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 text-xs">
            <div className="font-semibold text-slate-900">Keterbatasan &amp; Referensi</div>
            {activeReport.limitations.map((l) => (
              <div key={l} className="text-slate-600">• {l}</div>
            ))}
            <div className="text-[11px] text-slate-400 pt-1">
              Referensi: {activeReport.references.join(' · ')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
