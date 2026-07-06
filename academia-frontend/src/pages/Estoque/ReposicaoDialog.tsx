import React, { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import type { Produto } from '../../types';

interface ReposicaoDialogProps {
  open: boolean;
  produto: Produto | null;
  loading?: boolean;
  onClose: () => void;
  onConfirm: (quantidade: number) => void;
  titulo?: string;
  labelBotao?: string;
  labelQuantidade?: string;
}

const ReposicaoDialog: React.FC<ReposicaoDialogProps> = ({
  open,
  produto,
  loading = false,
  onClose,
  onConfirm,
  titulo = 'Repor Estoque',
  labelBotao = 'Confirmar Reposição',
  labelQuantidade = 'Quantidade a repor',
}) => {
  const [quantidade, setQuantidade] = useState('');
  const [erro, setErro] = useState('');

  const handleConfirm = () => {
    const qtd = Number(quantidade);
    if (!quantidade || qtd <= 0) {
      setErro('Informe uma quantidade maior que zero');
      return;
    }
    onConfirm(qtd);
    setQuantidade('');
    setErro('');
  };

  const handleClose = () => {
    setQuantidade('');
    setErro('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>{titulo}</DialogTitle>
      <DialogContent>
        {produto && (
          <Box mb={2} p={1.5} sx={{ backgroundColor: 'grey.50', borderRadius: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {produto.tipo} — {produto.cor} / {produto.tamanho}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Saldo atual: <strong>{produto.saldo}</strong> unidades · Mínimo:{' '}
              <strong>{produto.estoque_minimo}</strong>
            </Typography>
          </Box>
        )}
        <TextField
          label={labelQuantidade}
          type="number"
          fullWidth
          value={quantidade}
          onChange={(e) => {
            setQuantidade(e.target.value);
            setErro('');
          }}
          inputProps={{ min: '1' }}
          error={!!erro}
          helperText={erro}
          autoFocus
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={handleClose} disabled={loading} variant="outlined">
          Cancelar
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          color="success"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {labelBotao}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReposicaoDialog;