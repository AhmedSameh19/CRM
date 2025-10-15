import React, { useState, useEffect } from 'react';
import { 
  Box, Button, Typography, Alert, Snackbar, 
  CircularProgress, Paper, TextField, FormControl,
  InputLabel, Select, MenuItem, Stack
} from '@mui/material';
import { 
  Refresh as RefreshIcon
} from '@mui/icons-material';
import axios from 'axios';
import LeadTable from '../components/Leads/LeadTable';
import LeadForm from '../components/Leads/LeadForm';
import { fetchSignups, fetchOpportunityApplications } from '../services/aiesecApi';
import { useAuth } from '../context/AuthContext';
import { LC_CODES, MC_EGYPT_CODE } from '../lcCodes';
import DateRangeFilter from '../components/DateRangeFilter';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';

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

function LeadsPage() {
  console.log('[LeadsPage] Loaded. Current path:', window.location.pathname);
  const { currentUser, isAdmin, login } = useAuth();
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
  const navigate = useNavigate();

  // OAuth code handling removed - AuthCallbackPage handles all authentication

  // Update fetchLeads to accept lcCode as a parameter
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
          message: 'No office assigned to your account. Cannot fetch leads.',
          severity: 'error'
        });
        setLoading(false);
        return;
      }
      
      // Use date range if available, otherwise use default
      const startDate = dateRange.startDate ? 
        dateRange.startDate.toISOString().split('T')[0] : 
        '2025-02-01';
      
      const data = await fetchSignups(startDate, lcCode);
      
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
        keywords: lead.keywords,
        // Initialize date fields - will be populated by updateLeadStatuses
        date_applied: null,
        date_matched: null,
        date_approved: null,
        date_realized: null,
        experience_end_date: null
      }));
      
      setLeads(formattedLeads);
      
      // Debug: Log all unique statuses to see what we're getting from the API
      const uniqueStatuses = [...new Set(formattedLeads.map(lead => lead.status))];
      console.log('🔍 [LeadsPage] All unique statuses from API:', uniqueStatuses);
      
      // Update lead statuses with actual application data
      await updateLeadStatuses(formattedLeads);
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching leads:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch leads',
        severity: 'error'
      });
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
        message: 'No office assigned to your account. Cannot fetch leads.',
        severity: 'error'
      });
    }
  }, [dateRange, currentUser, isAdmin]); // Re-fetch when date range, user, or admin status changes

  const handleEditClick = (lead) => {
    setEditing(lead);
    setFormOpen(true);
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm('Are you sure you want to delete this lead? This action cannot be undone.')) {
      try {
        // For AIESEC API leads, we're just removing them from the local state
        // as we don't have API write access
        setLeads(leads.filter(lead => lead.id !== id));
        setSnackbar({
          open: true,
          message: 'Lead removed from local view',
          severity: 'success'
        });
      } catch (error) {
        console.error('Error removing lead:', error);
        setSnackbar({
          open: true,
          message: 'Failed to remove lead',
          severity: 'error'
        });
      }
    }
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditing(null);
  };

  const handleDateFilterChange = (dateFilter) => {
    setDateRange({
      startDate: dateFilter.startDate,
      endDate: dateFilter.endDate,
      field: dateFilter.field
    });
    // Trigger a new API call with the updated date range
    const lcCode = isAdmin ? MC_EGYPT_CODE : getOfficeId(currentUser);
    if (isAdmin || lcCode) {
      fetchLeads(lcCode);
    }
  };

  const clearDateFilter = () => {
    setDateRange({ startDate: null, endDate: null, field: '' });
    // Trigger a new API call without date filter
    const lcCode = isAdmin ? MC_EGYPT_CODE : getOfficeId(currentUser);
    if (isAdmin || lcCode) {
      fetchLeads(lcCode);
    }
  };

  // Function to update lead statuses with actual application data
  const updateLeadStatuses = async (leads) => {
    const updatedLeads = await Promise.all(
      leads.map(async (lead) => {
        try {
          const applications = await fetchOpportunityApplications(lead.id);
          console.log(`🔍 [LeadsPage] Applications for lead ${lead.id}:`, applications);
          
          let dateApplied = null;
          let dateMatched = null;
          let dateApproved = null;
          let dateRealized = null;
          let experienceEndDate = null;
          
          if (applications && applications.length > 0) {
            // Get the most recent application
            const latestApp = applications[0];
            
            // Extract date fields from the application
            dateApplied = latestApp.created_at || null;
            dateMatched = latestApp.date_matched || null;
            dateApproved = latestApp.date_approved || null;
            dateRealized = latestApp.date_realized || null;
            experienceEndDate = latestApp.experience_end_date || null;
            
            console.log(`🔍 [LeadsPage] Lead ${lead.id} dates:`, {
              dateApplied,
              dateMatched,
              dateApproved,
              dateRealized,
              experienceEndDate
            });
          }
          
          return {
            ...lead,
            date_applied: dateApplied,
            date_matched: dateMatched,
            date_approved: dateApproved,
            date_realized: dateRealized,
            experience_end_date: experienceEndDate
          };
        } catch (error) {
          console.error(`Error updating lead ${lead.id}:`, error);
          return lead;
        }
      })
    );
    setLeads(updatedLeads);
  };

  const handleStatusFilterChange = (newStatus) => {
    setStatusFilter(newStatus);
  };

  const handleContactStatusFilterChange = (newStatus) => {
    setContactStatusFilter(newStatus);
  };

  const handleInterestedFilterChange = (newStatus) => {
    setInterestedFilter(newStatus);
  };

  const handleProcessStatusFilterChange = (newStatus) => {
    setProcessStatusFilter(newStatus);
  };

  const handleFormSave = async (formData) => {
    try {
      if (editing) {
        // For API-sourced leads, we'll just update them in local state
        // This is a simulated update since we don't have API write access
        setLeads(leads.map(lead => 
          lead.id === editing.id ? { ...lead, ...formData } : lead
        ));
        setSnackbar({
          open: true,
          message: 'Lead updated in local view',
          severity: 'success'
        });
      }
      setFormOpen(false);
      setEditing(null);
    } catch (error) {
      console.error('Error saving lead:', error);
      setSnackbar({
        open: true,
        message: 'Failed to save lead',
        severity: 'error'
      });
    }
  };

  const getFilteredLeads = () => {
    let filtered = leads.filter(lead =>
      lead.id.toString().includes(searchTerm) ||
      (lead.name && lead.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (lead.email && lead.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (lead.phone && lead.phone.includes(searchTerm))
    );

    // Apply date filtering if date range is set
    if (dateRange.startDate && dateRange.endDate && dateRange.field) {
      filtered = filtered.filter(lead => {
        const leadDate = new Date(lead[dateRange.field] || lead.created_at);
        return leadDate >= dateRange.startDate && leadDate <= dateRange.endDate;
      });
    }

    // Apply status filtering - map AIESEC API status to our filter values
    if (statusFilter) {
      filtered = filtered.filter(lead => {
        // Map status filters to AIESEC API date fields
        const statusDateMapping = {
          'applied': 'date_applied',
          'accepted': 'date_matched', 
          'approved': 'date_approved',
          'realized': 'date_realized',
          'finished': 'experience_end_date'
        };
        
        const dateField = statusDateMapping[statusFilter];
        
        if (dateField) {
          // Check if the lead has the corresponding date field
          const hasDate = lead[dateField] && lead[dateField] !== '-' && lead[dateField] !== '';
          console.log(`Lead ${lead.id} (${lead.name}): ${dateField}="${lead[dateField]}", hasDate=${hasDate}, filter="${statusFilter}"`);
          return hasDate;
        } else if (statusFilter === 'open') {
          // For 'open' status, check if no application dates are set
          const hasAnyDate = lead.date_applied || lead.date_matched || lead.date_approved || lead.date_realized || lead.experience_end_date;
          const isOpen = !hasAnyDate || (hasAnyDate === '-' || hasAnyDate === '');
          console.log(`Lead ${lead.id} (${lead.name}): hasAnyDate=${hasAnyDate}, isOpen=${isOpen}, filter="open"`);
          return isOpen;
        } else if (statusFilter === 'rejected') {
          // For 'rejected' status, check if the lead status is 'rejected'
          const isRejected = lead.status?.toLowerCase() === 'rejected';
          console.log(`Lead ${lead.id} (${lead.name}): status="${lead.status}", isRejected=${isRejected}, filter="rejected"`);
          return isRejected;
        }
        
        return false;
      });
    }

    if (contactStatusFilter) {
      filtered = filtered.filter(lead => {
        const storedHistory = localStorage.getItem(`lead_status_history_${lead.id}`);
        if (storedHistory) {
          const history = JSON.parse(storedHistory);
          if (history.length > 0) {
            const lastStatus = history[history.length - 1];
            return lastStatus.contactStatus === contactStatusFilter;
          }
        }
        return false;
      });
    }

    if (interestedFilter) {
      filtered = filtered.filter(lead => {
        const storedHistory = localStorage.getItem(`lead_status_history_${lead.id}`);
        if (storedHistory) {
          const history = JSON.parse(storedHistory);
          if (history.length > 0) {
            const lastStatus = history[history.length - 1];
            return lastStatus.interested === interestedFilter;
          }
        }
        return false;
      });
    }

    if (processStatusFilter) {
      filtered = filtered.filter(lead => {
        const storedHistory = localStorage.getItem(`lead_status_history_${lead.id}`);
        if (storedHistory) {
          const history = JSON.parse(storedHistory);
          if (history.length > 0) {
            const lastStatus = history[history.length - 1];
            return lastStatus.processStatus === processStatusFilter;
          }
        }
        return false;
      });
    }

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

  const handleOpenLead = (lead) => {
    setSelectedLead(lead);
    navigate(`/lead/${lead.id}`, { state: { from: 'leads' } });
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, mb: 3, gap: { xs: 2, sm: 0 } }}>
        <Typography variant="h5" sx={{ fontWeight: 600, fontSize: { xs: '1.2rem', sm: '1.5rem' } }}>
          Lead Management (AIESEC)
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1, width: { xs: '100%', sm: 'auto' } }}>
          <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            onClick={fetchLeads}
            disabled={loading}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Refresh API
          </Button>
          <DateRangeFilter 
            onDateFilterChange={handleDateFilterChange} 
            customFields="leads"
            onClearFilter={clearDateFilter}
            currentDateRange={dateRange}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          />
        </Box>
      </Box>

      <Paper sx={{ width: '100%', mb: 3, overflowX: 'auto' }}>
        <Box sx={{ p: { xs: 1, sm: 2 } }}>
          <Stack spacing={2}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' }, gap: 2 }}>
              <TextField
                label="Search by EP ID, name, email, or phone number"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                size="small"
                sx={{ minWidth: { xs: '100%', sm: 300 } }}
              />
              <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 200 } }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e) => handleStatusFilterChange(e.target.value)}
                >
                  <MenuItem value="">All Statuses</MenuItem>
                  <MenuItem value="open">Open</MenuItem>
                  <MenuItem value="applied">Applied</MenuItem>
                  <MenuItem value="accepted">Accepted</MenuItem>
                  <MenuItem value="approved">Approved</MenuItem>
                  <MenuItem value="realized">Realized</MenuItem>
                  <MenuItem value="finished">Finished</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 200 } }}>
                <InputLabel>Contact Status</InputLabel>
                <Select
                  value={contactStatusFilter}
                  label="Contact Status"
                  onChange={(e) => handleContactStatusFilterChange(e.target.value)}
                >
                  <MenuItem value="">All Contact Statuses</MenuItem>
                  <MenuItem value="Yes Contacted">Yes Contacted</MenuItem>
                  <MenuItem value="Not Contacted">No Contacted</MenuItem>
                  <MenuItem value="No answer">No answer</MenuItem>
                  <MenuItem value="Busy">Busy</MenuItem>
                  <MenuItem value="Out of Service">Out of Service</MenuItem>
                </Select>
              </FormControl>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' }, gap: 2 }}>
              <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 200 } }}>
                <InputLabel>Interested</InputLabel>
                <Select
                  value={interestedFilter}
                  label="Interested"
                  onChange={(e) => handleInterestedFilterChange(e.target.value)}
                >
                  <MenuItem value="">All Interest Levels</MenuItem>
                  <MenuItem value="Yes">Yes</MenuItem>
                  <MenuItem value="No">No</MenuItem>
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 200 } }}>
                <InputLabel>Process Status</InputLabel>
                <Select
                  value={processStatusFilter}
                  label="Process Status"
                  onChange={(e) => handleProcessStatusFilterChange(e.target.value)}
                >
                  <MenuItem value="">All Process Statuses</MenuItem>
                  <MenuItem value="In Process">In Process</MenuItem>
                  <MenuItem value="Out of Process">Out of Process</MenuItem>
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 200 } }}>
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

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Box sx={{ width: '100%', overflowX: 'auto' }}>
          <LeadTable
            leads={getFilteredLeads()}
            loading={loading}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
          />
        </Box>
      )}

      <LeadForm
        open={formOpen}
        initial={editing}
        onSave={handleFormSave}
        onClose={handleFormClose}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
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
    </Box>
  );
}

export default LeadsPage;
