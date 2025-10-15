import React from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';

function LeadStatusCard({ title, count, change, icon, color }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" sx={{ mt: 1, fontWeight: 600 }}>
              {count}
            </Typography>
            <Typography 
              variant="body2" 
              sx={{ 
                mt: 1,
                color: change >= 0 ? 'success.main' : 'error.main',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              {change >= 0 ? '+' : ''}{change}% from last week
            </Typography>
          </Box>
          <Box
            sx={{
              p: 1.5,
              borderRadius: '12px',
              bgcolor: `${color}.light`,
              color: `${color}.main`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default LeadStatusCard;
