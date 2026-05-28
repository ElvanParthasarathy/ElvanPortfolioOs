import os

code = """import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { getPortfolioSection, updatePortfolioSection } from '~/services/firestoreService';
import { useStore } from '~/stores';
import { 
    RiFolderFill, 
    RiDeleteBinLine, 
    RiAddLine,
    RiLinkM,
    RiEdit2Line,
    RiFolderTransferLine,
    RiCloseLine,
    RiArrowRightSLine,
    RiArrowLeftLine,
    RiMore2Fill,
    RiDeleteBin6Line,
    RiCheckDoubleFill,
    RiFileTextLine,
    RiFilePdfLine
} from 'react-icons/ri';
import '~/styles/admin/notes-manager.css';

export default function FileManagerEditor() {
    const [data, setData] = useState({ folders: {}, files: {} });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    
    const [currentPath, setCurrentPath] = useState([{ id: 'root', name: 'Journey' }]);
    const currentFolderId = currentPath[currentPath.length - 1].id;

    // UI States
    const [isEditListMode, setIsEditListMode] = useState(false);
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [selected, setSelected] = useState(new Set());
    const [actionSheet, setActionSheet] = useState(null);
    const [renamingId, setRenamingId] = useState(null);
    const [renameValue, setRenameValue] = useState('');
    const [creatingFolder, setCreatingFolder] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');
    const [fabOpen, setFabOpen] = useState(false);
    
    // File modals
    const [fileModal, setFileModal] = useState(null);
    const [fileName, setFileName] = useState('');
    const [fileType, setFileType] = useState('text'); // text | pdf
    const [fileLink, setFileLink] = useState('');
    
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
                    { id: 'workshops', name: 'Workshops & Events.txt' }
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

    useEffect(() => { setSelected(new Set()); setActionSheet(null); setFabOpen(false); }, [currentFolderId]);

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
        if (!name?.trim()) return;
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

    const openFileModal = (type = 'text', existing = null) => {
        setFileType(type);
        if (existing) {
            setFileName(existing.name);
            setFileLink(existing.link || '');
            setFileModal({ mode: 'edit', file: existing });
        } else {
            setFileName('');
            setFileLink('');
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
                if (newData.files[id].type === 'pdf') newData.files[id].link = fileLink.trim();
            }
        } else {
            const newId = 'file_' + Date.now();
            newData.files[newId] = { 
                id: newId, 
                name: fileName.trim(), 
                type: fileType, 
                parentId: currentFolderId,
                content: fileType === 'text' ? '' : undefined,
                link: fileType === 'pdf' ? fileLink.trim() : undefined
            };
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

    const openActionSheet = (item, e) => {
        if (item.isProtected) return; // Cannot modify protected items structurally
        let rect = null;
        if (e && e.currentTarget && e.type === 'click') {
            rect = e.currentTarget.getBoundingClientRect();
        } else if (e && e.clientX) {
            rect = { bottom: e.clientY - 8, right: e.clientX, left: e.clientX, top: e.clientY - 8 };
        }
        setActionSheet({ item, rect });
    };

    if (loading) return <div className="w-full h-full flex items-center justify-center">Loading...</div>;

    return (
        <div className="notes-manager" style={{ background: 'var(--mac-bg-primary)', height: '100%', overflowY: 'auto' }}>
            {/* Breadcrumb */}
            <header className="explorer-header focus-mode" style={{ marginBottom: '20px', marginTop: 0 }}>
                <div className="breadcrumb-nav">
                    <div className="breadcrumb-list">
                        <span className="crumb-btn level-root" onClick={() => navigateToIndex(0)}>{currentPath[0].name}</span>
                        {!isMobile ? (
                            currentPath.slice(1).map((p, i) => (
                                <React.Fragment key={p.id}>
                                    <RiArrowRightSLine className="crumb-sep" />
                                    {i === currentPath.slice(1).length - 1 ? (
                                        <span className="crumb-static">{p.name}</span>
                                    ) : (
                                        <span className="crumb-btn" onClick={() => navigateToIndex(i + 1)}>{p.name}</span>
                                    )}
                                </React.Fragment>
                            ))
                        ) : (
                            currentPath.length > 1 && (
                                <>
                                    <RiArrowRightSLine className="crumb-sep" />
                                    <span className="crumb-static">{currentPath[currentPath.length - 1].name}</span>
                                </>
                            )
                        )}
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <button className="explorer-back-btn" onClick={() => {
                        if (currentPath.length > 1) navigateToIndex(currentPath.length - 2);
                    }}>
                        <RiArrowLeftLine /> Back
                    </button>
                </div>
            </header>

            {/* Actions Toolbar */}
            <div className="nm-header-row" style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '16px', gap: '10px', paddingRight: '16px' }}>
                <div className="nm-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {isEditListMode ? (
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button className="role-header-pill secondary nm-action-pill" onClick={() => { setIsEditListMode(false); clearSelection(); setCreatingFolder(false); setIsSelectionMode(false); }}>Cancel</button>
                            <button className="role-header-pill active nm-action-pill" onClick={() => { setIsEditListMode(false); clearSelection(); setCreatingFolder(false); setIsSelectionMode(false); }}>Done</button>
                        </div>
                    ) : (
                        <button className="edit-list-btn nm-btn-edit" onClick={() => setIsEditListMode(true)}><RiEdit2Line /> Edit</button>
                    )}
                </div>
            </div>

            {/* Desktop Toolbar */}
            {isEditListMode && (
                <div className="nm-desktop-toolbar" style={{ display: 'flex', padding: '0 16px 16px', gap: '8px', flexWrap: 'wrap' }}>
                    {!isSelectionMode ? (
                        <>
                            <button className="nm-desk-btn" onClick={() => { setCreatingFolder(true); setNewFolderName(''); }}><RiAddLine /> Folder</button>
                            <button className="nm-desk-btn" onClick={() => openFileModal('text')}><RiAddLine /> Text File</button>
                            <button className="nm-desk-btn" onClick={() => openFileModal('pdf')}><RiAddLine /> PDF Link</button>
                            <button className="nm-desk-btn" onClick={() => setIsSelectionMode(true)} style={{ background: 'var(--mac-blue)', color: 'white', border: 'none', marginLeft: 'auto' }}><RiCheckDoubleFill /> Select Items</button>
                        </>
                    ) : (
                        <>
                            <button className="nm-desk-btn" onClick={selectAll}>{selected.size === totalItems && totalItems > 0 ? 'Deselect All' : 'Select All'}</button>
                            <button className="nm-desk-btn" onClick={() => { clearSelection(); setIsSelectionMode(false); }}>Cancel</button>
                            <button className="nm-desk-btn" onClick={() => setMoveModal({ ids: [...selected] })} disabled={selected.size === 0}>Move</button>
                            <button className="nm-desk-btn danger" onClick={() => deleteItems([...selected])} disabled={selected.size === 0} style={{ color: 'var(--mac-traffic-red)' }}>Delete</button>
                            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--mac-text)', marginLeft: 'auto' }}>
                                {selected.size === 0 ? "Select items to modify" : `${selected.size} Selected`}
                            </span>
                        </>
                    )}
                </div>
            )}

            {/* File List */}
            <div className="nm-file-list" style={{ padding: '0 16px 110px' }}>
                {/* Creating Folder Inline */}
                {creatingFolder && (
                    <div className="nm-new-folder-inline">
                        <RiFolderFill className="nm-file-icon folder" style={{ fontSize: '24px' }} />
                        <input
                            autoFocus
                            placeholder="Folder Name"
                            value={newFolderName}
                            onChange={e => setNewFolderName(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') createFolder(newFolderName); if (e.key === 'Escape') setCreatingFolder(false); }}
                            onBlur={() => createFolder(newFolderName)}
                        />
                    </div>
                )}

                {/* Folders */}
                {currentFolders.map(folder => (
                    <div
                        key={folder.id}
                        className={`nm-file-row ${selected.has(folder.id) ? 'selected' : ''} ${dragId === folder.id ? 'dragging' : ''} ${dragOverId === folder.id ? 'drag-over' : ''}`}
                        onClick={(e) => {
                            if (e.target.closest('input')) return;
                            if (isSelectionMode) toggleSelect(folder.id);
                            else if (!isEditListMode) navigateTo(folder);
                        }}
                        draggable={isEditListMode && !folder.isProtected}
                        onDragStart={isEditListMode && !folder.isProtected ? (e) => onDragStart(e, folder.id) : undefined}
                        onDragOver={isEditListMode ? (e) => onDragOver(e, folder.id) : undefined}
                        onDragLeave={isEditListMode ? onDragLeave : undefined}
                        onDrop={isEditListMode ? (e) => onDrop(e, folder) : undefined}
                        onDragEnd={isEditListMode ? onDragEnd : undefined}
                    >
                        {isSelectionMode && !folder.isProtected && (
                            <input type="checkbox" className="mac-checkbox" style={{ margin: '0 4px 0 0', flexShrink: 0 }} checked={selected.has(folder.id)} onChange={(e) => { e.stopPropagation(); toggleSelect(folder.id); }} onClick={(e) => e.stopPropagation()} />
                        )}
                        <div className="nm-file-icon folder"><RiFolderFill /></div>
                        <div className="nm-file-info">
                            {renamingId === folder.id ? (
                                <input className="nm-file-name" autoFocus value={renameValue} onChange={e => setRenameValue(e.target.value)} onBlur={() => renameItem(folder.id)} onKeyDown={e => { if (e.key === 'Enter') renameItem(folder.id); }} />
                            ) : (
                                <div className="nm-file-name">{folder.name}</div>
                            )}
                            <div className="nm-file-meta">Folder {folder.isProtected ? '(Protected)' : ''}</div>
                        </div>
                        <div className="nm-file-end">
                            {isEditListMode && !folder.isProtected && <button className="nm-file-more-btn" onClick={(e) => { e.stopPropagation(); openActionSheet(folder, e); }}><RiMore2Fill /></button>}
                            {!isEditListMode && <RiArrowRightSLine className="nm-file-chevron" />}
                        </div>
                    </div>
                ))}

                {/* Files */}
                {currentFiles.map(file => (
                    <div
                        key={file.id}
                        className={`nm-file-row ${selected.has(file.id) ? 'selected' : ''} ${dragId === file.id ? 'dragging' : ''}`}
                        onClick={(e) => {
                            if (e.target.closest('input') || e.target.closest('.nm-file-more-btn')) return;
                            if (isSelectionMode) toggleSelect(file.id);
                            else if (!isEditListMode) {
                                if (file.type === 'pdf' && file.link) {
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
                        draggable={isEditListMode && !file.isProtected}
                        onDragStart={isEditListMode && !file.isProtected ? (e) => onDragStart(e, file.id) : undefined}
                        onDragEnd={isEditListMode ? onDragEnd : undefined}
                    >
                        {isSelectionMode && !file.isProtected && (
                            <input type="checkbox" className="mac-checkbox" style={{ margin: '0 4px 0 0', flexShrink: 0 }} checked={selected.has(file.id)} onChange={(e) => { e.stopPropagation(); toggleSelect(file.id); }} onClick={(e) => e.stopPropagation()} />
                        )}
                        <div className={`nm-file-icon link`} style={{ color: file.type === 'pdf' ? 'var(--mac-traffic-red)' : 'var(--mac-traffic-green)' }}>
                            {file.type === 'pdf' ? <RiFilePdfLine /> : <RiFileTextLine />}
                        </div>
                        <div className="nm-file-info">
                            {renamingId === file.id ? (
                                <input className="nm-file-name" autoFocus value={renameValue} onChange={e => setRenameValue(e.target.value)} onBlur={() => renameItem(file.id)} onKeyDown={e => { if (e.key === 'Enter') renameItem(file.id); }} />
                            ) : (
                                <div className="nm-file-name">{file.name}</div>
                            )}
                            <div className="nm-file-meta">{file.type === 'pdf' ? 'PDF Link' : 'Text Document'} {file.isProtected ? '(Protected Content Editable)' : ''}</div>
                        </div>
                        <div className="nm-file-end">
                            {file.type === 'pdf' && <span className="nm-file-badge link-type">Link</span>}
                            {isEditListMode && !file.isProtected && <button className="nm-file-more-btn" onClick={(e) => { e.stopPropagation(); openActionSheet(file, e); }}><RiMore2Fill /></button>}
                            {file.type === 'text' && !isEditListMode && <span className="nm-file-badge units" style={{ background: 'rgba(0,122,255,0.1)', color: 'var(--mac-blue)' }}>Edit Content</span>}
                        </div>
                    </div>
                ))}

                {totalItems === 0 && !creatingFolder && (
                    <div className="nm-empty-state">
                        <RiFolderFill className="nm-empty-folder-icon" />
                        <div className="nm-empty-title">This folder is empty</div>
                    </div>
                )}
            </div>

            {/* FAB */}
            {isEditListMode && !fileModal && !moveModal && !renamingId && !creatingFolder && createPortal(
                <>
                    {fabOpen && <div className="nm-fab-backdrop" onClick={() => setFabOpen(false)} />}
                    {fabOpen && (
                        <div className="nm-fab-menu">
                            {!isSelectionMode ? (
                                <>
                                    <div className="nm-fab-option" onClick={() => { setIsSelectionMode(true); setFabOpen(false); }}>
                                        <button className="nm-fab-option-btn select-btn"><RiCheckDoubleFill /></button>
                                        <span className="nm-fab-option-label">Select Items</span>
                                    </div>
                                    <div className="nm-fab-option" onClick={() => { setFabOpen(false); openFileModal('pdf'); }}>
                                        <button className="nm-fab-option-btn link-btn"><RiFilePdfLine /></button>
                                        <span className="nm-fab-option-label">PDF Link</span>
                                    </div>
                                    <div className="nm-fab-option" onClick={() => { setFabOpen(false); openFileModal('text'); }}>
                                        <button className="nm-fab-option-btn subject-btn"><RiFileTextLine /></button>
                                        <span className="nm-fab-option-label">Text File</span>
                                    </div>
                                    <div className="nm-fab-option" onClick={() => { setFabOpen(false); setCreatingFolder(true); setNewFolderName(''); }}>
                                        <button className="nm-fab-option-btn folder-btn"><RiFolderFill /></button>
                                        <span className="nm-fab-option-label">Folder</span>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="nm-fab-option" onClick={() => { clearSelection(); setIsSelectionMode(false); setFabOpen(false); }}>
                                        <button className="nm-fab-option-btn"><RiCloseLine /></button>
                                        <span className="nm-fab-option-label">Cancel Selection</span>
                                    </div>
                                    <div className="nm-fab-option" onClick={() => { selectAll(); setFabOpen(false); }}>
                                        <button className="nm-fab-option-btn"><RiCheckDoubleFill /></button>
                                        <span className="nm-fab-option-label">Select All</span>
                                    </div>
                                    <div className="nm-fab-option" onClick={() => { if(selected.size>0) { setMoveModal({ids: [...selected]}); setFabOpen(false); } }}>
                                        <button className="nm-fab-option-btn select-btn"><RiFolderTransferLine /></button>
                                        <span className="nm-fab-option-label">Move</span>
                                    </div>
                                    <div className="nm-fab-option" onClick={() => { if(selected.size>0) { deleteItems([...selected]); setFabOpen(false); } }}>
                                        <button className="nm-fab-option-btn danger-btn"><RiDeleteBin6Line /></button>
                                        <span className="nm-fab-option-label">Delete</span>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                    <button className={`nm-fab ${fabOpen ? 'open' : ''}`} onClick={() => setFabOpen(!fabOpen)}><RiAddLine /></button>
                </>,
                document.body
            )}

            {/* Action Sheet */}
            {isEditListMode && actionSheet && createPortal(
                <div className="nm-action-sheet-overlay" onClick={() => setActionSheet(null)}>
                    <div className="nm-action-sheet" onClick={e => e.stopPropagation()}>
                        <div className="nm-action-sheet-handle" />
                        {actionSheet.item && (
                            <>
                                {isFile(actionSheet.item.id) && (
                                    <div className="nm-action-item" onClick={() => { openFileModal(actionSheet.item.type, actionSheet.item); setActionSheet(null); }}>
                                        <RiEdit2Line /> Edit Details
                                    </div>
                                )}
                                <div className="nm-action-item" onClick={() => { setRenamingId(actionSheet.item.id); setRenameValue(actionSheet.item.name); setActionSheet(null); }}>
                                    <RiEdit2Line /> Rename
                                </div>
                                <div className="nm-action-item" onClick={() => { setMoveModal({ ids: selected.size > 0 ? [...selected] : [actionSheet.item.id] }); setActionSheet(null); }}>
                                    <RiFolderTransferLine /> Move to...
                                </div>
                            </>
                        )}
                        <div className="nm-action-sep" />
                        <div className="nm-action-item danger" onClick={() => { deleteItems(selected.size > 0 ? [...selected] : [actionSheet.item.id]); setActionSheet(null); }}>
                            <RiDeleteBinLine /> Delete
                        </div>
                        <div className="nm-action-cancel" onClick={() => setActionSheet(null)}>Cancel</div>
                    </div>
                </div>,
                document.body
            )}

            {/* File Modal */}
            {fileModal && (
                <div className="nm-modal-overlay">
                    <div className="nm-modal-sheet" onClick={e => e.stopPropagation()}>
                        <div className="nm-modal-header">
                            <h3>{fileModal.mode === 'edit' ? 'Edit File' : 'New File'}</h3>
                            <button className="nm-modal-close" onClick={() => setFileModal(null)}><RiCloseLine /></button>
                        </div>
                        <div className="nm-modal-body">
                            <div className="nm-field">
                                <label>File Name</label>
                                <input className="nm-field-input" placeholder="e.g. My Document" value={fileName} onChange={e => setFileName(e.target.value)} autoFocus />
                            </div>
                            {fileType === 'pdf' && (
                                <div className="nm-field">
                                    <label>PDF Link URL</label>
                                    <input className="nm-field-input" placeholder="https://..." value={fileLink} onChange={e => setFileLink(e.target.value)} />
                                </div>
                            )}
                        </div>
                        <div className="nm-modal-footer">
                            <button className="nm-modal-btn" onClick={() => setFileModal(null)}>Cancel</button>
                            <button className="nm-modal-btn primary" onClick={saveFile} disabled={!fileName.trim()}>Save</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Move Modal */}
            {moveModal && (
                <div className="nm-modal-overlay">
                    <div className="nm-modal-sheet" onClick={e => e.stopPropagation()}>
                        <div className="nm-modal-header">
                            <h3>Move Items</h3>
                            <button className="nm-modal-close" onClick={() => setMoveModal(null)}><RiCloseLine /></button>
                        </div>
                        <div className="nm-modal-body">
                            <div className="nm-field">
                                <label>Select Destination Folder</label>
                                <div style={{display:'flex', flexDirection:'column', gap:'8px', marginTop:'8px'}}>
                                    <button 
                                        className="nm-action-item" 
                                        style={{margin:0, padding:'8px 12px', background: 'var(--mac-bg-secondary)'}}
                                        onClick={() => moveItems(moveModal.ids, 'root')}
                                    >
                                        <RiFolderFill style={{color: 'var(--mac-blue)'}}/> Journey (Root)
                                    </button>
                                    {allFoldersList.filter(f => !moveModal.ids.includes(f.id)).map(f => (
                                        <button 
                                            key={f.id}
                                            className="nm-action-item" 
                                            style={{margin:0, padding:'8px 12px', background: 'var(--mac-bg-secondary)'}}
                                            onClick={() => moveItems(moveModal.ids, f.id)}
                                        >
                                            <RiFolderFill style={{color: 'var(--mac-blue)'}}/> {f.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
"""

with open("d:/Projects/Portfolio/src/components/apps/admin/editors/FileManagerEditor.jsx", "w", encoding="utf-8") as f:
    f.write(code)
