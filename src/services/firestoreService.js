import { ref, get, set, update } from 'firebase/database';
import { db } from '~/firebase';

// ─── Read a section ───
export async function getPortfolioSection(section) {
  const snapshot = await get(ref(db, `portfolio/${section}`));
  return snapshot.exists() ? snapshot.val() : null;
}

// ─── Write/merge a section ───
export async function updatePortfolioSection(section, data) {
  await update(ref(db, `portfolio/${section}`), data);
}

// ─── Seed all data from local portfolioData.js ───
export async function seedAllData() {
  const { portfolioData } = await import('~/data/portfolioData.js');

  // Home
  await set(ref(db, 'portfolio/home'), portfolioData.home);

  // About
  await set(ref(db, 'portfolio/about'), portfolioData.about);

  // Experience
  await set(ref(db, 'portfolio/experience'), portfolioData.experience);

  // Skills (extracted from Skills.jsx hardcoded data)
  const skillsData = {
    categories: [
      {
        title: 'Programming & Database',
        icon: 'ri-code-s-slash-line',
        tags: ['C++ (Basics)', 'Java (Basics)', 'MongoDB', 'DBMS Fundamentals', 'SQL (Beginner)']
      },
      {
        title: 'Core Electronics & IoT',
        icon: 'ri-cpu-line',
        tags: ['Microcontrollers (Basics)', 'Sensors & Actuators', 'IoT Fundamentals']
      },
      {
        title: 'Networking',
        icon: 'ri-router-line',
        tags: ['Computer Networks', 'CCNA Concepts', 'Routing & Switching Basics']
      },
      {
        title: 'Software & Tools',
        icon: 'ri-tools-fill',
        tags: ['VS Code', 'Microsoft Office Suite', 'Adobe Illustrator (Basic)', 'Canva (Design & Layouts)', 'DaVinci Resolve (Basic)']
      },
      {
        title: 'Creative & Media',
        icon: 'ri-palette-fill',
        tags: ['Drawing', 'Sketching', 'Painting', 'Photo Editing', 'Video Editing', 'Digital Illustration', 'Layout & Visual Design', 'UI/UX Wireframing']
      },
      {
        title: 'Professional Skills',
        icon: 'ri-briefcase-4-fill',
        tags: ['Technical Writing', 'Interpersonal Communication', 'Team Collaboration', 'Problem Solving', 'Curiosity-Driven Learning']
      },
      {
        title: 'Also Learning / Exploring',
        icon: 'ri-rocket-2-fill',
        tags: ['AI Tools for Engineering Productivity', 'Vibe Coder', 'Prompt Engineer']
      }
    ]
  };
  await set(ref(db, 'portfolio/skills'), skillsData);

  return true;
}
