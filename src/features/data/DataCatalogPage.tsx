import { useState, useMemo } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { DATASET_CATALOG } from '@/data/catalog';
import type { DatasetCategory } from '@/types/geo';

const CATEGORIES: { value: DatasetCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'administrative', label: 'Administrasi' },
  { value: 'imagery', label: 'Citra' },
  { value: 'landcover', label: 'Tutupan Lahan' },
  { value: 'terrain', label: 'DEM' },
  { value: 'infrastructure', label: 'Infrastruktur' },
  { value: 'population', label: 'Populasi' },
];

export function DataCatalogPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<DatasetCategory | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DATASET_CATALOG.filter((ds) => {
      const matchCat = category === 'all' || ds.category === category;
      const matchText =
        !q ||
        ds.name.toLowerCase().includes(q) ||
        ds.provider.toLowerCase().includes(q);
      return matchCat && matchText;
    });
  }, [query, category]);

  return (
    <div className="flex-1 overflow-y-auto geo-scroll bg-slate-50 p-6 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Katalog Dataset</h1>
            <p className="text-xs text-slate-500 mt-1">
              Sumber data nasional &amp; global terverifikasi beserta metadata dan lisensinya.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari dataset..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategory(cat.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                category === cat.value
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((ds) => (
            <article
              key={ds.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-900 leading-snug">
                    {ds.name}
                  </h2>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 shrink-0">
                    {ds.dataType === 'Metadata / Catalog' ? 'STAC' : ds.dataType}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {ds.description}
                </p>

                <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-100 text-[11px]">
                  <div>
                    <span className="text-slate-400">Resolusi: </span>
                    <span className="font-mono-geo text-slate-800">{ds.resolution}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">CRS: </span>
                    <span className="font-mono-geo text-slate-800">{ds.crs}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 text-[11px]">
                <span className="text-slate-400 truncate max-w-[72%]">
                  {ds.license}
                </span>
                {ds.endpoint.startsWith('http') && (
                  <a
                    href={ds.endpoint}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-teal-700 hover:underline shrink-0"
                  >
                    <span>Sumber</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
