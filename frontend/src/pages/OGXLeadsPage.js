import React, { useState, useEffect } from 'react';
import { 
  Box, Button, Typography, Alert, Snackbar, 
  Paper, TextField, FormControl, InputLabel, 
  Select, MenuItem, Stack, keyframes
} from '@mui/material';
import { 
  Refresh as RefreshIcon,
  Add as AddIcon,
  FilterList as FilterIcon
} from '@mui/icons-material';
import { fetchSignups } from '../services/aiesecApi';
import { useAuth } from '../context/AuthContext';
import { useCRMType } from '../context/CRMTypeContext';
import { LC_CODES, MC_EGYPT_CODE } from '../lcCodes';
import LeadTable from '../components/Leads/LeadTable';
import LeadForm from '../components/Leads/LeadForm';
import DateRangeFilter from '../components/DateRangeFilter';

// Define the spin animation
const spin = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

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

function OGXLeadsPage() {
  const { currentUser, isAdmin } = useAuth();
  const { crmType } = useCRMType();
  const [searchTerm, setSearchTerm] = useState("");
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  const [dateRange, setDateRange] = useState({ startDate: null, endDate: null });
  const [statusFilter, setStatusFilter] = useState('');
  const [contactStatusFilter, setContactStatusFilter] = useState('');
  const [interestedFilter, setInterestedFilter] = useState('');
  const [processStatusFilter, setProcessStatusFilter] = useState('');
  const [reasonFilter, setReasonFilter] = useState('');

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
          message: 'No office assigned to your account. Cannot fetch OGX leads.',
          severity: 'error'
        });
        setLoading(false);
        return;
      }
      const data = await fetchSignups(dateRange.startDate || '2025-02-01', lcCode);
      
      // Format leads for the LeadTable component
      const formattedLeads = data.map(lead => ({
        id: lead.id,
        name: lead.full_name || lead.name,
        full_name: lead.full_name || lead.name,
        email: lead.email || '',
        phone: lead.phone || '',
        source: lead.referral || 'AIESEC API',
        status: lead.status || 'open',
        score: lead.applications ? Math.min(lead.applications * 2, 10) : 0,
        assigned_to: null,
        // Additional fields from AIESEC API
        created_at: lead.created_at,
        product: lead.product,
        background: lead.background,
        mc: lead.mc,
        is_aiesecer: lead.is_aiesecer,
        graduation: lead.graduation,
        // Add the requested fields
        dob: lead.dob,
        gender: lead.gender,
        lc: lead.lc,
        applications: lead.applications,
        keywords: lead.keywords
      }));
      
      setLeads(formattedLeads);
      // Save leads to localStorage for follow-ups
      localStorage.setItem('ogx_leads', JSON.stringify(formattedLeads));
      setSnackbar({
        open: true,
        message: `Successfully loaded ${formattedLeads.length} OGX leads from AIESEC API`,
        severity: 'success'
      });
    } catch (error) {
      console.error('Error fetching OGX leads from AIESEC API:', error);
      setSnackbar({
        open: true,
        message: 'Failed to load OGX leads from AIESEC API',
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
        message: 'No office assigned to your account. Cannot fetch OGX leads.',
        severity: 'error'
      });
    }
  }, [dateRange, currentUser, isAdmin]); // Re-fetch when date range, user, or admin status changes

  const handleAddClick = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleEditClick = (lead) => {
    setEditing(lead);
    setFormOpen(true);
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm('Are you sure you want to delete this OGX lead? This action cannot be undone.')) {
      try {
        // For AIESEC API leads, we're just removing them from the local state
        // as we don't have API write access
        setLeads(leads.filter(lead => lead.id !== id));
        setSnackbar({
          open: true,
          message: 'OGX lead removed from local view',
          severity: 'success'
        });
      } catch (error) {
        console.error('Error removing OGX lead:', error);
        setSnackbar({
          open: true,
          message: 'Failed to remove OGX lead',
          severity: 'error'
        });
      }
    }
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditing(null);
  };

  const handleFormSave = (formData) => {
    if (editing) {
      // Update existing lead
      setLeads(leads.map(lead => 
        lead.id === editing.id ? { ...lead, ...formData } : lead
      ));
      setSnackbar({
        open: true,
        message: 'OGX lead updated successfully',
        severity: 'success'
      });
    } else {
      // Add new lead
      const newLead = {
        ...formData,
        id: Date.now(),
        created_at: new Date().toISOString()
      };
      setLeads([...leads, newLead]);
      setSnackbar({
        open: true,
        message: 'New OGX lead added successfully',
        severity: 'success'
      });
    }
    handleFormClose();
  };

  const handleDateFilterChange = (dateFilter) => {
    setDateRange(dateFilter);
  };

  const getFilteredLeads = () => {
    let filtered = leads;

    // Search term filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(lead => 
        lead.id.toString().includes(searchLower) ||
        (lead.name && lead.name.toLowerCase().includes(searchLower)) ||
        (lead.email && lead.email.toLowerCase().includes(searchLower)) ||
        (lead.phone && lead.phone.toLowerCase().includes(searchLower))
      );
    }

    // Status filter
    if (statusFilter) {
      filtered = filtered.filter(lead => lead.status === statusFilter);
    }

    // Contact status filter
    if (contactStatusFilter) {
      filtered = filtered.filter(lead => lead.contact_status === contactStatusFilter);
    }

    // Interested filter
    if (interestedFilter) {
      filtered = filtered.filter(lead => lead.interested === interestedFilter);
    }

    // Process status filter
    if (processStatusFilter) {
      filtered = filtered.filter(lead => lead.process_status === processStatusFilter);
    }

    // Reason filter
    if (reasonFilter) {
      filtered = filtered.filter(lead => {
        const storedHistory = localStorage.getItem(`lead_status_history_${lead.id}`);
        if (storedHistory) {
          const history = JSON.parse(storedHistory);
          if (history.length > 0) {
            const lastStatus = history[history.length - 1];
            return lastStatus.reason === reasonFilter;
          }
        }
        return false;
      });
    }

    return filtered;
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
            Loading Leads...
          </Typography>
        </Box>
      )}
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 600 }}>
            OGX Lead Management
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={fetchLeads}
              disabled={loading}
            >
              Refresh API
            </Button>
            <DateRangeFilter onDateFilterChange={handleDateFilterChange} customFields="leads" />
          </Box>
        </Box>

        <Paper sx={{ width: '100%', mb: 3 }}>
          <Box sx={{ p: 2 }}>
            <Stack spacing={2}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <TextField
                  label="Search by EP ID, name, email, or phone number"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  size="small"
                  sx={{ minWidth: 300 }}
                />
                <FormControl size="small" sx={{ minWidth: 200 }}>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={statusFilter}
                    label="Status"
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <MenuItem value="">All Statuses</MenuItem>
                    <MenuItem value="open">Open</MenuItem>
                    <MenuItem value="applied">Applied</MenuItem>
                    <MenuItem value="accepted">Accepted</MenuItem>
                    <MenuItem value="approved">Approved</MenuItem>
                    <MenuItem value="realized">Realized</MenuItem>
                    <MenuItem value="finished">Finished</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                  </Select>
                </FormControl>
                <FormControl size="small" sx={{ minWidth: 200 }}>
                  <InputLabel>Contact Status</InputLabel>
                  <Select
                    value={contactStatusFilter}
                    label="Contact Status"
                    onChange={(e) => setContactStatusFilter(e.target.value)}
                  >
                    <MenuItem value="">All Contact Statuses</MenuItem>
                    <MenuItem value="not_contacted">Not Contacted</MenuItem>
                    <MenuItem value="contacted">Contacted</MenuItem>
                    <MenuItem value="no_answer">No Answer</MenuItem>
                    <MenuItem value="wrong_number">Wrong Number</MenuItem>
                  </Select>
                </FormControl>
                <FormControl size="small" sx={{ minWidth: 200 }}>
                  <InputLabel>Interested</InputLabel>
                  <Select
                    value={interestedFilter}
                    label="Interested"
                    onChange={(e) => setInterestedFilter(e.target.value)}
                  >
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="yes">Yes</MenuItem>
                    <MenuItem value="no">No</MenuItem>
                    <MenuItem value="maybe">Maybe</MenuItem>
                  </Select>
                </FormControl>
                <FormControl size="small" sx={{ minWidth: 200 }}>
                  <InputLabel>Process Status</InputLabel>
                  <Select
                    value={processStatusFilter}
                    label="Process Status"
                    onChange={(e) => setProcessStatusFilter(e.target.value)}
                  >
                    <MenuItem value="">All Process Statuses</MenuItem>
                    <MenuItem value="new">New</MenuItem>
                    <MenuItem value="in_progress">In Progress</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                    <MenuItem value="dropped">Dropped</MenuItem>
                  </Select>
                </FormControl>
                <FormControl size="small" sx={{ minWidth: 200 }}>
                  <InputLabel>Reason</InputLabel>
                  <Select
                    value={reasonFilter}
                    label="Reason"
                    onChange={(e) => setReasonFilter(e.target.value)}
                  >
                    <MenuItem value="">All Reasons</MenuItem>
                    <MenuItem value="Military service">Military service</MenuItem>
                    <MenuItem value="Health Issues">Health Issues</MenuItem>
                    <MenuItem value="Financial issues">Financial issues</MenuItem>
                    <MenuItem value="Summer course">Summer course</MenuItem>
                    <MenuItem value="Bad Lead">Bad Lead</MenuItem>
                    <MenuItem value="Not Interested">Not Interested</MenuItem>
                    <MenuItem value="Parent's Issue">Parent's Issue</MenuItem>
                    <MenuItem value="Backed out">Backed out</MenuItem>
                    <MenuItem value="Other Plans">Other Plans</MenuItem>
                    <MenuItem value="Currently working">Currently working</MenuItem>
                    <MenuItem value="Want to join AIESEC">Want to join AIESEC</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Stack>
          </Box>
        </Paper>

        <LeadTable
          leads={getFilteredLeads()}
          loading={loading}
          onEdit={handleEditClick}
          onDelete={handleDeleteClick}
        />

        <LeadForm
          open={formOpen}
          initial={editing}
          onSave={handleFormSave}
          onClose={handleFormClose}
        />

        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        >
          <Alert 
            onClose={() => setSnackbar(prev => ({ ...prev, open: false }))} 
            severity={snackbar.severity}
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </Box>
  );
}

export default OGXLeadsPage; 