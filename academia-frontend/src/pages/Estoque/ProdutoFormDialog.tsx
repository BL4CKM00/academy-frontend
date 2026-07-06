import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import CircularProgress from '@mui/material/CircularProgress';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import type { Produto, ProdutoCreate, ProdutoUpdate } from '../../types';

interface ProdutoFormDialogProps {
  open: boolean;
  produto?: Produto | null;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (data: ProdutoCreate | ProdutoUpdate) => void;
}

const ProdutoFormDialog: React.FC<ProdutoFormDialogProps> = ({
  open, produto, loading = false, onClose, onSubmit,
}) => {
  const isEdit = !!produto;

  const { control, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<ProdutoUpdate & { ativo: boolean }>({
    defaultValues: {
      tipo: '', tamanho: '', cor: '', descricao: '',
      valor_compra: 0, percentual_lucro: 0,
      quantidade: 0, estoque_minimo: 5, ativo: true,
    },
  });

  const valorCompra = watch('valor_compra');
  const percentualLucro = watch('percentual_lucro');
  const valorVendaCalculado = valorCompra > 0
    ? (Number(valorCompra) * (1 + Number(percentualLucro) / 100)).toFixed(2)
    : '0.00';

  useEffect(() => {
    if (produto) {
      reset({
        tipo: produto.tipo,
        tamanho: produto.tamanho,
        cor: produto.cor,
        descricao: produto.descricao || '',
        valor_compra: produto.valor_compra,
        percentual_lucro: produto.percentual_lucro,
        quantidade: produto.quantidade,
        estoque_minimo: produto.estoque_minimo,
        ativo: produto.ativo,
      });
    } else {
      reset({
        tipo: '', tamanho: '', cor: '', descricao: '',
        valor_compra: 0, percentual_lucro: 0,
        quantidade: 0, estoque_minimo: 5, ativo: true,
      });
    }
  }, [produto, open, reset]);

  const handleFormSubmit = (data: ProdutoUpdate & { ativo: boolean }) => {
    onSubmit({
      ...data,
      valor_compra: Number(data.valor_compra),
      percentual_lucro: Number(data.percentual_lucro),
      quantidade: Number(data.quantidade),
      estoque_minimo: Number(data.estoque_minimo),
      descricao: data.descricao || undefined,
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>
        {isEdit ? `Editar Produto — ${produto?.codigo}` : 'Novo Produto'}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid item xs={12} sm={6}>
            <Controller name="tipo" control={control} rules={{ required: 'Tipo é obrigatório' }}
              render={({ field }) => (
                <TextField {...field} label="Tipo" fullWidth placeholder="Ex: Camiseta, Legging…"
                  error={!!errors.tipo} helperText={errors.tipo?.message} />
              )} />
          </Grid>
          <Grid item xs={6} sm={3}>
            <Controller name="tamanho" control={control} rules={{ required: 'Tamanho obrigatório' }}
              render={({ field }) => (
                <TextField {...field} label="Tamanho" fullWidth placeholder="P, M, G…"
                  error={!!errors.tamanho} helperText={errors.tamanho?.message} />
              )} />
          </Grid>
          <Grid item xs={6} sm={3}>
            <Controller name="cor" control={control} rules={{ required: 'Cor obrigatória' }}
              render={({ field }) => (
                <TextField {...field} label="Cor" fullWidth
                  error={!!errors.cor} helperText={errors.cor?.message} />
              )} />
          </Grid>
          <Grid item xs={12}>
            <Controller name="descricao" control={control}
              render={({ field }) => (
                <TextField {...field} label="Descrição (opcional)" fullWidth multiline rows={2} />
              )} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Controller name="valor_compra" control={control}
              rules={{ required: 'Obrigatório', min: { value: 0.01, message: 'Valor inválido' } }}
              render={({ field }) => (
                <TextField {...field} label="Valor de Compra (R$)" fullWidth type="number"
                  inputProps={{ step: '0.01', min: '0' }}
                  error={!!errors.valor_compra} helperText={errors.valor_compra?.message} />
              )} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Controller name="percentual_lucro" control={control}
              rules={{ required: 'Obrigatório', min: { value: 0, message: 'Valor inválido' } }}
              render={({ field }) => (
                <TextField {...field} label="% Lucro" fullWidth type="number"
                  inputProps={{ step: '0.1', min: '0' }}
                  error={!!errors.percentual_lucro} helperText={errors.percentual_lucro?.message} />
              )} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              label="Valor de Venda (R$)"
              fullWidth
              value={valorVendaCalculado}
              InputProps={{ readOnly: true }}
              sx={{ '& .MuiInputBase-input': { color: 'success.main', fontWeight: 700 } }}
              helperText="Calculado automaticamente"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller name="quantidade" control={control}
              rules={{ required: 'Obrigatório', min: { value: 0, message: 'Valor inválido' } }}
              render={({ field }) => (
                <TextField {...field} label="Quantidade" fullWidth type="number"
                  inputProps={{ min: '0' }}
                  error={!!errors.quantidade} helperText={errors.quantidade?.message} />
              )} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller name="estoque_minimo" control={control}
              rules={{ required: 'Obrigatório', min: { value: 0, message: 'Valor inválido' } }}
              render={({ field }) => (
                <TextField {...field} label="Estoque Mínimo" fullWidth type="number"
                  inputProps={{ min: '0' }}
                  error={!!errors.estoque_minimo} helperText={errors.estoque_minimo?.message} />
              )} />
          </Grid>
          {isEdit && (
            <Grid item xs={12}>
              <Controller name="ativo" control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Switch checked={field.value} onChange={e => setValue('ativo', e.target.checked)} color="success" />}
                    label={field.value ? 'Produto ativo' : 'Produto inativo'}
                  />
                )} />
            </Grid>
          )}
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={loading} variant="outlined">Cancelar</Button>
        <Button onClick={handleSubmit(handleFormSubmit)} variant="contained" disabled={loading}
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}>
          {isEdit ? 'Salvar Alterações' : 'Cadastrar Produto'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ProdutoFormDialog;
