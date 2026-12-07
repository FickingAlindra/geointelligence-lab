import { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, MapPin, X } from 'lucide-react';
import { ALL_ADMIN_REGIONS } from '@/data/indonesiaAdmin';
import { useMapStore } from '@/stores/mapStore';
import type { AdminRegionEntry } from '@/types/geo';

function parseCoordinateQuery(raw: string): [number, number] | null {
  const cleaned = raw.trim().replace(/;/g, ',');
  const match = cleaned.match(
    /^(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)$/
  );
  if (!match) return null;
  const first = Number(match[1]);
  const second = Number(match[2]);
  if (Number.isNaN(first) || Number.isNaN(second)) return null;

  if (first >= -90 && first <= 90 && second >= -180 && second <= 180) {
    if (first > 90 && second >= -15 && second <= 15) {
      return [first, second];
    }
    return [second, first];
  }
  return null;
}

export function RegionSearchBar() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const flyTo = useMapStore((s) => s.flyTo);
  const setSelectedRegion = useMapStore((s) => s.setSelectedRegion);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const parsedCoord = useMemo(() => parseCoordinateQuery(query), [query]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_ADMIN_REGIONS.slice(0, 8);
    return ALL_ADMIN_REGIONS.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        (r.parentName && r.parentName.toLowerCase().includes(q))
    ).slice(0, 10);
  }, [query]);

  const ensureExploreRoute = () => {
    if (location.pathname !== '/explore') {
      navigate('/explore');
    }
  };

  const handleSelectRegion = (region: AdminRegionEntry) => {
    ensureExploreRoute();
    setSelectedRegion(region);
    flyTo({ bbox: region.bbox, center: region.center, zoom: region.zoom });
    setQuery(region.name);
    setOpen(false);
  };

  const handleSelectCoordinate = (lngLat: [number, number]) => {
    ensureExploreRoute();
    setSelectedRegion(null);
    flyTo({ center: lngLat, zoom: 12 });
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-44 sm:w-60 md:w-68">
      <div className="flex items-center bg-slate-100/90 border border-slate-200 rounded-lg px-2.5 py-1.5 focus-within:bg-white focus-within:border-teal-600 transition-colors">
        <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-2" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              if (parsedCoord) {
                handleSelectCoordinate(parsedCoord);
              } else if (matches.length > 0) {
                handleSelectRegion(matches[0]);
              }
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          placeholder="Cari wilayah / lat, lon"
          className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
          aria-label="Cari wilayah atau koordinat"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(true);
            }}
            className="text-slate-400 hover:text-slate-700 ml-1"
            aria-label="Bersihkan pencarian"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute right-0 mt-1.5 w-full min-w-[260px] bg-white text-slate-900 border border-slate-200 rounded-xl shadow-xl max-h-72 overflow-y-auto geo-scroll z-50">
          {parsedCoord && (
            <button
              type="button"
              onClick={() => handleSelectCoordinate(parsedCoord)}
              className="w-full text-left px-3 py-2 border-b border-slate-100 bg-teal-50/70 hover:bg-teal-50 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-teal-600" />
                <span className="font-mono-geo text-xs text-slate-900">
                  {parsedCoord[1].toFixed(5)}, {parsedCoord[0].toFixed(5)}
                </span>
              </div>
              <span className="text-[11px] font-medium text-teal-700">Koordinat</span>
            </button>
          )}

          {matches.length === 0 && !parsedCoord ? (
            <div className="px-3 py-3 text-xs text-slate-500">
              Tidak ditemukan. Contoh: <span className="font-mono-geo">-6.2088, 106.8456</span>
            </div>
          ) : (
            <div className="py-1">
              {matches.map((region) => (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => handleSelectRegion(region)}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-900 truncate">
                      {region.name}
                    </div>
                    {region.parentName && (
                      <div className="text-[11px] text-slate-500 truncate">
                        {region.parentName}
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 shrink-0">
                    {region.level === 'province'
                      ? 'Prov'
                      : region.level === 'regency'
                        ? 'Kab/Kota'
                        : 'Kec'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
