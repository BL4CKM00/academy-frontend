import React from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import MenuIcon from '@mui/icons-material/Menu';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';
import { useLocation } from 'react-router-dom';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/alunos': 'Gestão de Alunos',
  '/pagamentos': 'Gestão de Pagamentos',
  '/relatorios': 'Relatórios',
};

interface HeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  sidebarWidth: number;
}

const Header: React.FC<HeaderProps> = ({ sidebarOpen, onToggleSidebar, sidebarWidth }) => {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'Academia PRO';
  const now = new Date();
  const dateStr = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: `calc(100% - ${sidebarWidth}px)`,
        ml: `${sidebarWidth}px`,
        transition: 'width 0.25s ease, margin-left 0.25s ease',
        backgroundColor: '#fff',
        borderBottom: '1px solid #e8ecf0',
        color: 'text.primary',
      }}
    >
      <Toolbar sx={{ gap: 2 }}>
        <IconButton onClick={onToggleSidebar} edge="start" sx={{ color: 'text.primary' }}>
          {sidebarOpen ? <MenuOpenIcon /> : <MenuIcon />}
        </IconButton>

        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.1 }}>
            {title}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
            {dateStr}
          </Typography>
        </Box>

        <Tooltip title="Admin">
          <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: '0.9rem', cursor: 'pointer' }}>
            A
          </Avatar>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
