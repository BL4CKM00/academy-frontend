import type { StatusPagamento, TipoPlano } from '../types';

export const formatCurrency = (value: number): string =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

export const formatDate = (date: string | null): string => {
  if (!date) return '-';
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
};

export const formatCPF = (cpf: string | null): string => {
  if (!cpf) return '-';
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
};

export const formatTelefone = (tel: string | null): string => {
  if (!tel) return '-';
  if (tel.length === 11)
    return tel.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  return tel.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
};

export const statusConfig: Record<StatusPagamento, { label: string; color: 'success' | 'warning' | 'error' | 'default' }> = {
  PAGO: { label: 'Pago', color: 'success' },
  PENDENTE: { label: 'Pendente', color: 'default' },
  VENCENDO: { label: 'Vencendo', color: 'warning' },
  ATRASADO: { label: 'Atrasado', color: 'error' },
};

export const planoLabels: Record<TipoPlano, string> = {
  DIARIO: 'Diário',
  MENSAL: 'Mensal',
  TRIMESTRAL: 'Trimestral',
  SEMESTRAL: 'Semestral',
  ANUAL: 'Anual',
};
