import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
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
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import InventoryIcon from '@mui/icons-material/Inventory';
import BlockIcon from '@mui/icons-material/Block';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RTooltip, ResponsiveContainer, Cell,
} from 'recharts';
import {
  getProdutos, criarProduto, editarProduto,
  reporEstoque, desativarProduto, ativarProduto,
  venderProduto, getResumoVendas, deletarProduto,
} from '../../api/services';
import type { Produto, ProdutoCreate, ProdutoUpdate, ResumoVendasMes } from '../../types';
import { formatCurrency } from '../../utils';
import { LoadingState, ErrorState } from '../../components/common/States';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useSnackbar } from '../../components/common/SnackbarProvider';
import ProdutoFormDialog from './ProdutoFormDialog';
import ReposicaoDialog from './ReposicaoDialog';


const Estoque: React.FC = () => {
  const { showSnackbar } = useSnackbar();
  const qc = useQueryClient();

  const [search, setSearch] = useState('');
  const [filtroAtivo, setFiltroAtivo] = useState<'TODOS' | 'ATIVO' | 'INATIVO'>('TODOS');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editProduto, setEditProduto] = useState<Produto | null>(null);
  const [reposicaoTarget, setReposicaoTarget] = useState<Produto | null>(null);
  const [vendaTarget, setVendaTarget] = useState<Produto | null>(null);
  const [desativarTarget, setDesativarTarget] = useState<Produto | null>(null);
  const [ativarTarget, setAtivarTarget] = useState<Produto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Produto | null>(null);

  const { data: produtos = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['produtos'],
    queryFn: getProdutos,
  });

  const { data: resumoVendas = [] } = useQuery<ResumoVendasMes[]>({
    queryKey: ['vendas-resumo'],
    queryFn: getResumoVendas,
  });

  const { mutate: criar, isPending: criando } = useMutation({
    mutationFn: (d: ProdutoCreate) => criarProduto(d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['produtos'] });
      setFormOpen(false);
      showSnackbar('Produto cadastrado com sucesso!');
    },
    onError: (e: Error) => showSnackbar(e.message, 'error'),
  });

  const { mutate: editar, isPending: editando } = useMutation({
    mutationFn: ({ id, data }: { id: number; data: ProdutoUpdate }) => editarProduto(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['produtos'] });
      setEditProduto(null);
      setFormOpen(false);
      showSnackbar('Produto atualizado com sucesso!');
    },
    onError: (e: Error) => showSnackbar(e.message, 'error'),
  });

  const { mutate: repor, isPending: repondo } = useMutation({
    mutationFn: ({ id, quantidade }: { id: number; quantidade: number }) =>
      reporEstoque(id, quantidade),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['produtos'] });
      setReposicaoTarget(null);
      showSnackbar('Estoque reposto com sucesso!');
    },
    onError: (e: Error) => showSnackbar(e.message, 'error'),
  });

  const { mutate: deletar, isPending: deletando } = useMutation({
    mutationFn: (id: number) => deletarProduto(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['produtos'] });
      setDeleteTarget(null);
      showSnackbar('Produto excluído com sucesso!');
    },
    onError: (e: Error) => showSnackbar(e.message, 'error'),
  });

  const { mutate: vender, isPending: vendendo } = useMutation({
    mutationFn: ({ id, quantidade }: { id: number; quantidade: number }) =>
      venderProduto(id, quantidade),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['produtos'] });
      qc.invalidateQueries({ queryKey: ['vendas-resumo'] });
      setVendaTarget(null);
      showSnackbar('Venda registrada com sucesso!');
    },
    onError: (e: Error) => showSnackbar(e.message, 'error'),
  });

  const { mutate: desativar, isPending: desativando } = useMutation({
    mutationFn: (id: number) => desativarProduto(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['produtos'] });
      setDesativarTarget(null);
      showSnackbar('Produto desativado com sucesso!');
    },
    onError: (e: Error) => showSnackbar(e.message, 'error'),
  });

  const { mutate: ativar, isPending: ativando } = useMutation({
    mutationFn: (id: number) => ativarProduto(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['produtos'] });
      setAtivarTarget(null);
      showSnackbar('Produto reativado com sucesso!');
    },
    onError: (e: Error) => showSnackbar(e.message, 'error'),
  });

  const handleFormSubmit = (data: ProdutoCreate | ProdutoUpdate) => {
    if (editProduto) {
      editar({ id: editProduto.id, data: data as ProdutoUpdate });
    } else {
      criar(data as ProdutoCreate);
    }
  };

  const filtered = useMemo(() => {
    return produtos.filter((p) => {
      const matchAtivo =
        filtroAtivo === 'TODOS' ||
        (filtroAtivo === 'ATIVO' && p.ativo) ||
        (filtroAtivo === 'INATIVO' && !p.ativo);
      const termo = search.toLowerCase();
      const matchSearch =
        !search ||
        p.codigo.toLowerCase().includes(termo) ||
        p.tipo.toLowerCase().includes(termo) ||
        p.cor.toLowerCase().includes(termo) ||
        p.tamanho.toLowerCase().includes(termo);
      return matchAtivo && matchSearch;
    });
  }, [produtos, filtroAtivo, search]);

  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const estoqueBaixo = produtos.filter(p => p.ativo && p.saldo <= p.estoque_minimo).length;

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;

  return (
    <Box>
      {/* Alerta estoque baixo */}
      {estoqueBaixo > 0 && (
        <Box mb={2.5} p={2} sx={{
          backgroundColor: '#fff3e0', borderRadius: 2,
          border: '1px solid #ffb74d', display: 'flex', alignItems: 'center', gap: 1.5,
        }}>
          <WarningAmberIcon sx={{ color: '#e65100' }} />
          <Typography variant="body2" sx={{ color: '#e65100', fontWeight: 600 }}>
            {estoqueBaixo} produto{estoqueBaixo > 1 ? 's' : ''} com saldo abaixo do mínimo
          </Typography>
        </Box>
      )}

      {/* Toolbar */}
      <Grid container spacing={2} mb={2.5} alignItems="center">
        <Grid item xs={12} sm={5}>
          <TextField
            size="small" fullWidth
            placeholder="Buscar por código, tipo, cor ou tamanho…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>
              ),
              endAdornment: search && (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => { setSearch(''); setPage(0); }}>
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Grid>
        <Grid item xs={12} sm={3}>
          <FormControl size="small" fullWidth>
            <InputLabel>Status</InputLabel>
            <Select value={filtroAtivo} label="Status"
              onChange={(e) => { setFiltroAtivo(e.target.value as typeof filtroAtivo); setPage(0); }}>
              <MenuItem value="TODOS">Todos</MenuItem>
              <MenuItem value="ATIVO">Ativos</MenuItem>
              <MenuItem value="INATIVO">Inativos</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs="auto" sx={{ ml: 'auto' }}>
          <Button variant="contained" startIcon={<AddIcon />}
            onClick={() => { setEditProduto(null); setFormOpen(true); }}>
            Novo Produto
          </Button>
        </Grid>
      </Grid>

      {/* Tabela */}
      <Card sx={{ mb: 3 }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Código</TableCell>
                <TableCell>Tipo</TableCell>
                <TableCell>Tam.</TableCell>
                <TableCell>Cor</TableCell>
                <TableCell>Vl. Compra</TableCell>
                <TableCell>% Lucro</TableCell>
                <TableCell>Vl. Venda</TableCell>
                <TableCell>Qtd.</TableCell>
                <TableCell>Saldo</TableCell>
                <TableCell>Mínimo</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={12} align="center" sx={{ py: 5 }}>
                    <Typography color="text.secondary">Nenhum produto encontrado.</Typography>
                  </TableCell>
                </TableRow>
              ) : paginated.map((p) => {
                const saldoBaixo = p.ativo && p.saldo <= p.estoque_minimo;
                return (
                  <TableRow key={p.id} hover sx={{ opacity: p.ativo ? 1 : 0.5 }}>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main', fontFamily: 'monospace' }}>
                        {p.codigo}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{p.tipo}</Typography>
                      {p.descricao && (
                        <Typography variant="caption" color="text.secondary">{p.descricao}</Typography>
                      )}
                    </TableCell>
                    <TableCell>{p.tamanho}</TableCell>
                    <TableCell>{p.cor}</TableCell>
                    <TableCell>{formatCurrency(p.valor_compra)}</TableCell>
                    <TableCell>{p.percentual_lucro}%</TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main' }}>
                        {formatCurrency(p.valor_venda)}
                      </Typography>
                    </TableCell>
                    <TableCell>{p.quantidade}</TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        {saldoBaixo && <WarningAmberIcon sx={{ fontSize: 14, color: 'warning.main' }} />}
                        <Typography variant="body2" sx={{
                          fontWeight: saldoBaixo ? 700 : 400,
                          color: saldoBaixo ? 'warning.main' : 'inherit',
                        }}>
                          {p.saldo}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{p.estoque_minimo}</TableCell>
                    <TableCell>
                      <Chip
                        label={p.ativo ? 'Ativo' : 'Inativo'}
                        size="small"
                        color={p.ativo ? 'success' : 'error'}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Repor estoque">
                        <span>
                          <IconButton size="small" color="primary" disabled={!p.ativo}
                            onClick={() => setReposicaoTarget(p)}>
                            <InventoryIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title="Registrar venda">
                        <span>
                          <IconButton size="small" color="success" disabled={!p.ativo}
                            onClick={() => setVendaTarget(p)}>
                            <ShoppingCartIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title="Editar">
                        <IconButton size="small"
                          onClick={() => { setEditProduto(p); setFormOpen(true); }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {p.ativo ? (
                        <>
                          <Tooltip title="Desativar">
                            <IconButton size="small" color="error"
                              onClick={() => setDesativarTarget(p)}>
                              <BlockIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </>
                      ) : (
                        <>
                          <Tooltip title="Excluir produto">
                            <IconButton size="small" color="error"
                              onClick={() => setDeleteTarget(p)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Reativar">
                            <IconButton size="small" color="success"
                              onClick={() => setAtivarTarget(p)}>
                              <CheckCircleIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </>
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

      {/* Resumo de vendas do mês */}
      {resumoVendas.length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 0.5 }}>Vendas por Mês</Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2} mb={3}>
              {resumoVendas.slice(-3).map((r: ResumoVendasMes) => (
                <Grid item xs={12} sm={4} key={r.mes}>
                  <Box sx={{ p: 2, borderRadius: 2, backgroundColor: '#f8fafc', textAlign: 'center' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>
                      {r.mes}
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main' }}>
                      {formatCurrency(r.receita_total)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {r.total_itens} itens vendidos
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={resumoVendas} barSize={36}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `R$ ${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
                <RTooltip
                  formatter={(v, name) => [
                    name === 'receita_total' ? formatCurrency(Number(v)) : v,
                    name === 'receita_total' ? 'Receita' : 'Itens vendidos',
                  ]}
                />
                <Bar dataKey="receita_total" radius={[6, 6, 0, 0]}>
                  {resumoVendas.map((_, idx: number) => (
                    <Cell key={idx} fill="#1e3a5f" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Dialogs */}
      <ProdutoFormDialog
        open={formOpen}
        produto={editProduto}
        loading={criando || editando}
        onClose={() => { setFormOpen(false); setEditProduto(null); }}
        onSubmit={handleFormSubmit}
      />

      <ReposicaoDialog
        open={!!reposicaoTarget}
        produto={reposicaoTarget}
        loading={repondo}
        onClose={() => setReposicaoTarget(null)}
        onConfirm={(qtd) => reposicaoTarget && repor({ id: reposicaoTarget.id, quantidade: qtd })}
      />

      <ReposicaoDialog
        open={!!vendaTarget}
        produto={vendaTarget}
        loading={vendendo}
        onClose={() => setVendaTarget(null)}
        onConfirm={(qtd) => vendaTarget && vender({ id: vendaTarget.id, quantidade: qtd })}
        titulo="Registrar Venda"
        labelBotao="Confirmar Venda"
        labelQuantidade="Quantidade vendida"
      />

      <ConfirmDialog
        open={!!ativarTarget}
        title="Reativar Produto"
        message={`Deseja reativar "${ativarTarget?.tipo} ${ativarTarget?.cor}/${ativarTarget?.tamanho}"?`}
        confirmLabel="Reativar"
        confirmColor="primary"
        loading={ativando}
        onConfirm={() => ativarTarget && ativar(ativarTarget.id)}
        onClose={() => setAtivarTarget(null)}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Excluir Produto"
        message={`Tem certeza que deseja excluir permanentemente "${deleteTarget?.tipo} ${deleteTarget?.cor}/${deleteTarget?.tamanho}"? Essa ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        confirmColor="error"
        loading={deletando}
        onConfirm={() => deleteTarget && deletar(deleteTarget.id)}
        onClose={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={!!desativarTarget}
        title="Desativar Produto"
        message={`Tem certeza que deseja desativar "${desativarTarget?.tipo} ${desativarTarget?.cor}/${desativarTarget?.tamanho}"?`}
        confirmLabel="Desativar"
        confirmColor="error"
        loading={desativando}
        onConfirm={() => desativarTarget && desativar(desativarTarget.id)}
        onClose={() => setDesativarTarget(null)}
      />
    </Box>
  );
};

export default Estoque;