import React, { useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import CircularProgress from '@mui/material/CircularProgress';
import { useForm, Controller } from 'react-hook-form';
import type { Aluno, AlunoCreate, TipoPlano } from '../../types';
import { planoLabels } from '../../utils';

const PLANOS: TipoPlano[] = ['DIARIO', 'MENSAL', 'TRIMESTRAL', 'SEMESTRAL', 'ANUAL'];

interface AlunoFormDialogProps {
  open: boolean;
  aluno?: Aluno | null;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (data: AlunoCreate) => void;
}

const AlunoFormDialog: React.FC<AlunoFormDialogProps> = ({ open, aluno, loading = false, onClose, onSubmit }) => {
  const isEdit = !!aluno;

  const { control, handleSubmit, reset, formState: { errors } } = useForm<AlunoCreate>({
    defaultValues: {
      nome: '',
      cpf: '',
      telefone: '',
      email: '',
      data_inscricao: new Date().toISOString().split('T')[0],
      mensalidade: 0,
      tipo_plano: 'MENSAL',
    },
  });

  useEffect(() => {
    if (aluno) {
      reset({
        nome: aluno.nome,
        cpf: aluno.cpf || '',
        telefone: aluno.telefone || '',
        email: aluno.email || '',
        data_inscricao: aluno.data_inscricao,
        mensalidade: aluno.mensalidade,
        tipo_plano: aluno.tipo_plano,
      });
    } else {
      reset({
        nome: '', cpf: '', telefone: '', email: '',
        data_inscricao: new Date().toISOString().split('T')[0],
        mensalidade: 0, tipo_plano: 'MENSAL',
      });
    }
  }, [aluno, open, reset]);

  const handleFormSubmit = (data: AlunoCreate) => {
    const cleaned: AlunoCreate = {
      ...data,
      cpf: data.cpf?.replace(/\D/g, '') || undefined,
      telefone: data.telefone?.replace(/\D/g, '') || undefined,
      email: data.email || undefined,
      mensalidade: Number(data.mensalidade),
    };
    onSubmit(cleaned);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>
        {isEdit ? `Editar Aluno — ${aluno?.codigo}` : 'Novo Aluno'}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid item xs={12}>
            <Controller
              name="nome"
              control={control}
              rules={{ required: 'Nome é obrigatório', minLength: { value: 2, message: 'Mínimo 2 caracteres' } }}
              render={({ field }) => (
                <TextField {...field} label="Nome completo" fullWidth error={!!errors.nome} helperText={errors.nome?.message} />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller
              name="cpf"
              control={control}
              rules={{
                pattern: { value: /^\d{0,11}$/, message: 'CPF deve conter apenas números (11 dígitos)' },
                minLength: { value: 11, message: 'CPF deve ter 11 dígitos' },
              }}
              render={({ field }) => (
                <TextField {...field} label="CPF" fullWidth placeholder="Apenas números" error={!!errors.cpf} helperText={errors.cpf?.message} inputProps={{ maxLength: 11 }} />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller
              name="telefone"
              control={control}
              rules={{ pattern: { value: /^\d{10,11}$/, message: 'Telefone inválido (10-11 dígitos)' } }}
              render={({ field }) => (
                <TextField {...field} label="Telefone" fullWidth placeholder="Ex: 11999990000" error={!!errors.telefone} helperText={errors.telefone?.message} inputProps={{ maxLength: 11 }} />
              )}
            />
          </Grid>
          <Grid item xs={12}>
            <Controller
              name="email"
              control={control}
              rules={{ pattern: { value: /^[^@]+@[^@]+\.[^@]+$/, message: 'E-mail inválido' } }}
              render={({ field }) => (
                <TextField {...field} label="E-mail" fullWidth type="email" error={!!errors.email} helperText={errors.email?.message} />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller
              name="data_inscricao"
              control={control}
              rules={{ required: 'Data é obrigatória' }}
              render={({ field }) => (
                <TextField {...field} label="Data de Inscrição" fullWidth type="date" InputLabelProps={{ shrink: true }} error={!!errors.data_inscricao} helperText={errors.data_inscricao?.message} />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller
              name="mensalidade"
              control={control}
              rules={{ required: 'Mensalidade é obrigatória', min: { value: 0.01, message: 'Valor inválido' } }}
              render={({ field }) => (
                <TextField {...field} label="Mensalidade (R$)" fullWidth type="number" inputProps={{ step: '0.01', min: '0' }} error={!!errors.mensalidade} helperText={errors.mensalidade?.message} />
              )}
            />
          </Grid>
          <Grid item xs={12}>
            <Controller
              name="tipo_plano"
              control={control}
              rules={{ required: 'Plano é obrigatório' }}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.tipo_plano}>
                  <InputLabel>Tipo de Plano</InputLabel>
                  <Select {...field} label="Tipo de Plano">
                    {PLANOS.map((p) => (
                      <MenuItem key={p} value={p}>{planoLabels[p]}</MenuItem>
                    ))}
                  </Select>
                  {errors.tipo_plano && <FormHelperText>{errors.tipo_plano.message}</FormHelperText>}
                </FormControl>
              )}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={loading} variant="outlined">Cancelar</Button>
        <Button
          onClick={handleSubmit(handleFormSubmit)}
          variant="contained"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {isEdit ? 'Salvar Alterações' : 'Cadastrar Aluno'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AlunoFormDialog;
