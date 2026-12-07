import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

interface PhaseStatusViewProps {
  moduleName: string;
  phaseLabel: string;
  description: string;
  plannedCapabilities: string[];
}

export function PhaseStatusView({
  moduleName,
  phaseLabel,
  description,
  plannedCapabilities,
}: PhaseStatusViewProps) {
  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-6 md:p-10">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-6 items-start">
        <div className="md:col-span-3 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono-geo text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200/70">
              {phaseLabel}
            </span>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Peta</span>
            </Link>
          </div>

          <h1 className="text-lg font-semibold text-slate-900">{moduleName}</h1>
          <p className="text-xs text-slate-600 leading-relaxed">{description}</p>

          <div className="pt-2 space-y-2">
            {plannedCapabilities.map((item) => (
              <div
                key={item}
                className="flex items-start gap-2.5 text-xs text-slate-700 bg-slate-50 border border-slate-200/60 rounded-lg px-3 py-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-teal-600 mt-1.5 shrink-0" />
                <span className="leading-relaxed">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <h2 className="text-sm font-semibold text-slate-900">
            Fitur Aktif Saat Ini
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Gunakan modul <strong>Explore</strong> untuk navigasi 38 provinsi, pencarian
            koordinat, manajemen layer, pengukuran jarak/luas geodesik, dan inspeksi
            atribut fitur.
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center justify-center w-full px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors"
          >
            Buka Explore Workspace
          </Link>
        </div>
      </div>
    </div>
  );
}
