import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Button, IconButton, CircularProgress,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination,
  Chip, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Grid,
  MenuItem, Select, FormControl, InputLabel, Tabs, Tab, Divider, Alert, Card, CardContent
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  FilterList as FilterIcon,
  Assignment as AssignmentIcon,
  LocalOffer as TagIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { fetchSignups } from '../services/aiesecApi';

// Status color mapping
const statusColors = {
  accepted: 'success',
  pending: 'warning',
  open: 'info',
  rejected: 'error',
  completed: 'secondary',
  default: 'default'
};

// Ticket filters
function TicketFilters({ filters, onChange, onClose, open }) {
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
      startDate: '2025-02-01'
    };
    setLocalFilters(resetFilters);
    onChange(resetFilters);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Filter Tickets</DialogTitle>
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
              <MenuItem value="GV New">GV New</MenuItem>
              <MenuItem value="GTa">GTa</MenuItem>
              <MenuItem value="GTe">GTe</MenuItem>
              <MenuItem value="GV Old">GV Old</MenuItem>
              <MenuItem value="GT">GT</MenuItem>
              <MenuItem value="GE">GE</MenuItem>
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

// Ticket details dialog
function TicketDetailsDialog({ open, ticket, onClose }) {
  if (!ticket) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Ticket #{ticket.id}</Typography>
          <Chip 
            label={ticket.status || 'open'} 
            color={statusColors[ticket.status] || statusColors.default}
            size="small"
          />
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 500 }}>
                  <PersonIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Applicant Details
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Full Name</Typography>
                    <Typography variant="body1">{ticket.full_name}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Gender</Typography>
                    <Typography variant="body1">{ticket.gender}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Date of Birth</Typography>
                    <Typography variant="body1">{ticket.dob}</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Phone</Typography>
                    <Typography variant="body1">{ticket.phone}</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Background</Typography>
                    <Typography variant="body1">{ticket.background}</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Expected Graduation</Typography>
                    <Typography variant="body1">{ticket.graduation}</Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 500 }}>
                  <TagIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  AIESEC Details
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Product</Typography>
                    <Typography variant="body1">{ticket.product}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Applications</Typography>
                    <Typography variant="body1">{ticket.applications}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">LC</Typography>
                    <Typography variant="body1">{ticket.lc}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">MC</Typography>
                    <Typography variant="body1">{ticket.mc}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Is AIESECer</Typography>
                    <Typography variant="body1">{ticket.is_aiesecer}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Referral</Typography>
                    <Typography variant="body1">{ticket.referral}</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Keywords</Typography>
                    <Typography variant="body1">{ticket.keywords}</Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button variant="contained" color="primary" onClick={onClose}>
          Process Ticket
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function TicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  
  // Filters
  const [filters, setFilters] = useState({
    product: '',
    status: '',
    lc: '',
    startDate: '2025-02-01'
  });

  // Fetch tickets
  const fetchTickets = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSignups(filters.startDate, 2124);
      
      // Apply filters
      let filteredData = data;
      if (filters.product) {
        filteredData = filteredData.filter(ticket => ticket.product === filters.product);
      }
      if (filters.status) {
        filteredData = filteredData.filter(ticket => ticket.status === filters.status);
      }
      if (filters.lc) {
        filteredData = filteredData.filter(ticket => ticket.lc === filters.lc);
      }
      
      setTickets(filteredData);
    } catch (err) {
      console.error('Error fetching tickets:', err);
      setError('Failed to load tickets. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [filters]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleTicketClick = (ticket) => {
    setSelectedTicket(ticket);
    setDetailsOpen(true);
  };

  const getFilteredTickets = () => {
    // Apply tab filtering
    let result = [...tickets];
    if (tabValue === 1) { // Pending
      result = result.filter(ticket => ticket.status === 'pending');
    } else if (tabValue === 2) { // Open
      result = result.filter(ticket => ticket.status === 'open');
    } else if (tabValue === 3) { // Completed
      result = result.filter(ticket => ticket.status === 'completed');
    }
    return result;
  };

  const filteredTickets = getFilteredTickets();

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Tickets (AIESEC Signups)
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<FilterIcon />}
            onClick={() => setFilterDialogOpen(true)}
          >
            Filters
          </Button>
          <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            onClick={fetchTickets}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
      )}

      <Paper sx={{ width: '100%', mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab label="All" />
          <Tab label="Pending" />
          <Tab label="Open" />
          <Tab label="Completed" />
        </Tabs>

        <TableContainer>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : filteredTickets.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="body1" color="text.secondary">
                No tickets found matching your criteria.
              </Typography>
            </Box>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell>Product</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Background</TableCell>
                  <TableCell>Applications</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredTickets
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((ticket) => (
                  <TableRow 
                    key={ticket.id} 
                    hover 
                    onClick={() => handleTicketClick(ticket)}
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell>{ticket.id}</TableCell>
                    <TableCell>{ticket.full_name}</TableCell>
                    <TableCell>{ticket.created_at}</TableCell>
                    <TableCell>
                      <Chip 
                        label={ticket.product} 
                        size="small" 
                        sx={{ bgcolor: 'background.default' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={ticket.status || 'open'} 
                        size="small"
                        color={statusColors[ticket.status] || statusColors.default}
                      />
                    </TableCell>
                    <TableCell noWrap sx={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {ticket.background}
                    </TableCell>
                    <TableCell align="center">{ticket.applications}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[10, 25, 50, 100]}
          component="div"
          count={filteredTickets.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>

      {/* Filter Dialog */}
      <TicketFilters
        open={filterDialogOpen}
        filters={filters}
        onChange={handleFilterChange}
        onClose={() => setFilterDialogOpen(false)}
      />

      {/* Ticket Details Dialog */}
      <TicketDetailsDialog
        open={detailsOpen}
        ticket={selectedTicket}
        onClose={() => setDetailsOpen(false)}
      />
    </Box>
  );
}

export default TicketsPage;
