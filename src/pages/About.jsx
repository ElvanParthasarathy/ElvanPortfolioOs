import React from 'react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import './About.css';

const About = () => {
    const { data, loading } = usePortfolioData('about');

    if (loading) {
        return (
            <div className="content-section" style={{ paddingTop: '120px' }}>
                <div className="skeleton" style={{ width: '200px', height: '2rem', marginBottom: '30px' }}></div>
                <div className="skeleton" style={{ width: '100%', height: '1.2rem', marginBottom: '12px' }}></div>
                <div className="skeleton" style={{ width: '90%', height: '1.2rem', marginBottom: '12px' }}></div>
                <div className="skeleton" style={{ width: '95%', height: '1.2rem', marginBottom: '30px' }}></div>
                <div className="skeleton" style={{ width: '100%', height: '150px' }}></div>
            </div>
        );
    }

    const d = data || {};
    const nationality = d.nationality || 'Indian';
    const resumeLink = d.resumeLink || 'https://drive.google.com/drive/folders/105ce_pR77Om1WXMHlxX0y9ahOF3LfiIa?usp=sharing';
    const languages = d.languages || [
        { name: 'Tamil', proficiency: 'Native proficiency', badge: 'Native' },
        { name: 'English', proficiency: 'Professional working proficiency', badge: 'Fluent' },
        { name: 'Japanese', proficiency: 'Basic Hiragana & Katakana, Grammar', badge: 'Basic' },
        { name: 'Hindi & Malayalam', proficiency: 'Phonetic reading/writing', badge: 'Basic' }
    ];
    const education = d.education || [
        { degree: 'B.E. Electronics & Communication Engineering', school: 'R.M.D. Engineering College, Chennai | Anna University', year: '2023 – 2027 (Pursuing)' },
        { degree: 'HSC (12th Grade)', school: 'AIM Matric Hr. Sec. School, Arani', year: 'Completed 2023' },
        { degree: 'SSLC (10th Grade)', school: 'AIM Matric Hr. Sec. School, Arani', year: 'Completed 2021' }
    ];
    const interests = d.interests || [
        { emoji: '🎨', title: 'Digital Design', desc: 'Creating visual assets and user interfaces' },
        { emoji: '📝', title: 'Technical Writing', desc: 'Documenting concepts clearly' },
        { emoji: '🤖', title: 'AI Integration', desc: 'Using AI for engineering solutions' },
        { emoji: '📡', title: 'Comm. Systems', desc: 'Networks and signal transmission' },
        { emoji: '🖱️', title: 'UI/UX Exploration', desc: 'Intuitive experiences' }
    ];

    return (
        <>
            <div className="title-pill">About Me</div>

            <div className="about-container">

                <div className="page-header animate-card">
                    <h1>My Background</h1>
                    <p>A look into my academic journey, skills, and personal interests.</p>
                </div>

                <div className="bento-grid">

                    <div className="profile-hub glass-card animate-card delay-1">

                        <div className="blob blob-1"></div>
                        <div className="blob blob-2"></div>

                        <div className="hub-header">
                            <span className="badge-pill"><i className="ri-user-smile-fill"></i> Hello, I Am</span>
                            <div className="hub-name">Jaiprakash<br />Parthasarathy</div>
                            <div className="hub-alias">(Also known as: Elvan Parthasarathy)</div>
                        </div>

                        <div className="hub-stack">

                            <div className="inner-card">
                                <div className="inner-text">
                                    <h4>Nationality</h4>
                                    <span>{nationality}</span>
                                </div>
                                <div className="icon-box icon-nat">
                                    <i className="ri-map-pin-2-fill"></i>
                                </div>
                            </div>

                            <a href={resumeLink} target="_blank" rel="noopener noreferrer" className="inner-card">
                                <div className="resume-text">
                                    <h4>My Resume</h4>
                                    <span>Click to download</span>
                                </div>
                                <div className="icon-box icon-dl">
                                    <i className="ri-download-cloud-2-fill"></i>
                                </div>
                            </a>

                        </div>
                    </div>

                    <div className="glass-card lang-card animate-card delay-2">
                        <div className="card-title"><i className="ri-translate-2"></i> Languages Known</div>
                        <ul className="lang-list">
                            {languages.map((lang, i) => (
                                <li key={i} className="lang-item">
                                    <div className="li-info">
                                        <h4>{lang.name}</h4>
                                        <span>{lang.proficiency}</span>
                                    </div>
                                    <span className="pill">{lang.badge}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                </div>

                <div className="glass-card animate-card delay-3" style={{ marginBottom: '20px' }}>
                    <div className="card-title"><i className="ri-graduation-cap-fill"></i> Education</div>

                    <div className="timeline-wrapper">
                        <div className="timeline-line"></div>
                        {education.map((edu, i) => (
                            <div key={i} className={`timeline-item t-delay-${i + 1}`}>
                                <div className="t-dot"></div>
                                <div className="t-degree">{edu.degree}</div>
                                <div className="t-school">{edu.school}</div>
                                <div className="t-year">{edu.year}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="interests-section animate-card delay-3">
                    <div className="page-header" style={{ marginBottom: '20px' }}>
                        <h2 style={{ fontSize: '1.8rem', fontWeight: '800', color: '#1a1a1a' }}>Areas of Interest</h2>
                    </div>

                    <div className="grid-interests">
                        {interests.map((item, i) => (
                            <div key={i} className="card-interest">
                                <span className="i-emoji">{item.emoji}</span>
                                <div className="i-title">{item.title}</div>
                                <div className="i-desc">{item.desc}</div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </>
    );
};

export default About;
