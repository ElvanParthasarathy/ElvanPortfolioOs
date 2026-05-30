import React, { useState } from 'react';
import { useStore } from '~/shared/stores';
import RichTextEditor from './RichTextEditor';
import AdminThemeProvider from '../AdminThemeProvider';
import { Box, Button, Typography, Snackbar } from '@mui/material';

const AdminTextEditorApp = () => {
    const dark = useStore(state => state.dark);
    const adminEditingText = useStore(state => state.adminEditingText);
    const setAdminEditingText = useStore(state => state.setAdminEditingText);
    const [savedToast, setSavedToast] = useState(false);
    
    if (!adminEditingText) return (
        <AdminThemeProvider darkMode={dark}>
            <Box sx={{ p: 4, textAlign: 'center', color: 'text.secondary', bgcolor: 'background.default', height: '100%' }}>
                <Typography>No file selected for editing</Typography>
            </Box>
        </AdminThemeProvider>
    );
    
    const handleSave = () => {
        window.dispatchEvent(new CustomEvent("ADMIN_TEXT_EDITOR_SAVE", { 
            detail: { 
                index: adminEditingText.index, 
                fileId: adminEditingText.fileId,
                content: adminEditingText.content 
            } 
        }));
        setSavedToast(true);
        setTimeout(() => {
            setSavedToast(false);
            window.dispatchEvent(new CustomEvent("CLOSE_APP", { detail: { id: "admin-text-editor" } }));
            setAdminEditingText(null);
        }, 1500);
    };

    return (
        <AdminThemeProvider darkMode={dark}>
            <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', bgcolor: 'background.default', color: 'text.primary', position: 'relative' }}>
                <Snackbar 
                    open={savedToast} 
                    message="Saved to Database!"
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                    sx={{ position: 'absolute' }}
                />
                
                <Box sx={{ 
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.5, 
                    borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' 
                }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
                        <i className="ri-file-text-line text-blue-500 text-lg"></i> Editing: {adminEditingText.name}
                    </Typography>
                    <Button 
                        variant="contained" 
                        color="primary" 
                        onClick={handleSave} 
                        disabled={savedToast}
                        startIcon={savedToast ? <i className="ri-check-line"></i> : <i className="ri-save-line"></i>}
                        sx={{ fontWeight: 'bold' }}
                    >
                        {savedToast ? 'Saved!' : 'Save & Close'}
                    </Button>
                </Box>
                
                <Box sx={{ flex: 1, overflow: 'hidden' }}>
                    <RichTextEditor 
                        content={adminEditingText.content} 
                        onChange={val => setAdminEditingText({ ...adminEditingText, content: val })} 
                    />
                </Box>
            </Box>
        </AdminThemeProvider>
    );
};

export default AdminTextEditorApp;
