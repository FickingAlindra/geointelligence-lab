import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  X,
  Search,
  Layers,
  Ruler,
  MousePointerClick,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';

interface TutorialModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const STEPS = [
  {
    title: 'Cari Wilayah atau Koordinat',
    icon: Search,
    summary:
      'Gunakan kolom pencarian di kanan atas untuk langsung menuju provinsi, kabupaten/kota, atau koordinat tertentu.',
    tips: [
      'Ketik nama wilayah, misalnya "Sleman", "Bandung", atau "Papua".',
      'Atau masukkan koordinat WGS 84, misalnya -6.2088, 106.8456 lalu tekan Enter.',
    ],
  },
  {
    title: 'Kelola Layer & Basemap',
    icon: Layers,
    summary:
      'Atur visibilitas, transparansi, dan urutan layer di panel kiri. Ganti peta dasar lewat tombol Basemap di sudut kiri atas peta.',
    tips: [
      'Tersedia pilihan Light, Streets, Topo, dan Satellite.',
      'Gunakan tombol tutup/buka panel di sisi bawah peta untuk memperluas area kerja.',
    ],
  },
  {
    title: 'Ukur Jarak & Luas Geodesik',
    icon: Ruler,
    summary:
      'Aktifkan alat Jarak atau Luas pada toolbar mengambang di peta, lalu klik beberapa titik untuk membentuk garis atau poligon.',
    tips: [
      'Dihitung di permukaan bola bumi (haversine), bukan di bidang datar proyeksi peta.',
      'Catat hasilnya dulu: tombol Selesai menutup mode ukur sekaligus menghapus hasil. Ikon tempat sampah mengulang dari awal.',
    ],
  },
  {
    title: 'Inspeksi Fitur & Metadata Dataset',
    icon: MousePointerClick,
    summary:
      'Klik titik atau objek vektor di peta untuk membaca atributnya pada panel kanan, atau buka tab Metadata untuk memeriksa sumber & lisensi.',
    tips: [
      'Buka menu Katalog di navigasi atas untuk menjelajahi seluruh katalog dataset nasional & global.',
      'Setiap dataset mencantumkan resolusi, CRS, serta batasan penggunaannya.',
    ],
  },
];

export function TutorialModal({ open, onOpenChange }: TutorialModalProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const current = STEPS[stepIndex];
  const Icon = current.icon;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-w-lg bg-white border border-slate-200 rounded-xl shadow-2xl z-50 overflow-hidden focus:outline-none">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-600" />
              <Dialog.Title className="text-sm font-semibold text-slate-900">
                Panduan Penggunaan WebGIS
              </Dialog.Title>
            </div>
            <Dialog.Close className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors">
              <X className="w-4 h-4" />
            </Dialog.Close>
          </div>

          <div className="p-5">
            {/* Step progress pills */}
            <div className="flex items-center gap-1.5 mb-5">
              {STEPS.map((s, idx) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setStepIndex(idx)}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    idx === stepIndex
                      ? 'bg-teal-600'
                      : idx < stepIndex
                        ? 'bg-teal-200'
                        : 'bg-slate-200'
                  }`}
                  aria-label={`Langkah ${idx + 1}: ${s.title}`}
                />
              ))}
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="space-y-2">
                <div className="text-[11px] font-medium text-teal-700">
                  Langkah {stepIndex + 1} dari {STEPS.length}
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  {current.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {current.summary}
                </p>
              </div>
            </div>

            <div className="mt-4 bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 space-y-2">
              {current.tips.map((tip) => (
                <div key={tip} className="flex items-start gap-2 text-xs text-slate-700">
                  <span className="text-teal-600 font-bold mt-0.5">•</span>
                  <span className="leading-relaxed">{tip}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between px-5 py-3 bg-slate-50 border-t border-slate-100">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-200/60 disabled:opacity-35 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>

            {stepIndex < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.min(STEPS.length - 1, i + 1))}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors"
              >
                <span>Lanjut</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <Dialog.Close className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg text-xs font-medium bg-teal-600 text-white hover:bg-teal-700 transition-colors">
                Mulai Eksplorasi
              </Dialog.Close>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
