import React, { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Chip,
  Box,
  Typography,
  Avatar,
  TablePagination,
  useTheme,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  Stack
} from '@mui/material';
import {
  Phone as PhoneIcon,
  Assignment as AssignmentIcon,
  AssignmentInd as BulkAssignIcon
} from '@mui/icons-material';
import LeadProfile from './LeadProfile';
import leadsApi from '../../services/leadsApi';

const statusColors = {
  open: 'default',
  pending: 'warning',
  accepted: 'success',
  rejected: 'error',
  completed: 'info'
};

const contactStatusColors = {
  'Yes': 'success',
  'No': 'error',
  'No answer': 'warning',
  'Busy': 'info',
  'Out of Service': 'default'
};

function LeadTable({ leads }) {
  const [selectedLead, setSelectedLead] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [refreshKey, setRefreshKey] = useState(0);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState('');
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [bulkAssignDialogOpen, setBulkAssignDialogOpen] = useState(false);
  const theme = useTheme();

  // Mock members data - replace with actual data from your backend
  const members = [
    { id: 1, name: 'John Doe', role: 'Member' },
    { id: 2, name: 'Jane Smith', role: 'Team Leader' },
    { id: 3, name: 'Mike Johnson', role: 'Member' }
  ];

  const handleProfileClick = (lead) => {
    setSelectedLead(lead);
    setProfileOpen(true);
  };

  const handleProfileClose = () => {
    setProfileOpen(false);
    setSelectedLead(null);
    refreshTable();
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const refreshTable = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleAddComment = (leadId, comment) => {
    const storedComments = JSON.parse(localStorage.getItem(`lead_comments_${leadId}`) || '[]');
    const updatedComments = [...storedComments, comment];
    localStorage.setItem(`lead_comments_${leadId}`, JSON.stringify(updatedComments));
    refreshTable();
  };

  const handleAssignClick = (lead) => {
    setSelectedLead(lead);
    setAssignDialogOpen(true);
  };

  const handleAssignClose = () => {
    setAssignDialogOpen(false);
    setSelectedMember('');
    setSelectedLead(null);
  };

  const handleAssignConfirm = () => {
    if (selectedLead && selectedMember) {
      // Store the assignment in localStorage
      const assignments = JSON.parse(localStorage.getItem('lead_assignments') || '{}');
      assignments[selectedLead.id] = selectedMember;
      localStorage.setItem('lead_assignments', JSON.stringify(assignments));
      
      // Refresh the table
      refreshTable();
      handleAssignClose();
    }
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      const newSelected = leads
        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
        .map((lead) => lead.id);
      setSelectedLeads(newSelected);
    } else {
      setSelectedLeads([]);
    }
  };

  const handleSelectLead = (leadId) => {
    const selectedIndex = selectedLeads.indexOf(leadId);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedLeads, leadId);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selectedLeads.slice(1));
    } else if (selectedIndex === selectedLeads.length - 1) {
      newSelected = newSelected.concat(selectedLeads.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selectedLeads.slice(0, selectedIndex),
        selectedLeads.slice(selectedIndex + 1),
      );
    }

    setSelectedLeads(newSelected);
  };

  const handleBulkAssignClick = () => {
    setBulkAssignDialogOpen(true);
  };

  const handleBulkAssignClose = () => {
    setBulkAssignDialogOpen(false);
    setSelectedMember('');
  };

  const handleBulkAssignConfirm = () => {
    if (selectedMember && selectedLeads.length > 0) {
      // Store the assignments in localStorage
      const assignments = JSON.parse(localStorage.getItem('lead_assignments') || '{}');
      selectedLeads.forEach(leadId => {
        assignments[leadId] = selectedMember;
      });
      localStorage.setItem('lead_assignments', JSON.stringify(assignments));
      
      // Refresh the table and clear selections
      refreshTable();
      setSelectedLeads([]);
      handleBulkAssignClose();
    }
  };

  // Function to get the last status for a lead
  const getLastStatus = (leadId) => {
    const storedHistory = localStorage.getItem(`lead_status_history_${leadId}`);
    if (storedHistory) {
      const history = JSON.parse(storedHistory);
      if (history.length > 0) {
        const lastStatus = history[history.length - 1];
        return {
          contactStatus: lastStatus.contactStatus,
          interested: lastStatus.interested
        };
      }
    }
    return { contactStatus: '-', interested: '-' };
  };

  // Function to get the last comment for a lead
  const getLastComment = (leadId) => {
    const storedComments = localStorage.getItem(`lead_comments_${leadId}`);
    if (storedComments) {
      const comments = JSON.parse(storedComments);
      if (comments.length > 0) {
        const lastComment = comments[comments.length - 1];
        return {
          text: lastComment.text,
          timestamp: new Date(lastComment.timestamp).toLocaleString()
        };
      }
    }
    return null;
  };
 
  // Function to get assigned member for a lead
  const getAssignedMember = (leadId) => {
    const assignments = JSON.parse(localStorage.getItem('lead_assignments') || '{}');
    return assignments[leadId] || null;
  };

  // Effect to refresh data when refreshKey changes
  useEffect(() => {
    // This will cause the component to re-render and fetch fresh data
  }, [refreshKey]);

  return (
    <>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">
          {selectedLeads.length > 0 ? `${selectedLeads.length} leads selected` : 'All Leads'}
        </Typography>
        {selectedLeads.length > 0 && (
          <Button
            variant="contained"
            startIcon={<BulkAssignIcon />}
            onClick={handleBulkAssignClick}
          >
            Assign Selected Leads (coming soon)
          </Button>
        )}
      </Box>

      <TableContainer 
        component={Paper} 
        elevation={0}
        sx={{ 
          borderRadius: 2,
          border: `1px solid ${theme.palette.divider}`,
          '& .MuiTableCell-root': {
            py: 2
          }
        }}
      >
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={selectedLeads.length > 0 && selectedLeads.length < leads.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).length}
                  checked={leads.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).length > 0 && selectedLeads.length === leads.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).length}
                  onChange={handleSelectAll}
                />
              </TableCell>
              <TableCell>Lead</TableCell>
              <TableCell>LC</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Signup Date</TableCell>
              <TableCell>Contact Status</TableCell>
              <TableCell>Interested</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Last Comment</TableCell>
              <TableCell>Assigned To</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {leads
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map(lead => {
                const lastComment = getLastComment(lead.id);
                const lastStatus = getLastStatus(lead.id);
                const assignedMember = getAssignedMember(lead.id);
                const isSelected = selectedLeads.indexOf(lead.id) !== -1;
                
                return (
                  <TableRow 
                    key={lead.id}
                    hover
                    selected={isSelected}
                    sx={{ 
                      '&:hover': {
                        bgcolor: theme.palette.action.hover
                      }
                    }}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={isSelected}
                        onChange={() => handleSelectLead(lead.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <Box 
                        sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: 2,
                          cursor: 'pointer',
                          '&:hover': {
                            opacity: 0.8
                          }
                        }}
                        onClick={() => handleProfileClick(lead)}
                      >
                        <Avatar 
                          sx={{ 
                            bgcolor: theme.palette.primary.main,
                            width: 40,
                            height: 40
                          }}
                        >
                          {lead.name?.charAt(0)?.toUpperCase() || 'E'}
                        </Avatar>
                        <Box>
                          <Typography 
                            variant="subtitle2" 
                            fontWeight="medium"
                            sx={{ color: theme.palette.primary.main }}
                          >
                            {lead.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: {lead.id}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{lead.lc || '-'}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {lead.phone || '-'}
                        {lead.phone && (
                          <Tooltip title="Call">
                            <IconButton
                              size="small"
                              onClick={() => window.location.href = `tel:${lead.phone}`}
                              sx={{ 
                                color: theme.palette.primary.main,
                                '&:hover': {
                                  bgcolor: theme.palette.primary.light
                                }
                              }}
                            >
                              <PhoneIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      {lead.created_at ? new Date(lead.created_at).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={lastStatus.contactStatus}
                        color={contactStatusColors[lastStatus.contactStatus] || 'default'}
                        size="small"
                        sx={{ minWidth: 80 }}
                      />
                    </TableCell>
                    <TableCell>
                      {lastStatus.interested ? (
                        <Chip
                          label={lastStatus.interested}
                          color={lastStatus.interested === 'Yes' ? 'success' : 'error'}
                          size="small"
                          sx={{ minWidth: 60 }}
                        />
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={lead.status}
                        color={statusColors[lead.status] || 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell sx={{ maxWidth: 250 }}>
                      {lastComment ? (
                        <Box>
                          <Typography 
                            variant="body2" 
                            noWrap
                            sx={{ 
                              maxWidth: 200,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}
                          >
                            {lastComment.text}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {lastComment.timestamp}
                          </Typography>
                        </Box>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      {assignedMember ? (
                        <Chip
                          label={members.find(m => m.id === assignedMember)?.name || 'Unknown'}
                          size="small"
                          color="primary"
                        />
                      ) : (
                        <Typography variant="body2" color="text.secondary">Not assigned</Typography>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={leads.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
      </TableContainer>

      {/* Assign Lead Dialog */}
      <Dialog open={assignDialogOpen} onClose={handleAssignClose} maxWidth="sm" fullWidth>
        <DialogTitle>Assign Lead</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Select Member</InputLabel>
            <Select
              value={selectedMember}
              onChange={(e) => setSelectedMember(e.target.value)}
              label="Select Member"
            >
              {members.map((member) => (
                <MenuItem key={member.id} value={member.id}>
                  {member.name} ({member.role})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleAssignClose}>Cancel</Button>
          <Button 
            onClick={handleAssignConfirm}
            variant="contained"
            disabled={!selectedMember}
          >
            Assign (coming soon)
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Assign Dialog */}
      <Dialog open={bulkAssignDialogOpen} onClose={handleBulkAssignClose} maxWidth="sm" fullWidth>
        <DialogTitle>Bulk Assign Leads</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <Typography>
              Assigning {selectedLeads.length} leads to:
            </Typography>
            <FormControl fullWidth>
              <InputLabel>Select Member</InputLabel>
              <Select
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                label="Select Member"
              >
                {members.map((member) => (
                  <MenuItem key={member.id} value={member.id}>
                    {member.name} ({member.role})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleBulkAssignClose}>Cancel</Button>
          <Button 
            onClick={handleBulkAssignConfirm}
            variant="contained"
            disabled={!selectedMember}
          >
            Assign {selectedLeads.length} Leads (coming soon)
          </Button>
        </DialogActions>
      </Dialog>

      {/* Existing LeadProfile Dialog */}
      {selectedLead && (
        <LeadProfile
          lead={selectedLead}
          open={profileOpen}
          onClose={handleProfileClose}
          onAddComment={handleAddComment}
          navigationState={{ from: 'leads' }}
        />
      )}
    </>
  );
}

export default LeadTable;
