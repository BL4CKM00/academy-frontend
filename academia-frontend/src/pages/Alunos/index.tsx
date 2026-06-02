import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import InputAdornment from '@mui/material/InputAdornment';
import Typography from '@mui/material/Typography';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { getAlunos, buscarAlunos, criarAluno, atualizarAluno, deletarAluno } from '../../api/services';
import type { Aluno, AlunoCreate } from '../../types';
import { formatCurrency, formatDate, formatCPF, formatTelefone, planoLabels } from '../../utils';
import { LoadingState, ErrorState } from '../../components/common/States';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AlunoFormDialog from './AlunoFormDialog';
import { useSnackbar } from '../../components/common/SnackbarProvider';

const planoBadgeColors: Record<string, 'default' | 'primary' | 'secondary' | 'info' | 'success'> = {
  DIARIO: 'default', MENSAL: 'primary', TRIMESTRAL: 'info', SEMESTRAL: 'success', ANUAL: 'secondary',
};

const Alunos: React.FC = () => {
  const { showSnackbar } = useSnackbar();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [formOpen, setFormOpen] = useState(false);
  const [editAluno, setEditAluno] = useState<Aluno | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Aluno | null>(null);

  const { data: alunos = [], isLoading, isError, refetch } = useQuery({
    queryKey: search ? ['alunos', 'busca', search] : ['alunos'],
    queryFn: () => search ? buscarAlunos(search) : getAlunos(),
  });

  const { mutate: criar, isPending: criando } = useMutation({
    mutationFn: criarAluno,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['alunos'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      setFormOpen(false);
      showSnackbar('Aluno cadastrado com sucesso!');
    },
    onError: (e: Error) => showSnackbar(e.message, 'error'),
  });

  const { mutate: atualizar, isPending: atualizando } = useMutation({
    mutationFn: ({ codigo, data }: { codigo: string; data: AlunoCreate }) => atualizarAluno(codigo, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['alunos'] });
      setEditAluno(null);
      setFormOpen(false);
      showSnackbar('Aluno atualizado com sucesso!');
    },
    onError: (e: Error) => showSnackbar(e.message, 'error'),
  });

  const { mutate: deletar, isPending: deletando } = useMutation({
    mutationFn: (codigo: string) => deletarAluno(codigo),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['alunos'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      setDeleteTarget(null);
      showSnackbar('Aluno removido com sucesso!');
    },
    onError: (e: Error) => showSnackbar(e.message, 'error'),
  });

  const handleSearch = () => {
    setSearch(searchInput.trim());
    setPage(0);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setSearch('');
    setPage(0);
  };

  const handleFormSubmit = (data: AlunoCreate) => {
    if (editAluno) {
      atualizar({ codigo: editAluno.codigo, data });
    } else {
      criar(data);
    }
  };

  const paginated = alunos.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;

  return (
    <Box>
      {/* Toolbar */}
      <Box display="flex" gap={2} mb={2.5} flexWrap="wrap">
        <TextField
          size="small"
          placeholder="Buscar por nome, CPF, código ou telefone…"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          sx={{ flex: 1, minWidth: 260 }}
          InputProps={{
            startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
            endAdornment: searchInput && (
              <InputAdornment position="end">
                <IconButton size="small" onClick={handleClearSearch}><ClearIcon fontSize="small" /></IconButton>
              </InputAdornment>
            ),
          }}
        />
        <Button variant="outlined" onClick={handleSearch}>Buscar</Button>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => { setEditAluno(null); setFormOpen(true); }}
        >
          Novo Aluno
        </Button>
      </Box>

      {/* Table */}
      <Card>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Código</TableCell>
                <TableCell>Nome</TableCell>
                <TableCell>CPF</TableCell>
                <TableCell>Telefone</TableCell>
                <TableCell>Plano</TableCell>
                <TableCell>Mensalidade</TableCell>
                <TableCell>Inscrição</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 5 }}>
                    <Typography color="text.secondary">
                      {search ? 'Nenhum aluno encontrado para essa busca.' : 'Nenhum aluno cadastrado.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : paginated.map((aluno) => (
                <TableRow key={aluno.id} hover>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main', fontFamily: 'monospace' }}>
                      #{aluno.codigo}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          flexShrink: 0,
                          backgroundColor: aluno.ativo ? '#2e7d32' : '#d32f2f',
                        }}
                      />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{aluno.nome}</Typography>
                        {aluno.email && (
                          <Typography variant="caption" color="text.secondary">{aluno.email}</Typography>
                        )}
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell><Typography variant="body2">{formatCPF(aluno.cpf)}</Typography></TableCell>
                  <TableCell><Typography variant="body2">{formatTelefone(aluno.telefone)}</Typography></TableCell>
                  <TableCell>
                    <Chip label={planoLabels[aluno.tipo_plano]} size="small" color={planoBadgeColors[aluno.tipo_plano]} />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatCurrency(aluno.mensalidade)}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{formatDate(aluno.data_inscricao)}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={aluno.ativo ? 'Ativo' : 'Inativo'}
                      size="small"
                      color={aluno.ativo ? 'success' : 'error'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Editar">
                      <IconButton size="small" onClick={() => { setEditAluno(aluno); setFormOpen(true); }}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Excluir">
                      <IconButton size="small" color="error" onClick={() => setDeleteTarget(aluno)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={alunos.length}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(0); }}
          rowsPerPageOptions={[5, 10, 25, 50]}
          labelRowsPerPage="Linhas por página:"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
        />
      </Card>

      {/* Dialogs */}
      <AlunoFormDialog
        open={formOpen}
        aluno={editAluno}
        loading={criando || atualizando}
        onClose={() => { setFormOpen(false); setEditAluno(null); }}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Excluir Aluno"
        message={`Tem certeza que deseja excluir "${deleteTarget?.nome}"? Todos os pagamentos associados também serão removidos.`}
        confirmLabel="Excluir"
        loading={deletando}
        onConfirm={() => deleteTarget && deletar(deleteTarget.codigo)}
        onClose={() => setDeleteTarget(null)}
      />
    </Box>
  );
};

export default Alunos;