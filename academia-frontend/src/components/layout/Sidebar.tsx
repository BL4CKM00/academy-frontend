import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import PaymentIcon from '@mui/icons-material/Payment';
import AssessmentIcon from '@mui/icons-material/Assessment';
import InventoryIcon from '@mui/icons-material/Inventory';

export const DRAWER_WIDTH = 240;
export const DRAWER_COLLAPSED = 64;

const navItems = [
  { label: 'Dashboard', icon: <DashboardIcon />, path: '/' },
  { label: 'Alunos', icon: <PeopleIcon />, path: '/alunos' },
  { label: 'Pagamentos', icon: <PaymentIcon />, path: '/pagamentos' },
  { label: 'Relatórios', icon: <AssessmentIcon />, path: '/relatorios' },
  { label: 'Estoque', icon: <InventoryIcon />, path: '/estoque' },
];

interface SidebarProps {
  open: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ open }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const width = open ? DRAWER_WIDTH : DRAWER_COLLAPSED;

  return (
    <Drawer
      variant="permanent"
      sx={{
        width,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width,
          boxSizing: 'border-box',
          transition: 'width 0.25s ease',
          overflowX: 'hidden',
          borderRight: 'none',
          boxShadow: '2px 0 12px rgba(0,0,0,0.15)',
        },
      }}
    >
      {/* Logo */}
      <Box
        display="flex"
        alignItems="center"
        gap={1.5}
        px={open ? 2 : 0}
        py={1}
        sx={{ minHeight: 72, justifyContent: open ? 'flex-start' : 'center' }}
      >
        {open ? (
          <Box display="flex" alignItems="center" gap={1.5}>
            <Box
              component="img"
              src="/logo.png"
              alt="Lady Fitness"
              sx={{ height: 52, objectFit: 'contain' }}
            />
            <Box>
              <Typography variant="subtitle1" sx={{ color: '#fff', fontWeight: 800, lineHeight: 1.1 }}>
                Lady Fitness
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                Gestão Completa
              </Typography>
            </Box>
          </Box>
        ) : (
          <Tooltip title="Lady Fitness" placement="right">
            <Box
              component="img"
              src="/logo.png"
              alt="Lady Fitness"
              sx={{ height: 36, objectFit: 'contain' }}
            />
          </Tooltip>
        )}
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', mb: 1 }} />

      <List sx={{ px: open ? 1 : 0.5 }}>
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <Tooltip title={!open ? item.label : ''} placement="right">
                <ListItemButton
                  onClick={() => navigate(item.path)}
                  sx={{
                    borderRadius: 2,
                    px: open ? 2 : 1.5,
                    py: 1.2,
                    backgroundColor: active ? 'rgba(255,255,255,0.15)' : 'transparent',
                    '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' },
                    transition: 'background 0.2s',
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: active ? '#f59340' : 'rgba(255,255,255,0.7)',
                      minWidth: open ? 40 : 'auto',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  {open && (
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{
                        sx: {
                          color: active ? '#fff' : 'rgba(255,255,255,0.7)',
                          fontWeight: active ? 700 : 400,
                          fontSize: '0.92rem',
                        },
                      }}
                    />
                  )}
                </ListItemButton>
              </Tooltip>
            </ListItem>
          );
        })}
      </List>

      <Box sx={{ mt: 'auto', p: 2, display: open ? 'block' : 'none' }}>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)' }}>
          v1.0.0 · Lady Fitness
        </Typography>
      </Box>
    </Drawer>
  );
};

export default Sidebar;