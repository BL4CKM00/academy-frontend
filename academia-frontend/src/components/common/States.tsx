import React from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

export const LoadingState: React.FC<{ message?: string }> = ({ message = 'Carregando...' }) => (
  <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" py={8} gap={2}>
    <CircularProgress color="primary" size={48} />
    <Typography color="text.secondary">{message}</Typography>
  </Box>
);

export const ErrorState: React.FC<{ message?: string; onRetry?: () => void }> = ({
  message = 'Erro ao carregar dados.',
  onRetry,
}) => (
  <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" py={8} gap={2}>
    <ErrorOutlineIcon color="error" sx={{ fontSize: 48 }} />
    <Typography color="error">{message}</Typography>
    {onRetry && (
      <Button variant="outlined" onClick={onRetry}>
        Tentar novamente
      </Button>
    )}
  </Box>
);
