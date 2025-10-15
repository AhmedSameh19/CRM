import React from 'react';
import {
  Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Toolbar, Typography, Divider
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Assessment as AssessmentIcon,
  CalendarMonth as CalendarIcon,
  Campaign as CampaignIcon,
  Settings as SettingsIcon,
  ConfirmationNumber as TicketsIcon
} from '@mui/icons-material';
import { useCRMType } from '../../context/CRMTypeContext';

const drawerWidth = 250;

const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
  { text: 'Lead Management', icon: <PeopleIcon />, path: '/leads' },
  { text: 'Campaigns', icon: <CampaignIcon />, path: '/campaigns' },
  { text: 'Calendar', icon: <CalendarIcon />, path: '/calendar' },
  { text: 'Tickets', icon: <TicketsIcon />, path: '/tickets' },
  { text: 'Reports', icon: <AssessmentIcon />, path: '/reports' },
  { text: 'Settings', icon: <SettingsIcon />, path: '/settings' },
];

const realizationMenuItems = [
  { text: 'OGX Realizations', path: '/ogx-realizations' },
  { text: 'ICX Realizations', path: '/icx-realizations' },
];

function Sidebar({ activePath = '/', onNavigation }) {
  const { crmType } = useCRMType();
  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          borderRight: '1px solid rgba(0, 0, 0, 0.08)',
        },
      }}
    >
      <Toolbar sx={{ py: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
            AIESEC Egypt CRM
          </Typography>
        </Box>
      </Toolbar>
      <Divider />
      <Box sx={{ overflow: 'auto', height: '100%', p: 1 }}>
        <List>
          {menuItems.map((item) => {
            const isActive = activePath === item.path;
            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => onNavigation(item.path)}
                  sx={{
                    py: 1,
                    px: 2,
                    borderRadius: 2,
                    bgcolor: isActive ? 'rgba(3, 126, 243, 0.1)' : 'transparent',
                    '&:hover': {
                      bgcolor: isActive ? 'rgba(3, 126, 243, 0.14)' : 'rgba(0, 0, 0, 0.04)'
                    },
                  }}
                >
                  <ListItemIcon sx={{ 
                    minWidth: 40, 
                    color: isActive ? 'primary.main' : 'text.secondary' 
                  }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.text} 
                    sx={{
                      '& .MuiTypography-root': {
                        fontSize: '0.95rem',
                        fontWeight: isActive ? 500 : 400,
                        color: isActive ? 'primary.main' : 'text.primary'
                      }
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
          {/* Only show Realizations links if not B2C */}
          {crmType !== 'B2C' && realizationMenuItems.map((item) => {
            const isActive = activePath === item.path;
            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => onNavigation(item.path)}
                  sx={{
                    py: 1,
                    px: 2,
                    borderRadius: 2,
                    bgcolor: isActive ? 'rgba(3, 126, 243, 0.1)' : 'transparent',
                    '&:hover': {
                      bgcolor: isActive ? 'rgba(3, 126, 243, 0.14)' : 'rgba(0, 0, 0, 0.04)'
                    },
                  }}
                >
                  <ListItemIcon sx={{ 
                    minWidth: 40, 
                    color: isActive ? 'primary.main' : 'text.secondary' 
                  }}>
                    <AssessmentIcon />
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.text} 
                    sx={{
                      '& .MuiTypography-root': {
                        fontSize: '0.95rem',
                        fontWeight: isActive ? 500 : 400,
                        color: isActive ? 'primary.main' : 'text.primary'
                      }
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>
    </Drawer>
  );
}

export default Sidebar;
