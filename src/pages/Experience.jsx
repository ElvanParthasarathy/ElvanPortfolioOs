import React from 'react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import './Experience.css';

const Experience = () => {
    const { data, loading } = usePortfolioData('experience');

    if (loading) {
        return (
            <div className="experience-container" style={{ paddingTop: '120px' }}>
                <div className="page-header">
                    <div className="skeleton" style={{ width: '250px', height: '3rem', marginBottom: '15px' }}></div>
                    <div className="skeleton" style={{ width: '350px', height: '1.2rem' }}></div>
                </div>
                <div style={{ marginTop: '40px' }}>
                    <div className="skeleton" style={{ width: '100%', height: '100px', marginBottom: '20px' }}></div>
                    <div className="skeleton" style={{ width: '100%', height: '100px' }}></div>
                </div>
            </div>
        );
    }

    const d = data || {};
    const internships = d.internships || [];
    const certifications = d.certifications || { technical: [], personal: [] };
    const papers = d.papers || [];
    const workshops = d.workshops || [];

    return (
        <>
            <div className="title-pill">Experience</div>

            <div className="experience-container">

                <div className="page-header animate-card">
                    <h1>Experience</h1>
                    <p>My professional training, projects, and certifications.</p>
                </div>

                {/* Internships */}
                <div className="glass-card animate-card delay-1">
                    <h2 className="section-title"><i className="ri-briefcase-4-line"></i> Internships</h2>
                    <div className="intern-list">
                        {internships.map((item, i) => (
                            <div key={i} className="intern-item">
                                <h3 className="intern-role">{item.role}</h3>
                                <p className="intern-meta">{item.meta}</p>
                                <p className="intern-desc">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Certifications */}
                <div className="glass-card animate-card delay-2">
                    <h2 className="section-title"><i className="ri-award-line"></i> Certifications</h2>
                    <div className="cert-grid">
                        <div className="cert-column">
                            <h3>Technical</h3>
                            {(certifications.technical || []).map((cert, i) => (
                                <div key={i} className="cert-item">
                                    <div className="cert-info">
                                        <h4>{cert.title}</h4>
                                        <span>{cert.issuer}</span>
                                    </div>
                                    {cert.link && (
                                        <a href={cert.link} target="_blank" rel="noopener noreferrer" className="cert-btn">
                                            View <i className="ri-external-link-line"></i>
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                        <div className="cert-column">
                            <h3>Personal Development</h3>
                            {(certifications.personal || []).map((cert, i) => (
                                <div key={i} className="cert-item">
                                    <div className="cert-info">
                                        <h4>{cert.title}</h4>
                                        <span>{cert.issuer}</span>
                                    </div>
                                    {cert.link && (
                                        <a href={cert.link} target="_blank" rel="noopener noreferrer" className="cert-btn">
                                            View <i className="ri-external-link-line"></i>
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Papers & Presentations */}
                <div className="glass-card animate-card delay-3">
                    <h2 className="section-title"><i className="ri-article-line"></i> Papers & Presentations</h2>
                    <div className="papers-list">
                        {papers.map((paper, i) => (
                            <div key={i} className="paper-item">
                                <div className="paper-header">
                                    <h3>{paper.title}</h3>
                                    {paper.badge && <span className="paper-badge">{paper.badge}</span>}
                                </div>
                                <p className="paper-meta">{paper.meta}</p>
                                <p className="paper-desc" dangerouslySetInnerHTML={{ __html: paper.desc }}></p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Workshops */}
                <div className="glass-card animate-card delay-4">
                    <h2 className="section-title"><i className="ri-lightbulb-line"></i> Workshops & Events</h2>
                    <ul className="workshop-list">
                        {workshops.map((item, i) => (
                            <li key={i} className="workshop-item" dangerouslySetInnerHTML={{ __html: item.text }}></li>
                        ))}
                    </ul>
                </div>

            </div>
        </>
    );
};

export default Experience;
