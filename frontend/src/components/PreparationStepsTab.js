import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  ListItem,
  ListItemIcon,
  ListItemText,
  List as MUIList,
  Checkbox,
  Button,
  TextField,
} from '@mui/material';
import {
  AssignmentInd as AssignmentIndIcon,
  Work as WorkIcon,
  LocalHospital as LocalHospitalIcon,
  Settings as SettingsIcon,
  Chat as ChatIcon,
  Home as HomeIcon,
  School as SchoolIcon,
  InsertDriveFile as InsertDriveFileIcon,
  AttachMoney as AttachMoneyIcon,
} from '@mui/icons-material';
import { getRealizations,updateStandards, getStandards } from '../services/realizationsService';
import { useEffect } from 'react';
import { useState } from 'react';

const PreparationStepsTab = ({ selectedLead, fileToBase64 }) => {
  const [prepState, setPrepState] = useState({});

  useEffect(() => {
    const fetchPrepState = async () => {
      if (!selectedLead?.id) return;
  
      try {
        const response = await getStandards(selectedLead.id);
        const data = response; // object containing all standards
        if (data) {
          setPrepState({ [selectedLead.id]: data });
        } else {
          // EP has no record yet, initialize empty
          setPrepState({ [selectedLead.id]: {} });
        }
      } catch (error) {
        console.error('Failed to fetch prep state:', error);
      }
    };
    
    fetchPrepState();
  }, [selectedLead?.id]);
  console.log('selectedLead', prepState);
  const handleToggle = async (standardKey, checked) => {
    setPrepState(prev => ({
      ...prev,
      [selectedLead.id]: {
        ...prev[selectedLead.id],
        [standardKey]: checked
      }
    }));
  
    try {
      const response = await updateStandards(selectedLead.id, {
        standardName: standardKey,
        value: checked
      });
  
      // Update state with backend response (optional, ensures sync)
      setPrepState(prev => ({
        ...prev,
        [selectedLead.id]: {
          ...prev[selectedLead.id],
          ...response.data // full row from backend
        }
      }));
    } catch (error) {
      console.error(error);
      // Optionally revert local state if API fails
      setPrepState(prev => ({
        ...prev,
        [selectedLead.id]: {
          ...prev[selectedLead.id],
          [standardKey]: !checked
        }
      }));
    }
  };
  
  return (
    <Box sx={{ p: 4, color: 'text.secondary' }}>
      <Typography variant="h6" color="primary" sx={{ mb: 3, fontWeight: 700 }}>Preparation Steps</Typography>
      <Stack spacing={3}>
        {/* #1 PSG */}
        <Card elevation={2} sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1976d2', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
              <AssignmentIndIcon color="primary" /> #1 PGS
            </Typography>
            <MUIList dense>
              <ListItem alignItems="flex-start">
                  <ListItemIcon><ChatIcon color="action" /></ListItemIcon>
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', gap: 2, flexWrap: 'wrap' }}>
                    <Checkbox
                      checked={prepState[selectedLead.id]?.psgcompleted === true}
                      onChange={e => handleToggle('psgcompleted', e.target.checked)}

                      color="primary"
                      sx={{ mr: 1 }}
                    />
                    <ListItemText primary="PGS is done" />
                  </Box>
              </ListItem>
              <ListItem>
                <TextField
                  label="Notes"
                  size="small"
                  fullWidth
                  value={prepState[selectedLead.id]?.iceNotes || ''}
                  onChange={e => setPrepState(prev => ({
                    ...prev,
                    [selectedLead.id]: {
                      ...prev[selectedLead.id],
                      iceNotes: e.target.value
                    }
                  }))}
                  variant="outlined"
                  sx={{ mt: 1 }}
                />
              </ListItem>
            </MUIList>
          </CardContent>
        </Card>
        {/* #2 OPS */}
        <Card elevation={2} sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1976d2', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
              <WorkIcon color="primary" /> #2 OPS
            </Typography>
            <MUIList dense>
              <ListItem>
                  <ListItemIcon><InsertDriveFileIcon color="action" /></ListItemIcon>
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', gap: 2, flexWrap: 'wrap' }}>
                    <Checkbox
                      checked={prepState[selectedLead.id]?.opscompleted === true}
                      onChange={e => handleToggle('opscompleted', e.target.checked)}

                      color="primary"
                      sx={{ mr: 1 }}
                    />
                    <ListItemText primary="Passport (3 months before realization date)" />
                    <Button
                      variant="outlined"
                      component="label"
                      size="small"
                      sx={{ minWidth: 120 }}
                    >
                      {prepState[selectedLead.id]?.passportFile ? 'Change File' : 'Upload File'}
                      <input
                        type="file"
                        hidden
                        onChange={async (e) => {
                          const file = e.target.files[0];
                          if (file) {
                            const base64 = await fileToBase64(file);
                            setPrepState(prev => ({
                              ...prev,
                              [selectedLead.id]: {
                                ...prev[selectedLead.id],
                                passportFile: base64
                              }
                            }));
                          }
                        }}
                      />
                    </Button>
                  </Box>
              </ListItem>
              <ListItem>
                  <ListItemIcon><AttachMoneyIcon color="action" /></ListItemIcon>
                  <ListItemText primary="EP starts collecting pocket money for the experience (3 months before realization date)" />
              </ListItem>
            </MUIList>
          </CardContent>
        </Card>
        {/* #3 Health Insurance */}
        <Card elevation={2} sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1976d2', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
              <LocalHospitalIcon color="primary" /> #3 Health Insurance
            </Typography>
            <MUIList dense>
              <ListItem>
                  <ListItemIcon><LocalHospitalIcon color="action" /></ListItemIcon>
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', gap: 2, flexWrap: 'wrap' }}>
                    <Checkbox
                      checked={prepState[selectedLead.id]?.healthinsurancecompleted === true}
                      onChange={e => handleToggle('healthinsurancecompleted', e.target.checked)}

                      color="primary"
                      sx={{ mr: 1 }}
                    />
                    <ListItemText primary="Health Insurance is done" />
                  </Box>
              </ListItem>
            </MUIList>
          </CardContent>
        </Card>
        {/* #4 Expectation Settings */}
        <Card elevation={2} sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1976d2', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
              <SettingsIcon color="primary" /> #4 Expectation Settings
            </Typography>
            <MUIList dense>
              <ListItem>
                  <ListItemIcon><SettingsIcon color="action" /></ListItemIcon>
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', gap: 2, flexWrap: 'wrap' }}>
                    <Checkbox
                      checked={prepState[selectedLead.id]?.expectationsettingscompleted === true}
                      onChange={e => handleToggle('expectationsettingscompleted', e.target.checked)}

                      color="primary"
                      sx={{ mr: 1 }}
                    />
                    <ListItemText primary="Expectation setting" />
                    <Button
                      variant="contained"
                      color="primary"
                      size="small"
                      sx={{ ml: 1, minWidth: 80 }}
                      onClick={() => {/* Add send logic here */}}
                    >
                      Send
                    </Button>
                  </Box>
              </ListItem>
            </MUIList>
          </CardContent>
        </Card>
        {/* Communication */}
        <Card elevation={2} sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1976d2', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
              <ChatIcon color="primary" /> Communication
            </Typography>
            <MUIList dense>
              <ListItem>
                  <ListItemIcon><ChatIcon color="action" /></ListItemIcon>
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', gap: 2, flexWrap: 'wrap' }}>
                    <Checkbox
                      checked={prepState[selectedLead.id]?.communicationcompleted === true}
                      onChange={e => handleToggle('communicationcompleted', e.target.checked)}

                      color="primary"
                      sx={{ mr: 1 }}
                    />
                    <ListItemText primary="10 days before Realization" />
                  </Box>
              </ListItem>
            </MUIList>
          </CardContent>
        </Card>
        {/* #7 Accommodation */}
        <Card elevation={2} sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1976d2', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
              <HomeIcon color="primary" /> #7 Accommodation
            </Typography>
            <MUIList dense>
              <ListItem>
                  <ListItemIcon><HomeIcon color="action" /></ListItemIcon>
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', gap: 2, flexWrap: 'wrap' }}>
                    <Checkbox
                      checked={prepState[selectedLead.id]?.accommodationcompleted === true}
                      onChange={e => handleToggle('accommodationcompleted', e.target.checked)}

                      color="primary"
                      sx={{ mr: 1 }}
                    />
                    <ListItemText primary="Accommodation place" />
                    <TextField
                      label="Accommodation place"
                      size="small"
                      fullWidth
                      value={prepState[selectedLead.id]?.accommodationPlace || ''}
                      onChange={e => setPrepState(prev => ({
                        ...prev,
                        [selectedLead.id]: {
                          ...prev[selectedLead.id],
                          accommodationPlace: e.target.value
                        }
                      }))}
                      variant="outlined"
                    />
                  </Box>
              </ListItem>
            </MUIList>
          </CardContent>
        </Card>
        {/* #8 IPS */}
        <Card elevation={2} sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1976d2', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
              <SchoolIcon color="primary" /> #8 IPS
            </Typography>
            <MUIList dense>
              <ListItem>
                  <ListItemIcon><SchoolIcon color="action" /></ListItemIcon>
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', gap: 2, flexWrap: 'wrap' }}>
                    <Checkbox
                      checked={prepState[selectedLead.id]?.ipscompleted === true}
                      onChange={e => handleToggle('ipscompleted', e.target.checked)}

                      color="primary"
                      sx={{ mr: 1 }}
                    />
                    <ListItemText primary="IPS is done" />
                  </Box>
              </ListItem>
            </MUIList>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
};

export default PreparationStepsTab;
