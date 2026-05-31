import { ref, get, set, update } from 'firebase/database';
import { db } from '~/shared/firebase';

// ─── Read a section ───
export async function getPortfolioSection(section) {
  const snapshot = await get(ref(db, `portfolio/${section}`));
  return snapshot.exists() ? snapshot.val() : null;
}

// ─── Write/merge a section ───
export async function updatePortfolioSection(section, data) {
  await update(ref(db, `portfolio/${section}`), data);
}

// ─── Overwrite a section completely ───
export async function setPortfolioSection(section, data) {
  await set(ref(db, `portfolio/${section}`), data);
}

// ─── Seed all data from local portfolioData.js ───
export async function seedAllData() {
  const { portfolioData } = await import('~/shared/data/portfolioData.js');

  // Remove old unused sections from RTDB
  await set(ref(db, 'portfolio/home'), null);
  await set(ref(db, 'portfolio/about'), null);
  await set(ref(db, 'portfolio/experience'), null);
  await set(ref(db, 'portfolio/skills'), null);

  return true;
}

// ─── Restore old data (convert flat fileManager to new format) ───
export async function restoreOldData(oldData) {
  const portfolio = oldData.portfolio || oldData;

  // 1. Restore contactMe
  if (portfolio.contactMe) {
    await set(ref(db, 'portfolio/contactMe'), portfolio.contactMe);
  }

  // 2. Restore settings
  if (portfolio.settings) {
    await set(ref(db, 'portfolio/settings'), portfolio.settings);
  }

  // 3. Convert & restore fileManager (flat → { folders, files })
  if (portfolio.fileManager) {
    const oldFM = portfolio.fileManager;
    const newFM = { folders: {}, files: {} };

    // Always ensure protected items
    newFM.folders['certifications'] = { id: 'certifications', name: 'Certifications', parentId: 'root', isProtected: true };

    // Process Journey array
    const journey = oldFM['Journey'] || [];
    journey.forEach(item => {
      if (item.type === 'folder') {
        // Use a stable id based on old id
        const folderId = item.name.toLowerCase().replace(/\s+/g, '_');
        newFM.folders[folderId] = { id: folderId, name: item.name, parentId: 'root', isProtected: item.name === 'Certifications' };
      } else if (item.type === 'text') {
        // Map known hardcoded files to their protected IDs
        let fileId = item.id;
        let isProtected = false;
        if (item.name.toLowerCase().includes('skills')) { fileId = 'skills'; isProtected = true; }
        else if (item.name.toLowerCase().includes('papers')) { fileId = 'papers'; isProtected = true; }
        else if (item.name.toLowerCase().includes('workshops')) { fileId = 'workshops'; isProtected = true; }
        else if (item.name.toLowerCase().includes('internships')) { fileId = 'internships'; isProtected = true; }

        newFM.files[fileId] = {
          id: fileId,
          name: item.name,
          type: 'text',
          content: item.content || '',
          parentId: 'root',
          isProtected
        };
      }
    });

    // Process Certificates array (items inside certifications folder)
    const certs = oldFM['Certificates'] || oldFM['Certifications'] || [];
    certs.forEach(item => {
      if (item.type === 'folder') {
        const fid = 'cert_folder_' + item.id;
        newFM.folders[fid] = { id: fid, name: item.name, parentId: 'certifications' };
      } else {
        const fid = 'cert_file_' + item.id;
        newFM.files[fid] = { id: fid, name: item.name, type: item.type || 'text', content: item.content || '', parentId: 'certifications', link: item.link };
      }
    });

    await set(ref(db, 'portfolio/fileManager'), newFM);
  }

  return true;
}

// ─── Migrate Certificates from legacy portfolioData.js ───
export async function migrateCertificates() {
  const { portfolioData } = await import('~/shared/data/portfolioData.js');
  const fmData = await getPortfolioSection('fileManager') || { folders: {}, files: {} };
  
  if (!fmData.folders) fmData.folders = {};
  if (!fmData.files) fmData.files = {};
  
  // Ensure certifications folder exists
  fmData.folders['certifications'] = {
    id: 'certifications',
    name: 'Certifications',
    parentId: 'root',
    isProtected: true
  };
  
  const techCerts = portfolioData?.experience?.certifications?.technical || [];
  const persCerts = portfolioData?.experience?.certifications?.personal || [];
  const allCerts = [...techCerts, ...persCerts];
  
  allCerts.forEach(cert => {
    // Generate a unique ID based on the title
    const fid = 'cert_' + cert.title.toLowerCase().replace(/[^a-z0-9]/g, '_');
    fmData.files[fid] = {
      id: fid,
      name: cert.title,
      type: 'pdf', // Treating them as PDFs since they open links
      link: cert.link,
      parentId: 'certifications',
      content: cert.issuer // Optional metadata
    };
  });
  
  await setPortfolioSection('fileManager', fmData);
  return allCerts.length;
}
