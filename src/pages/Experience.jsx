import React from 'react';
import './Experience.css';

const Experience = () => {
    return (
        <>
            <div className="title-pill">Experience</div>

            <div className="experience-container">

                <div className="page-header animate-card">
                    <h1>Experience</h1>
                    <p>My professional training, projects, and certifications.</p>
                </div>

                <div className="glass-card animate-card delay-1">
                    <h2 className="section-title"><i className="ri-briefcase-4-line"></i> Internships</h2>

                    <div className="intern-list">

                        <div className="intern-item">
                            <h3 className="intern-role">Sri Lakshmi Saraswathi Textiles (Arni) Ltd</h3>
                            <p className="intern-meta">Student Intern | June 2025</p>
                            <p className="intern-desc">Gained industrial exposure to textile manufacturing and operational workflows.</p>
                        </div>

                        <div className="intern-item">
                            <h3 className="intern-role">Voltech Manufacturing Company Pvt. Ltd.</h3>
                            <p className="intern-meta">Student Intern | Dec 2024</p>
                            <p className="intern-desc">Gained practical exposure to component testing and industrial processes.</p>
                        </div>

                    </div>
                </div>

                <div className="glass-card animate-card delay-2">
                    <h2 className="section-title"><i className="ri-award-line"></i> Certifications</h2>

                    <div className="cert-grid">

                        <div className="cert-column">
                            <h3>Technical</h3>

                            <div className="cert-item">
                                <div className="cert-info">
                                    <h4>CCNA: Intro to Networks</h4>
                                    <span>Cisco</span>
                                </div>
                                <a href="https://www.credly.com/badges/c73c4745-0daf-46d6-b51f-181dea752bc8/linked_in_profile" target="_blank" rel="noopener noreferrer" className="cert-btn">
                                    View <i className="ri-external-link-line"></i>
                                </a>
                            </div>

                            <div className="cert-item">
                                <div className="cert-info">
                                    <h4>MongoDB Basics</h4>
                                    <span>MongoDB</span>
                                </div>
                                <a href="https://www.credly.com/badges/33d721f0-a03a-4648-af39-95f4f624b3d8/linked_in_profile" target="_blank" rel="noopener noreferrer" className="cert-btn">
                                    View <i className="ri-external-link-line"></i>
                                </a>
                            </div>

                            <div className="cert-item">
                                <div className="cert-info">
                                    <h4>Machine Learning, ML</h4>
                                    <span>NPTEL</span>
                                </div>
                                <a href="https://archive.nptel.ac.in/content/noc/NOC25/SEM1/Ecertificates/106/noc25-cs50/Course/NPTEL25CS50S44330355801209953.pdf" target="_blank" rel="noopener noreferrer" className="cert-btn">
                                    View <i className="ri-external-link-line"></i>
                                </a>
                            </div>

                            <div className="cert-item">
                                <div className="cert-info">
                                    <h4>Sensor Technologies</h4>
                                    <span>NPTEL</span>
                                </div>
                                <a href="https://archive.nptel.ac.in/content/noc/NOC24/SEM2/Ecertificates/108/noc24-ee83/Course/NPTEL24EE83S24950023402616699.pdf" target="_blank" rel="noopener noreferrer" className="cert-btn">
                                    View <i className="ri-external-link-line"></i>
                                </a>
                            </div>
                        </div>

                        <div className="cert-column">
                            <h3>Personal Growth</h3>

                            <div className="cert-item">
                                <div className="cert-info">
                                    <h4>The Science of Happiness</h4>
                                    <span>NPTEL</span>
                                </div>
                                <a href="https://archive.nptel.ac.in/content/noc/NOC25/SEM2/Ecertificates/109/noc25-hs141/Course/NPTEL25HS141S45390998810240065.pdf" target="_blank" rel="noopener noreferrer" className="cert-btn">
                                    View <i className="ri-external-link-line"></i>
                                </a>
                            </div>

                            <div className="cert-item">
                                <div className="cert-info">
                                    <h4>Soft Skills & Personality</h4>
                                    <span>NPTEL</span>
                                </div>
                                <a href="https://archive.nptel.ac.in/content/noc/NOC24/SEM1/Ecertificates/109/noc24-hs26/Course/NPTEL24HS26S85350390330351810.pdf" target="_blank" rel="noopener noreferrer" className="cert-btn">
                                    View <i className="ri-external-link-line"></i>
                                </a>
                            </div>
                        </div>

                    </div>
                </div>

                <div className="glass-card animate-card delay-3">
                    <h2 className="section-title"><i className="ri-article-line"></i> Papers & Innovation</h2>

                    <div className="paper-item">
                        <div className="paper-header">
                            <div className="paper-title">COULOMB 2025</div>
                            <span className="award-badge"><i className="ri-trophy-fill"></i> 2nd Prize</span>
                        </div>
                        <span className="paper-meta">Rajalakshmi Engineering College | Mar 2025</span>
                        <p className="paper-desc">
                            Presented paper on <strong>"Piezoelectric Material-Based Instant Charging System for EVs"</strong> at the National Level Technical Symposium.
                        </p>
                    </div>

                    <div className="paper-item">
                        <div className="paper-header">
                            <div className="paper-title">KalaQuest: Preserving Legacies</div>
                        </div>
                        <span className="paper-meta">E-Summit'25, IIT Madras | Feb 2025</span>
                        <p className="paper-desc">
                            Business Pitch Participant. Presented a business model to revive endangered Indian crafts in offline finals after qualifying online.
                        </p>
                    </div>

                    <div className="paper-item">
                        <div className="paper-header">
                            <div className="paper-title">ARTC-23 National Conference</div>
                        </div>
                        <span className="paper-meta">Tirunelveli Dakshina Mara Nadar Sangam College | Sep 2023</span>
                        <p className="paper-desc">
                            Presented paper on <strong>"Electric Vehicles: Pioneering a World of Sustainable Transportation"</strong>.
                        </p>
                    </div>

                </div>

                <div className="glass-card animate-card delay-4">
                    <h2 className="section-title"><i className="ri-group-line"></i> Workshops & Events</h2>

                    <ul className="workshop-list">
                        <li className="workshop-item">
                            <i className="ri-arrow-right-circle-fill"></i>
                            <span>
                                <strong>COGNEBULA '25:</strong> Technical Symposium Participant, Velammal Engineering College (Feb 2025)
                            </span>
                        </li>
                        <li className="workshop-item">
                            <i className="ri-arrow-right-circle-fill"></i>
                            <span>
                                <strong>Big Prototype Challenge:</strong> R.M.D. Engineering College (Feb 2025)
                            </span>
                        </li>
                        <li className="workshop-item">
                            <i className="ri-arrow-right-circle-fill"></i>
                            <span>
                                <strong>Design Thinking Workshop:</strong> RUSA 2.0 Startup Café, CED – Anna University (Apr 2024)
                            </span>
                        </li>
                    </ul>
                </div>

            </div>
        </>
    );
};

export default Experience;
