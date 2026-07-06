import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Grid from '@mui/material/Grid';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AddIcon from '@mui/icons-material/Add';
import { getPagamentos, getAlunos, pagarMensalidade, gerarMensalidade } from '../../api/services';
import type { Pagamento, Aluno } from '../../types';
import { formatDate, statusConfig } from '../../utils';
import { LoadingState, ErrorState } from '../../components/common/States';
import { useSnackbar } from '../../components/common/SnackbarProvider';

type StatusFilter = 'TODOS' | 'PAGO' | 'PENDENTE' | 'VENCENDO' | 'ATRASADO';

const getStatus = (pago: boolean, data_vencimento: string): string => {
  if (pago) return 'PAGO';
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const venc = new Date(data_vencimento + 'T00:00:00');
  const diff = Math.floor((venc.getTime() - hoje.getTime()) / 86400000);
  if (diff < 0) return 'ATRASADO';
  if (diff <= 2) return 'VENCENDO';
  return 'PENDENTE';
};

const Pagamentos: React.FC = () => {
  const { showSnackbar } = useSnackbar();
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('TODOS');
  const [searchAluno, setSearchAluno] = useState('');
  const [gerarOpen, setGerarOpen] = useState(false);
  const [selectedAlunoId, setSelectedAlunoId] = useState<number | ''>('');
  const [pagarTarget, setPagarTarget] =
  useState<(Pagamento & {
      aluno?: Aluno;
      status?: string;
  }) | null>(null);

  const { data: pagamentos = [], isLoading: loadPag, isError: errPag, refetch } = useQuery({
    queryKey: ['pagamentos'],
    queryFn: getPagamentos,
  });

  const { data: alunos = [] } = useQuery({ queryKey: ['alunos'], queryFn: getAlunos });

  const alunoMap = useMemo(() => {
    const map: Record<number, Aluno> = {};
    alunos.forEach((a) => { map[a.id] = a; });
    return map;
  }, [alunos]);

  const { mutate: pagar, isPending: pagando } = useMutation({
    mutationFn: (termo: string) => pagarMensalidade(termo),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pagamentos'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      setPagarTarget(null);
      showSnackbar('Pagamento registrado com sucesso!');
    },
    onError: (e: Error) => showSnackbar(e.message, 'error'),
  });

  const { mutate: gerar, isPending: gerando } = useMutation({
    mutationFn: (alunoId: number) => {
      const aluno = alunos.find(a => a.id === alunoId);
      return gerarMensalidade(alunoId, aluno?.codigo || String(alunoId));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pagamentos'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      setGerarOpen(false);
      setSelectedAlunoId('');
      showSnackbar('Mensalidade gerada com sucesso!');
    },
    onError: (e: Error) => showSnackbar(e.message, 'error'),
  });

  const enriched = useMemo(() => {
    return pagamentos.map((p: Pagamento) => ({
      ...p,
      aluno: alunoMap[p.aluno_id],
      status: getStatus(p.pago, p.data_vencimento),
    }));
  }, [pagamentos, alunoMap]);

  const filtered = useMemo(() => {
    return enriched.filter((p) => {
      const matchStatus = statusFilter === 'TODOS' || p.status === statusFilter;
      const nomeAluno = p.aluno?.nome?.toLowerCase() || '';
      const codigoAluno = p.aluno?.codigo || '';
      const matchAluno = !searchAluno || nomeAluno.includes(searchAluno.toLowerCase()) || codigoAluno.includes(searchAluno);
      return matchStatus && matchAluno;
    });
  }, [enriched, statusFilter, searchAluno]);

  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  if (loadPag) return <LoadingState />;
  if (errPag) return <ErrorState onRetry={() => refetch()} />;

  return (
    <Box>
      {/* Filters */}
      <Grid container spacing={2} mb={2.5} alignItems="center">
        <Grid item xs={12} sm={5}>
          <TextField
            size="small" fullWidth
            placeholder="Filtrar por aluno (nome ou código)…"
            value={searchAluno}
            onChange={(e) => { setSearchAluno(e.target.value); setPage(0); }}
          />
        </Grid>
        <Grid item xs={12} sm={3}>
          <FormControl size="small" fullWidth>
            <InputLabel>Status</InputLabel>
            <Select value={statusFilter} label="Status" onChange={(e) => { setStatusFilter(e.target.value as StatusFilter); setPage(0); }}>
              <MenuItem value="TODOS">Todos</MenuItem>
              <MenuItem value="PAGO">Pago</MenuItem>
              <MenuItem value="PENDENTE">Pendente</MenuItem>
              <MenuItem value="VENCENDO">Vencendo</MenuItem>
              <MenuItem value="ATRASADO">Atrasado</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs="auto" sx={{ ml: 'auto' }}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setGerarOpen(true)}>
            Gerar Mensalidade
          </Button>
        </Grid>
      </Grid>

      <Card>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Aluno</TableCell>
                <TableCell>Competência</TableCell>
                <TableCell>Vencimento</TableCell>
                <TableCell>Pagamento</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                    <Typography color="text.secondary">Nenhum pagamento encontrado.</Typography>
                  </TableCell>
                </TableRow>
              ) : paginated.map((p) => {
                const cfg = statusConfig[p.status as keyof typeof statusConfig];
                return (
                  <TableRow key={p.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {p.aluno?.nome || `Aluno #${p.aluno_id}`}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        #{p.aluno?.codigo}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                        {p.competencia}
                      </Typography>
                    </TableCell>
                    <TableCell>{formatDate(p.data_vencimento)}</TableCell>
                    <TableCell>{formatDate(p.data_pagamento)}</TableCell>
                    <TableCell>
                      <Chip label={cfg?.label || p.status} color={cfg?.color || 'default'} size="small" />
                    </TableCell>
                    <TableCell align="right">
                      {!p.pago && (
                        <Tooltip title="Marcar como pago">
                          <Button
                            size="small"
                            variant="outlined"
                            color="success"
                            startIcon={<CheckCircleIcon />}
                            onClick={() => setPagarTarget(p)}
                          >
                            Pagar
                          </Button>
                        </Tooltip>
                      )}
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
          rowsPerPageOptions={[5, 10, 25, 50]}
          labelRowsPerPage="Linhas por página:"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
        />
      </Card>

      {/* Pagar confirm */}
      <Dialog open={!!pagarTarget} onClose={() => setPagarTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Confirmar Pagamento</DialogTitle>
        <DialogContent>
          <Typography>
              Confirmar pagamento do aluno{" "}
              <strong>{pagarTarget?.aluno?.nome}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setPagarTarget(null)} variant="outlined" disabled={pagando}>Cancelar</Button>
          <Button
            variant="contained"
            color="success"
            disabled={pagando}
            startIcon={pagando ? <CircularProgress size={16} color="inherit" /> : <CheckCircleIcon />}
            onClick={() => {
              if (!pagarTarget) return;

              pagar(
                  pagarTarget.aluno?.codigo ||
                  String(pagarTarget.aluno_id)
              );
          }}
          >
            Confirmar Pagamento
          </Button>
        </DialogActions>
      </Dialog>

      {/* Gerar Mensalidade */}
      <Dialog open={gerarOpen} onClose={() => setGerarOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Gerar Nova Mensalidade</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel>Selecionar Aluno</InputLabel>
            <Select
              value={selectedAlunoId}
              label="Selecionar Aluno"
              onChange={(e) => setSelectedAlunoId(e.target.value as number)}
            >
              {alunos.map((a) => (
                <MenuItem key={a.id} value={a.id}>
                  #{a.codigo} — {a.nome}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setGerarOpen(false)} variant="outlined" disabled={gerando}>Cancelar</Button>
          <Button
            variant="contained"
            disabled={!selectedAlunoId || gerando}
            startIcon={gerando ? <CircularProgress size={16} color="inherit" /> : <AddIcon />}
            onClick={() => selectedAlunoId && gerar(Number(selectedAlunoId))}
          >
            Gerar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Pagamentos;
