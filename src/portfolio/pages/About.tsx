import React from 'react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import {
    IconUserSmile, IconMapPin, IconDownload,
    IconTranslate, IconGradCap
} from '../icons';

interface Language {
    name: string;
    proficiency: string;
    badge: string;
}

interface Education {
    degree: string;
    school: string;
    year: string;
}

interface Interest {
    emoji: string;
    title: string;
    desc: string;
}

const About: React.FC = () => {
    const { data, loading } = usePortfolioData('about');

    if (loading) {
        return (
            <div>
                Loading...
            </div>
        );
    }

    const d = data || {};
    const nationality: string = d.nationality || 'Indian';
    const resumeLink: string = d.resumeLink || 'https://drive.google.com/drive/folders/105ce_pR77Om1WXMHlxX0y9ahOF3LfiIa?usp=sharing';
    const languages: Language[] = d.languages || [
        { name: 'Tamil', proficiency: 'Native proficiency', badge: 'Native' },
        { name: 'English', proficiency: 'Professional working proficiency', badge: 'Fluent' },
        { name: 'Malayalam', proficiency: 'Reading / Writing', badge: 'Intermediate' },
        { name: 'Japanese', proficiency: 'Basic Hiragana & Katakana, Grammar', badge: 'Basic' },
        { name: 'Hindi', proficiency: 'Phonetic reading/writing', badge: 'Elementary' }
    ];
    const education: Education[] = d.education || [
        { degree: 'B.E. Electronics & Communication Engineering', school: 'R.M.D. Engineering College, Chennai | Anna University', year: '2023 – 2027 (Pursuing)' },
        { degree: 'HSC (12th Grade)', school: 'AIM Matric Hr. Sec. School, Arani', year: 'Completed 2023' },
        { degree: 'SSLC (10th Grade)', school: 'AIM Matric Hr. Sec. School, Arani', year: 'Completed 2021' }
    ];
    const interests: Interest[] = d.interests || [
        { emoji: '🎨', title: 'Digital Design', desc: 'Creating visual assets and user interfaces' },
        { emoji: '📝', title: 'Technical Writing', desc: 'Documenting concepts clearly' },
        { emoji: '🤖', title: 'AI Integration', desc: 'Using AI for engineering solutions' },
        { emoji: '📡', title: 'Comm. Systems', desc: 'Networks and signal transmission' },
        { emoji: '🖱️', title: 'UI/UX Exploration', desc: 'Intuitive experiences' }
    ];

    return (
        <div className="about-page">
            <div className="page-header">
                <h1>My Background</h1>
                <p>A look into my academic journey, skills, and personal interests.</p>
            </div>

            <div className="content-section">

                {/* ---- BENTO GRID: Profile + Languages ---- */}
                <div className="bento-grid">

                    {/* LEFT: Profile Hub */}
                    <div className="glass-card profile-hub">
                        <div className="hub-header">
                            <span className="badge-pill">{IconUserSmile} Hello, I Am</span>
                            <div className="hub-name">Jaiprakash<br />Parthasarathy</div>
                            <div className="hub-alias">(Also known as: Elvan Parthasarathy)</div>
                        </div>

                        <div className="hub-stack">
                            <div className="inner-card">
                                <div className="inner-text">
                                    <h4>Nationality</h4>
                                    <span>{nationality}</span>
                                </div>
                                <div className="icon-box icon-nat">{IconMapPin}</div>
                            </div>

                            <a href={resumeLink} target="_blank" rel="noopener noreferrer" className="inner-card">
                                <div className="inner-text">
                                    <h4>My Resume</h4>
                                    <span>Click to download</span>
                                </div>
                                <div className="icon-box icon-dl">{IconDownload}</div>
                            </a>
                        </div>
                    </div>

                    {/* RIGHT: Languages */}
                    <div className="glass-card lang-card">
                        <div className="card-title">{IconTranslate} Languages Known</div>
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

                {/* ---- EDUCATION ---- */}
                <div className="glass-card">
                    <div className="card-title">{IconGradCap} Education</div>
                    <div className="timeline-wrapper">
                        <div className="timeline-line"></div>
                        {education.map((edu, i) => (
                            <div key={i} className="timeline-item">
                                <div className="t-dot"></div>
                                <div className="t-degree">{edu.degree}</div>
                                <div className="t-school">{edu.school}</div>
                                <div className="t-year">{edu.year}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ---- INTERESTS ---- */}
                <div className="page-header" style={{ marginBottom: '20px' }}>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Areas of Interest</h2>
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
    );
};

export default About;
