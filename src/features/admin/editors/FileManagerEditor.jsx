import React, { useState, useEffect, useRef } from 'react';
import { getPortfolioSection, updatePortfolioSection } from '~/shared/services/firestoreService';
import { useStore } from '~/shared/stores';
import { 
    RiFolderFill, 
    RiDeleteBinLine, 
    RiAddLine,
    RiEdit2Line,
    RiFolderTransferLine,
    RiCloseLine,
    RiArrowRightSLine,
    RiArrowLeftLine,
    RiMore2Fill,
    RiDeleteBin6Line,
    RiCheckDoubleFill,
    RiFileTextLine,
    RiFilePdfLine,
    RiImageLine,
    RiLayoutGridFill,
    RiListCheck
} from 'react-icons/ri';
import { 
    Box, Typography, Button, IconButton, Checkbox, Dialog, DialogTitle, DialogContent, 
    DialogActions, TextField, Menu, MenuItem, Fab, List, ListItem, ListItemIcon, ListItemText,
    Breadcrumbs, Link, Stack, Paper, Divider, Chip, ListItemButton
} from '@mui/material';
import AdminThemeProvider from '../AdminThemeProvider';

export default function FileManagerEditor() {
    const dark = useStore(state => state.dark);
    const [data, setData] = useState({ folders: {}, files: {} });
    const [loading, setLoading] = useState(true);
    
    const [currentPath, setCurrentPath] = useState([{ id: 'root', name: 'Journey' }]);
    const currentFolderId = currentPath[currentPath.length - 1].id;

    // UI States
    const [isEditListMode, setIsEditListMode] = useState(false);
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [selected, setSelected] = useState(new Set());
    const [renamingId, setRenamingId] = useState(null);
    const [renameValue, setRenameValue] = useState('');
    const [creatingFolder, setCreatingFolder] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');
    
    // Action Menu
    const [anchorEl, setAnchorEl] = useState(null);
    const [actionItem, setActionItem] = useState(null);
    
    // FAB Menu
    const [fabAnchorEl, setFabAnchorEl] = useState(null);
    
    // File modals
    const [fileModal, setFileModal] = useState(null);
    const [fileName, setFileName] = useState('');
    const [fileType, setFileType] = useState('text'); // text | pdf | image
    const [fileLink, setFileLink] = useState('');
    const [fileOpenExternal, setFileOpenExternal] = useState(false);
    const [fileOrientation, setFileOrientation] = useState('horizontal');
    
    const [moveModal, setMoveModal] = useState(null);
    const [dragId, setDragId] = useState(null);
    const [dragOverId, setDragOverId] = useState(null);
    
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const load = async () => {
            try {
                let res = await getPortfolioSection('fileManager');
                if (!res) res = { folders: {}, files: {} };
                if (!res.folders) res.folders = {};
                if (!res.files) res.files = {};
                
                let changed = false;
                
                // Hardcoded rules
                if (!res.folders['certifications']) {
                    res.folders['certifications'] = { id: 'certifications', name: 'Certifications', parentId: 'root', isProtected: true };
                    changed = true;
                }
                const protecteds = [
                    { id: 'skills', name: 'Skills.txt' },
                    { id: 'papers', name: 'Papers & Presentations.txt' },
                    { id: 'workshops', name: 'Workshops & Events.txt' },
                    { id: 'internships', name: 'Internships.txt' }
                ];
                protecteds.forEach(p => {
                    if (!res.files[p.id]) {
                        res.files[p.id] = { id: p.id, name: p.name, type: 'text', content: '', parentId: 'root', isProtected: true };
                        changed = true;
                    }
                });
                
                setData(res);
                if (changed) {
                    await updatePortfolioSection('fileManager', res);
                }
            } catch(e) { console.error(e); }
            setLoading(false);
        };
        load();
        
        const handleAdminSave = (e) => {
            const { index, content, fileId } = e.detail;
            if (fileId) {
                setData(prev => {
                    const newData = JSON.parse(JSON.stringify(prev));
                    if (newData.files[fileId]) {
                        newData.files[fileId].content = content;
                        updatePortfolioSection('fileManager', newData);
                    }
                    return newData;
                });
            }
        };
        window.addEventListener("ADMIN_TEXT_EDITOR_SAVE", handleAdminSave);
        return () => window.removeEventListener("ADMIN_TEXT_EDITOR_SAVE", handleAdminSave);
    }, []);

    const folders = data.folders || {};
    const files = data.files || {};

    const currentFolders = Object.values(folders).filter(f => f.parentId === currentFolderId);
    const currentFiles = Object.values(files).filter(f => f.parentId === currentFolderId);
    const allFoldersList = Object.values(folders);
    const totalItems = currentFolders.length + currentFiles.length;

    useEffect(() => { 
        setSelected(new Set()); 
        setAnchorEl(null); 
        setActionItem(null);
        setFabAnchorEl(null);
    }, [currentFolderId]);

    const navigateTo = (folder) => setCurrentPath([...currentPath, { id: folder.id, name: folder.name }]);
    const navigateToIndex = (i) => setCurrentPath(currentPath.slice(0, i + 1));

    const toggleSelect = (id) => {
        setSelected(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const selectAll = () => {
        const allIds = [...currentFolders.map(f => f.id), ...currentFiles.map(f => f.id)];
        if (selected.size === allIds.length && allIds.length > 0) setSelected(new Set());
        else setSelected(new Set(allIds));
    };

    const clearSelection = () => setSelected(new Set());

    const saveData = async (newData) => {
        setData(newData);
        await updatePortfolioSection('fileManager', newData);
    };

    const createFolder = async (name) => {
        if (!name?.trim()) { setCreatingFolder(false); return; }
        const newId = 'folder_' + Date.now();
        const newData = JSON.parse(JSON.stringify(data));
        newData.folders[newId] = { id: newId, name: name.trim(), parentId: currentFolderId };
        await saveData(newData);
        setCreatingFolder(false);
        setNewFolderName('');
    };

    const deleteItems = async (ids) => {
        if (!window.confirm(`Delete ${ids.length} item(s)?`)) return;
        const newData = JSON.parse(JSON.stringify(data));
        for (const id of ids) {
            if (newData.folders[id] && !newData.folders[id].isProtected) delete newData.folders[id];
            if (newData.files[id] && !newData.files[id].isProtected) delete newData.files[id];
        }
        await saveData(newData);
        setSelected(new Set());
    };

    const renameItem = async (id) => {
        if (!renameValue.trim()) { setRenamingId(null); return; }
        const newData = JSON.parse(JSON.stringify(data));
        if (newData.folders[id] && !newData.folders[id].isProtected) newData.folders[id].name = renameValue.trim();
        if (newData.files[id] && !newData.files[id].isProtected) newData.files[id].name = renameValue.trim();
        await saveData(newData);
        setRenamingId(null);
    };

    const moveItems = async (ids, targetFolderId) => {
        const newData = JSON.parse(JSON.stringify(data));
        for (const id of ids) {
            if (newData.folders[id] && !newData.folders[id].isProtected) newData.folders[id].parentId = targetFolderId;
            if (newData.files[id] && !newData.files[id].isProtected) newData.files[id].parentId = targetFolderId;
        }
        await saveData(newData);
        setMoveModal(null);
        setSelected(new Set());
    };

    const toggleFolderViewMode = async (id) => {
        const newData = JSON.parse(JSON.stringify(data));
        if (newData.folders[id]) {
            newData.folders[id].viewMode = newData.folders[id].viewMode === 'list' ? 'grid' : 'list';
            await saveData(newData);
        }
    };

    const openFileModal = (type = 'text', existing = null) => {
        setFileType(type);
        if (existing) {
            setFileName(existing.name);
            setFileLink(existing.link || '');
            setFileOpenExternal(existing.openExternal || false);
            setFileOrientation(existing.orientation || 'horizontal');
            setFileModal({ mode: 'edit', file: existing });
        } else {
            setFileName('');
            setFileLink('');
            setFileOpenExternal(false);
            setFileOrientation('horizontal');
            setFileModal({ mode: 'create' });
        }
    };

    const saveFile = async () => {
        if (!fileName.trim()) return;
        const newData = JSON.parse(JSON.stringify(data));
        if (fileModal.mode === 'edit') {
            const id = fileModal.file.id;
            if (newData.files[id] && !newData.files[id].isProtected) {
                newData.files[id].name = fileName.trim();
                if (newData.files[id].type === 'pdf' || newData.files[id].type === 'image') {
                    newData.files[id].link = fileLink.trim();
                    newData.files[id].openExternal = fileOpenExternal;
                    newData.files[id].orientation = fileOrientation;
                }
            }
        } else {
            const newId = 'file_' + Date.now();
            const newFile = { 
                id: newId, 
                name: fileName.trim(), 
                type: fileType, 
                parentId: currentFolderId
            };
            if (fileType === 'text') {
                newFile.content = '';
            } else if (fileType === 'pdf' || fileType === 'image') {
                newFile.link = fileLink.trim();
                newFile.openExternal = fileOpenExternal;
                newFile.orientation = fileOrientation;
            }
            newData.files[newId] = newFile;
        }
        await saveData(newData);
        setFileModal(null);
    };

    const onDragStart = (e, id) => { setDragId(id); e.dataTransfer.effectAllowed = 'move'; };
    const onDragOver = (e, id) => { e.preventDefault(); if (id !== dragId) setDragOverId(id); };
    const onDragLeave = () => setDragOverId(null);
    const onDrop = async (e, targetFolder) => {
        e.preventDefault();
        setDragOverId(null);
        if (!dragId || dragId === targetFolder.id) return;
        const idsToMove = selected.size > 0 && selected.has(dragId) ? [...selected] : [dragId];
        await moveItems(idsToMove, targetFolder.id);
        setDragId(null);
    };
    const onDragEnd = () => { setDragId(null); setDragOverId(null); };

    const isFolder = (id) => !!folders[id];
    const isFile = (id) => !!files[id];

    if (loading) return (
        <AdminThemeProvider darkMode={dark}>
            <Box sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default', color: 'text.primary' }}>
                <Typography>Loading...</Typography>
            </Box>
        </AdminThemeProvider>
    );

    return (
        <AdminThemeProvider darkMode={dark}>
            <Box sx={{ 
                bgcolor: 'background.default', 
                color: 'text.primary', 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                position: 'relative'
            }}>
                {/* Header & Breadcrumbs */}
                <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2, borderBottom: 1, borderColor: 'divider' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Breadcrumbs separator={<RiArrowRightSLine />} aria-label="breadcrumb">
                            {currentPath.map((p, i) => (
                                <Link
                                    key={p.id}
                                    underline="hover"
                                    color={i === currentPath.length - 1 ? "text.primary" : "primary"}
                                    onClick={() => i < currentPath.length - 1 && navigateToIndex(i)}
                                    sx={{ cursor: i === currentPath.length - 1 ? 'default' : 'pointer', display: 'flex', alignItems: 'center', fontWeight: i === currentPath.length - 1 ? 600 : 400 }}
                                >
                                    {i === 0 && <RiFolderFill style={{ marginRight: 4 }} />}
                                    {p.name}
                                </Link>
                            ))}
                        </Breadcrumbs>
                        
                        <Stack direction="row" spacing={1}>
                            {currentPath.length > 1 && (
                                <Button 
                                    size="small" 
                                    variant="outlined" 
                                    startIcon={<RiArrowLeftLine />}
                                    onClick={() => navigateToIndex(currentPath.length - 2)}
                                >
                                    Back
                                </Button>
                            )}
                            {isEditListMode ? (
                                <Button 
                                    size="small" 
                                    variant="contained" 
                                    onClick={() => { setIsEditListMode(false); clearSelection(); setCreatingFolder(false); setIsSelectionMode(false); }}
                                >
                                    Done
                                </Button>
                            ) : (
                                <Button 
                                    size="small" 
                                    variant="contained" 
                                    startIcon={<RiEdit2Line />}
                                    onClick={() => setIsEditListMode(true)}
                                >
                                    Edit
                                </Button>
                            )}
                        </Stack>
                    </Box>

                    {/* Edit Toolbar */}
                    {isEditListMode && (
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                            {!isSelectionMode ? (
                                <>
                                    <Button size="small" variant="outlined" startIcon={<RiAddLine />} onClick={() => { setCreatingFolder(true); setNewFolderName(''); }}>Folder</Button>
                                    <Button size="small" variant="outlined" startIcon={<RiAddLine />} onClick={() => openFileModal('text')}>Text File</Button>
                                    <Button size="small" variant="outlined" startIcon={<RiAddLine />} onClick={() => openFileModal('pdf')}>PDF Link</Button>
                                    <Button size="small" variant="outlined" startIcon={<RiAddLine />} onClick={() => openFileModal('image')}>Image Link</Button>
                                    <Box sx={{ flexGrow: 1 }} />
                                    <Button size="small" variant="contained" color="secondary" startIcon={<RiCheckDoubleFill />} onClick={() => setIsSelectionMode(true)}>Select</Button>
                                </>
                            ) : (
                                <>
                                    <Button size="small" variant="outlined" onClick={selectAll}>{selected.size === totalItems && totalItems > 0 ? 'Deselect All' : 'Select All'}</Button>
                                    <Button size="small" variant="text" onClick={() => { clearSelection(); setIsSelectionMode(false); }}>Cancel</Button>
                                    <Box sx={{ flexGrow: 1 }} />
                                    <Button size="small" variant="contained" color="primary" onClick={() => setMoveModal({ ids: [...selected] })} disabled={selected.size === 0}>Move</Button>
                                    <Button size="small" variant="contained" color="error" onClick={() => deleteItems([...selected])} disabled={selected.size === 0}>Delete</Button>
                                </>
                            )}
                        </Box>
                    )}
                </Box>

                {/* File List */}
                <Box sx={{ flex: 1, overflowY: 'auto', p: 1 }}>
                    <List sx={{ width: '100%', bgcolor: 'background.paper', borderRadius: 3, overflow: 'hidden' }}>
                        {/* New Folder Inline */}
                        {creatingFolder && (
                            <ListItem sx={{ gap: 2 }}>
                                <ListItemIcon sx={{ minWidth: 'auto', color: 'primary.main' }}>
                                    <RiFolderFill size={24} />
                                </ListItemIcon>
                                <TextField
                                    autoFocus
                                    variant="outlined"
                                    size="small"
                                    placeholder="Folder Name"
                                    value={newFolderName}
                                    onChange={e => setNewFolderName(e.target.value)}
                                    onKeyDown={e => { if (e.key === 'Enter') createFolder(newFolderName); if (e.key === 'Escape') setCreatingFolder(false); }}
                                    sx={{ flexGrow: 1 }}
                                />
                            </ListItem>
                        )}

                        {/* Folders */}
                        {currentFolders.map((folder, index) => (
                            <React.Fragment key={folder.id}>
                                {index > 0 || creatingFolder ? <Divider component="li" /> : null}
                                <ListItem
                                    component="div"
                                    disablePadding
                                    sx={{
                                        bgcolor: dragOverId === folder.id ? 'action.hover' : (selected.has(folder.id) ? 'action.selected' : 'transparent'),
                                        opacity: dragId === folder.id ? 0.5 : 1,
                                    }}
                                    draggable={isEditListMode && !folder.isProtected}
                                    onDragStart={isEditListMode && !folder.isProtected ? (e) => onDragStart(e, folder.id) : undefined}
                                    onDragOver={isEditListMode ? (e) => onDragOver(e, folder.id) : undefined}
                                    onDragLeave={isEditListMode ? onDragLeave : undefined}
                                    onDrop={isEditListMode ? (e) => onDrop(e, folder) : undefined}
                                    onDragEnd={isEditListMode ? onDragEnd : undefined}
                                >
                                    <ListItemButton
                                        onClick={(e) => {
                                            if (isSelectionMode) { toggleSelect(folder.id); return; }
                                            if (!isEditListMode) navigateTo(folder);
                                        }}
                                        sx={{ borderRadius: 2, m: 0.5 }}
                                    >
                                        {isSelectionMode && !folder.isProtected && (
                                            <ListItemIcon sx={{ minWidth: 40 }}>
                                                <Checkbox
                                                    edge="start"
                                                    checked={selected.has(folder.id)}
                                                    tabIndex={-1}
                                                    disableRipple
                                                />
                                            </ListItemIcon>
                                        )}
                                        <ListItemIcon sx={{ minWidth: 40, color: 'primary.main' }}>
                                            <RiFolderFill size={24} />
                                        </ListItemIcon>
                                        <ListItemText 
                                            primary={
                                                renamingId === folder.id ? (
                                                    <TextField 
                                                        autoFocus 
                                                        size="small"
                                                        value={renameValue} 
                                                        onChange={e => setRenameValue(e.target.value)} 
                                                        onKeyDown={e => { if (e.key === 'Enter') renameItem(folder.id); if (e.key === 'Escape') setRenamingId(null); }} 
                                                        onClick={e => e.stopPropagation()}
                                                    />
                                                ) : folder.name
                                            }
                                            secondary={`Folder ${folder.isProtected ? '(Protected)' : ''}`}
                                            primaryTypographyProps={{ fontWeight: 500 }}
                                        />
                                        {!isEditListMode ? (
                                            <RiArrowRightSLine size={20} color="action.active" />
                                        ) : (
                                            !folder.isProtected && (
                                                <IconButton 
                                                    edge="end" 
                                                    onClick={(e) => { e.stopPropagation(); setActionItem(folder); setAnchorEl(e.currentTarget); }}
                                                >
                                                    <RiMore2Fill />
                                                </IconButton>
                                            )
                                        )}
                                    </ListItemButton>
                                </ListItem>
                            </React.Fragment>
                        ))}

                        {/* Files */}
                        {currentFiles.map((file, index) => (
                            <React.Fragment key={file.id}>
                                {index > 0 || currentFolders.length > 0 || creatingFolder ? <Divider component="li" /> : null}
                                <ListItem
                                    component="div"
                                    disablePadding
                                    sx={{
                                        bgcolor: selected.has(file.id) ? 'action.selected' : 'transparent',
                                        opacity: dragId === file.id ? 0.5 : 1,
                                    }}
                                    draggable={isEditListMode && !file.isProtected}
                                    onDragStart={isEditListMode && !file.isProtected ? (e) => onDragStart(e, file.id) : undefined}
                                    onDragEnd={isEditListMode ? onDragEnd : undefined}
                                >
                                    <ListItemButton
                                        onClick={(e) => {
                                            if (isSelectionMode) { toggleSelect(file.id); return; }
                                            if (!isEditListMode) {
                                                if ((file.type === 'pdf' || file.type === 'image') && file.link) {
                                                    window.open(file.link, '_blank');
                                                } else if (file.type === 'text') {
                                                    useStore.getState().setAdminEditingText({
                                                        index: 0,
                                                        fileId: file.id,
                                                        name: file.name,
                                                        content: file.content || ''
                                                    });
                                                    window.dispatchEvent(new CustomEvent("OPEN_APP", { detail: { id: "admin-text-editor" } }));
                                                }
                                            }
                                        }}
                                        sx={{ borderRadius: 2, m: 0.5 }}
                                    >
                                        {isSelectionMode && !file.isProtected && (
                                            <ListItemIcon sx={{ minWidth: 40 }}>
                                                <Checkbox
                                                    edge="start"
                                                    checked={selected.has(file.id)}
                                                    tabIndex={-1}
                                                    disableRipple
                                                />
                                            </ListItemIcon>
                                        )}
                                        <ListItemIcon sx={{ minWidth: 40, color: file.type === 'pdf' ? 'error.main' : file.type === 'image' ? 'info.main' : 'success.main' }}>
                                            {file.type === 'pdf' ? <RiFilePdfLine size={24} /> : file.type === 'image' ? <RiImageLine size={24} /> : <RiFileTextLine size={24} />}
                                        </ListItemIcon>
                                        <ListItemText 
                                            primary={
                                                renamingId === file.id ? (
                                                    <TextField 
                                                        autoFocus 
                                                        size="small"
                                                        value={renameValue} 
                                                        onChange={e => setRenameValue(e.target.value)} 
                                                        onKeyDown={e => { if (e.key === 'Enter') renameItem(file.id); if (e.key === 'Escape') setRenamingId(null); }} 
                                                        onClick={e => e.stopPropagation()}
                                                    />
                                                ) : file.name
                                            }
                                            secondary={`${file.type === 'pdf' ? 'PDF Link' : file.type === 'image' ? 'Image Link' : 'Text Document'} ${file.isProtected ? '(Protected)' : ''}`}
                                            primaryTypographyProps={{ fontWeight: 500 }}
                                        />
                                        
                                        {!isEditListMode ? (
                                            <Chip 
                                                size="small" 
                                                label={file.type === 'pdf' ? 'Link' : file.type === 'image' ? 'View' : 'Edit'} 
                                                color={file.type === 'pdf' ? 'error' : file.type === 'image' ? 'info' : 'primary'} 
                                                variant="outlined" 
                                                sx={{ borderRadius: 1 }}
                                            />
                                        ) : (
                                            !file.isProtected && (
                                                <IconButton 
                                                    edge="end" 
                                                    onClick={(e) => { e.stopPropagation(); setActionItem(file); setAnchorEl(e.currentTarget); }}
                                                >
                                                    <RiMore2Fill />
                                                </IconButton>
                                            )
                                        )}
                                    </ListItemButton>
                                </ListItem>
                            </React.Fragment>
                        ))}
                        
                        {totalItems === 0 && !creatingFolder && (
                            <Box sx={{ p: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0.5 }}>
                                <RiFolderFill size={48} />
                                <Typography mt={2}>This folder is empty</Typography>
                            </Box>
                        )}
                    </List>
                </Box>

                {/* FAB */}
                {isEditListMode && (
                    <Box sx={{ position: 'absolute', bottom: 16, right: 16 }}>
                        <Fab color="primary" onClick={(e) => setFabAnchorEl(e.currentTarget)}>
                            <RiAddLine size={24} />
                        </Fab>
                        <Menu
                            anchorEl={fabAnchorEl}
                            open={Boolean(fabAnchorEl)}
                            onClose={() => setFabAnchorEl(null)}
                            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                            transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        >
                            {!isSelectionMode ? [
                                <MenuItem key="select" onClick={() => { setIsSelectionMode(true); setFabAnchorEl(null); }}>
                                    <ListItemIcon><RiCheckDoubleFill size={20} /></ListItemIcon>
                                    <ListItemText>Select Items</ListItemText>
                                </MenuItem>,
                                <MenuItem key="pdf" onClick={() => { openFileModal('pdf'); setFabAnchorEl(null); }}>
                                    <ListItemIcon><RiFilePdfLine size={20} color="var(--mac-traffic-red)"/></ListItemIcon>
                                    <ListItemText>PDF Link</ListItemText>
                                </MenuItem>,
                                <MenuItem key="image" onClick={() => { openFileModal('image'); setFabAnchorEl(null); }}>
                                    <ListItemIcon><RiImageLine size={20} color="#2196f3"/></ListItemIcon>
                                    <ListItemText>Image Link</ListItemText>
                                </MenuItem>,
                                <MenuItem key="text" onClick={() => { openFileModal('text'); setFabAnchorEl(null); }}>
                                    <ListItemIcon><RiFileTextLine size={20} color="var(--mac-traffic-green)"/></ListItemIcon>
                                    <ListItemText>Text File</ListItemText>
                                </MenuItem>,
                                <MenuItem key="folder" onClick={() => { setCreatingFolder(true); setNewFolderName(''); setFabAnchorEl(null); }}>
                                    <ListItemIcon><RiFolderFill size={20} color="#007aff"/></ListItemIcon>
                                    <ListItemText>New Folder</ListItemText>
                                </MenuItem>
                            ] : [
                                <MenuItem key="cancel" onClick={() => { clearSelection(); setIsSelectionMode(false); setFabAnchorEl(null); }}>
                                    <ListItemIcon><RiCloseLine size={20} /></ListItemIcon>
                                    <ListItemText>Cancel Selection</ListItemText>
                                </MenuItem>,
                                <MenuItem key="selectall" onClick={() => { selectAll(); setFabAnchorEl(null); }}>
                                    <ListItemIcon><RiCheckDoubleFill size={20} /></ListItemIcon>
                                    <ListItemText>Select All</ListItemText>
                                </MenuItem>,
                                <MenuItem key="move" disabled={selected.size === 0} onClick={() => { setMoveModal({ids: [...selected]}); setFabAnchorEl(null); }}>
                                    <ListItemIcon><RiFolderTransferLine size={20} /></ListItemIcon>
                                    <ListItemText>Move Selected</ListItemText>
                                </MenuItem>,
                                <MenuItem key="delete" disabled={selected.size === 0} onClick={() => { deleteItems([...selected]); setFabAnchorEl(null); }}>
                                    <ListItemIcon><RiDeleteBin6Line size={20} color="#e81123" /></ListItemIcon>
                                    <ListItemText sx={{ color: 'error.main' }}>Delete Selected</ListItemText>
                                </MenuItem>
                            ]}
                        </Menu>
                    </Box>
                )}

                {/* More Action Menu (for individual items) */}
                <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={() => { setAnchorEl(null); setActionItem(null); }}
                >
                    {actionItem && isFile(actionItem.id) && (
                        <MenuItem onClick={() => { openFileModal(actionItem.type, actionItem); setAnchorEl(null); setActionItem(null); }}>
                            <ListItemIcon><RiEdit2Line size={20} /></ListItemIcon>
                            <ListItemText>Edit Details</ListItemText>
                        </MenuItem>
                    )}
                    <MenuItem onClick={() => { setRenamingId(actionItem?.id); setRenameValue(actionItem?.name); setAnchorEl(null); setActionItem(null); }}>
                        <ListItemIcon><RiEdit2Line size={20} /></ListItemIcon>
                        <ListItemText>Rename</ListItemText>
                    </MenuItem>
                    {actionItem && isFolder(actionItem.id) && (
                        <MenuItem onClick={() => { toggleFolderViewMode(actionItem.id); setAnchorEl(null); setActionItem(null); }}>
                            <ListItemIcon>
                                {actionItem.viewMode === 'list' ? <RiLayoutGridFill size={20} /> : <RiListCheck size={20} />}
                            </ListItemIcon>
                            <ListItemText>
                                {actionItem.viewMode === 'list' ? 'Switch to Grid View' : 'Switch to List View'}
                            </ListItemText>
                        </MenuItem>
                    )}
                    <MenuItem onClick={() => { setMoveModal({ ids: selected.size > 0 ? [...selected] : [actionItem?.id] }); setAnchorEl(null); setActionItem(null); }}>
                        <ListItemIcon><RiFolderTransferLine size={20} /></ListItemIcon>
                        <ListItemText>Move to...</ListItemText>
                    </MenuItem>
                    <Divider />
                    <MenuItem onClick={() => { deleteItems(selected.size > 0 ? [...selected] : [actionItem?.id]); setAnchorEl(null); setActionItem(null); }}>
                        <ListItemIcon><RiDeleteBinLine size={20} color="#e81123" /></ListItemIcon>
                        <ListItemText sx={{ color: 'error.main' }}>Delete</ListItemText>
                    </MenuItem>
                </Menu>

                {/* File Modal */}
                <Dialog open={!!fileModal} onClose={() => setFileModal(null)} fullWidth maxWidth="sm">
                    <DialogTitle>{fileModal?.mode === 'edit' ? 'Edit File' : 'New File'}</DialogTitle>
                    <DialogContent dividers>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                            <TextField
                                label="File Name"
                                fullWidth
                                variant="filled"
                                value={fileName}
                                onChange={e => setFileName(e.target.value)}
                                autoFocus
                            />
                            {(fileType === 'pdf' || fileType === 'image') && (
                                <>
                                    <TextField
                                        label={fileType === 'pdf' ? "PDF Link URL" : "Image Link URL (Google Drive supported)"}
                                        fullWidth
                                        variant="filled"
                                        placeholder="https://..."
                                        value={fileLink}
                                        onChange={e => setFileLink(e.target.value)}
                                    />
                                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                        <Checkbox 
                                            checked={fileOpenExternal} 
                                            onChange={e => setFileOpenExternal(e.target.checked)} 
                                        />
                                        <Typography variant="body2">Open in New Tab (Browser)</Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                        <Typography variant="body2" sx={{ mr: 1 }}>Orientation:</Typography>
                                        <Button 
                                            size="small" 
                                            variant={fileOrientation === 'horizontal' ? 'contained' : 'outlined'}
                                            onClick={() => setFileOrientation('horizontal')}
                                        >
                                            Horizontal
                                        </Button>
                                        <Button 
                                            size="small" 
                                            variant={fileOrientation === 'vertical' ? 'contained' : 'outlined'}
                                            onClick={() => setFileOrientation('vertical')}
                                        >
                                            Vertical
                                        </Button>
                                    </Box>
                                </>
                            )}
                        </Box>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setFileModal(null)}>Cancel</Button>
                        <Button variant="contained" onClick={saveFile} disabled={!fileName.trim()}>Save</Button>
                    </DialogActions>
                </Dialog>

                {/* Move Modal */}
                <Dialog open={!!moveModal} onClose={() => setMoveModal(null)} fullWidth maxWidth="sm">
                    <DialogTitle>Move Items</DialogTitle>
                    <DialogContent dividers>
                        <Typography variant="subtitle2" color="text.secondary" mb={2}>Select Destination Folder</Typography>
                        <List sx={{ bgcolor: 'background.paper', borderRadius: 2 }}>
                            <ListItem disablePadding>
                                <ListItemButton onClick={() => moveItems(moveModal.ids, 'root')}>
                                    <ListItemIcon><RiFolderFill size={24} color="#007aff" /></ListItemIcon>
                                    <ListItemText primary="Journey (Root)" />
                                </ListItemButton>
                            </ListItem>
                            {allFoldersList.filter(f => moveModal && !moveModal.ids.includes(f.id)).map(f => (
                                <ListItem disablePadding key={f.id}>
                                    <ListItemButton onClick={() => moveItems(moveModal.ids, f.id)}>
                                        <ListItemIcon><RiFolderFill size={24} color="#007aff" /></ListItemIcon>
                                        <ListItemText primary={f.name} />
                                    </ListItemButton>
                                </ListItem>
                            ))}
                        </List>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setMoveModal(null)}>Cancel</Button>
                    </DialogActions>
                </Dialog>

            </Box>
        </AdminThemeProvider>
    );
}
