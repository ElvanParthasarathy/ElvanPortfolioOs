import React from 'react';
import './Home.css';

const Home = () => {
    return (
        <>
            <section className="hero-container">

                <div className="hero-greeting">
                    <span className="txt-tamil">வணக்கம்!</span>
                    <span>&</span>
                    <span className="txt-english">Welcome!</span>
                    <span className="txt-intro">this is</span>
                </div>

                <h1 className="hero-name">
                    Jaiprakash<br />Parthasarathy
                </h1>

                <h2 className="hero-alias">
                    (also known as Elvan Parthasarathy)
                </h2>

                <p className="hero-tagline">
                    Every idea begins with a simple question — why not?
                </p>

                <div className="scroll-indicator">
                    <p style={{
                        fontSize: '0.8rem',
                        color: '#888',
                        textTransform: 'uppercase',
                        letterSpacing: '2px',
                        margin: '0',
                        fontWeight: '600'
                    }}>Scroll Down</p>
                    <i className="ri-arrow-down-line" style={{
                        fontSize: '2rem',
                        color: 'var(--phd-orange)'
                    }}></i>
                </div>

            </section>

            <div className="content-section">

                <div className="glass-card dynamic-card">
                    <h2 style={{
                        fontSize: '1.5rem',
                        borderBottom: '2px solid var(--phd-orange)',
                        display: 'inline-block',
                        paddingBottom: '5px',
                        marginBottom: '20px'
                    }}>
                        Who I Am
                    </h2>

                    <p style={{
                        fontSize: '1.1rem',
                        color: '#444',
                        lineHeight: '1.8',
                        marginBottom: '20px'
                    }}>
                        Hi, I’m <strong>Jaiprakash</strong> — an Electronics & Communication Engineering student who learns by exploring and experimenting.
                    </p>

                    <p style={{
                        fontSize: '1.15rem',
                        color: '#222',
                        fontWeight: '500',
                        lineHeight: '1.6',
                        marginBottom: '20px',
                        fontStyle: 'italic'
                    }}>
                        I like noticing everyday things and wondering,<br />
                        “Why is it like this? What if it could be different?”
                    </p>

                    <p style={{
                        fontSize: '1.1rem',
                        color: '#444',
                        lineHeight: '1.8',
                        marginBottom: '20px'
                    }}>
                        Curiosity is what drives me — discovering new possibilities in normal things and seeing them from a fresh angle.
                    </p>

                    <p style={{
                        fontSize: '1.1rem',
                        color: '#444',
                        lineHeight: '1.8',
                        marginBottom: '0'
                    }}>
                        This portfolio highlights who I am — my skills, achievements, and the experience I gain as I continue to grow and stay open to new ideas.
                    </p>
                </div>

                <div style={{ textAlign: 'center', marginTop: '60px' }}>
                    <p style={{
                        fontSize: '1.3rem',
                        color: '#333',
                        fontWeight: '600',
                        marginBottom: '25px'
                    }}>
                        Want to talk, collaborate, or just say hi? 👇
                    </p>
                    <a href="#contact" className="cta-pill" style={{
                        display: 'inline-flex',
                        width: 'auto',
                        padding: '18px 50px',
                        fontSize: '1.2rem',
                        boxShadow: '0 10px 30px rgba(255, 158, 24, 0.3)'
                    }}>
                        Contact Me
                    </a>
                </div>

            </div>
        </>
    );
};

export default Home;
