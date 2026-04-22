import React from 'react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import {
    IconCode, IconCpu, IconRouter, IconTools,
    IconPalette, IconBriefcaseFill, IconRocket
} from '../icons';

interface SkillCategory {
    title: string;
    icon: React.ReactNode;
    tags: string[];
}

// Map Firestore icon-name strings → React SVG elements
const iconMap: Record<string, React.ReactNode> = {
    'ri-code-s-slash-line': IconCode,
    'ri-cpu-line': IconCpu,
    'ri-router-line': IconRouter,
    'ri-tools-line': IconTools,
    'ri-palette-line': IconPalette,
    'ri-briefcase-fill': IconBriefcaseFill,
    'ri-rocket-line': IconRocket,
};

function resolveIcon(icon: unknown): React.ReactNode {
    if (typeof icon === 'string') return iconMap[icon] ?? IconCode;
    return icon as React.ReactNode;
}

const Skills: React.FC = () => {
    const { data, loading } = usePortfolioData('skills');

    if (loading) {
        return (
            <div>
                Loading...
            </div>
        );
    }

    const fallback: SkillCategory[] = [
        { title: 'Programming & Database', icon: IconCode, tags: ['C++ (Basics)', 'Java (Basics)', 'MongoDB', 'DBMS Fundamentals', 'SQL (Beginner)'] },
        { title: 'Core Electronics & IoT', icon: IconCpu, tags: ['Microcontrollers (Basics)', 'Sensors & Actuators', 'IoT Fundamentals'] },
        { title: 'Networking', icon: IconRouter, tags: ['Computer Networks', 'CCNA Concepts', 'Routing & Switching Basics'] },
        { title: 'Software & Tools', icon: IconTools, tags: ['VS Code', 'Microsoft Office Suite', 'Adobe Illustrator (Basic)', 'Canva (Design & Layouts)', 'DaVinci Resolve (Basic)'] },
        { title: 'Creative & Media', icon: IconPalette, tags: ['Drawing', 'Sketching', 'Painting', 'Photo Editing', 'Video Editing', 'Digital Illustration', 'Layout & Visual Design', 'UI/UX Wireframing'] },
        { title: 'Professional Skills', icon: IconBriefcaseFill, tags: ['Technical Writing', 'Interpersonal Communication', 'Team Collaboration', 'Problem Solving', 'Curiosity-Driven Learning'] },
        { title: 'Also Learning / Exploring', icon: IconRocket, tags: ['AI Tools for Engineering Productivity', 'Vibe Coder', 'Prompt Engineer'] }
    ];

    const categories: SkillCategory[] = data?.categories
        ? data.categories.map((cat: any) => ({ ...cat, icon: resolveIcon(cat.icon) }))
        : fallback;

    // Group into rows of 2
    const rows: SkillCategory[][] = [];
    for (let i = 0; i < categories.length; i += 2) {
        rows.push(categories.slice(i, i + 2));
    }

    return (
        <div className="skills-page">
            <div className="page-header">
                <h1>Skills & Tools</h1>
                <p>My technical toolkit and professional capabilities.</p>
            </div>
            
            <div className="content-section">
                {rows.map((row, ri) => (
                    <div
                        key={ri}
                        className="skills-grid"
                        style={row.length === 1 ? { gridTemplateColumns: '1fr' } : undefined}
                    >
                        {row.map((cat, ci) => (
                            <div
                                key={ci}
                                className={`skill-card animate-card ${cat.title.includes('Learning') ? 'learning-card' : ''}`}
                                style={{ animationDelay: `${(ri * 2 + ci) * 0.1 + 0.1}s` }}
                            >
                                <div className="card-header">
                                    <div className="header-icon">{cat.icon}</div>
                                    <h3>{cat.title}</h3>
                                </div>
                                <div className="skill-tags">
                                    {cat.tags.map((tag, ti) => (
                                        <span key={ti} className="tag">{tag}</span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Skills;
