import React, { useState, useEffect } from 'react';
import { getPortfolioSection, updatePortfolioSection } from '~/shared/services/firestoreService';
import { useStore } from '~/shared/stores';
import RichTextEditor from './RichTextEditor';
import { 
  Box, Typography, Button, TextField, Paper, 
  CircularProgress, Divider, Alert 
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import DescriptionIcon from '@mui/icons-material/Description';
import AdminThemeProvider from '../AdminThemeProvider';

const AboutMeEditor = () => {
  const [error, setError] = useState('');
  
  const [savingResume, setSavingResume] = useState(false);
  const [saveResumeDone, setSaveResumeDone] = useState(false);
  const resumeLink = useStore((state) => state.resumeLink);
  const setResumeLink = useStore((state) => state.setResumeLink);
  
  const [savingAboutMe, setSavingAboutMe] = useState(false);
  const [saveAboutMeDone, setSaveAboutMeDone] = useState(false);
  const aboutMeLink = useStore((state) => state.aboutMeLink);
  const setAboutMeLink = useStore((state) => state.setAboutMeLink);
  const aboutMeText = useStore((state) => state.aboutMeText);
  const setAboutMeText = useStore((state) => state.setAboutMeText);
  const aboutMeDocPhotoLink = useStore((state) => state.aboutMeDocPhotoLink);
  const setAboutMeDocPhotoLink = useStore((state) => state.setAboutMeDocPhotoLink);
  
  const [savingLanguagesKnown, setSavingLanguagesKnown] = useState(false);
  const [saveLanguagesKnownDone, setSaveLanguagesKnownDone] = useState(false);
  const languagesKnownText = useStore((state) => state.languagesKnownText);
  const setLanguagesKnownText = useStore((state) => state.setLanguagesKnownText);

  const [savingEducation, setSavingEducation] = useState(false);
  const [saveEducationDone, setSaveEducationDone] = useState(false);
  const educationText = useStore((state) => state.educationText);
  const setEducationText = useStore((state) => state.setEducationText);

  const dark = useStore((state) => state.dark);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await getPortfolioSection('settings');
        if (data) {
          if (data.resumeLink) setResumeLink(data.resumeLink);
          if (data.aboutMeLink) setAboutMeLink(data.aboutMeLink);
          if (data.aboutMeText) setAboutMeText(data.aboutMeText);
          if (data.aboutMeDocPhotoLink) setAboutMeDocPhotoLink(data.aboutMeDocPhotoLink);
          if (data.languagesKnownText) setLanguagesKnownText(data.languagesKnownText);
          if (data.educationText) setEducationText(data.educationText);
        }
      } catch (e) {
        console.error("Failed to load settings from Firebase:", e);
      }
    };
    loadSettings();
  }, [setResumeLink, setAboutMeLink, setAboutMeText, setAboutMeDocPhotoLink, setLanguagesKnownText, setEducationText]);

  const handleSaveResume = async () => {
    setSavingResume(true);
    setSaveResumeDone(false);
    setError('');
    try {
      await updatePortfolioSection('settings', { resumeLink });
      setSaveResumeDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingResume(false);
    }
  };

  const handleSaveAboutMe = async () => {
    setSavingAboutMe(true);
    setSaveAboutMeDone(false);
    setError('');
    try {
      await updatePortfolioSection('settings', { aboutMeLink, aboutMeText, aboutMeDocPhotoLink });
      setSaveAboutMeDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingAboutMe(false);
    }
  };

  const handleSaveLanguagesKnown = async () => {
    setSavingLanguagesKnown(true);
    setSaveLanguagesKnownDone(false);
    setError('');
    try {
      await updatePortfolioSection('settings', { languagesKnownText });
      setSaveLanguagesKnownDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingLanguagesKnown(false);
    }
  };

  const handleSaveEducation = async () => {
    setSavingEducation(true);
    setSaveEducationDone(false);
    setError('');
    try {
      await updatePortfolioSection('settings', { educationText });
      setSaveEducationDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingEducation(false);
    }
  };

  return (
    <AdminThemeProvider darkMode={dark}>
      <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.default', color: 'text.primary' }}>
        
        {/* Header */}
        <Paper elevation={1} sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: 0, zIndex: 10 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <DescriptionIcon color="secondary" />
            <Typography variant="h6" fontWeight="bold">
              About Me Configurations
            </Typography>
          </Box>
        </Paper>

        <Box sx={{ flex: 1, overflowY: 'auto', p: 3, bgcolor: 'action.hover' }}>
          <Box sx={{ maxWidth: 800, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 3 }}>
            
            {error && (
              <Alert severity="error" variant="filled" sx={{ borderRadius: 2 }}>{error}</Alert>
            )}

            {/* App Configuration */}
            <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="subtitle2" fontWeight="bold" color="secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <i className="ri-file-user-line text-purple-500"></i> About Me Details
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                
                {/* Resume */}
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 1, textTransform: 'uppercase' }}>Resume settings</Typography>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField 
                      label="Resume PDF Link"
                      value={resumeLink}
                      onChange={(e) => setResumeLink(e.target.value)}
                      placeholder="https://drive.google.com/file/d/..."
                    />
                    <Button 
                      variant="contained" 
                      color="primary" 
                      startIcon={savingResume ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                      onClick={handleSaveResume}
                      disabled={savingResume}
                      sx={{ flexShrink: 0 }}
                    >
                      Save
                    </Button>
                  </Box>
                  {saveResumeDone && <Typography variant="caption" color="success.main" sx={{ display: 'block', mt: 1 }}>Saved!</Typography>}
                </Box>

                {/* About Me */}
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 1, textTransform: 'uppercase' }}>About Me File</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <TextField 
                      label="Main About Me Photo (Google Drive Link)"
                      value={aboutMeLink}
                      onChange={(e) => setAboutMeLink(e.target.value)}
                    />
                    <TextField 
                      label="About Me Document Photo (Google Drive Link)"
                      value={aboutMeDocPhotoLink}
                      onChange={(e) => setAboutMeDocPhotoLink(e.target.value)}
                    />
                    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
                      <RichTextEditor 
                        content={aboutMeText}
                        onChange={(html) => setAboutMeText(html)}
                        placeholder="Write your about me content here..."
                      />
                    </Box>
                    <Button 
                      variant="contained" 
                      color="primary" 
                      startIcon={savingAboutMe ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                      onClick={handleSaveAboutMe}
                      disabled={savingAboutMe}
                      sx={{ alignSelf: 'flex-start' }}
                    >
                      Save About Me
                    </Button>
                    {saveAboutMeDone && <Typography variant="caption" color="success.main">Saved!</Typography>}
                  </Box>
                </Box>

                {/* Languages Known */}
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 1, textTransform: 'uppercase' }}>Languages Known File</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
                      <RichTextEditor 
                        content={languagesKnownText}
                        onChange={(html) => setLanguagesKnownText(html)}
                        placeholder="Write your languages known content here..."
                      />
                    </Box>
                    <Button 
                      variant="contained" 
                      color="primary" 
                      startIcon={savingLanguagesKnown ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                      onClick={handleSaveLanguagesKnown}
                      disabled={savingLanguagesKnown}
                      sx={{ alignSelf: 'flex-start' }}
                    >
                      Save Languages Known
                    </Button>
                    {saveLanguagesKnownDone && <Typography variant="caption" color="success.main">Saved!</Typography>}
                  </Box>
                </Box>

                {/* Education */}
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 1, textTransform: 'uppercase' }}>Education File</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
                      <RichTextEditor 
                        content={educationText}
                        onChange={(html) => setEducationText(html)}
                        placeholder="Write your education content here..."
                      />
                    </Box>
                    <Button 
                      variant="contained" 
                      color="primary" 
                      startIcon={savingEducation ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                      onClick={handleSaveEducation}
                      disabled={savingEducation}
                      sx={{ alignSelf: 'flex-start' }}
                    >
                      Save Education
                    </Button>
                    {saveEducationDone && <Typography variant="caption" color="success.main">Saved!</Typography>}
                  </Box>
                </Box>

              </Box>
            </Paper>

          </Box>
        </Box>
      </Box>
    </AdminThemeProvider>
  );
};

export default AboutMeEditor;
