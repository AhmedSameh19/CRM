import React, { useState, useEffect } from 'react';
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
} from '@mui/icons-material';
import { useCRMType } from '../context/CRMTypeContext';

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
  'iGIP',
  'iGCDP',
  'iGTa',
  'Other'
];

const statuses = [
  'New Lead',
  'Contacted',
  'Interview Scheduled',
  'Interview Completed',
  'Accepted',
  'Rejected',
  'On Hold'
];

function RealizationsPage() {
  const { crmType } = useCRMType();
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [selectedEducation, setSelectedEducation] = useState('');
  const [selectedExchangeType, setSelectedExchangeType] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [leads, setLeads] = useState([]);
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
    notes: '',
    comments: [],
    followups: []
  });

  // Load leads from localStorage on component mount
  useEffect(() => {
    const storedLeads = localStorage.getItem('exchange_leads');
    if (storedLeads) {
      setLeads(JSON.parse(storedLeads));
    }
  }, []);

  // Add useEffect to trigger search when filters change
  useEffect(() => {
    handleSearch();
  }, [searchTerm, selectedCountry, selectedLanguage, selectedEducation, selectedExchangeType, selectedStatus]);

  const handleSearch = () => {
    const searchTermLower = searchTerm.toLowerCase();
    const filteredLeads = leads.filter(lead => {
      // Search term filter
      const matchesSearch = searchTerm === '' || 
        lead.fullName?.toLowerCase().includes(searchTermLower) ||
        lead.email?.toLowerCase().includes(searchTermLower) ||
        lead.phone?.toLowerCase().includes(searchTermLower) ||
        lead.city?.toLowerCase().includes(searchTermLower);

      // Country filter
      const matchesCountry = selectedCountry === '' || lead.country === selectedCountry;

      // Language filter
      const matchesLanguage = selectedLanguage === '' || lead.language === selectedLanguage;

      // Education filter
      const matchesEducation = selectedEducation === '' || lead.educationLevel === selectedEducation;

      // Exchange type filter
      const matchesExchangeType = selectedExchangeType === '' || lead.exchangeType === selectedExchangeType;

      // Status filter
      const matchesStatus = selectedStatus === '' || lead.status === selectedStatus;

      return matchesSearch && matchesCountry && matchesLanguage && matchesEducation && matchesExchangeType && matchesStatus;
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
      notes: '',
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
      notes: '',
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
    localStorage.setItem('exchange_leads', JSON.stringify(updatedLeads));
    handleCloseDialog();
    handleSearch();
  };

  const handleDeleteLead = (leadId) => {
    const updatedLeads = leads.filter(lead => lead.id !== leadId);
    setLeads(updatedLeads);
    localStorage.setItem('exchange_leads', JSON.stringify(updatedLeads));
    handleSearch();
  };

  const handleOpenProfile = (lead) => {
    setSelectedLead(lead);
    setOpenProfileDialog(true);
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

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Exchange Realizations
      </Typography>

      <Card sx={{ mb: 3 }}>
            <CardContent>
          <Grid container spacing={3} alignItems="center">
        <Grid item xs={12} md={4}>
            <TextField
              fullWidth
                label="Search Leads"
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
                placeholder="Search by name, email, or phone..."
            />
          </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Country</InputLabel>
                <Select
                  value={selectedCountry}
                  onChange={(e) => setSelectedCountry(e.target.value)}
                  label="Country"
                >
                  <MenuItem value="">
                    <em>All Countries</em>
                  </MenuItem>
                  {countries.map((country) => (
                    <MenuItem key={country} value={country}>
                      {country}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Language</InputLabel>
                <Select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  label="Language"
                >
                  <MenuItem value="">
                    <em>All Languages</em>
                  </MenuItem>
                  {languages.map((language) => (
                    <MenuItem key={language} value={language}>
                      {language}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Education</InputLabel>
                <Select
                  value={selectedEducation}
                  onChange={(e) => setSelectedEducation(e.target.value)}
                  label="Education"
                >
                  <MenuItem value="">
                    <em>All Levels</em>
                  </MenuItem>
                  {educationLevels.map((level) => (
                    <MenuItem key={level} value={level}>
                      {level}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Exchange Type</InputLabel>
                <Select
                  value={selectedExchangeType}
                  onChange={(e) => setSelectedExchangeType(e.target.value)}
                  label="Exchange Type"
                >
                  <MenuItem value="">
                    <em>All Types</em>
                  </MenuItem>
                  {exchangeTypes.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
              label="Status"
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
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAddLead}
                sx={{ 
                  height: '56px',
                  borderRadius: 2,
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                Add Lead
              </Button>
          </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Lead Name</TableCell>
                  <TableCell>Contact</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Education</TableCell>
                  <TableCell>Exchange Type</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leads.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Typography variant="body2" color="text.secondary">
                        No leads found. Start by adding a new lead or adjust your search criteria.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  leads.map((lead) => (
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
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                            {lead.fullName?.[0]?.toUpperCase()}
                          </Avatar>
                          <Typography variant="body2">
                            {lead.fullName}
                            </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Stack spacing={0.5}>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <EmailIcon fontSize="small" color="action" />
                            {lead.email}
                        </Typography>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <PhoneIcon fontSize="small" color="action" />
                            {lead.phone}
                        </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Stack spacing={0.5}>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <FlagIcon fontSize="small" color="action" />
                            {lead.country}
                        </Typography>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <LocationIcon fontSize="small" color="action" />
                            {lead.city}
                        </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Stack spacing={0.5}>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <SchoolIcon fontSize="small" color="action" />
                            {lead.educationLevel}
                          </Typography>
                          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <LanguageIcon fontSize="small" color="action" />
                            {lead.language}
                        </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={lead.exchangeType}
                          color="primary"
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={lead.status}
                          color={
                            lead.status === 'Accepted' ? 'success' :
                            lead.status === 'Rejected' ? 'error' :
                            lead.status === 'On Hold' ? 'warning' :
                            'default'
                          }
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton 
                          size="small" 
                          color="primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditLead(lead);
                          }}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton 
                          size="small" 
                          color="error"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteLead(lead.id);
                          }}
                        >
                          <DeleteIcon />
                        </IconButton>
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
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                multiline
                rows={4}
                value={newLead.notes}
                onChange={handleInputChange('notes')}
                placeholder="Add any additional notes about the lead..."
              />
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
              borderRadius: 2,
              bgcolor: 'background.paper',
              minHeight: '80vh',
              overflow: 'hidden'
            }
          }}
        >
          <DialogTitle sx={{ pb: 1, position: 'relative', overflow: 'hidden' }}>
            <Box 
              sx={{ 
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '100%',
                background: 'linear-gradient(135deg, rgba(25,118,210,0.05) 0%, rgba(25,118,210,0) 100%)',
                transform: 'skewY(-4deg)',
                transformOrigin: 'top left'
              }}
            />
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ position: 'relative' }}>
              <Box display="flex" gap={3}>
                <Avatar
                  sx={{
                    width: 72,
                    height: 72,
                    bgcolor: 'primary.main',
                    fontSize: '2.5rem',
                    transform: 'rotate(-10deg)',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                  }}
                >
                  {selectedLead.fullName?.[0]?.toUpperCase()}
                </Avatar>
                <Box>
                  <Typography 
                    variant="h4" 
                    sx={{ 
                      fontWeight: 600, 
                      color: 'primary.main', 
                      mb: 0.5,
                      transform: 'skew(-2deg)'
                    }}
                  >
                    {selectedLead.fullName}
                  </Typography>
                  <Typography 
                    variant="body1" 
                    color="text.secondary" 
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 1,
                      transform: 'skew(-2deg)'
                    }}
                  >
                    <FlagIcon fontSize="small" />
                    {selectedLead.country} • {selectedLead.city}
                  </Typography>
                </Box>
              </Box>
              <IconButton 
                onClick={handleCloseProfile} 
                size="small"
                sx={{
                  bgcolor: 'background.paper',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  '&:hover': {
                    bgcolor: 'grey.100',
                    transform: 'rotate(90deg)',
                    transition: 'all 0.3s ease'
                  }
                }}
              >
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers sx={{ p: 0 }}>
            <Stack spacing={2} sx={{ p: 2 }}>
              {/* Lead Information */}
              <Card 
                elevation={0} 
                sx={{ 
                  bgcolor: 'background.paper',
                  p: 3,
                  borderRadius: 2,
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
                <Box sx={{ position: 'relative' }}>
                  <Typography 
                    variant="h6" 
                    gutterBottom 
                    sx={{ 
                      color: 'primary.main', 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 1, 
                      mb: 3,
                      transform: 'skew(-2deg)'
                    }}
                  >
                    <PersonIcon /> Lead Information
                  </Typography>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Box sx={{ pr: { md: 4 }, borderRight: { md: 1 }, borderColor: 'divider' }}>
                        <Typography 
                          variant="subtitle2" 
                          color="text.secondary" 
                          sx={{ 
                            mb: 0.5,
                            transform: 'skew(-2deg)'
                          }}
                        >
                          Contact Information
                        </Typography>
                        <Stack spacing={2}>
                          <Box>
                            <Typography 
                              variant="body2" 
                              color="text.secondary" 
                              sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 1,
                                transform: 'skew(-2deg)'
                              }}
                            >
                              <EmailIcon fontSize="small" />
                              Email
                            </Typography>
                            <Typography 
                              variant="body1" 
                              component="a" 
                              href={`mailto:${selectedLead.email}`}
                              sx={{ 
                                color: 'primary.main',
                                textDecoration: 'none',
                                '&:hover': {
                                  textDecoration: 'underline'
                                },
                                transform: 'skew(-2deg)'
                              }}
                            >
                              {selectedLead.email}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography 
                              variant="body2" 
                              color="text.secondary" 
                              sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 1,
                                transform: 'skew(-2deg)'
                              }}
                            >
                              <PhoneIcon fontSize="small" />
                              Phone
                            </Typography>
                            <Typography 
                              variant="body1" 
                              component="a" 
                              href={`tel:${selectedLead.phone}`}
                              sx={{ 
                                color: 'primary.main',
                                textDecoration: 'none',
                                '&:hover': {
                                  textDecoration: 'underline'
                                },
                                transform: 'skew(-2deg)'
                              }}
                            >
                              {selectedLead.phone}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Box>
                        <Typography 
                          variant="subtitle2" 
                          color="text.secondary" 
                          sx={{ 
                            mb: 0.5,
                            transform: 'skew(-2deg)'
                          }}
                        >
                          Exchange Details
                        </Typography>
                        <Stack spacing={2}>
                          <Box>
                            <Typography 
                              variant="body2" 
                              color="text.secondary" 
                              sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 1,
                                transform: 'skew(-2deg)'
                              }}
                            >
                              <WorkIcon fontSize="small" />
                              Exchange Type
                            </Typography>
                            <Typography 
                              variant="body1" 
                              sx={{ 
                                transform: 'skew(-2deg)'
                              }}
                            >
                              {selectedLead.exchangeType}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography 
                              variant="body2" 
                              color="text.secondary" 
                              sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 1,
                                transform: 'skew(-2deg)'
                              }}
                            >
                              <SchoolIcon fontSize="small" />
                              Education
                            </Typography>
                            <Typography 
                              variant="body1" 
                              sx={{ 
                                transform: 'skew(-2deg)'
                              }}
                            >
                              {selectedLead.educationLevel}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography 
                              variant="body2" 
                              color="text.secondary" 
                              sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 1,
                                transform: 'skew(-2deg)'
                              }}
                            >
                              <LanguageIcon fontSize="small" />
                              Language
                            </Typography>
                            <Typography 
                              variant="body1" 
                              sx={{ 
                                transform: 'skew(-2deg)'
                              }}
                            >
                              {selectedLead.language}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              </Card>

              {/* Status and Notes */}
              <Card 
                elevation={0} 
                sx={{ 
                  bgcolor: 'background.paper',
                  p: 3,
                  borderRadius: 2,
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
                <Box sx={{ position: 'relative' }}>
                  <Typography 
                    variant="h6" 
                    gutterBottom 
                    sx={{ 
                      color: 'primary.main', 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 1, 
                      mb: 3,
                      transform: 'skew(-2deg)'
                    }}
                  >
                    <EventIcon /> Status and Notes
                  </Typography>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Box>
                        <Typography 
                          variant="subtitle2" 
                          color="text.secondary" 
                          sx={{ 
                            mb: 0.5,
                            transform: 'skew(-2deg)'
                          }}
                        >
                          Current Status
                        </Typography>
                        <Chip
                          label={selectedLead.status}
                          color={
                            selectedLead.status === 'Accepted' ? 'success' :
                            selectedLead.status === 'Rejected' ? 'error' :
                            selectedLead.status === 'On Hold' ? 'warning' :
                            'default'
                          }
                          sx={{ 
                            transform: 'skew(-2deg)'
                          }}
                        />
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Box>
                        <Typography 
                          variant="subtitle2" 
                          color="text.secondary" 
                          sx={{ 
                            mb: 0.5,
                            transform: 'skew(-2deg)'
                          }}
                        >
                          Notes
                        </Typography>
                        <Typography 
                          variant="body1" 
                          sx={{ 
                            whiteSpace: 'pre-wrap',
                            transform: 'skew(-2deg)'
                          }}
                        >
                          {selectedLead.notes || 'No notes provided'}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              </Card>
            </Stack>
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
                startIcon={<EditIcon />}
                onClick={() => {
                  handleCloseProfile();
                  handleEditLead(selectedLead);
                }}
                sx={{
                  transform: 'skew(-2deg)',
                  '& .MuiButton-startIcon': {
                    transform: 'skew(2deg)'
                  },
                  '& .MuiButton-label': {
                    transform: 'skew(2deg)'
                  }
                }}
              >
                Edit Lead
              </Button>
              <Button
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => {
                  handleDeleteLead(selectedLead.id);
                  handleCloseProfile();
                }}
                sx={{
                  transform: 'skew(-2deg)',
                  '& .MuiButton-startIcon': {
                    transform: 'skew(2deg)'
                  },
                  '& .MuiButton-label': {
                    transform: 'skew(2deg)'
                  }
                }}
              >
                Delete Lead
              </Button>
            </Box>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
}

export default RealizationsPage; 