import React from 'react';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  EventNote as EventNoteIcon,
  Campaign as CampaignIcon,
  CalendarToday as CalendarIcon,
  Assessment as AssessmentIcon,
  Settings as SettingsIcon,
  Business as BusinessIcon,
  LocationOn as LocationOnIcon,
  Assignment as AssignmentIcon,
  Poll as PollIcon,
  Restore as RestoreIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const menuItems = [
  {
    title: 'Dashboard',
    path: '/',
    icon: <DashboardIcon />,
    allowedRoles: ['admin', 'user']
  },
  {
    title: 'Leads',
    path: '/leads',
    icon: <PeopleIcon />,
    allowedRoles: ['admin', 'user']
  },
  {
    title: 'Follow-ups',
    path: '/follow-ups',
    icon: <EventNoteIcon />,
    allowedRoles: ['admin', 'user']
  },
  {
    title: 'Campaigns',
    path: '/campaigns',
    icon: <CampaignIcon />,
    allowedRoles: ['admin', 'user']
  },
  {
    title: 'Calendar',
    path: '/calendar',
    icon: <CalendarIcon />,
    allowedRoles: ['admin', 'user']
  },
  {
    title: 'Reports',
    path: '/reports',
    icon: <AssessmentIcon />,
    allowedRoles: ['admin', 'user']
  },
  {
    title: 'Market Research',
    path: '/market-research',
    icon: <BusinessIcon />,
    allowedRoles: ['admin', 'user']
  },
  {
    title: 'Visits',
    path: '/visits',
    icon: <LocationOnIcon />,
    allowedRoles: ['admin', 'user']
  },
  {
    title: 'OGX Realizations',
    path: '/ogx-realizations',
    icon: <AssignmentIcon />,
    allowedRoles: ['admin', 'user']
  },
  {
    title: 'ICX Realizations',
    path: '/icx-realizations',
    icon: <AssignmentIcon />,
    allowedRoles: ['admin', 'user']
  },
  {
    title: 'Customer Surveys',
    path: '/customer-surveys',
    icon: <PollIcon />,
    allowedRoles: ['admin', 'user']
  },
  {
    title: 'EPs Back to Process',
    path: '/eps-back-to-process',
    icon: <RestoreIcon />,
    allowedRoles: ['admin', 'user']
  },
  {
    title: 'Admin Panel',
    path: '/admin',
    icon: <SettingsIcon />,
    allowedRoles: ['admin']
  }
];

const drawerWidth = 240;

function Sidebar() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const handleNavigation = (path) => {
    navigate(path);
  };

  const filteredMenuItems = menuItems.filter(item => 
    item.allowedRoles.includes(user?.role || 'user')
  );

  const drawer = (
    <Box sx={{ overflow: 'auto', height: '100%' }}>
      <List>
        {filteredMenuItems.map((item) => (
          <ListItem
            button
            key={item.title}
            onClick={() => handleNavigation(item.path)}
            selected={location.pathname === item.path}
            sx={{
              mb: 0.5,
              mx: 1,
              borderRadius: 2,
              '&.Mui-selected': {
                bgcolor: 'primary.main',
                color: 'white',
                '&:hover': {
                  bgcolor: 'primary.dark',
                },
                '& .MuiListItemIcon-root': {
                  color: 'white',
                },
              },
              '&:hover': {
                bgcolor: 'action.hover',
              },
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 40,
                color: location.pathname === item.path ? 'white' : 'inherit',
              }}
            >
              {item.icon}
            </ListItemIcon>
            <ListItemText 
              primary={item.title} 
              primaryTypographyProps={{
                fontSize: '0.9rem',
                fontWeight: location.pathname === item.path ? 600 : 400,
              }}
            />
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Drawer
      variant={isMobile ? 'temporary' : 'permanent'}
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          borderRight: '1px solid rgba(0, 0, 0, 0.12)',
          bgcolor: 'background.paper',
        },
      }}
    >
      {drawer}
    </Drawer>
  );
}

export default Sidebar; 