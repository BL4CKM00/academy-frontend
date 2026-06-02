export type TipoPlano = 'DIARIO' | 'MENSAL' | 'TRIMESTRAL' | 'SEMESTRAL' | 'ANUAL';
export type StatusPagamento = 'PAGO' | 'PENDENTE' | 'VENCENDO' | 'ATRASADO';

export interface Aluno {
  id: number;
  codigo: string;
  nome: string;
  cpf: string | null;
  telefone: string | null;
  email: string | null;
  data_inscricao: string;
  mensalidade: number;
  tipo_plano: TipoPlano;
  ativo: boolean;
}

export interface AlunoCreate {
  nome: string;
  cpf?: string;
  telefone?: string;
  email?: string;
  data_inscricao: string;
  mensalidade: number;
  tipo_plano: TipoPlano;
}

export interface Pagamento {
  id: number;
  aluno_id: number;
  competencia: string;
  data_vencimento: string;
  data_pagamento: string | null;
  pago: boolean;
}

export interface DashboardData {
  alunos_ativos: number;
  mensalidades_abertas: number;
  mensalidades_atrasadas: number;
  vencendo_hoje: number;
  receita_recebida: number;
  receita_prevista: number;
  alunos_diario: number;
  alunos_mensal: number;
  alunos_trimestral: number;
  alunos_semestral: number;
  alunos_anual: number;
}

export interface RelatorioAluno {
  codigo: string;
  nome: string;
  competencia: string;
  status: StatusPagamento;
}
