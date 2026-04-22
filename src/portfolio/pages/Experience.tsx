import React from 'react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import {
    IconBriefcase, IconAward, IconExtLink,
    IconArticle, IconLightbulb
} from '../icons';

interface Internship {
    role: string;
    meta: string;
    desc: string;
}

interface Certification {
    title: string;
    issuer: string;
    link?: string;
}

interface Paper {
    title: string;
    badge?: string;
    meta: string;
    desc: string;
}

interface Workshop {
    text: string;
}

const Experience: React.FC = () => {
    const { data, loading } = usePortfolioData('experience');

    if (loading) {
        return (
            <div>
                Loading...
            </div>
        );
    }

    const d = data || {};
    const internships: Internship[] = d.internships || [];
    const certifications: { technical: Certification[]; personal: Certification[] } = d.certifications || { technical: [], personal: [] };
    const papers: Paper[] = d.papers || [];
    const workshops: Workshop[] = d.workshops || [];

    return (
        <div className="experience-page">
            <div className="page-header">
                <h1>Experience</h1>
                <p>My professional training, projects, and certifications.</p>
            </div>

            <div className="content-section">

                {/* Internships */}
                <div className="glass-card">
                    <h2 className="section-title">{IconBriefcase} Internships</h2>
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
                <div className="glass-card">
                    <h2 className="section-title">{IconAward} Certifications</h2>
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
                                            {"View "}{IconExtLink}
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
                                            {"View "}{IconExtLink}
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Papers */}
                <div className="glass-card">
                    <h2 className="section-title">{IconArticle} Papers & Presentations</h2>
                    <div className="papers-list">
                        {papers.map((paper, i) => (
                            <div key={i} className="paper-item">
                                <div className="paper-header">
                                    <h3>{paper.title}</h3>
                                    {paper.badge && <span className="award-badge">{paper.badge}</span>}
                                </div>
                                <p className="paper-meta">{paper.meta}</p>
                                <p className="paper-desc" dangerouslySetInnerHTML={{ __html: paper.desc }}></p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Workshops */}
                <div className="glass-card">
                    <h2 className="section-title">{IconLightbulb} Workshops & Events</h2>
                    <ul className="workshop-list">
                        {workshops.map((item, i) => (
                            <li key={i} className="workshop-item" dangerouslySetInnerHTML={{ __html: item.text }}></li>
                        ))}
                    </ul>
                </div>

            </div>
        </div>
    );
};

export default Experience;
