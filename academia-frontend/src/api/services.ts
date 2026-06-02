import api from './client';
import type { Aluno, AlunoCreate, Pagamento, DashboardData, RelatorioAluno } from '../types';

// Dashboard
export const getDashboard = async (): Promise<DashboardData> => {
  const { data } = await api.get('/dashboard/');
  return data;
};

// Alunos
export const getAlunos = async (): Promise<Aluno[]> => {
  const { data } = await api.get('/alunos/');
  return data;
};

export const buscarAlunos = async (termo: string): Promise<Aluno[]> => {
  const { data } = await api.get(`/alunos/busca/${encodeURIComponent(termo)}`);
  return data;
};

export const criarAluno = async (aluno: AlunoCreate): Promise<Aluno> => {
  const { data } = await api.post('/alunos/', aluno);
  return data;
};

export const atualizarAluno = async (codigo: string, aluno: AlunoCreate): Promise<Aluno> => {
  const { data } = await api.put(`/alunos/${codigo}`, aluno);
  return data;
};

export const deletarAluno = async (codigo: string): Promise<void> => {
  await api.delete(`/alunos/${codigo}`);
};

// Pagamentos
export const getPagamentos = async (): Promise<Pagamento[]> => {
  const { data } = await api.get('/pagamentos/');
  return data;
};

export const pagarMensalidade = async (termo: string): Promise<Pagamento> => {
  const { data } = await api.put(`/pagamentos/pagar/${encodeURIComponent(termo)}`);
  return data;
};

export const gerarMensalidade = async (alunoId: number, termo: string): Promise<Pagamento> => {
  const { data } = await api.post(`/pagamentos/gerar/${alunoId}?termo=${encodeURIComponent(termo)}`);
  return data;
};

// Relatório
export const getRelatorio = async (): Promise<RelatorioAluno[]> => {
  const { data } = await api.get('/relatorio/alunos');
  return data;
};
