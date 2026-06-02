import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import TableSortLabel from '@mui/material/TableSortLabel';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import DownloadIcon from '@mui/icons-material/Download';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { getRelatorio } from '../../api/services';
import type { RelatorioAluno } from '../../types';
import { statusConfig } from '../../utils';
import { LoadingState, ErrorState } from '../../components/common/States';

type SortField = 'codigo' | 'nome' | 'competencia' | 'status';
type SortDir = 'asc' | 'desc';

const Relatorios: React.FC = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('TODOS');
  const [sortField, setSortField] = useState<SortField>('nome');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { data: relatorio = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['relatorio'],
    queryFn: getRelatorio,
  });

  const filtered = useMemo(() => {
    return relatorio
      .filter((r: RelatorioAluno) => {
        const matchStatus = statusFilter === 'TODOS' || r.status === statusFilter;
        const matchSearch = !search ||
          r.nome.toLowerCase().includes(search.toLowerCase()) ||
          r.codigo.includes(search) ||
          r.competencia.includes(search);
        return matchStatus && matchSearch;
      })
      .sort((a, b) => {
        const av = a[sortField];
        const bv = b[sortField];
        const cmp = av.localeCompare(bv);
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [relatorio, search, statusFilter, sortField, sortDir]);

  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleSort = (field: SortField) => {
    if (field === sortField) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
    setPage(0);
  };

  const exportExcel = async () => {
    const XLSX = await import('xlsx');
    const ws = XLSX.utils.json_to_sheet(filtered.map(r => ({
      Código: r.codigo,
      Nome: r.nome,
      Competência: r.competencia,
      Status: r.status,
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Relatório');
    XLSX.writeFile(wb, 'relatorio_academia.xlsx');
  };

  const exportPdf = async () => {
    const { default: jsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Relatório de Alunos — AcademiaPRO', 14, 18);
    doc.setFontSize(10);
    doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, 14, 26);
    autoTable(doc, {
      startY: 32,
      head: [['Código', 'Nome', 'Competência', 'Status']],
      body: filtered.map(r => [r.codigo, r.nome, r.competencia, r.status]),
      headStyles: { fillColor: [30, 58, 95], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });
    doc.save('relatorio_academia.pdf');
  };

  // Status summary
  const summary = useMemo(() => {
    const counts: Record<string, number> = { PAGO: 0, PENDENTE: 0, VENCENDO: 0, ATRASADO: 0 };
    relatorio.forEach(r => { if (r.status in counts) counts[r.status]++; });
    return counts;
  }, [relatorio]);

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;

  return (
    <Box>
      {/* Summary badges */}
      <Grid container spacing={2} mb={2.5}>
        {(Object.entries(statusConfig) as [string, { label: string; color: string }][]).map(([key, cfg]) => (
          <Grid item xs={6} sm={3} key={key}>
            <Card sx={{ p: 2, textAlign: 'center', cursor: 'pointer', border: statusFilter === key ? '2px solid' : '2px solid transparent', borderColor: statusFilter === key ? 'primary.main' : 'transparent' }}
              onClick={() => { setStatusFilter(statusFilter === key ? 'TODOS' : key); setPage(0); }}>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>{summary[key] || 0}</Typography>
              <Chip label={cfg.label} color={cfg.color as 'success' | 'warning' | 'error' | 'default'} size="small" sx={{ mt: 0.5 }} />
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Filters & Export */}
      <Box display="flex" gap={2} mb={2} flexWrap="wrap" alignItems="center">
        <TextField
          size="small"
          placeholder="Buscar por nome, código ou competência…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          sx={{ flex: 1, minWidth: 240 }}
        />
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Status</InputLabel>
          <Select value={statusFilter} label="Status" onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}>
            <MenuItem value="TODOS">Todos</MenuItem>
            <MenuItem value="PAGO">Pago</MenuItem>
            <MenuItem value="PENDENTE">Pendente</MenuItem>
            <MenuItem value="VENCENDO">Vencendo</MenuItem>
            <MenuItem value="ATRASADO">Atrasado</MenuItem>
          </Select>
        </FormControl>
        <ButtonGroup variant="outlined" size="small">
          <Button startIcon={<DownloadIcon />} onClick={exportExcel}>Excel</Button>
          <Button startIcon={<PictureAsPdfIcon />} onClick={exportPdf}>PDF</Button>
        </ButtonGroup>
      </Box>

      <Card>
        <Box px={2.5} py={1.5} display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="body2" color="text.secondary">
            {filtered.length} registro{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
          </Typography>
        </Box>
        <Divider />
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                {(['codigo', 'nome', 'competencia', 'status'] as SortField[]).map(field => (
                  <TableCell key={field}>
                    <TableSortLabel
                      active={sortField === field}
                      direction={sortField === field ? sortDir : 'asc'}
                      onClick={() => handleSort(field)}
                    >
                      {{ codigo: 'Código', nome: 'Nome', competencia: 'Competência', status: 'Status' }[field]}
                    </TableSortLabel>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 5 }}>
                    <Typography color="text.secondary">Nenhum registro encontrado.</Typography>
                  </TableCell>
                </TableRow>
              ) : paginated.map((r, idx) => {
                const cfg = statusConfig[r.status as keyof typeof statusConfig];
                return (
                  <TableRow key={idx} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main', fontFamily: 'monospace' }}>
                        #{r.codigo}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{r.nome}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{r.competencia}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={cfg?.label || r.status} color={cfg?.color || 'default'} size="small" />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={filtered.length}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(0); }}
          rowsPerPageOptions={[5, 10, 25, 50, 100]}
          labelRowsPerPage="Linhas por página:"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
        />
      </Card>
    </Box>
  );
};

export default Relatorios;
