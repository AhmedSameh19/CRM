import React, { useState } from 'react';
import { 
  Box, 
  Drawer, 
  AppBar, 
  Toolbar, 
  List, 
  Typography, 
  Divider, 
  IconButton, 
  ListItem, 
  ListItemIcon, 
  ListItemText, 
  Avatar,
  Menu,
  MenuItem,
  useTheme,
  useMediaQuery,
  styled,
  Switch,
  FormControlLabel,
  ListItemButton
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  EventNote as EventNoteIcon,
  Campaign as CampaignIcon,
  Assessment as AssessmentIcon,
  Settings as SettingsIcon,
  AccountCircle as AccountCircleIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Search as SearchIcon,
  MeetingRoom as MeetingRoomIcon,
  CheckCircle as CheckCircleIcon,
  CalendarMonth as CalendarMonthIcon,
  Restore as RestoreIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCRMType } from '../../context/CRMTypeContext';
import NotificationsMenu from '../Notifications/NotificationsMenu';

const drawerWidth = 240;

const Main = styled('main', { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    flexGrow: 1,
    padding: theme.spacing(3),
    transition: theme.transitions.create('margin', {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    marginLeft: open ? 0 : `-${drawerWidth - 73}px`,
    width: `calc(100% - ${open ? drawerWidth : 73}px)`,
    ...(open && {
      transition: theme.transitions.create('margin', {
        easing: theme.transitions.easing.easeOut,
        duration: theme.transitions.duration.enteringScreen,
      }),
    }),
  }),
);

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
  justifyContent: 'flex-end',
}));

function MainLayout({ children }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [open, setOpen] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const { currentUser, logout } = useAuth();
  const { crmType, toggleCRMType } = useCRMType();
  const navigate = useNavigate();
  const location = useLocation();

  const handleDrawerToggle = () => {
    setOpen(!open);
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' }); // Clear EXPA tokens (cookies)
    } catch (err) {
      console.error('Failed to log out from EXPA:', err);
    }
    logout();
    handleProfileMenuClose();
    navigate('/login');
  };

  const menuItems = [
    {
      text: 'Dashboard',
      icon: <DashboardIcon />,
      path: '/',
      show: true,
    },
    {
      text: 'Leads',
      icon: <PeopleIcon />,
      path: '/leads',
      show: crmType === 'oGX' || crmType === 'B2C',
    },
    {
      text: 'Campaigns',
      icon: <CampaignIcon />,
      path: '/campaigns',
      show: crmType === 'oGX' || crmType === 'B2C',
    },
    {
      text: 'Customer Surveys',
      icon: <AssessmentIcon />,
      path: '/customer-surveys',
      show: crmType === 'B2C',
    },
    {
      text: 'Market Research',
      icon: <SearchIcon />,
      path: '/market-research',
      show: crmType === 'iCX',
    },
    {
      text: 'Visits',
      icon: <MeetingRoomIcon />,
      path: '/visits',
      show: crmType === 'iCX',
    },
    {
      text: 'Follow-ups',
      icon: <EventNoteIcon />,
      path: '/follow-ups',
      show: true,
    },
    {
      text: 'Realizations',
      icon: <CheckCircleIcon />,
      path: crmType === 'oGX' ? '/ogx-realizations' : '/icx-realizations',
      show: crmType === 'oGX' || crmType === 'iCX',
    },
    {
      text: 'Calendar',
      icon: <CalendarMonthIcon />,
      path: '/calendar',
      show: true,
    },
    {
      text: 'Reports',
      icon: <AssessmentIcon />,
      path: '/reports',
      show: true,
    },
    {
      text: 'EPs Back to Process',
      icon: <RestoreIcon />,
      path: '/eps-back-to-process',
      show: true,
    },
  ];

  const drawer = (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%',
      bgcolor: 'transparent',
      background: 'linear-gradient(90deg, #1976d2 0%, #0CB9C1 100%)'
    }}>
      <DrawerHeader>
        <Typography variant="h6" noWrap component="div" sx={{ 
          flexGrow: 1,
          ml: 2,
          fontWeight: 600,
          display: open ? 'block' : 'none',
          color: '#fff'
        }}>
          The Accelerator
        </Typography>
        <IconButton 
          onClick={handleDrawerToggle} 
          sx={{ 
            color: '#fff',
            transform: open ? 'none' : 'rotate(180deg)',
            transition: 'transform 0.3s',
            mr: open ? 0 : '4px'
          }}
        >
          {theme.direction === 'ltr' ? <ChevronLeftIcon /> : <ChevronRightIcon />}
        </IconButton>
      </DrawerHeader>
      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.12)' }} />
      <List sx={{ 
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: open ? 'flex-start' : 'space-evenly',
        py: open ? 0 : 2
      }}>
        {menuItems
          .filter(item => item.show)
          .map((item) => (
            <ListItem
              key={item.text}
              disablePadding
              sx={{
                mb: open ? 1 : 0,
                mx: 1,
                borderRadius: 0,
              }}
            >
              <ListItemButton
                onClick={() => navigate(item.path)}
                selected={location.pathname === item.path}
                sx={{
                  color: '#fff',
                  height: open ? 'auto' : 40,
                  '&.Mui-selected': {
                    bgcolor: 'rgba(255, 255, 255, 0.12)',
                    color: '#fff',
                    '&:hover': {
                      bgcolor: 'rgba(255, 255, 255, 0.12)',
                    },
                  },
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.08)',
                  },
                }}
              >
                <ListItemIcon sx={{ 
                  color: '#fff',
                  minWidth: 40
                }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.text} 
                  sx={{ 
                    opacity: open ? 1 : 0,
                    transition: 'opacity 0.2s',
                    '& .MuiTypography-root': {
                      color: '#fff'
                    }
                  }} 
                />
              </ListItemButton>
            </ListItem>
          ))}
      </List>
      <Box sx={{ p: 2, bgcolor: 'rgba(255, 255, 255, 0.05)' }}>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 1,
          p: 1,
          borderRadius: 0,
          bgcolor: 'rgba(255, 255, 255, 0.08)'
        }}>
          <Avatar 
            sx={{ 
              width: 40, 
              height: 40,
              bgcolor: 'rgba(255, 255, 255, 0.2)'
            }}
          >
            {currentUser?.name?.[0]?.toUpperCase() || 'U'}
          </Avatar>
          <Box sx={{ 
            flex: 1, 
            minWidth: 0,
            opacity: open ? 1 : 0,
            transition: 'opacity 0.2s',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'center',
            ml: 1
          }}>
            <Typography variant="subtitle1" noWrap sx={{ color: '#fff', fontWeight: 700, fontSize: 14, lineHeight: 1.2 }}>
              {currentUser?.name || 'User'}
            </Typography>
            <Typography variant="subtitle2" noWrap sx={{ color: 'rgba(255, 255, 255, 0.85)', fontWeight: 400, fontSize: 12, lineHeight: 1.2 }}>
              {currentUser?.email || 'user@example.com'}
            </Typography>
            <Typography variant="caption" noWrap sx={{ color: 'rgba(255, 255, 255, 0.7)', fontWeight: 400, fontSize: 10, lineHeight: 1.2, mt: 0.5 }}>
              LC: {currentUser?.lc || 'N/A'}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ 
      display: 'flex', 
      minHeight: '100vh',
      bgcolor: 'transparent',
      background: 'linear-gradient(90deg, #1976d2 0%, #0CB9C1 100%)',
      position: 'relative',
      '&::before': {
        content: '""',
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: -1,
        background: 'linear-gradient(90deg, #1976d2 0%, #0CB9C1 100%)',
      }
    }}>
      <AppBar
        position="fixed"
        sx={{
          width: `calc(100% - ${open ? drawerWidth : 73}px)`,
          ml: `${open ? drawerWidth : 73}px`,
          transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
          background: 'linear-gradient(90deg, #0CB9C1 0%, #1976d2 100%)',
          color: '#fff',
          boxShadow: 'none',
          borderBottom: '1px solid',
          borderColor: 'rgba(255, 255, 255, 0.12)',
          borderRadius: 0
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, color: '#fff' }}>
            {menuItems.find(item => item.show && item.path === location.pathname)?.text || 'Dashboard'}
          </Typography>
          <FormControlLabel
            control={
              <Switch
                checked={crmType === 'iCX'}
                onChange={toggleCRMType}
                color="default"
              />
            }
            label={crmType}
            sx={{ color: '#fff', mr: 2 }}
          />
          <NotificationsMenu />
          <IconButton
            edge="end"
            color="inherit"
            onClick={handleProfileMenuOpen}
          >
            <AccountCircleIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          '& .MuiDrawer-paper': {
            width: open ? drawerWidth : 73,
            boxSizing: 'border-box',
            transition: theme.transitions.create('width', {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
            bgcolor: '#037ef3',
            borderRight: '1px solid',
            borderColor: 'rgba(255, 255, 255, 0.12)',
            height: '100vh',
            overflow: 'hidden',
            borderRadius: 0
          },
        }}
        open={open}
      >
        {drawer}
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: `calc(100% - ${open ? drawerWidth : 73}px)`,
          marginLeft: `${open ? drawerWidth : 73}px`,
          marginTop: '64px',
          padding: '16px',
          transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
          bgcolor: 'background.default',
        }}
      >
        {children}
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleProfileMenuClose}
        onClick={handleProfileMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={() => navigate('/profile')}>Profile</MenuItem>
        <MenuItem onClick={handleLogout}>Logout</MenuItem>
      </Menu>
    </Box>
  );
}

export default MainLayout;
