import React, { useState, useEffect } from 'react';
import { getPortfolioSection, updatePortfolioSection } from '~/shared/services/firestoreService';
import { useStore } from '~/shared/stores';
import { 
  Box, Typography, Button, TextField, Paper, 
  CircularProgress, Grid, Snackbar, Alert, Divider
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import ContactsIcon from '@mui/icons-material/Contacts';
import AdminThemeProvider from '../AdminThemeProvider';

const ContactMeEditor = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  // Default values to pre-populate if database is empty
  const defaultData = {
    contactText: useStore.getState().contactText,
    contactEmail: useStore.getState().contactEmail,
    contactGithub: useStore.getState().contactGithub,
    contactLinkedin: useStore.getState().contactLinkedin,
    contactPhone: useStore.getState().contactPhone,
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await getPortfolioSection('contactMe');
      if (result) {
        setData({ ...defaultData, ...result });
      } else {
        setData(defaultData);
      }
    } catch (err) {
      setError('Failed to load contact info');
      setData(defaultData);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      await updatePortfolioSection('contactMe', data);
      
      // Update global store
      useStore.getState().setContactText(data.contactText);
      useStore.getState().setContactEmail(data.contactEmail);
      useStore.getState().setContactGithub(data.contactGithub);
      useStore.getState().setContactLinkedin(data.contactLinkedin);
      useStore.getState().setContactPhone(data.contactPhone);

      setSaved(true);
    } catch (err) {
      setError(err.message || "Failed to save");
    }
    setSaving(false);
  };

  const dark = useStore(state => state.dark);

  if (loading) {
    return (
      <AdminThemeProvider darkMode={dark}>
        <Box sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default' }}>
           <CircularProgress color="primary" />
        </Box>
      </AdminThemeProvider>
    );
  }

  return (
    <AdminThemeProvider darkMode={dark}>
      <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.default', color: 'text.primary' }}>
      
      {/* Header */}
      <Paper elevation={1} sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: 0, zIndex: 10 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
           <ContactsIcon color="secondary" />
           <Typography variant="h6" fontWeight="bold">
             Contact Me <Typography component="span" variant="caption" sx={{ ml: 1, px: 1, py: 0.5, bgcolor: 'action.selected', borderRadius: 1 }}>Editor</Typography>
           </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {error && <Typography color="error" variant="body2">{error}</Typography>}
          <Button 
            variant="contained" 
            color="primary" 
            startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </Box>
      </Paper>

      {/* Editor Content */}
      <Box sx={{ flex: 1, overflowY: 'auto', p: 3, bgcolor: 'action.hover' }}>
        <Box sx={{ maxWidth: 800, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 3 }}>
          
          <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" fontWeight="bold" color="primary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <i className="ri-text text-blue-500"></i> Description
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <TextField
              fullWidth
              multiline
              rows={4}
              variant="filled"
              placeholder="Open to new opportunities and interesting conversations..."
              value={data.contactText || ''}
              onChange={(e) => handleChange('contactText', e.target.value)}
            />
          </Paper>

          <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" fontWeight="bold" color="success.main" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <i className="ri-links-line text-green-500"></i> Links & Details
            </Typography>
            <Divider sx={{ mb: 3 }} />
            
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  variant="filled"
                  placeholder="name@example.com"
                  value={data.contactEmail || ''}
                  onChange={(e) => handleChange('contactEmail', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Mobile Number"
                  variant="filled"
                  placeholder="+91 00000 00000"
                  value={data.contactPhone || ''}
                  onChange={(e) => handleChange('contactPhone', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Github URL"
                  type="url"
                  variant="filled"
                  placeholder="https://github.com/username"
                  value={data.contactGithub || ''}
                  onChange={(e) => handleChange('contactGithub', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="LinkedIn URL"
                  type="url"
                  variant="filled"
                  placeholder="https://linkedin.com/in/username"
                  value={data.contactLinkedin || ''}
                  onChange={(e) => handleChange('contactLinkedin', e.target.value)}
                />
              </Grid>
            </Grid>
            
          </Paper>
        </Box>
      </Box>

      {/* Success Toast */}
      <Snackbar 
        open={saved} 
        autoHideDuration={3000} 
        onClose={() => setSaved(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSaved(false)} severity="success" sx={{ width: '100%' }} variant="filled">
          Contact info saved successfully!
        </Alert>
      </Snackbar>

    </Box>
    </AdminThemeProvider>
  );
};

export default ContactMeEditor;
