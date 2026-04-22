import React from 'react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import './Skills.css';

const Skills = () => {
    const { data, loading } = usePortfolioData('skills');

    if (loading) {
        return (
            <div className="content-section" style={{ paddingTop: '120px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '25px' }}>
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} style={{ padding: '25px', marginBottom: 0 }}>
                            <div className="skeleton" style={{ width: '150px', height: '1.5rem', marginBottom: '15px' }}></div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                <div className="skeleton" style={{ width: '80px', height: '1rem' }}></div>
                                <div className="skeleton" style={{ width: '100px', height: '1rem' }}></div>
                                <div className="skeleton" style={{ width: '70px', height: '1rem' }}></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    const categories = data?.categories || [
        { title: 'Programming & Database', icon: 'ri-code-s-slash-line', tags: ['C++ (Basics)', 'Java (Basics)', 'MongoDB', 'DBMS Fundamentals', 'SQL (Beginner)'] },
        { title: 'Core Electronics & IoT', icon: 'ri-cpu-line', tags: ['Microcontrollers (Basics)', 'Sensors & Actuators', 'IoT Fundamentals'] },
        { title: 'Networking', icon: 'ri-router-line', tags: ['Computer Networks', 'CCNA Concepts', 'Routing & Switching Basics'] },
        { title: 'Software & Tools', icon: 'ri-tools-fill', tags: ['VS Code', 'Microsoft Office Suite', 'Adobe Illustrator (Basic)', 'Canva (Design & Layouts)', 'DaVinci Resolve (Basic)'] },
        { title: 'Creative & Media', icon: 'ri-palette-fill', tags: ['Drawing', 'Sketching', 'Painting', 'Photo Editing', 'Video Editing', 'Digital Illustration', 'Layout & Visual Design', 'UI/UX Wireframing'] },
        { title: 'Professional Skills', icon: 'ri-briefcase-4-fill', tags: ['Technical Writing', 'Interpersonal Communication', 'Team Collaboration', 'Problem Solving', 'Curiosity-Driven Learning'] },
        { title: 'Also Learning / Exploring', icon: 'ri-rocket-2-fill', tags: ['AI Tools for Engineering Productivity', 'Vibe Coder', 'Prompt Engineer'] }
    ];

    // Group into rows of 2 (except last if single)
    const rows = [];
    for (let i = 0; i < categories.length; i += 2) {
        rows.push(categories.slice(i, i + 2));
    }

    return (
        <>
            <div className="title-pill">Skills & Tools</div>

            <div className="skills-container">

                <div className="page-header animate-card">
                    <h1>Skills & Tools</h1>
                    <p>My technical toolkit and professional capabilities.</p>
                </div>

                {rows.map((row, ri) => (
                    <div
                        key={ri}
                        className="skills-grid"
                        style={row.length === 1 ? { gridTemplateColumns: '1fr' } : undefined}
                    >
                        {row.map((cat, ci) => (
                            <div key={ci} className={`skill-card animate-card delay-${ci + 1}`}>
                                <div className="card-header">
                                    <div className="header-icon"><i className={cat.icon}></i></div>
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
        </>
    );
};

export default Skills;
