import React, { useEffect } from 'react';
import { 
  BrowserRouter as Router, 
  Route, 
  Routes, 
  Navigate,
  createBrowserRouter,
  RouterProvider
} from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import MainLayout from './components/Layout/MainLayout';
import LeadsPage from './pages/LeadsPage';
import CampaignsPage from './pages/CampaignsPage';
import CalendarPage from './pages/CalendarPage';
import ReportsPage from './pages/ReportsPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import Dashboard from './components/Dashboard/Dashboard';
import FollowUpsPage from './pages/FollowUpsPage';
import { AuthProvider } from './context/AuthContext';
import { CRMTypeProvider } from './context/CRMTypeContext';
import { NotificationsProvider, useNotifications } from './context/NotificationsContext';
import Cookies from 'js-cookie';
import MarketResearchPage from './pages/MarketResearchPage';
import VisitsPage from './pages/VisitsPage';
import OGXRealizationsPage from './pages/OGXRealizationsPage';
import ICXRealizationsPage from './pages/ICXRealizationsPage';
import CustomerSurveysPage from './pages/CustomerSurveysPage';
import EPsBackToProcess from './pages/EPsBackToProcess';
import LeadProfile from './pages/LeadProfile';
import LeadApplicationsPage from './components/Leads/LeadApplicationsPage';
import ProfilePage from './pages/ProfilePage';
import AuthCallbackPage from './pages/AuthCallbackPage';
import ChickenInvaders from './components/EasterEgg/ChickenInvaders';
import useEasterEgg from './hooks/useEasterEgg';

// Create a modern theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#037ef3',
      light: '#42a5f5',
      dark: '#1565c0',
    },
    secondary: {
      main: '#9c27b0',
      light: '#ba68c8',
      dark: '#7b1fa2',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 500, fontSize: '2.5rem' },
    h2: { fontWeight: 500, fontSize: '2rem' },
    h3: { fontWeight: 500, fontSize: '1.75rem' },
    h4: { fontWeight: 500, fontSize: '1.5rem' },
    h5: { fontWeight: 500, fontSize: '1.25rem' },
    h6: { fontWeight: 500, fontSize: '1rem' },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: '16px',
        },
      },
    },
  },
});

// Protected route component that checks for authentication
const ProtectedRoute = ({ children }) => {
  const token = Cookies.get('access_token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Public route component that redirects authenticated users
const PublicRoute = ({ children }) => {
  const token = Cookies.get('access_token');
  if (token) {
    return <Navigate to="/leads" replace />;
  }
  return children;
};

// Create router with future flags
const router = createBrowserRouter([
  {
    path: "/login",
    element: <PublicRoute><LoginPage /></PublicRoute>
  },
  {
    path: "/signup",
    element: <PublicRoute><SignupPage /></PublicRoute>
  },
  {
    path: "/profile",
    element: <ProtectedRoute><ProfilePage /></ProtectedRoute>
  },
  {
    path: "/",
    element: <ProtectedRoute><MainLayout><Dashboard /></MainLayout></ProtectedRoute>
  },
  {
    path: "/leads",
    element: <ProtectedRoute><MainLayout><LeadsPage /></MainLayout></ProtectedRoute>
  },
  {
    path: "/leads/:id",
    element: <ProtectedRoute><MainLayout><LeadProfile /></MainLayout></ProtectedRoute>
  },
  {
    path: "/follow-ups",
    element: <ProtectedRoute><MainLayout><FollowUpsPage /></MainLayout></ProtectedRoute>
  },
  {
    path: "/campaigns",
    element: <ProtectedRoute><MainLayout><CampaignsPage /></MainLayout></ProtectedRoute>
  },
  {
    path: "/calendar",
    element: <ProtectedRoute><MainLayout><CalendarPage /></MainLayout></ProtectedRoute>
  },
  {
    path: "/reports",
    element: <ProtectedRoute><MainLayout><ReportsPage /></MainLayout></ProtectedRoute>
  },
  {
    path: "/market-research",
    element: <ProtectedRoute><MainLayout><MarketResearchPage /></MainLayout></ProtectedRoute>
  },
  {
    path: "/visits",
    element: <ProtectedRoute><MainLayout><VisitsPage /></MainLayout></ProtectedRoute>
  },
  {
    path: "/ogx-realizations",
    element: <ProtectedRoute><MainLayout><OGXRealizationsPage /></MainLayout></ProtectedRoute>
  },
  {
    path: "/icx-realizations",
    element: <ProtectedRoute><MainLayout><ICXRealizationsPage /></MainLayout></ProtectedRoute>
  },
  {
    path: "/customer-surveys",
    element: <ProtectedRoute><MainLayout><CustomerSurveysPage /></MainLayout></ProtectedRoute>
  },
  {
    path: "/eps-back-to-process",
    element: <ProtectedRoute><MainLayout><EPsBackToProcess /></MainLayout></ProtectedRoute>
  },
  {
    path: "/lead-applications/:leadId",
    element: <ProtectedRoute><LeadApplicationsPage /></ProtectedRoute>
  },
  {
    path: "/leads/auth/callback",
    element: <AuthCallbackPage />
  },
  {
    path: "*",
    element: <Navigate to="/login" replace />
  }
], {
  future: {
    v7_startTransition: true,
    v7_relativeSplatPath: true
  },
  basename: '/'
});

// Create a component that will add the welcome notification
function NotificationInitializer() {
  const { addNotification } = useNotifications();

  useEffect(() => {
    addNotification({
      title: 'Welcome Message',
      message: 'Wello and Otify love you ❤️',
      type: 'success'
    });
  }, [addNotification]);

  return null;
}

function App() {
  const { showGame, setShowGame } = useEasterEgg();

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <NotificationsProvider>
        <NotificationInitializer />
      <AuthProvider>
        <CRMTypeProvider>
          <RouterProvider router={router} />
            {showGame && <ChickenInvaders onClose={() => setShowGame(false)} />}
        </CRMTypeProvider>
      </AuthProvider>
      </NotificationsProvider>
    </ThemeProvider>
  );
}

export default App;
