import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ExplorePage } from '@/features/explore/ExplorePage';
import { AnalyzePage } from '@/features/analyze/AnalyzePage';
import { ComparePage } from '@/features/compare/ComparePage';
import { DataCatalogPage } from '@/features/data/DataCatalogPage';
import { UploadPage } from '@/features/upload/UploadPage';
import { ReportPage } from '@/features/reports/ReportPage';
import { DocumentationPage } from '@/features/docs/DocumentationPage';
import { GuidePage } from '@/features/guide/GuidePage';
import { HomePage } from '@/features/home/HomePage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'explore',
        element: <ExplorePage />,
      },
      {
        path: 'analyze',
        element: <AnalyzePage />,
      },
      {
        path: 'compare',
        element: <ComparePage />,
      },
      {
        path: 'data',
        element: <DataCatalogPage />,
      },
      {
        path: 'upload',
        element: <UploadPage />,
      },
      {
        path: 'report',
        element: <ReportPage />,
      },
      {
        path: 'docs',
        element: <DocumentationPage />,
      },
      {
        path: 'panduan',
        element: <GuidePage />,
      },
    ],
  },
]);
