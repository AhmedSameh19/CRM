import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Button,
  Chip,
  useTheme,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Avatar,
  Tabs,
  Tab,
  ListItem,
  ListItemIcon,
  ListItemText,
  List as MUIList,
  Checkbox,
  TableSortLabel,
  Autocomplete,
  Snackbar,
  Alert,
  ListItemButton,
  ListItemText as MUIListItemText,
  ListItemIcon as MUIListItemIcon,
  List,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Close as CloseIcon,
  Save as SaveIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  Business as BusinessIcon,
  Event as EventIcon,
  Flag as FlagIcon,
  Language as LanguageIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  AssignmentInd as AssignmentIndIcon,
  LocalHospital as LocalHospitalIcon,
  Settings as SettingsIcon,
  FlightTakeoff as FlightTakeoffIcon,
  AttachMoney as AttachMoneyIcon,
  InsertDriveFile as InsertDriveFileIcon,
  Chat as ChatIcon,
  Home as HomeIcon,
  DirectionsCar as DirectionsCarIcon,
  EventAvailable as EventAvailableIcon,
  AccessTime as AccessTimeIcon,
  ContentCopy as ContentCopyIcon,
  Refresh as RefreshIcon,
  Print as PrintIcon,
  PersonAdd as PersonAddIcon,
} from '@mui/icons-material';
import { useCRMType } from '../context/CRMTypeContext';
import { getRealizations } from '../services/realizationsService';

import ExperienceTab from '../components/ExperienceTab';
import PostExperienceTab from '../components/PostExperienceTab';
import PreparationStepsTab from '../components/PreparationStepsTab';
import DateRangeFilter from '../components/DateRangeFilter';
import { keyframes } from '@mui/system';

// Add spinning animation
const spin = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

// Constants for the page
const countries = [
  'Egypt',
  'Morocco',
  'Tunisia',
  'Algeria',
  'Libya',
  'Sudan',
  'Other'
];

const languages = [
  'Arabic',
  'English',
  'French',
  'Spanish',
  'German',
  'Other'
];

const educationLevels = [
  'High School',
  'Bachelor',
  'Master',
  'PhD',
  'Other'
];

const exchangeTypes = [
  'GV',
  'GTa',
  'GTe'
];

const statuses = [
  'Approved',
  'Realized',
  'Finished',
  'Completed',
  'Approval_broken',
  'Realization_broken'
];

// Add this function after the existing helper functions
const formatDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '-';
  
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  
  return `${day}-${month}-${year}`;
};

// Add getCountryCode function
const getCountryCode = (homeMC) => {
  const countryCodes = {
    'Egypt': '+20',
    'Morocco': '+212',
    'Tunisia': '+216',
    'Algeria': '+213',
    'Libya': '+218',
    'Sudan': '+249',
    'Other': '+'
  };
  return countryCodes[homeMC] || '+';
};

// Add this function after the existing helper functions
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
};

// Add this function after the existing helper functions
const getUniqueHomeMCs = (leads) => {
  const uniqueMCs = new Set(leads.map(lead => lead.homeMC).filter(Boolean));
  return Array.from(uniqueMCs).sort();
};

// Add this function after the existing helper functions
const getUniqueHomeLCs = (leads) => {
  const uniqueLCs = new Set(leads.map(lead => lead.homeLC).filter(Boolean));
  return Array.from(uniqueLCs).sort();
};

// Add this function after the existing helper functions
const getUniqueHostMCs = (leads) => {
  const uniqueMCs = new Set(leads.map(lead => lead.hostMC).filter(Boolean));
  return Array.from(uniqueMCs).sort();
};

// Add these functions after the existing helper functions
const getUniqueHostLCs = (leads) => {
  const uniqueLCs = new Set(leads.map(lead => lead.hostLC).filter(Boolean));
  return Array.from(uniqueLCs).sort();
};

// Add this after the existing constants
const members = [
  'Magi Moussa',
  'Karim kafafy',
  'Rawan Ayman'
];

function OGXRealizationsPage({ crmTypeOverride }) {
  const context = useCRMType();
  const crmType = crmTypeOverride || context.crmType;
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [selectedExchangeType, setSelectedExchangeType] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [leads, setLeads] = useState([]);
  const [originalLeads, setOriginalLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openProfileDialog, setOpenProfileDialog] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [newLead, setNewLead] = useState({
    fullName: '',
    email: '',
    phone: '',
    country: '',
    city: '',
    language: '',
    educationLevel: '',
    exchangeType: '',
    status: 'New Lead',
    comments: [],
    followups: []
  });
  const [tab, setTab] = useState(0);
  const [prepState, setPrepState] = useState({});
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('id');
  const [selectedHomeMC, setSelectedHomeMC] = useState('');
  const [selectedHomeLC, setSelectedHomeLC] = useState('');
  const [selectedHostLC, setSelectedHostLC] = useState('');
  const [uniqueHomeMCs, setUniqueHomeMCs] = useState([]);
  const [uniqueHomeLCs, setUniqueHomeLCs] = useState([]);
  const [uniqueHostMCs, setUniqueHostMCs] = useState([]);
  const [uniqueHostLCs, setUniqueHostLCs] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  const [dateRange, setDateRange] = useState({ startDate: null, endDate: null });
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState('');
  const [assignedMembers, setAssignedMembers] = useState({});
  const [openAssignmentDialog, setOpenAssignmentDialog] = useState(false);
  const [selectedLeadForAssignment, setSelectedLeadForAssignment] = useState(null);

  // Add useEffect to save prepState to localStorage when it changes
  useEffect(() => {
    if (selectedLead) {
      localStorage.setItem(`prepState_${selectedLead.id}`, JSON.stringify(prepState[selectedLead.id]));
    }
  }, [prepState, selectedLead]);

  // Add useEffect to update uniqueHomeMCs and uniqueHomeLCs when leads change
  useEffect(() => {
    if (originalLeads.length > 0) {
      setUniqueHomeMCs(getUniqueHomeMCs(originalLeads));
      setUniqueHomeLCs(getUniqueHomeLCs(originalLeads));
    }
  }, [originalLeads]);

  // Add useEffect to update uniqueHostMCs when leads change
  useEffect(() => {
    if (originalLeads.length > 0) {
      setUniqueHostMCs(getUniqueHostMCs(originalLeads));
    }
  }, [originalLeads]);

  // Add useEffect to update unique values when leads change
  useEffect(() => {
    if (originalLeads.length > 0) {
      setUniqueHostMCs(getUniqueHostMCs(originalLeads));
      setUniqueHostLCs(getUniqueHostLCs(originalLeads));
      setUniqueHomeLCs(getUniqueHomeLCs(originalLeads));
    }
  }, [originalLeads]);

  // Move fetchLeads outside useEffect so it can be called from the button
    const fetchLeads = async () => {
      try {
        setLoading(true);
        console.log('Fetching OGX leads...');
        const data = await getRealizations();
        console.log('OGX leads data:', data);
        console.log('OGX leads:', data.ogx);
      setOriginalLeads(data.ogx);
        setLeads(data.ogx);
      setSnackbar({
        open: true,
        message: `Successfully loaded ${data.ogx.length} Expected Realizations from AIESEC API`,
        severity: 'success'
      });
        setError(null);
      } catch (err) {
        console.error('Error fetching leads:', err);
        setError('Failed to fetch leads. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

  // useEffect for initial load
  useEffect(() => {
    fetchLeads();
  }, []);

  // Add useEffect to trigger search when filters change
  useEffect(() => {
    handleSearch();
  }, [searchTerm, selectedCountry, selectedLanguage, selectedExchangeType, selectedStatus]);

  const handleDateFilterChange = (dateFilter) => {
    setDateRange(dateFilter);
    // Trigger search with new date filter
    handleSearch(dateFilter);
  };

  const handleSearch = (searchDateFilter = dateRange) => {
    const filteredLeads = originalLeads.filter((lead) => {
      // Apply date filter if field and dates are set
      if (searchDateFilter?.field && searchDateFilter?.startDate && searchDateFilter?.endDate) {
        const leadDate = new Date(lead[searchDateFilter.field]);
        if (leadDate < searchDateFilter.startDate || leadDate > searchDateFilter.endDate) {
          return false;
        }
      }

      // Rest of your existing search filters
      if (!lead) return false;

      // Search term filter
      const matchesSearch = 
        (lead.id?.toString() || '').includes(searchTerm) ||
        (lead.opportunityId?.toString() || '').includes(searchTerm) ||
        (lead.oppId?.toString() || '').includes(searchTerm) ||
        (lead.opportunity_id?.toString() || '').includes(searchTerm) ||
        (lead.fullName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (lead.phone?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        `${getCountryCode(lead.homeMC || '')} ${lead.phone || ''}`.toLowerCase().includes(searchTerm.toLowerCase());

      // Home MC filter
      const matchesMC = selectedCountry === 'Show All' || !selectedCountry || lead.homeMC === selectedCountry;

      // Home LC filter
      const matchesLC = selectedLanguage === 'Show All' || !selectedLanguage || lead.homeLC === selectedLanguage;

      // Host LC filter
      const matchesHostLC = selectedHostLC === 'Show All' || !selectedHostLC || lead.hostLC === selectedHostLC;

      // Product filter
      const matchesProduct = !selectedExchangeType || lead.programme === selectedExchangeType;

      // Status filter - make it case insensitive
      const matchesStatus = selectedStatus === 'Show All' || 
                          !selectedStatus || 
                          (lead.status && lead.status.toLowerCase() === selectedStatus.toLowerCase());

      return matchesSearch && matchesMC && matchesLC && matchesHostLC && matchesProduct && matchesStatus;
    });

    setLeads(filteredLeads);
  };

  const handleAddLead = () => {
    setSelectedLead(null);
    setNewLead({
      fullName: '',
      email: '',
      phone: '',
      country: '',
      city: '',
      language: '',
      educationLevel: '',
      exchangeType: '',
      status: 'New Lead',
      comments: [],
      followups: []
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedLead(null);
    setNewLead({
      fullName: '',
      email: '',
      phone: '',
      country: '',
      city: '',
      language: '',
      educationLevel: '',
      exchangeType: '',
      status: 'New Lead',
      comments: [],
      followups: []
    });
  };

  const handleInputChange = (field) => (event) => {
    setNewLead(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSaveLead = () => {
    const now = new Date().toISOString();
    let updatedLeads;

    if (selectedLead) {
      // Editing existing lead
      updatedLeads = leads.map(lead =>
        lead.id === selectedLead.id
          ? { ...newLead, id: selectedLead.id, lastUpdated: now }
          : lead
      );
    } else {
      // Adding new lead
      const leadToAdd = {
        ...newLead,
        id: Date.now(),
        createdAt: now,
        lastUpdated: now
      };
      updatedLeads = [...leads, leadToAdd];
    }

    setLeads(updatedLeads);
    handleCloseDialog();
    handleSearch();
  };

  const handleDeleteLead = (leadId) => {
    const updatedLeads = leads.filter(lead => lead.id !== leadId);
    setLeads(updatedLeads);
    handleSearch();
  };

  const handleOpenProfile = (lead) => {
    setSelectedLead(lead);
    setOpenProfileDialog(true);
    // Load prepState for this lead from localStorage with proper checks
    try {
      const saved = localStorage.getItem(`prepState_${lead.id}`);
      if (saved) {
        const parsedState = JSON.parse(saved);
        setPrepState(prev => ({
          ...prev,
          [lead.id]: parsedState
        }));
      } else {
        // Initialize with empty state if nothing is saved
        setPrepState(prev => ({
          ...prev,
          [lead.id]: {}
        }));
      }
    } catch (error) {
      console.error('Error loading prepState:', error);
      // Initialize with empty state if there's an error
      setPrepState(prev => ({
        ...prev,
        [lead.id]: {}
      }));
    }
  };

  const handleCloseProfile = () => {
    setSelectedLead(null);
    setOpenProfileDialog(false);
  };

  const handleEditLead = (lead) => {
    setSelectedLead(lead);
    setNewLead(lead);
    setOpenDialog(true);
  };

  const copyToClipboard = (value, title, lead) => {
    // Implement copy to clipboard functionality
    console.log(`Copying ${title} to clipboard: ${value}`);
  };

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortData = (data, orderBy, order) => {
    return [...data].sort((a, b) => {
      const orderModifier = order === 'asc' ? 1 : -1;
      if (orderBy === 'id') {
        return a.id.localeCompare(b.id) * orderModifier;
      } else if (orderBy === 'fullName') {
        return a.fullName.localeCompare(b.fullName) * orderModifier;
      } else if (orderBy === 'phone') {
        return a.phone.localeCompare(b.phone) * orderModifier;
      } else if (orderBy === 'homeLC') {
        return a.homeLC.localeCompare(b.homeLC) * orderModifier;
      } else if (orderBy === 'homeMC') {
        return a.homeMC.localeCompare(b.homeMC) * orderModifier;
      } else if (orderBy === 'programme') {
        return a.programme.localeCompare(b.programme) * orderModifier;
      } else if (orderBy === 'status') {
        return a.status.localeCompare(b.status) * orderModifier;
      } else if (orderBy === 'daysTillRealization') {
        return calculateDaysTillRealization(a.apdDate, a.slotStartDate) - calculateDaysTillRealization(b.apdDate, b.slotStartDate) * orderModifier;
      } else if (orderBy === 'apdDate') {
        return a.apdDate.localeCompare(b.apdDate) * orderModifier;
      } else if (orderBy === 'slotStartDate') {
        return a.slotStartDate.localeCompare(b.slotStartDate) * orderModifier;
      }
      return 0;
    });
  };

  const calculateDaysTillRealization = (apdDate, slotStartDate) => {
    if (!slotStartDate) return '-';
    const today = new Date();
    const slotStart = new Date(slotStartDate);
    const diffTime = slotStart - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const handleSelectLead = (leadId) => {
    setSelectedLeads(prev => {
      if (prev.includes(leadId)) {
        return prev.filter(id => id !== leadId);
      } else {
        return [...prev, leadId];
      }
    });
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      const currentPageLeadIds = leads.map(lead => lead.id);
      setSelectedLeads(currentPageLeadIds);
    } else {
      setSelectedLeads([]);
    }
  };

  const handleAssignClick = () => {
    setAssignDialogOpen(true);
  };

  const handleAssignClose = () => {
    setAssignDialogOpen(false);
    setSelectedMember('');
  };

  const handleAssign = () => {
    if (!selectedMember || selectedLeads.length === 0) return;

    // Store the assignments in localStorage
    const assignments = JSON.parse(localStorage.getItem('lead_assignments') || '{}');
    selectedLeads.forEach(leadId => {
      assignments[leadId] = selectedMember;
    });
    localStorage.setItem('lead_assignments', JSON.stringify(assignments));
    
    // Show success message
    setSnackbar({
      open: true,
      message: `Successfully assigned ${selectedLeads.length} leads to member`,
      severity: 'success'
    });
    
    // Clear selections and close dialog
    setSelectedLeads([]);
    handleAssignClose();
  };

  // Function to get assigned member for a lead
  const getAssignedMember = (leadId) => {
    const assignments = JSON.parse(localStorage.getItem('lead_assignments') || '{}');
    return assignments[leadId] || null;
  };

  const handleOpenAssignmentDialog = (lead) => {
    setSelectedLeadForAssignment(lead);
    setOpenAssignmentDialog(true);
  };

  const handleCloseAssignmentDialog = () => {
    setOpenAssignmentDialog(false);
    setSelectedLeadForAssignment(null);
  };

  const handleAssignMember = (member) => {
    if (selectedLeads.length > 0) {
      // Assign to all selected leads
      setAssignedMembers(prev => {
        const newState = { ...prev };
        selectedLeads.forEach(leadId => {
          newState[leadId] = member;
        });
        return newState;
      });
    } else if (selectedLeadForAssignment) {
      // Assign to single lead
      setAssignedMembers(prev => ({
        ...prev,
        [selectedLeadForAssignment.id]: member
      }));
    }
    handleCloseAssignmentDialog();
  };

  const handleUnassignMember = (leadId) => {
    setAssignedMembers(prev => {
      const newState = { ...prev };
      delete newState[leadId];
      return newState;
    });
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    const selectedLeadsToPrint = selectedLeads.length > 0 
      ? leads.filter(lead => selectedLeads.includes(lead.id))
      : leads;

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>OGX Realizations Report</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 20px;
              background: white;
            }
            .header {
              display: flex;
              align-items: center;
              margin-bottom: 30px;
              padding-bottom: 20px;
              border-bottom: 2px solid #1976d2;
            }
            .header .logo {
              width: 80px;
              height: 80px;
              margin-right: 20px;
            }
            .header .title {
              flex: 1;
            }
            .header h1 {
              margin: 0;
              color: #1976d2;
              font-size: 24px;
            }
            .header p {
              margin: 5px 0 0;
              color: #666;
            }
            .header .stats {
              display: flex;
              gap: 20px;
              margin-top: 20px;
            }
            .header .stat-item {
              background: #f5f5f5;
              padding: 10px 20px;
              border-radius: 8px;
              text-align: center;
            }
            .header .stat-item strong {
              display: block;
              font-size: 24px;
              color: #1976d2;
              margin-bottom: 5px;
            }
            .header .stat-item span {
              color: #666;
              font-size: 14px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
            }
            th, td {
              border: 1px solid #ddd;
              padding: 12px;
              text-align: left;
            }
            th {
              background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%) !important;
              color: white !important;
              font-weight: 600;
              font-size: 12px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              border: none !important;
              line-height: 1.1;
            }
            tr:nth-child(even) {
              background-color: #f9f9f9;
            }
            .chip {
              display: inline-block;
              padding: 4px 8px;
              border-radius: 16px;
              font-size: 11px;
              font-weight: 600;
              color: white;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            .chip.gv { background-color: #F85A40; }
            .chip.gta { background-color: #0CB9C1; }
            .chip.gte { background-color: #F48924; }
            .chip.approved { background-color: #4caf50; }
            .chip.rejected { background-color: #f44336; }
            .chip.on-hold { background-color: #ff9800; }
            .chip.realized { background-color: #1976d2; }
            .chip.finished { background-color: #ffc107; }
            .chip.completed { background-color: #ff9800; }
            @media print {
              body {
                padding: 0;
              }
              .header {
                margin-bottom: 20px;
              }
              table {
                font-size: 12px;
              }
              th, td {
                padding: 8px;
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <img src="/assets/images/Accelerator logo.png" alt="AIESEC in Egypt CRM" class="logo" />
            <div class="title">
              <h1>OGX Realizations Report</h1>
              <p>Generated on ${new Date().toLocaleDateString()}</p>
              <div class="stats">
                <div class="stat-item">
                  <strong>${selectedLeadsToPrint.length}</strong>
                  <span>Total Realizations</span>
                </div>
                <div class="stat-item">
                  <strong>${selectedLeadsToPrint.filter(lead => lead.status?.toLowerCase() === 'approved').length}</strong>
                  <span>Approved</span>
                </div>
                <div class="stat-item">
                  <strong>${selectedLeadsToPrint.filter(lead => lead.status?.toLowerCase() === 'realized').length}</strong>
                  <span>Realized</span>
                </div>
              </div>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Home LC</th>
                <th>Home MC</th>
                <th>Host MC</th>
                <th>Host LC</th>
                <th>Product</th>
                <th>Status</th>
                <th>Days till Realization</th>
                <th>Date Approved</th>
                <th>Expected Realization Date</th>
                <th>Assigned Member</th>
              </tr>
            </thead>
            <tbody>
              ${selectedLeadsToPrint.map(lead => `
                <tr>
                  <td>${lead.fullName || '-'}</td>
                  <td>${getCountryCode(lead.homeMC)} ${lead.phone || '-'}</td>
                  <td>${lead.homeLC || '-'}</td>
                  <td>${lead.homeMC || '-'}</td>
                  <td>${lead.hostMC || '-'}</td>
                  <td>${lead.hostLC || '-'}</td>
                  <td>
                    <span class="chip ${lead.programme?.toLowerCase()}">${lead.programme || '-'}</span>
                  </td>
                  <td style="background-color: ${lead.status?.toLowerCase() === 'approved' ? '#4caf50' : 
                      lead.status?.toLowerCase() === 'realized' ? '#1976d2' : 
                      lead.status?.toLowerCase() === 'finished' ? '#ffc107' : 
                      lead.status?.toLowerCase() === 'completed' ? '#ff9800' : 
                      lead.status?.toLowerCase() === 'rejected' ? '#f44336' : 
                      lead.status?.toLowerCase() === 'on hold' ? '#ff9800' : '#e0e0e0'}; 
                      color: #fff; 
                      font-weight: 700; 
                      font-size: 0.875rem;
                      padding: 4px 8px;
                      border-radius: 4px;
                      text-align: center;">${lead.status}</td>
                  <td>${calculateDaysTillRealization(lead.apdDate, lead.slotStartDate)}</td>
                  <td>${formatDate(lead.apdDate) || '-'}</td>
                  <td>${formatDate(lead.slotStartDate) || '-'}</td>
                  <td>${assignedMembers[lead.id] || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  return (
    <Box sx={{ position: 'relative', minHeight: '80vh' }}>
      {loading && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: 'rgba(255, 255, 255, 0.9)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            borderRadius: 2,
          }}
        >
          <Box
            component="img"
            src="/assets/images/Accelerator logo.png"
            alt="Loading..."
            sx={{
              width: 80,
              height: 80,
              animation: `${spin} 2s linear infinite`,
              mb: 2
            }}
          />
          <Typography variant="h6" color="primary" sx={{ fontWeight: 500 }}>
            Loading Realizations...
          </Typography>
        </Box>
      )}
      <Box sx={{ p: { xs: 1, sm: 3 }, position: 'relative', minHeight: '80vh' }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, mb: { xs: 2, sm: 3 }, gap: { xs: 2, sm: 0 } }}>
          <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main', fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>
          OGX Realizations
        </Typography>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 1, sm: 2 }, width: { xs: '100%', sm: 'auto' } }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<RefreshIcon />}
            onClick={fetchLeads}
            disabled={loading}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Refresh API
          </Button>
          <DateRangeFilter onDateFilterChange={handleDateFilterChange} />
        </Box>
      </Box>

      <Card sx={{ mb: { xs: 2, sm: 3 } }}>
        <CardContent sx={{ p: { xs: 1, sm: 2 } }}>
          <Grid container spacing={{ xs: 1, sm: 2 }} alignItems="center">
            <Grid item xs={12} sm={6} md={2.4}>
              <TextField
                fullWidth
                label="Search EPs"
                variant="outlined"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />
                  ),
                  endAdornment: searchTerm && (
                    <IconButton 
                      size="small" 
                      onClick={() => setSearchTerm('')}
                      sx={{ 
                        color: 'text.secondary',
                        '&:hover': { color: 'primary.main' }
                      }}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  )
                }}
                placeholder="Search by EP ID, OP ID, name, or phone..."
                sx={{
                  '& .MuiOutlinedInput-root': {
                    height: { xs: '48px', sm: '56px' },
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <FormControl fullWidth>
                <Autocomplete
                  value={selectedCountry}
                  onChange={(event, newValue) => {
                    setSelectedCountry(newValue);
                  }}
                  options={['Show All', ...uniqueHostMCs]}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Host MC"
                      variant="outlined"
                      sx={{
                          minWidth: { xs: '100%', sm: '156px' },
                        '& .MuiOutlinedInput-root': {
                          height: { xs: '48px', sm: '56px' },
                          fontSize: { xs: '0.875rem', sm: '1rem' },
                          '& fieldset': {
                            borderColor: 'rgba(0, 0, 0, 0.23)',
                          },
                          '&:hover fieldset': {
                            borderColor: 'primary.main',
                          },
                          '&.Mui-focused fieldset': {
                            borderColor: 'primary.main',
                          },
                        },
                      }}
                    />
                  )}
                  ListboxProps={{
                    sx: {
                      maxHeight: '300px',
                        minWidth: { xs: '100% !important', sm: '156px !important' },
                      '& .MuiAutocomplete-option': {
                        fontSize: { xs: '0.875rem', sm: '0.9rem' },
                        padding: '8px 16px',
                        minHeight: '40px'
                      }
                    }
                  }}
                />
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <FormControl fullWidth>
                <Autocomplete
                  value={selectedHostLC}
                  onChange={(event, newValue) => {
                    setSelectedHostLC(newValue);
                  }}
                  options={['Show All', ...uniqueHostLCs]}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Host LC"
                      variant="outlined"
                      sx={{
                          minWidth: { xs: '100%', sm: '156px' },
                        '& .MuiOutlinedInput-root': {
                          height: { xs: '48px', sm: '56px' },
                          fontSize: { xs: '0.875rem', sm: '1rem' },
                          '& fieldset': {
                            borderColor: 'rgba(0, 0, 0, 0.23)',
                          },
                          '&:hover fieldset': {
                            borderColor: 'primary.main',
                          },
                          '&.Mui-focused fieldset': {
                            borderColor: 'primary.main',
                          },
                        },
                      }}
                    />
                  )}
                  ListboxProps={{
                    sx: {
                      maxHeight: '300px',
                        minWidth: { xs: '100% !important', sm: '156px !important' },
                      '& .MuiAutocomplete-option': {
                        fontSize: { xs: '0.875rem', sm: '0.9rem' },
                        padding: '8px 16px',
                        minHeight: '40px'
                      }
                    }
                  }}
                />
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <FormControl fullWidth>
                <Autocomplete
                  value={selectedLanguage}
                  onChange={(event, newValue) => {
                    setSelectedLanguage(newValue);
                  }}
                  options={['Show All', ...uniqueHomeLCs]}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Home LC"
                      variant="outlined"
                      sx={{
                          minWidth: { xs: '100%', sm: '156px' },
                        '& .MuiOutlinedInput-root': {
                          height: { xs: '48px', sm: '56px' },
                          fontSize: { xs: '0.875rem', sm: '1rem' },
                          '& fieldset': {
                            borderColor: 'rgba(0, 0, 0, 0.23)',
                          },
                          '&:hover fieldset': {
                            borderColor: 'primary.main',
                          },
                          '&.Mui-focused fieldset': {
                            borderColor: 'primary.main',
                          },
                        },
                      }}
                    />
                  )}
                  ListboxProps={{
                    sx: {
                      maxHeight: '300px',
                        minWidth: { xs: '100% !important', sm: '156px !important' },
                      '& .MuiAutocomplete-option': {
                        fontSize: { xs: '0.875rem', sm: '0.9rem' },
                        padding: '8px 16px',
                        minHeight: '40px'
                      }
                    }
                  }}
                />
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <FormControl fullWidth>
                <InputLabel>Product</InputLabel>
                <Select
                  value={selectedExchangeType}
                  onChange={(e) => setSelectedExchangeType(e.target.value)}
                  label="Product"
                  sx={{
                    height: { xs: '48px', sm: '56px' },
                      minWidth: { xs: '100%', sm: '156px' },
                    '& .MuiSelect-select': {
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      padding: { xs: '8px 14px', sm: '12px 14px' }
                    }
                  }}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        maxHeight: '300px',
                          minWidth: { xs: '100% !important', sm: '156px !important' },
                        '& .MuiMenuItem-root': {
                          fontSize: { xs: '0.875rem', sm: '0.9rem' },
                          padding: '8px 16px',
                          minHeight: '40px'
                        }
                      }
                    }
                  }}
                >
                  <MenuItem value="">
                    <em>All Products</em>
                  </MenuItem>
                  {exchangeTypes.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={selectedStatus}
                  onChange={(e) => {
                    console.log('Status changed to:', e.target.value);
                    setSelectedStatus(e.target.value);
                  }}
                  label="Status"
                  sx={{
                    height: { xs: '48px', sm: '56px' },
                      minWidth: { xs: '100%', sm: '156px' },
                    '& .MuiSelect-select': {
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      padding: { xs: '8px 14px', sm: '12px 14px' }
                    }
                  }}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        maxHeight: '300px',
                          minWidth: { xs: '100% !important', sm: '156px !important' },
                        '& .MuiMenuItem-root': {
                          fontSize: { xs: '0.875rem', sm: '0.9rem' },
                          padding: '8px 16px',
                          minHeight: '40px'
                        }
                      }
                    }
                  }}
                >
                  <MenuItem value="">
                    <em>All Statuses</em>
                  </MenuItem>
                  {statuses.map((status) => (
                    <MenuItem key={status} value={status}>
                      {status}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ mb: { xs: 2, sm: 3 } }}>
        <CardContent sx={{ p: { xs: 1, sm: 2 }, overflowX: 'auto' }}>
          <TableContainer 
            component={Paper} 
            elevation={0}
            sx={{
              overflowX: 'auto',
              '& .MuiTable-root': {
                minWidth: { xs: 1200, sm: 1400 }
              }
            }}
          >
            <Table>
              <TableHead>
                <TableRow>
                    <TableCell padding="checkbox">
                      <Checkbox
                        indeterminate={selectedLeads.length > 0 && selectedLeads.length < leads.length}
                        checked={leads.length > 0 && selectedLeads.length === leads.length}
                        onChange={handleSelectAll}
                      />
                  </TableCell>
                  <TableCell sx={{ 
                    whiteSpace: 'nowrap',
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    py: { xs: 1, sm: 2 }
                  }}>
                    <TableSortLabel
                      active={orderBy === 'fullName'}
                      direction={orderBy === 'fullName' ? order : 'asc'}
                      onClick={() => handleRequestSort('fullName')}
                    >
                      Name
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ 
                    whiteSpace: 'nowrap',
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    py: { xs: 1, sm: 2 }
                  }}>
                    <TableSortLabel
                      active={orderBy === 'phone'}
                      direction={orderBy === 'phone' ? order : 'asc'}
                      onClick={() => handleRequestSort('phone')}
                    >
                      Phone Number
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ 
                    whiteSpace: 'nowrap',
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    py: { xs: 1, sm: 2 }
                  }}>
                    <TableSortLabel
                      active={orderBy === 'homeLC'}
                      direction={orderBy === 'homeLC' ? order : 'asc'}
                      onClick={() => handleRequestSort('homeLC')}
                    >
                      Home LC
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ 
                    whiteSpace: 'nowrap',
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    py: { xs: 1, sm: 2 }
                  }}>
                    <TableSortLabel
                      active={orderBy === 'homeMC'}
                      direction={orderBy === 'homeMC' ? order : 'asc'}
                      onClick={() => handleRequestSort('homeMC')}
                    >
                      Home MC
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ 
                    whiteSpace: 'nowrap',
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    py: { xs: 1, sm: 2 }
                  }}>
                    <TableSortLabel
                      active={orderBy === 'hostMC'}
                      direction={orderBy === 'hostMC' ? order : 'asc'}
                      onClick={() => handleRequestSort('hostMC')}
                    >
                      Host MC
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ 
                    whiteSpace: 'nowrap',
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    py: { xs: 1, sm: 2 }
                  }}>
                    <TableSortLabel
                      active={orderBy === 'hostLC'}
                      direction={orderBy === 'hostLC' ? order : 'asc'}
                      onClick={() => handleRequestSort('hostLC')}
                    >
                      Host LC
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ 
                    whiteSpace: 'nowrap',
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    py: { xs: 1, sm: 2 }
                  }}>
                    <TableSortLabel
                      active={orderBy === 'programme'}
                      direction={orderBy === 'programme' ? order : 'asc'}
                      onClick={() => handleRequestSort('programme')}
                    >
                      Product
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ 
                    whiteSpace: 'nowrap',
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    py: { xs: 1, sm: 2 }
                  }}>
                    <TableSortLabel
                      active={orderBy === 'status'}
                      direction={orderBy === 'status' ? order : 'asc'}
                      onClick={() => handleRequestSort('status')}
                    >
                      Status
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ 
                    whiteSpace: 'nowrap',
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    py: { xs: 1, sm: 2 }
                  }}>
                    <TableSortLabel
                      active={orderBy === 'daysTillRealization'}
                      direction={orderBy === 'daysTillRealization' ? order : 'asc'}
                      onClick={() => handleRequestSort('daysTillRealization')}
                    >
                      Days till Realization
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ 
                    whiteSpace: 'nowrap',
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    py: { xs: 1, sm: 2 }
                  }}>
                    <TableSortLabel
                      active={orderBy === 'apdDate'}
                      direction={orderBy === 'apdDate' ? order : 'asc'}
                      onClick={() => handleRequestSort('apdDate')}
                    >
                      Date Approved
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ 
                    whiteSpace: 'nowrap',
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    py: { xs: 1, sm: 2 }
                  }}>
                    <TableSortLabel
                      active={orderBy === 'slotStartDate'}
                      direction={orderBy === 'slotStartDate' ? order : 'asc'}
                      onClick={() => handleRequestSort('slotStartDate')}
                    >
                      Expected Realization date
                    </TableSortLabel>
                  </TableCell>
                    <TableCell sx={{ 
                      whiteSpace: 'nowrap',
                      fontSize: { xs: '0.75rem', sm: '0.875rem' },
                      py: { xs: 1, sm: 2 }
                    }}>
                      Assigned Member
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leads.length === 0 ? (
                  <TableRow>
                      <TableCell colSpan={13} align="center">
                      <Typography variant="body2" color="text.secondary">
                        No EPs found. Adjust your search criteria.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  sortData(leads, orderBy, order).map((lead) => (
                    <TableRow 
                      key={lead.id}
                      hover
                      onClick={() => handleOpenProfile(lead)}
                      sx={{ 
                        cursor: 'pointer',
                        '&:hover': {
                          bgcolor: theme.palette.action.hover
                        }
                      }}
                    >
                        <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            checked={selectedLeads.includes(lead.id)}
                            onChange={(e) => {
                              e.stopPropagation();
                              handleSelectLead(lead.id);
                            }}
                          />
                      </TableCell>
                      <TableCell sx={{ 
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        py: { xs: 1, sm: 2 }
                      }}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Avatar sx={{ 
                            bgcolor: 'primary.main', 
                            width: { xs: 24, sm: 32 }, 
                            height: { xs: 24, sm: 32 },
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                          }}>
                            {lead.fullName?.[0]?.toUpperCase()}
                          </Avatar>
                          <Typography variant="body2">
                            {lead.fullName}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ 
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        py: { xs: 1, sm: 2 }
                      }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2">
                            {getCountryCode(lead.homeMC)} {lead.phone}
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyToClipboard(lead.phone, 'Phone Number', lead);
                            }}
                            sx={{
                              color: 'primary.main',
                              '&:hover': {
                                backgroundColor: 'rgba(25, 118, 210, 0.08)'
                              }
                            }}
                          >
                            <ContentCopyIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ 
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        py: { xs: 1, sm: 2 }
                      }}>
                        <Typography variant="body2">
                          {lead.homeLC}
                          </Typography>
                      </TableCell>
                      <TableCell sx={{ 
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        py: { xs: 1, sm: 2 }
                      }}>
                        <Typography variant="body2">
                          {lead.homeMC}
                          </Typography>
                      </TableCell>
                      <TableCell sx={{ 
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        py: { xs: 1, sm: 2 }
                      }}>
                        <Typography variant="body2">
                          {lead.hostMC}
                          </Typography>
                      </TableCell>
                      <TableCell sx={{ 
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        py: { xs: 1, sm: 2 }
                      }}>
                        <Typography variant="body2">
                          {lead.hostLC}
                          </Typography>
                      </TableCell>
                      <TableCell sx={{ 
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        py: { xs: 1, sm: 2 }
                      }}>
                        <Chip
                          label={lead.programme}
                          sx={{
                            bgcolor: lead.programme?.toLowerCase() === 'gv' ? '#F85A40' :
                                    lead.programme?.toLowerCase() === 'gta' ? '#0CB9C1' :
                                    lead.programme?.toLowerCase() === 'gte' ? '#F48924' : '#e0e0e0',
                            color: '#fff',
                            fontWeight: 700,
                            fontSize: { xs: '0.75rem', sm: '0.875rem' }
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ 
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        py: { xs: 1, sm: 2 }
                      }}>
                        <Chip
                          label={lead.status}
                          sx={{
                              bgcolor: lead.status?.toLowerCase() === 'approved' ? '#4caf50' :
                                      lead.status?.toLowerCase() === 'realized' ? '#1976d2' :
                                      lead.status?.toLowerCase() === 'finished' ? '#ffc107' :
                                      lead.status?.toLowerCase() === 'completed' ? '#ff9800' :
                                      lead.status?.toLowerCase() === 'rejected' ? '#f44336' :
                                      lead.status?.toLowerCase() === 'on hold' ? '#ff9800' : '#e0e0e0',
                              color: '#fff',
                              fontWeight: 700,
                              fontSize: { xs: '0.75rem', sm: '0.875rem' },
                              px: 2
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ 
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        py: { xs: 1, sm: 2 }
                      }}>
                        <Typography variant="body2">
                          {calculateDaysTillRealization(lead.apdDate, lead.slotStartDate)}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ 
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        py: { xs: 1, sm: 2 }
                      }}>
                        <Typography variant="body2">
                          {formatDate(lead.apdDate)}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ 
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        py: { xs: 1, sm: 2 }
                      }}>
                        <Typography variant="body2">
                          {formatDate(lead.slotStartDate)}
                        </Typography>
                      </TableCell>
                        <TableCell sx={{ 
                          fontSize: { xs: '0.75rem', sm: '0.875rem' },
                          py: { xs: 1, sm: 2 }
                        }}>
                          {assignedMembers[lead.id] ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Chip
                                label={assignedMembers[lead.id]}
                                size="small"
                                color="primary"
                                onDelete={(e) => {
                                  e.stopPropagation();
                                  handleUnassignMember(lead.id);
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenAssignmentDialog(lead);
                                }}
                                sx={{
                                  '&:hover': {
                                    backgroundColor: 'primary.dark'
                                  }
                                }}
                              />
                            </Box>
                          ) : (
                            <Button
                              size="small"
                              startIcon={<PersonAddIcon />}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenAssignmentDialog(lead);
                              }}
                              sx={{
                                color: 'primary.main',
                                '&:hover': {
                                  backgroundColor: 'rgba(25, 118, 210, 0.08)'
                                }
                              }}
                            >
                              Assign (coming soon)
                            </Button>
                          )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Add/Edit Lead Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedLead ? 'Edit Lead' : 'Add New Lead'}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Full Name"
                value={newLead.fullName}
                onChange={handleInputChange('fullName')}
                required
                InputProps={{
                  startAdornment: <PersonIcon sx={{ mr: 1, color: 'primary.main' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={newLead.email}
                onChange={handleInputChange('email')}
                required
                InputProps={{
                  startAdornment: <EmailIcon sx={{ mr: 1, color: 'primary.main' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Phone"
                value={newLead.phone}
                onChange={handleInputChange('phone')}
                required
                InputProps={{
                  startAdornment: <PhoneIcon sx={{ mr: 1, color: 'primary.main' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Country</InputLabel>
                <Select
                  value={newLead.country}
                  onChange={handleInputChange('country')}
                  label="Country"
                  required
                  startAdornment={<FlagIcon sx={{ mr: 1, color: 'primary.main' }} />}
                >
                  {countries.map((country) => (
                    <MenuItem key={country} value={country}>
                      {country}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="City"
                value={newLead.city}
                onChange={handleInputChange('city')}
                required
                InputProps={{
                  startAdornment: <LocationIcon sx={{ mr: 1, color: 'primary.main' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Language</InputLabel>
                <Select
                  value={newLead.language}
                  onChange={handleInputChange('language')}
                  label="Language"
                  required
                  startAdornment={<LanguageIcon sx={{ mr: 1, color: 'primary.main' }} />}
                >
                  {languages.map((language) => (
                    <MenuItem key={language} value={language}>
                      {language}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Education Level</InputLabel>
                <Select
                  value={newLead.educationLevel}
                  onChange={handleInputChange('educationLevel')}
                  label="Education Level"
                  required
                  startAdornment={<SchoolIcon sx={{ mr: 1, color: 'primary.main' }} />}
                >
                  {educationLevels.map((level) => (
                    <MenuItem key={level} value={level}>
                      {level}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Exchange Type</InputLabel>
                <Select
                  value={newLead.exchangeType}
                  onChange={handleInputChange('exchangeType')}
                  label="Exchange Type"
                  required
                  startAdornment={<WorkIcon sx={{ mr: 1, color: 'primary.main' }} />}
                >
                  {exchangeTypes.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={newLead.status}
                  onChange={handleInputChange('status')}
                  label="Status"
                  required
                  startAdornment={<EventIcon sx={{ mr: 1, color: 'primary.main' }} />}
                >
                  {statuses.map((status) => (
                    <MenuItem key={status} value={status}>
                      {status}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button 
            onClick={handleSaveLead} 
            variant="contained" 
            color="primary"
            startIcon={<SaveIcon />}
          >
            {selectedLead ? 'Save Changes' : 'Add Lead'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Lead Profile Dialog */}
      {selectedLead && (
        <Dialog
          open={openProfileDialog}
          onClose={handleCloseProfile}
          maxWidth="lg"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3,
              bgcolor: 'background.paper',
              minHeight: '80vh',
              overflow: 'hidden',
              boxShadow: '0 8px 32px rgba(40,60,90,0.18)',
              animation: 'fadeIn 0.4s cubic-bezier(.4,0,.2,1)'
            }
          }}
        >
          <DialogTitle sx={{ pb: 0, position: 'relative', overflow: 'hidden', background: 'linear-gradient(90deg, #0CB9C1 0%, #1976d2 100%)', color: '#fff', minHeight: 120 }}>
            <Box display="flex" alignItems="center" gap={3} sx={{ pt: 3, pb: 2, flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'center', sm: 'flex-start' } }}>
              <Avatar
                sx={{
                  width: { xs: 70, sm: 90 },
                  height: { xs: 70, sm: 90 },
                  bgcolor: 'primary.main',
                  fontSize: { xs: '2rem', sm: '2.8rem' },
                  boxShadow: '0 6px 24px rgba(25,118,210,0.18)',
                  border: '4px solid #fff',
                  ml: { xs: 0, sm: 2 }
                }}
              >
                {selectedLead.fullName?.[0]?.toUpperCase()}
              </Avatar>
              <Box flex={1} sx={{ width: '100%', textAlign: { xs: 'center', sm: 'left' } }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', mb: 1, letterSpacing: 1, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
                  {selectedLead.fullName}
                </Typography>
                <Stack spacing={1}>
                  <Box display="flex" alignItems="center" gap={1} justifyContent={{ xs: 'center', sm: 'flex-start' }}>
                  <Chip
                    label={selectedLead.status}
                    sx={{
                        bgcolor: selectedLead.status?.toLowerCase() === 'approved' ? '#4caf50' :
                                selectedLead.status?.toLowerCase() === 'realized' ? '#1976d2' :
                                selectedLead.status?.toLowerCase() === 'finished' ? '#ffc107' :
                                selectedLead.status?.toLowerCase() === 'completed' ? '#ff9800' :
                                selectedLead.status?.toLowerCase() === 'rejected' ? '#f44336' :
                                selectedLead.status?.toLowerCase() === 'on hold' ? '#ff9800' : '#e0e0e0',
                      color: '#fff',
                      fontWeight: 700,
                        fontSize: { xs: '0.875rem', sm: '1rem' },
                      px: 2
                    }}
                  />
                  </Box>
                  <Box display="flex" alignItems="center" gap={1} justifyContent={{ xs: 'center', sm: 'flex-start' }}>
                    <Typography variant="body1" sx={{ color: '#e3f2fd', display: 'flex', alignItems: 'center', gap: 1, minWidth: { xs: 'auto', sm: 120 } }}>
                    <FlagIcon fontSize="small" />
                      Sending:
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#e3f2fd' }}>
                    {selectedLead.homeLC} • {selectedLead.homeMC}
                  </Typography>
                </Box>
                  <Box display="flex" alignItems="center" gap={1} justifyContent={{ xs: 'center', sm: 'flex-start' }}>
                    <Typography variant="body1" sx={{ color: '#e3f2fd', display: 'flex', alignItems: 'center', gap: 1, minWidth: { xs: 'auto', sm: 120 } }}>
                  <LocationIcon fontSize="small" />
                      Host:
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#e3f2fd' }}>
                      {selectedLead.hostLC} • {selectedLead.hostMC}
                </Typography>
                  </Box>
                </Stack>
              </Box>
              <IconButton 
                onClick={handleCloseProfile} 
                size="medium"
                sx={{
                  bgcolor: 'rgba(255,255,255,0.8)',
                  color: '#1976d2',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                  '&:hover': {
                    bgcolor: '#fff',
                    color: '#0CB9C1',
                    transform: 'rotate(90deg)',
                    transition: 'all 0.3s ease'
                  },
                  position: 'absolute',
                  top: 16,
                  right: 24
                }}
              >
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          {/* Tabs for profile sections */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider', background: 'white', px: { xs: 1, sm: 3 } }}>
            <Tabs 
              value={tab} 
              onChange={(e, newValue) => setTab(newValue)} 
              textColor="primary" 
              indicatorColor="primary" 
              variant="fullWidth"
              sx={{
                '& .MuiTab-root': {
                  minWidth: 0,
                  flex: 1,
                  fontSize: { xs: '0.75rem', sm: '0.875rem' },
                  fontWeight: 600,
                  textTransform: 'none',
                  py: { xs: 1, sm: 2 },
                  '&.Mui-selected': {
                    color: 'primary.main',
                    fontWeight: 700
                  }
                }
              }}
            >
              <Tab label="Information" />
              <Tab label="Preparation" />
              <Tab label="Experience" />
              <Tab label="Post Experience" />
            </Tabs>
          </Box>
          <DialogContent dividers sx={{ p: 0, background: 'linear-gradient(180deg, #f8fafc 0%, #e3f2fd 100%)' }}>
            {tab === 0 && (
              <Stack spacing={3} sx={{ p: { xs: 2, sm: 3 } }}>
                {(() => {
                  const InfoRow = ({ title, value, icon }) => (
                    <Grid container alignItems="center" spacing={1} sx={{ mb: 1.2 }}>
                      <Grid item xs={12} sm={5} md={4}>
                        <Typography sx={{ fontWeight: 700, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                          {icon && icon}
                          {title}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={7} md={8}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography sx={{ color: 'text.secondary', wordBreak: 'break-all', transition: 'color 0.2s', '& a:hover': { color: '#1976d2', textDecoration: 'underline' }, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                            {title === 'Phone Number' ? (
                              <a href={`tel:${getCountryCode(selectedLead.homeMC)}${value}`} style={{ color: '#1976d2', textDecoration: 'underline' }}>
                                {getCountryCode(selectedLead.homeMC)} {value}
                              </a>
                            ) : title === 'Email' ? (
                              <a href={`mailto:${value}`} style={{ color: '#1976d2', textDecoration: 'underline' }}>
                                {value}
                              </a>
                            ) : value || '-'}
                          </Typography>
                          {(title === 'Phone Number' || title === 'Email') && (
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                copyToClipboard(value, title, selectedLead);
                              }}
                              sx={{
                                color: 'primary.main',
                                '&:hover': {
                                  backgroundColor: 'rgba(25, 118, 210, 0.08)'
                                }
                              }}
                            >
                              <ContentCopyIcon fontSize="small" />
                            </IconButton>
                          )}
                        </Box>
                      </Grid>
                    </Grid>
                  );

                  return <>
                    {/* Contact Information */}
                    <Paper elevation={2} sx={{ p: 2.5, borderRadius: 3, bgcolor: 'white', mb: 2, boxShadow: '0 2px 12px rgba(40,60,90,0.06)' }}>
                      <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 700, mb: 2, letterSpacing: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <EmailIcon fontSize="medium" color="action" /> Contact Information
                      </Typography>
                      <InfoRow title="Email" value={selectedLead.email} icon={<EmailIcon fontSize="small" color="action" />} />
                      <InfoRow title="Phone Number" value={selectedLead.phone} icon={<PhoneIcon fontSize="small" color="action" />} />
                    </Paper>
                    {/* Lead Information */}
                    <Paper elevation={2} sx={{ p: 2.5, borderRadius: 3, bgcolor: 'white', mb: 2, boxShadow: '0 2px 12px rgba(40,60,90,0.06)' }}>
                      <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 700, mb: 2, letterSpacing: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PersonIcon fontSize="medium" color="action" /> Lead Information
                      </Typography>
                      <InfoRow title="EP ID_Opp ID" value={selectedLead.id} icon={<PersonIcon fontSize="small" color="action" />} />
                      <InfoRow title="Full Name" value={selectedLead.fullName} icon={<PersonIcon fontSize="small" color="action" />} />
                      <InfoRow title="Status" value={selectedLead.status} icon={<EventIcon fontSize="small" color="action" />} />
                    </Paper>
                    {/* Location Information */}
                    <Paper elevation={2} sx={{ p: 2.5, borderRadius: 3, bgcolor: 'white', mb: 2, boxShadow: '0 2px 12px rgba(40,60,90,0.06)' }}>
                      <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 700, mb: 2, letterSpacing: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocationIcon fontSize="medium" color="action" /> Location Information
                      </Typography>
                      <InfoRow title="Host MC" value={selectedLead.hostMC} icon={<FlagIcon fontSize="small" color="action" />} />
                      <InfoRow title="Host LC" value={selectedLead.hostLC} icon={<LocationIcon fontSize="small" color="action" />} />
                    </Paper>
                    {/* Exchange Information */}
                    <Paper elevation={2} sx={{ p: 2.5, borderRadius: 3, bgcolor: 'white', mb: 2, boxShadow: '0 2px 12px rgba(40,60,90,0.06)' }}>
                      <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 700, mb: 2, letterSpacing: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <WorkIcon fontSize="medium" color="action" /> Exchange Information
                      </Typography>
                      <InfoRow 
                        title="Opportunity Link" 
                        value={
                          <a 
                            href={selectedLead.opportunityLink} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            style={{ color: '#1976d2', textDecoration: 'underline' }}
                          >
                            {selectedLead.opportunityLink}
                          </a>
                        } 
                        icon={<BusinessIcon fontSize="small" color="action" />} 
                      />
                      <Grid container alignItems="center" spacing={1} sx={{ mb: 1.2 }}>
                        <Grid item xs={5} md={4}>
                          <Typography sx={{ fontWeight: 700, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
                            <WorkIcon fontSize="small" color="action" /> Product
                          </Typography>
                        </Grid>
                        <Grid item xs={7} md={8}>
                          <Chip
                            label={selectedLead.programme}
                            sx={{
                              bgcolor: selectedLead.programme?.toLowerCase() === 'gv' ? '#F85A40' :
                                      selectedLead.programme?.toLowerCase() === 'gta' ? '#0CB9C1' :
                                      selectedLead.programme?.toLowerCase() === 'gte' ? '#F48924' : '#e0e0e0',
                              color: '#fff',
                              fontWeight: 700,
                              fontSize: '1rem',
                              boxShadow: '0 2px 8px rgba(40,60,90,0.10)'
                            }}
                          />
                        </Grid>
                      </Grid>
                      <InfoRow title="Duration Type" value={selectedLead.durationType} icon={<EventIcon fontSize="small" color="action" />} />
                    </Paper>

                    {/* Dates */}
                    <Paper elevation={2} sx={{ p: 2.5, borderRadius: 3, bgcolor: 'white', mb: 2, boxShadow: '0 2px 12px rgba(40,60,90,0.06)' }}>
                      <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 700, mb: 2, letterSpacing: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <EventIcon fontSize="medium" color="action" /> Dates
                      </Typography>
                      <Table size="small" sx={{ minWidth: 320, background: 'white', borderRadius: 1 }}>
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 700, color: 'primary.main', border: 0, fontSize: '1rem' }}>Field</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: 'primary.main', border: 0, fontSize: '1rem' }}>Date</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {[
                            { label: 'Date Approved', value: selectedLead.apdDate },
                            { label: 'Slot Start Date', value: selectedLead.slotStartDate },
                            { label: 'Slot End Date', value: selectedLead.slotEndDate },
                            { label: 'Date Realized', value: selectedLead.realizedDate },
                            { label: 'Experience End Date', value: selectedLead.finishDate }
                          ].map((row, idx) => (
                            <TableRow key={row.label} sx={{ background: idx % 2 === 0 ? 'grey.100' : 'white' }}>
                              <TableCell sx={{ fontWeight: 700, color: 'text.primary', border: 0, width: '50%', display: 'flex', alignItems: 'center', gap: 1 }}>
                                <EventIcon fontSize="small" color="action" /> {row.label}
                              </TableCell>
                              <TableCell sx={{ color: 'text.secondary', border: 0, fontWeight: 500, fontSize: '1rem' }}>
                                {formatDate(row.value) || '-'}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </Paper>

                    {/* Additional Information */}
                    <Paper elevation={2} sx={{ p: 2.5, borderRadius: 3, bgcolor: 'white', mb: 2, boxShadow: '0 2px 12px rgba(40,60,90,0.06)' }}>
                      <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 700, mb: 2, letterSpacing: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <SchoolIcon fontSize="medium" color="action" /> Additional Information
                      </Typography>
                      <InfoRow title="Sub Product" value={selectedLead.subProduct} icon={<WorkIcon fontSize="small" color="action" />} />
                      <InfoRow title="Title" value={selectedLead.title} icon={<BusinessIcon fontSize="small" color="action" />} />
                      <InfoRow title="Campus" value={selectedLead.campus} icon={<SchoolIcon fontSize="small" color="action" />} />
                      <InfoRow title="Signup Date" value={formatDate(selectedLead.signupDate)} icon={<EventIcon fontSize="small" color="action" />} />
                    </Paper>

                    {/* Additional Display Fields */}
                    <Paper elevation={2} sx={{ p: 2.5, borderRadius: 3, bgcolor: 'white', mb: 2, boxShadow: '0 2px 12px rgba(40,60,90,0.06)' }}>
                      <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 700, mb: 2, letterSpacing: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <EventIcon fontSize="medium" color="action" /> Additional Display Fields
                      </Typography>
                      <InfoRow title="LC Alignment" value={selectedLead.lcAlignment} icon={<SchoolIcon fontSize="small" color="action" />} />
                      <InfoRow title="Created At" value={formatDate(selectedLead.createdAt)} icon={<EventIcon fontSize="small" color="action" />} />
                    </Paper>
                  </>;
                })()}
              </Stack>
            )}
            {tab === 1 && (
              <PreparationStepsTab
                selectedLead={selectedLead}
                prepState={prepState}
                setPrepState={setPrepState}
                fileToBase64={fileToBase64}
              />
            )}
            {tab === 2 && (
                <ExperienceTab
                selectedLead={selectedLead}
                prepState={prepState}
                setPrepState={setPrepState}
                formatDateTime={formatDate}
                fileToBase64={fileToBase64}
              />
            )}
            {tab === 3 &&(<PostExperienceTab
                selectedLead={selectedLead}
                formatDateTime={formatDate}
                fileToBase64={fileToBase64}
              />
            )}
          </DialogContent>

          <DialogActions 
            sx={{ 
              p: 2, 
              gap: 1,
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '100%',
                background: 'linear-gradient(135deg, rgba(25,118,210,0.03) 0%, rgba(25,118,210,0) 100%)',
                transform: 'skewY(-2deg)',
                transformOrigin: 'top left'
              }
            }}
          >
            <Box sx={{ position: 'relative', display: 'flex', gap: 1 }}>
              <Button
                onClick={handleCloseProfile}
                sx={{
                  transform: 'skew(-2deg)',
                  '& .MuiButton-label': {
                    transform: 'skew(2deg)'
                  }
                }}
              >
                Close
              </Button>
            </Box>
          </DialogActions>
        </Dialog>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

        {/* Add Member Assignment Dialog */}
        <Dialog
          open={openAssignmentDialog}
          onClose={handleCloseAssignmentDialog}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            {selectedLeads.length > 0 
              ? `Assign Member to ${selectedLeads.length} Selected Realizations`
              : `Assign Member to ${selectedLeadForAssignment?.fullName}`
            }
          </DialogTitle>
          <DialogContent dividers>
            <MUIList>
              {members.map((member) => (
                <ListItem
                  key={member}
                  button
                  onClick={() => handleAssignMember(member)}
                  sx={{
                    '&:hover': {
                      backgroundColor: 'rgba(25, 118, 210, 0.08)'
                    }
                  }}
                >
                  <ListItemIcon>
                    <PersonIcon color="primary" />
                  </ListItemIcon>
                  <MUIListItemText 
                    primary={member}
                    secondary={selectedLeads.length > 0 
                      ? `Will be assigned to ${selectedLeads.length} realizations`
                      : undefined
                    }
                  />
                </ListItem>
              ))}
            </MUIList>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseAssignmentDialog}>Cancel</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
}

export default OGXRealizationsPage; 