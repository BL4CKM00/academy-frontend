import React from 'react';
import { useQuery } from '@tanstack/react-query';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import { PieChart, Pie, Cell, Tooltip as RTooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import PeopleIcon from '@mui/icons-material/People';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import TodayIcon from '@mui/icons-material/Today';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import { getDashboard } from '../../api/services';
import { LoadingState, ErrorState } from '../../components/common/States';
import { formatCurrency } from '../../utils';

const COLORS = ['#1e3a5f', '#2d5a9e', '#e8700a', '#f59340', '#4caf50'];

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color, subtitle }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ p: 2.5 }}>
      <Box display="flex" alignItems="flex-start" justifyContent="space-between">
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.72rem' }}>
            {title}
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5, color: 'text.primary' }}>
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            width: 48, height: 48, borderRadius: 2,
            backgroundColor: `${color}18`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Box sx={{ color }}>{icon}</Box>
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const Dashboard: React.FC = () => {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboard,
    refetchInterval: 30000,
  });

  if (isLoading) return <LoadingState />;
  if (isError || !data) return <ErrorState onRetry={refetch} />;

  const pieData = [
    { name: 'Diário', value: data.alunos_diario },
    { name: 'Mensal', value: data.alunos_mensal },
    { name: 'Trimestral', value: data.alunos_trimestral },
    { name: 'Semestral', value: data.alunos_semestral },
    { name: 'Anual', value: data.alunos_anual },
  ].filter(d => d.value > 0);

  const receitaData = [
    { name: 'Recebida', valor: data.receita_recebida, fill: '#2e7d32' },
    { name: 'Prevista', valor: data.receita_prevista, fill: '#1e3a5f' },
    { name: 'Pendente', valor: data.receita_prevista - data.receita_recebida, fill: '#ed6c02' },
  ];

  const taxaRecebimento = data.receita_prevista > 0
    ? ((data.receita_recebida / data.receita_prevista) * 100).toFixed(1)
    : '0';

  return (
    <Box>
      {/* KPI Cards */}
      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={12} sm={6} lg={4}>
          <StatCard title="Alunos Ativos" value={data.alunos_ativos} icon={<PeopleIcon />} color="#1e3a5f" subtitle="Total cadastrado" />
        </Grid>
        <Grid item xs={12} sm={6} lg={4}>
          <StatCard title="Receita Recebida" value={formatCurrency(data.receita_recebida)} icon={<AttachMoneyIcon />} color="#2e7d32" subtitle={`${taxaRecebimento}% do previsto`} />
        </Grid>
        <Grid item xs={12} sm={6} lg={4}>
          <StatCard title="Receita Prevista" value={formatCurrency(data.receita_prevista)} icon={<TrendingUpIcon />} color="#e8700a" subtitle="Total de mensalidades" />
        </Grid>
        <Grid item xs={12} sm={6} lg={4}>
          <StatCard title="Mensalidades Abertas" value={data.mensalidades_abertas} icon={<HourglassEmptyIcon />} color="#0288d1" subtitle="Aguardando pagamento" />
        </Grid>
        <Grid item xs={12} sm={6} lg={4}>
          <StatCard title="Mensalidades Atrasadas" value={data.mensalidades_atrasadas} icon={<WarningAmberIcon />} color="#d32f2f" subtitle="Vencimento ultrapassado" />
        </Grid>
        <Grid item xs={12} sm={6} lg={4}>
          <StatCard title="Vencendo Hoje" value={data.vencendo_hoje} icon={<TodayIcon />} color="#ed6c02" subtitle="Requerem atenção" />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={2.5}>
        <Grid item xs={12} md={5}>
          <Card sx={{ height: 360 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Distribuição por Plano</Typography>
              <Divider sx={{ mb: 2 }} />
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={270}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value" label={({ name, percent }) => percent ? `${name} ${(percent * 100).toFixed(0)}%` : name} labelLine={false}>
                      {pieData.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <RTooltip formatter={(v) => [`${v} alunos`]} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Box display="flex" alignItems="center" justifyContent="center" height={270}>
                  <Typography color="text.secondary">Nenhum dado disponível</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={7}>
          <Card sx={{ height: 360 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Visão Financeira</Typography>
              <Divider sx={{ mb: 2 }} />
              <ResponsiveContainer width="100%" height={270}>
                <BarChart data={receitaData} barSize={48}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 13 }} />
                  <YAxis tickFormatter={(v) => `R$ ${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
                  <RTooltip formatter={(v) => formatCurrency(Number(v))} />
                  <Bar dataKey="valor" radius={[6, 6, 0, 0]}>
                    {receitaData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Plan breakdown table */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Alunos por Plano</Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                {[
                  { label: 'Diário', value: data.alunos_diario, color: '#1e3a5f' },
                  { label: 'Mensal', value: data.alunos_mensal, color: '#2d5a9e' },
                  { label: 'Trimestral', value: data.alunos_trimestral, color: '#e8700a' },
                  { label: 'Semestral', value: data.alunos_semestral, color: '#f59340' },
                  { label: 'Anual', value: data.alunos_anual, color: '#2e7d32' },
                ].map((item) => (
                  <Grid item xs={6} sm={4} md={2.4} key={item.label}>
                    <Box sx={{ p: 2, borderRadius: 2, backgroundColor: `${item.color}10`, textAlign: 'center' }}>
                      <Typography variant="h5" sx={{ fontWeight: 800, color: item.color }}>{item.value}</Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>{item.label}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
