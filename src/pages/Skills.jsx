import React from 'react';
import './Skills.css';

const Skills = () => {
    return (
        <>
            <div className="title-pill">Skills & Tools</div>

            <div className="skills-container">

                <div className="page-header animate-card">
                    <h1>Skills & Tools</h1>
                    <p>My technical toolkit and professional capabilities.</p>
                </div>

                <div className="skills-grid">

                    <div className="skill-card animate-card delay-1">
                        <div className="card-header">
                            <div className="header-icon"><i className="ri-code-s-slash-line"></i></div>
                            <h3>Programming & Database</h3>
                        </div>
                        <div className="skill-tags">
                            <span className="tag">C++ (Basics)</span>
                            <span className="tag">Java (Basics)</span>
                            <span className="tag">MongoDB</span>
                            <span className="tag">DBMS Fundamentals</span>
                            <span className="tag">SQL (Beginner)</span>
                        </div>
                    </div>

                    <div className="skill-card animate-card delay-2">
                        <div className="card-header">
                            <div className="header-icon"><i className="ri-cpu-line"></i></div>
                            <h3>Core Electronics & IoT</h3>
                        </div>
                        <div className="skill-tags">
                            <span className="tag">Microcontrollers (Basics)</span>
                            <span className="tag">Sensors & Actuators</span>
                            <span className="tag">IoT Fundamentals</span>
                        </div>
                    </div>

                </div>

                <div className="skills-grid">

                    <div className="skill-card animate-card delay-3">
                        <div className="card-header">
                            <div className="header-icon"><i className="ri-router-line"></i></div>
                            <h3>Networking</h3>
                        </div>
                        <div className="skill-tags">
                            <span className="tag">Computer Networks</span>
                            <span className="tag">CCNA Concepts</span>
                            <span className="tag">Routing & Switching Basics</span>
                        </div>
                    </div>

                    <div className="skill-card animate-card delay-4">
                        <div className="card-header">
                            <div className="header-icon"><i className="ri-tools-fill"></i></div>
                            <h3>Software & Tools</h3>
                        </div>
                        <div className="skill-tags">
                            <span className="tag">VS Code</span>
                            <span className="tag">Microsoft Office Suite</span>
                            <span className="tag">Adobe Illustrator (Basic)</span>
                            <span className="tag">Canva (Design & Layouts)</span>
                            <span className="tag">DaVinci Resolve (Basic)</span>
                        </div>
                    </div>

                </div>

                <div className="skills-grid">

                    <div className="skill-card animate-card delay-1">
                        <div className="card-header">
                            <div className="header-icon"><i className="ri-palette-fill"></i></div>
                            <h3>Creative & Media</h3>
                        </div>
                        <div className="skill-tags">
                            <span className="tag">Drawing</span>
                            <span className="tag">Sketching</span>
                            <span className="tag">Painting</span>
                            <span className="tag">Photo Editing</span>
                            <span className="tag">Video Editing</span>
                            <span className="tag">Digital Illustration</span>
                            <span className="tag">Layout & Visual Design</span>
                            <span className="tag">UI/UX Wireframing</span>
                        </div>
                    </div>

                    <div className="skill-card animate-card delay-2">
                        <div className="card-header">
                            <div className="header-icon"><i className="ri-briefcase-4-fill"></i></div>
                            <h3>Professional Skills</h3>
                        </div>
                        <div className="skill-tags">
                            <span className="tag">Technical Writing</span>
                            <span className="tag">Interpersonal Communication</span>
                            <span className="tag">Team Collaboration</span>
                            <span className="tag">Problem Solving</span>
                            <span className="tag">Curiosity-Driven Learning</span>
                        </div>
                    </div>

                </div>

                <div className="skills-grid" style={{ gridTemplateColumns: '1fr' }}>

                    <div className="skill-card animate-card delay-3">
                        <div className="card-header">
                            <div className="header-icon"><i className="ri-rocket-2-fill"></i></div>
                            <h3>Also Learning / Exploring</h3>
                        </div>
                        <div className="skill-tags">
                            <span className="tag">AI Tools for Engineering Productivity</span>
                            <span className="tag">Vibe Coder</span>
                            <span className="tag">Prompt Engineer</span>
                        </div>
                    </div>

                </div>

            </div>
        </>
    );
};

export default Skills;
