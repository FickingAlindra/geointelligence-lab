import { create } from 'zustand';
import type { FeatureCollection } from 'geojson';
import type { ParsedUploadResult } from '@/utils/fileParsers';

export interface AnalysisReportRecord {
  id: string;
  title: string;
  module: 'Urban Intelligence' | 'Plantation Intelligence' | 'Land Intelligence' | 'Custom Spatial';
  createdAt: string;
  studyArea: string;
  inputDatasets: string[];
  dataSources: string[];
  observationPeriod: string;
  spatialResolution: string;
  crs: string;
  methodology: string;
  parameters: Record<string, string | number>;
  statistics: { label: string; value: string }[];
  chartData?: { name: string; value: number }[];
  resultGeoJSON?: FeatureCollection;
  interpretation: string;
  limitations: string[];
  references: string[];
}

interface AnalysisStoreState {
  uploads: ParsedUploadResult[];
  reports: AnalysisReportRecord[];
  activeReportId: string | null;

  addUpload: (upload: ParsedUploadResult) => void;
  updateUploadCRS: (fileName: string, crs: string) => void;
  addReport: (report: AnalysisReportRecord) => void;
  setActiveReportId: (id: string | null) => void;
}

export const useAnalysisStore = create<AnalysisStoreState>((set) => ({
  uploads: [],
  reports: [],
  activeReportId: null,

  addUpload: (upload) =>
    set((state) => ({
      uploads: [upload, ...state.uploads.filter((u) => u.fileName !== upload.fileName)],
    })),

  updateUploadCRS: (fileName, crs) =>
    set((state) => ({
      uploads: state.uploads.map((u) =>
        u.fileName === fileName ? { ...u, crs, crsKnown: true } : u
      ),
    })),

  addReport: (report) =>
    set((state) => ({
      reports: [report, ...state.reports],
      activeReportId: report.id,
    })),

  setActiveReportId: (activeReportId) => set({ activeReportId }),
}));
