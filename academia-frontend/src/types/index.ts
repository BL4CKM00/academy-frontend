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

export interface Produto {
  id: number;
  codigo: string;
  tipo: string;
  tamanho: string;
  cor: string;
  descricao: string | null;
  valor_compra: number;
  percentual_lucro: number;
  valor_venda: number;
  quantidade: number;
  saldo: number;
  estoque_minimo: number;
  ativo: boolean;
}

export interface ProdutoCreate {
  tipo: string;
  tamanho: string;
  cor: string;
  descricao?: string;
  valor_compra: number;
  percentual_lucro: number;
  quantidade: number;
  estoque_minimo: number;
}

export interface ProdutoUpdate {
  tipo: string;
  tamanho: string;
  cor: string;
  descricao?: string;
  valor_compra: number;
  percentual_lucro: number;
  quantidade: number;
  estoque_minimo: number;
  ativo: boolean;
}

export interface ResumoVendasMes {
  mes: string;
  total_vendas: number;
  total_itens: number;
  receita_total: number;
}