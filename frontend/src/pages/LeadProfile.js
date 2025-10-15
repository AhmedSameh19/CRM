import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Box, Typography, CircularProgress } from '@mui/material';
import LeadProfileComponent from '../components/Leads/LeadProfile';
import leadsApi from '../services/leadsApi';

function LeadProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load lead data from localStorage
    const loadLead = () => {
      const leads = JSON.parse(localStorage.getItem('leads') || '[]');
      const foundLead = leads.find(l => l.id === id);
      if (foundLead) {
        setLead(foundLead);
      }
      setLoading(false);
    };

    loadLead();
  }, [id]);

  const handleClose = () => {
    // Go back to the previous page
    navigate(-1);
  };

  const handleAddComment = (leadId, comment) => {
    // Update comments in localStorage
    const storageKey = `lead_comments_${leadId}`;
    const existingComments = JSON.parse(localStorage.getItem(storageKey) || '[]');
    localStorage.setItem(storageKey, JSON.stringify([...existingComments, comment]));
  };

  const handleStatusChange = (updatedLead) => {
    // Update lead in localStorage
    console.log('Updating contact status for lead in frontend:', updatedLead.id, 'to:', updatedLead.contact_status);
    leadsApi.updateContactStatus(updatedLead.id, updatedLead.contact_status);
    const leads = JSON.parse(localStorage.getItem('leads') || '[]');
    const updatedLeads = leads.map(l => l.id === updatedLead.id ? updatedLead : l);
    localStorage.setItem('leads', JSON.stringify(updatedLeads));
    setLead(updatedLead);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!lead) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h5" color="error">
          Lead not found
        </Typography>
      </Box>
    );
  }

  return (
    <LeadProfileComponent
      lead={lead}
      open={true}
      onClose={handleClose}
      onAddComment={handleAddComment}
      onStatusChange={handleStatusChange}
      navigationState={location.state}
    />
  );
}

export default LeadProfile; 