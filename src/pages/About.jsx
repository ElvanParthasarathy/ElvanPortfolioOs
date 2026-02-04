import React from 'react';
import './About.css';

const About = () => {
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
                                    <span>Indian</span>
                                </div>
                                <div className="icon-box icon-nat">
                                    <i className="ri-map-pin-2-fill"></i>
                                </div>
                            </div>

                            <a href="https://drive.google.com/drive/folders/105ce_pR77Om1WXMHlxX0y9ahOF3LfiIa?usp=sharing" target="_blank" rel="noopener noreferrer" className="inner-card">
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

                            <li className="lang-item">
                                <div className="li-info">
                                    <h4>Tamil</h4>
                                    <span>Native proficiency</span>
                                </div>
                                <span className="pill">Native</span>
                            </li>

                            <li className="lang-item">
                                <div className="li-info">
                                    <h4>English</h4>
                                    <span>Professional working proficiency</span>
                                </div>
                                <span className="pill">Fluent</span>
                            </li>

                            <li className="lang-item">
                                <div className="li-info">
                                    <h4>Japanese</h4>
                                    <span>Basic Hiragana & Katakana, Grammar</span>
                                </div>
                                <span className="pill">Basic</span>
                            </li>

                            <li className="lang-item">
                                <div className="li-info">
                                    <h4>Hindi & Malayalam</h4>
                                    <span>Phonetic reading/writing</span>
                                </div>
                                <span className="pill">Basic</span>
                            </li>

                        </ul>
                    </div>

                </div>

                <div className="glass-card animate-card delay-3" style={{ marginBottom: '20px' }}>
                    <div className="card-title"><i className="ri-graduation-cap-fill"></i> Education</div>

                    <div className="timeline-wrapper">
                        <div className="timeline-line"></div>

                        <div className="timeline-item t-delay-1">
                            <div className="t-dot"></div>
                            <div className="t-degree">B.E. Electronics & Communication Engineering</div>
                            <div className="t-school">R.M.D. Engineering College, Chennai | Anna University</div>
                            <div className="t-year">2023 – 2027 (Pursuing)</div>
                        </div>

                        <div className="timeline-item t-delay-2">
                            <div className="t-dot"></div>
                            <div className="t-degree">HSC (12th Grade)</div>
                            <div className="t-school">AIM Matric Hr. Sec. School, Arani</div>
                            <div className="t-year">Completed 2023</div>
                        </div>

                        <div className="timeline-item t-delay-3">
                            <div className="t-dot"></div>
                            <div className="t-degree">SSLC (10th Grade)</div>
                            <div className="t-school">AIM Matric Hr. Sec. School, Arani</div>
                            <div className="t-year">Completed 2021</div>
                        </div>

                    </div>
                </div>

                <div className="interests-section animate-card delay-3">
                    <div className="page-header" style={{ marginBottom: '20px' }}>
                        <h2 style={{ fontSize: '1.8rem', fontWeight: '800', color: '#1a1a1a' }}>Areas of Interest</h2>
                    </div>

                    <div className="grid-interests">

                        <div className="card-interest">
                            <span className="i-emoji">🎨</span>
                            <div className="i-title">Digital Design</div>
                            <div className="i-desc">Creating visual assets and user interfaces</div>
                        </div>

                        <div className="card-interest">
                            <span className="i-emoji">📝</span>
                            <div className="i-title">Technical Writing</div>
                            <div className="i-desc">Documenting concepts clearly</div>
                        </div>

                        <div className="card-interest">
                            <span className="i-emoji">🤖</span>
                            <div className="i-title">AI Integration</div>
                            <div className="i-desc">Using AI for engineering solutions</div>
                        </div>

                        <div className="card-interest">
                            <span className="i-emoji">📡</span>
                            <div className="i-title">Comm. Systems</div>
                            <div className="i-desc">Networks and signal transmission</div>
                        </div>

                        <div className="card-interest">
                            <span className="i-emoji">🖱️</span>
                            <div className="i-title">UI/UX Exploration</div>
                            <div className="i-desc">Intuitive experiences</div>
                        </div>

                    </div>
                </div>

            </div>
        </>
    );
};

export default About;
