import React, { useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '~/shared/firebase';
import { useStore } from '~/shared/stores';
import { 
  Box, Typography, Button, TextField, Paper, Divider, Alert 
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import SettingsIcon from '@mui/icons-material/Settings';
import AdminThemeProvider from './AdminThemeProvider';

const SettingsEditor = () => {
  const [error, setError] = useState('');
  
  const dark = useStore((state) => state.dark);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      setError(err.message);
    }
  };

  const user = auth.currentUser;

  return (
    <AdminThemeProvider darkMode={dark}>
      <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.default', color: 'text.primary' }}>
        
        {/* Header */}
        <Paper elevation={1} sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: 0, zIndex: 10 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <SettingsIcon color="secondary" />
            <Typography variant="h6" fontWeight="bold">
              Settings & Account
            </Typography>
          </Box>
        </Paper>

        <Box sx={{ flex: 1, overflowY: 'auto', p: 3, bgcolor: 'action.hover' }}>
          <Box sx={{ maxWidth: 800, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 3 }}>
            
            {error && (
              <Alert severity="error" variant="filled" sx={{ borderRadius: 2 }}>{error}</Alert>
            )}

            {/* Account Info */}
            <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="subtitle2" fontWeight="bold" color="primary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <i className="ri-user-3-line text-blue-500"></i> Account details
              </Typography>
              <Divider sx={{ mb: 3 }} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField 
                  label="Signed in as"
                  value={user?.email || 'Unknown'}
                  InputProps={{ readOnly: true }}
                />
                <TextField 
                  label="UID"
                  value={user?.uid || '—'}
                  InputProps={{ readOnly: true }}
                />
                <Button 
                  variant="outlined" 
                  color="error" 
                  startIcon={<LogoutIcon />} 
                  onClick={handleLogout}
                  sx={{ alignSelf: 'flex-start', mt: 1 }}
                >
                  Sign Out
                </Button>
              </Box>
            </Paper>

          </Box>
        </Box>
      </Box>
    </AdminThemeProvider>
  );
};

export default SettingsEditor;
