import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import theme from './theme';
import Layout from './components/layout/Layout';
import { SnackbarProvider } from './components/common/SnackbarProvider';
import { LoadingState } from './components/common/States';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Alunos = lazy(() => import('./pages/Alunos'));
const Pagamentos = lazy(() => import('./pages/Pagamentos'));
const Relatorios = lazy(() => import('./pages/Relatorios'));
const Estoque = lazy(() => import('./pages/Estoque'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30000 },
  },
});

const App: React.FC = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarProvider>
        <BrowserRouter>
          <Layout>
            <Suspense fallback={<LoadingState />}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/alunos" element={<Alunos />} />
                <Route path="/pagamentos" element={<Pagamentos />} />
                <Route path="/relatorios" element={<Relatorios />} />
                <Route path="/estoque" element={<Estoque />} />
              </Routes>
            </Suspense>
          </Layout>
        </BrowserRouter>
      </SnackbarProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
