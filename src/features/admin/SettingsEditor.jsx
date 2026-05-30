import React, { useState, useEffect } from 'react';
import { seedAllData, getPortfolioSection, updatePortfolioSection, restoreOldData, migrateCertificates } from '~/shared/services/firestoreService';
import { signOut } from 'firebase/auth';
import { auth } from '~/shared/firebase';
import { useStore } from '~/shared/stores';
import RichTextEditor from './editors/RichTextEditor';
import { 
  Box, Typography, Button, TextField, Paper, 
  CircularProgress, Divider, Snackbar, Alert 
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import LogoutIcon from '@mui/icons-material/Logout';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import RestoreIcon from '@mui/icons-material/Restore';
import SettingsIcon from '@mui/icons-material/Settings';
import AdminThemeProvider from './AdminThemeProvider';

const SettingsEditor = () => {
  const [seeding, setSeeding] = useState(false);
  const [seedDone, setSeedDone] = useState(false);
  const [error, setError] = useState('');
  const [restoring, setRestoring] = useState(false);
  const [restoreDone, setRestoreDone] = useState(false);
  
  const [migratingCerts, setMigratingCerts] = useState(false);
  const [migrateCertsDone, setMigrateCertsDone] = useState(false);
  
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

  const handleSeed = async () => {
    if (!window.confirm('This will overwrite all Firestore data with local defaults. Continue?')) return;
    setSeeding(true);
    setError('');
    try {
      await seedAllData();
      setSeedDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSeeding(false);
    }
  };

  const handleMigrateCerts = async () => {
    setMigratingCerts(true);
    setError('');
    setMigrateCertsDone(false);
    try {
      const count = await migrateCertificates();
      console.log(`Migrated ${count} certificates.`);
      setMigrateCertsDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setMigratingCerts(false);
    }
  };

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

  const handleRestore = async () => {
    if (!window.confirm('This will restore your old portfolio data (contactMe, settings, fileManager) to Firebase. Continue?')) return;
    setRestoring(true);
    setRestoreDone(false);
    setError('');
    try {
      const oldData = {"portfolio":{"contactMe":{"contactEmail":"jaiprakashpartha@gmail.com","contactGithub":"https://github.com/elvanparthasarathy","contactLinkedin":"https://linkedin.com/in/jaiprakashpartha","contactPhone":"+91 93451 28797","contactText":"Open to new opportunities and interesting conversations."},"fileManager":{"Certificates":[{"icon":"folder","id":"item-1779972195820","name":"New Folder","type":"folder"}],"Journey":[{"content":"<ul><li><p><strong style=\"font-weight: 700;\">Core Electronics &amp; Hardware</strong><br>Analog &amp; Digital Electronics, Circuit Diagrams, PCB Basics, Sensors &amp; Actuators</p></li></ul><ul><li><p><strong style=\"font-weight: 700;\">Firmware &amp; Embedded</strong><br>Microcontrollers (Basics), Embedded C (Basics), IoT Fundamentals, I2C / SPI / UART (Basics)</p></li></ul><ul><li><p><strong style=\"font-weight: 700;\">Networking</strong><br>Computer Networks, CCNA Concepts, Routing &amp; Switching</p></li></ul><ul><li><p><strong style=\"font-weight: 700;\">Programming &amp; Databases</strong><br>C++ (Basics), Java (Basics), MongoDB, SQL, DBMS Fundamentals</p></li></ul><ul><li><p><strong style=\"font-weight: 700;\">Software &amp; Tools</strong><br>Antigravity IDE, VS Code, MS Office, Adobe Illustrator, Canva, DaVinci Resolve ChatGPT, Google Gemini</p></li></ul><ul><li><p><strong style=\"font-weight: 700;\">Professional</strong><br>Technical Writing, Team Collaboration, Problem Solving, Vibe Coding, AI Tools</p></li></ul><p></p>","id":"1779976129587","name":"Skills.txt","type":"text"},{"content":"<ul><li><p><strong style=\"font-weight: 700;\">COULOMB 2025 \u2014 2nd Prize (March 2025)</strong><br>Rajalakshmi Engineering College | National Level Technical Symposium<br><strong style=\"font-weight: 700;\">Presented paper:</strong> 'Piezoelectric Material-Based Instant Charging System for EVs'.</p></li><li><p><strong style=\"font-weight: 700;\">KalaQuest: Preserving Legacies \u2014 E-Summit'25, IIT Madras (February 2025)</strong><br>Business Pitch Participant;<br>Presented a model to revive endangered Indian crafts after qualifying in online rounds.</p></li><li><p><strong style=\"font-weight: 700;\">ARTC-23 National Conference (September 2023)</strong><br>Tirunelveli Dakshina Mara Nadar Sangam College<br><strong style=\"font-weight: 700;\">Presented paper:</strong> 'Electric Vehicles: Pioneering a World of Sustainable Transportation'.</p></li></ul><p></p>","icon":"text","id":"17799800029312","name":"Papers & Presentations.txt","type":"text"},{"content":"<ul><li><p><strong style=\"font-weight: 700;\">COGNEBULA '25 (Feb 2025)</strong><br>Technical Symposium Participant, Velammal Engineering College</p></li><li><p><strong style=\"font-weight: 700;\">Big Prototype Challenge (Feb 2025)</strong><br>R.M.D. Engineering College</p></li><li><p><strong style=\"font-weight: 700;\">Design Thinking Workshop (Apr 2024)</strong> <br>RUSA 2.0 Startup Caf\u00e9, CED \u2013 Anna University </p></li></ul><p></p>","icon":"text","id":"17799805591033","name":"Workshops & Events.txt","type":"text"},{"icon":"folder","id":"17799841484404","name":"Certifications","type":"folder"}]},"settings":{"aboutMeDocPhotoLink":"https://drive.google.com/file/d/16rgIGFd-OCOGowdUtoGMF1HXvsE1jDgX/view?usp=drive_link","aboutMeLink":"https://drive.google.com/file/d/1l1ipwt2Mam3IgFI6ybM-wWbTPAOwASdT/view?usp=drive_link","aboutMeText":"<h2>Who I Am</h2><p>Hi, I'm <strong style=\"font-weight: 700;\">Jaiprakash</strong> \u2014 an Electronics &amp; Communication Engineering student who learns by exploring and experimenting.<br><br><em><strong style=\"font-weight: 700;\">I like noticing everyday things and wondering,</strong></em><br><em><strong style=\"font-weight: 700;\">\u201cWhy is it like this? What if it could be different?\u201d</strong></em><br><br>Curiosity is what drives me \u2014 discovering new possibilities in normal things and seeing them from a fresh angle.<br><br>This portfolio highlights who I am \u2014 my skills, achievements, and the experience I gain as I continue to grow and stay open to new ideas.<br><br><strong style=\"font-weight: 700;\">Every idea begins with a simple question \u2014 why not?</strong></p>","educationText":"<ul><li><p><strong>B.E. Electronics &amp; Communication Engineering</strong></p><p>R.M.D. Engineering College, Chennai | Anna University</p><p>2023 \u2013 2027 (Pursuing)</p></li><li><p><strong>HSC (12th Grade)</strong></p><p>AIM Matric Hr. Sec. School, Arani</p><p>Completed 2023</p></li><li><p><strong>SSLC (10th Grade)</strong></p><p>AIM Matric Hr. Sec. School, Arani</p><p>Completed 2021</p></li></ul><p></p>","languagesKnownText":"<p><strong style=\"font-weight: 900;\">Tamil - </strong><span data-type=\"subtitle-non-italic\" style=\"color: var(--text-muted); opacity: 0.8; font-weight: 400;\">Native proficiency</span></p><p><strong style=\"font-weight: 900;\">English -</strong> <span data-type=\"subtitle-non-italic\" style=\"color: var(--text-muted); opacity: 0.8; font-weight: 400;\">Working proficiency</span></p><p><strong style=\"font-weight: 900;\">Malayalam -<span data-type=\"subtitle-non-italic\" style=\"color: var(--text-muted); opacity: 0.8; font-weight: 400;\"> </span></strong><span data-type=\"subtitle-non-italic\" style=\"color: var(--text-muted); opacity: 0.8; font-weight: 400;\">Elementary Proficiency</span></p><p><strong style=\"font-weight: 900;\">Japanese -<span data-type=\"subtitle-non-italic\" style=\"color: var(--text-muted); opacity: 0.8; font-weight: 400;\"> </span></strong><span data-type=\"subtitle-non-italic\" style=\"color: var(--text-muted); opacity: 0.8; font-weight: 400;\">Basic Hiragana Katakana</span></p>","resumeLink":"https://drive.google.com/file/d/1KFvJZITaC8OYhJAtiOq9EUg9naiKD4IS/view?usp=drive_link"}}};
      await restoreOldData(oldData);
      setRestoreDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setRestoring(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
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

            {/* Database Tools */}
            <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="subtitle2" fontWeight="bold" color="warning.main" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <i className="ri-database-2-line text-orange-500"></i> Database Management
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Remove obsolete legacy data from Firebase.
                  </Typography>
                  <Button 
                    variant="contained" 
                    color="error" 
                    onClick={handleSeed}
                    disabled={seeding}
                    startIcon={seeding ? <CircularProgress size={20} color="inherit" /> : <DeleteSweepIcon />}
                  >
                    Clean Unused Data
                  </Button>
                  {seedDone && <Typography variant="caption" color="success.main" sx={{ display: 'block', mt: 1 }}>Cleaned successfully!</Typography>}
                </Box>
                
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Restore old portfolio content (Settings, Contact Me, File Manager).
                  </Typography>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    onClick={handleRestore}
                    disabled={restoring}
                    startIcon={restoring ? <CircularProgress size={20} color="inherit" /> : <RestoreIcon />}
                  >
                    Restore Old Data
                  </Button>
                  {restoreDone && <Typography variant="caption" color="success.main" sx={{ display: 'block', mt: 1 }}>Restored successfully! Refresh to see changes.</Typography>}
                </Box>

                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Migrate Legacy Certificates to File Manager
                  </Typography>
                  <Button 
                    variant="contained" 
                    color="secondary" 
                    onClick={handleMigrateCerts}
                    disabled={migratingCerts}
                    startIcon={migratingCerts ? <CircularProgress size={20} color="inherit" /> : <RestoreIcon />}
                  >
                    Migrate Certificates
                  </Button>
                  {migrateCertsDone && <Typography variant="caption" color="success.main" sx={{ display: 'block', mt: 1 }}>Certificates migrated successfully! Check the File Manager.</Typography>}
                </Box>
              </Box>
            </Paper>

            {/* App Configuration */}
            <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="subtitle2" fontWeight="bold" color="secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <i className="ri-file-user-line text-purple-500"></i> App Configurations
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

export default SettingsEditor;
