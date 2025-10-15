import React, { useState, useEffect } from 'react';
import { 
  Box, Button, Typography, Alert, Snackbar, 
  CircularProgress, Paper, Tabs, Tab, Dialog, 
  DialogTitle, DialogContent, DialogActions, 
  TextField, Grid, MenuItem
} from '@mui/material';
import { 
  Add as AddIcon, 
  Refresh as RefreshIcon, 
  FilterList as FilterIcon 
} from '@mui/icons-material';
import axios from 'axios';
import LeadTable from '../components/Leads/LeadTable';
import LeadForm from '../components/Leads/LeadForm';
import { fetchSignups } from '../services/aiesecApi';
import { useAuth } from '../context/AuthContext';
import { useCRMType } from '../context/CRMTypeContext';
import { LC_CODES, MC_EGYPT_CODE } from '../lcCodes';

// Filter component for iCX leads
function LeadFilters({ filters, onChange, onClose, open }) {
  const [localFilters, setLocalFilters] = useState({ ...filters });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLocalFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleApply = () => {
    onChange(localFilters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters = {
      product: '',
      status: '',
      lc: '',
      startDate: '2025-02-01',
      companySize: '',
      industry: ''
    };
    setLocalFilters(resetFilters);
    onChange(resetFilters);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Filter iCX Leads</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2} sx={{ pt: 1 }}>
          <Grid item xs={12}>
            <TextField
              label="Product"
              name="product"
              select
              fullWidth
              value={localFilters.product || ''}
              onChange={handleChange}
            >
              <MenuItem value="">All Products</MenuItem>
              <MenuItem value="iGV">iGV</MenuItem>
              <MenuItem value="iGTa">iGTa</MenuItem>
              <MenuItem value="iGTe">iGTe</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Status"
              name="status"
              select
              fullWidth
              value={localFilters.status || ''}
              onChange={handleChange}
            >
              <MenuItem value="">All Statuses</MenuItem>
              <MenuItem value="accepted">Accepted</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="open">Open</MenuItem>
              <MenuItem value="rejected">Rejected</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="LC"
              name="lc"
              select
              fullWidth
              value={localFilters.lc || ''}
              onChange={handleChange}
            >
              <MenuItem value="">All LCs</MenuItem>
              <MenuItem value="Helwan">Helwan</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Company Size"
              name="companySize"
              select
              fullWidth
              value={localFilters.companySize || ''}
              onChange={handleChange}
            >
              <MenuItem value="">All Sizes</MenuItem>
              <MenuItem value="small">Small (1-50)</MenuItem>
              <MenuItem value="medium">Medium (51-200)</MenuItem>
              <MenuItem value="large">Large (201+)</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Industry"
              name="industry"
              select
              fullWidth
              value={localFilters.industry || ''}
              onChange={handleChange}
            >
              <MenuItem value="">All Industries</MenuItem>
              <MenuItem value="technology">Technology</MenuItem>
              <MenuItem value="finance">Finance</MenuItem>
              <MenuItem value="healthcare">Healthcare</MenuItem>
              <MenuItem value="education">Education</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Start Date"
              name="startDate"
              type="date"
              fullWidth
              value={localFilters.startDate || '2025-02-01'}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleReset}>Reset</Button>
        <Button onClick={handleApply} variant="contained">Apply Filters</Button>
      </DialogActions>
    </Dialog>
  );
}

function iCXLeadsPage() {
  const { currentUser, isAdmin } = useAuth();
  const { crmType } = useCRMType();
  const [searchTerm, setSearchTerm] = useState("");
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  
  // Filters for iCX leads
  const [filters, setFilters] = useState({
    product: '',
    status: '',
    lc: '',
    startDate: '2025-02-01',
    companySize: '',
    industry: ''
  });

  function getOfficeId(currentUser) {
    if (currentUser?.current_offices?.[0]?.id) {
      return currentUser.current_offices[0].id;
    }
    const lcName = currentUser?.lc || localStorage.getItem('userLC');
    if (lcName && Array.isArray(LC_CODES)) {
      const found = LC_CODES.find(lc => lc.name === lcName);
      if (found) return found.id;
    }
    return null;
  }

  // Fetch leads from AIESEC API
  const fetchLeads = async (lcCodeOverride) => {
    setLoading(true);
    try {
      const lcCode = lcCodeOverride;
      // Use the AIESEC API service to get leads
      // If super admin, fetch for MC Egypt (1609), else use user's office id
      if (!isAdmin && !lcCode) {
        setLeads([]);
        setSnackbar({
          open: true,
          message: 'No office assigned to your account. Cannot fetch iCX leads.',
          severity: 'error'
        });
        setLoading(false);
        return;
      }
      const data = await fetchSignups(filters.startDate, lcCode);
      
      // Apply filters
      let filteredData = data;
      if (filters.product) {
        filteredData = filteredData.filter(lead => lead.product === filters.product);
      }
      if (filters.status) {
        filteredData = filteredData.filter(lead => lead.status === filters.status);
      }
      if (filters.lc) {
        filteredData = filteredData.filter(lead => lead.lc === filters.lc);
      }
      if (filters.companySize) {
        filteredData = filteredData.filter(lead => lead.companySize === filters.companySize);
      }
      if (filters.industry) {
        filteredData = filteredData.filter(lead => lead.industry === filters.industry);
      }
      
      // Format leads for the LeadTable component
      const formattedLeads = filteredData.map(lead => ({
        id: lead.id,
        name: lead.company_name || lead.name,
        full_name: lead.contact_person || lead.name,
        email: lead.email || '',
        phone: lead.phone || '',
        source: lead.referral || 'AIESEC API',
        status: lead.status || 'open',
        score: lead.applications ? Math.min(lead.applications * 2, 10) : 0,
        assigned_to: null,
        // Additional fields from AIESEC API
        created_at: lead.created_at,
        product: lead.product,
        company_size: lead.company_size,
        industry: lead.industry,
        mc: lead.mc,
        // Add the requested fields
        company_name: lead.company_name,
        contact_person: lead.contact_person,
        position: lead.position,
        lc: lead.lc,
        applications: lead.applications,
        keywords: lead.keywords
      }));
      
      setLeads(formattedLeads);
      // Save leads to localStorage for follow-ups
      localStorage.setItem('iCX_leads', JSON.stringify(formattedLeads));
      setSnackbar({
        open: true,
        message: `Successfully loaded ${formattedLeads.length} iCX leads from AIESEC API`,
        severity: 'success'
      });
    } catch (error) {
      console.error('Error fetching iCX leads from AIESEC API:', error);
      setSnackbar({
        open: true,
        message: 'Failed to load iCX leads from AIESEC API',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const lcCode = isAdmin ? MC_EGYPT_CODE : getOfficeId(currentUser);
    if (isAdmin || lcCode) {
      fetchLeads(lcCode);
    } else if (currentUser) {
      setLeads([]);
      setSnackbar({
        open: true,
        message: 'No office assigned to your account. Cannot fetch iCX leads.',
        severity: 'error'
      });
    }
  }, [filters, currentUser, isAdmin]); // Re-fetch when filters, user, or admin status changes

  const handleAddClick = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleEditClick = (lead) => {
    setEditing(lead);
    setFormOpen(true);
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm('Are you sure you want to delete this iCX lead? This action cannot be undone.')) {
      try {
        // For AIESEC API leads, we're just removing them from the local state
        // as we don't have API write access
        setLeads(leads.filter(lead => lead.id !== id));
        setSnackbar({
          open: true,
          message: 'iCX lead removed from local view',
          severity: 'success'
        });
      } catch (error) {
        console.error('Error removing iCX lead:', error);
        setSnackbar({
          open: true,
          message: 'Failed to remove iCX lead',
          severity: 'error'
        });
      }
    }
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditing(null);
  };

  const handleFormSave = async (formData) => {
    try {
      if (editing) {
        // Update existing lead
        setLeads(leads.map(lead => 
          lead.id === editing.id ? { ...lead, ...formData } : lead
        ));
        setSnackbar({
          open: true,
          message: 'iCX lead updated successfully',
          severity: 'success'
        });
      } else {
        // Add new lead
        const newLead = {
          ...formData,
          id: Date.now(), // Temporary ID
          created_at: new Date().toISOString(),
          status: 'open',
          score: 0
        };
        setLeads([...leads, newLead]);
        setSnackbar({
          open: true,
          message: 'New iCX lead added successfully',
          severity: 'success'
        });
      }
      handleFormClose();
    } catch (error) {
      console.error('Error saving iCX lead:', error);
      setSnackbar({
        open: true,
        message: 'Failed to save iCX lead',
        severity: 'error'
      });
    }
  };

  const getFilteredLeads = () => {
    return leads.filter(lead => 
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.contact_person?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" component="h1">
          iCX Leads
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<FilterIcon />}
            onClick={() => setFilterDialogOpen(true)}
            sx={{ mr: 1 }}
          >
            Filters
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddClick}
          >
            Add iCX Lead
          </Button>
        </Box>
      </Box>

      <Paper sx={{ mb: 2 }}>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab label="All Leads" />
          <Tab label="My Leads" />
          <Tab label="Follow-ups" />
        </Tabs>
      </Paper>

      <TextField
        fullWidth
        label="Search iCX Leads"
        variant="outlined"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 3 }}
      />

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <LeadTable
          leads={getFilteredLeads()}
          onEdit={handleEditClick}
          onDelete={handleDeleteClick}
          isICX={true}
        />
      )}

      <LeadForm
        open={formOpen}
        onClose={handleFormClose}
        onSave={handleFormSave}
        initialData={editing}
        isICX={true}
      />

      <LeadFilters
        filters={filters}
        onChange={setFilters}
        onClose={() => setFilterDialogOpen(false)}
        open={filterDialogOpen}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default iCXLeadsPage; 