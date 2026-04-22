import React from 'react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import './Home.css';

const Home = () => {
    const { data, loading } = usePortfolioData('home');

    const getStyleForScript = (text) => {
        const orangeStyle = { color: 'var(--phd-orange)', fontWeight: '700' };
        if (/[\u0D00-\u0D7F]/.test(text)) return { ...orangeStyle, fontFamily: '"Google Sans", sans-serif', fontOpticalSizing: 'auto', fontVariationSettings: '"GRAD" 0' };
        if (/[\u0B80-\u0BFF]/.test(text)) return { ...orangeStyle, fontFamily: '"Google Sans", sans-serif', fontOpticalSizing: 'auto', fontVariationSettings: '"GRAD" 0' };
        if (/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(text)) return { ...orangeStyle, fontFamily: "'Noto Sans JP', sans-serif" };
        if (/[a-zA-Z]/.test(text)) return orangeStyle;
        return { color: '#333', fontWeight: '400' };
    };

    const renderMixedGreeting = (text) => {
        // Split by spaces, middle dots, ampersands, or pipes while keeping the separators
        const parts = text.split(/(\s+|·|&|\|)/);
        return parts.map((part, index) => (
            <span key={index} style={getStyleForScript(part)}>{part}</span>
        ));
    };

    if (loading) {
        return (
            <section className="hero-container">
                <div className="hero-greeting">
                    <span className="skeleton" style={{ width: '150px', height: '1.2rem' }}></span>
                </div>
                <h1 className="hero-name">
                    <span className="skeleton" style={{ width: '80%', height: 'clamp(3rem, 11vw, 8.5rem)', margin: '15px 0' }}></span>
                </h1>
                <h2 className="hero-alias">
                    <span className="skeleton" style={{ width: '250px', height: '1.4rem', margin: '5px 0' }}></span>
                </h2>
                <p className="hero-tagline">
                    <span className="skeleton" style={{ width: '300px', height: '1.1rem' }}></span>
                </p>
            </section>
        );
    }

    const d = data || {};
    const fallbackGreetings = [
        d.greetingTamil || 'வணக்கம்!',
        d.greetingEnglish || 'Welcome!'
    ];
    let greetings = d.greetings || fallbackGreetings;
    // Normalize in case they have objects from the intermediate change
    greetings = greetings.map(g => typeof g === 'object' ? g.text : g);
    const name = d.name || 'Jaiprakash Parthasarathy';
    const alias = d.alias || '(also known as Elvan Parthasarathy)';
    const tagline = d.tagline || 'Every idea begins with a simple question — why not?';
    const aboutTitle = d.aboutTitle || 'Who I Am';
    const aboutParagraphs = d.aboutParagraphs || [];
    const contactPrompt = d.contactPrompt || 'Want to talk, collaborate, or just say hi? 👇';

    return (
        <>
            <section className="hero-container">

                <div className="hero-greeting">
                    {greetings.map((g, i) => (
                        <React.Fragment key={i}>
                            {i > 0 && <span style={{ color: '#333', fontWeight: '400' }}>&amp;</span>}
                            <span style={{ fontFamily: 'inherit' }}>
                                {renderMixedGreeting(g)}
                            </span>
                        </React.Fragment>
                    ))}
                    <span className="txt-intro">{d.intro || 'this is'}</span>
                </div>

                <h1 className="hero-name">
                    {name.split(' ').map((word, i) => (
                        <React.Fragment key={i}>
                            {i > 0 && <br />}
                            {word}
                        </React.Fragment>
                    ))}
                </h1>

                <h2 className="hero-alias">
                    {alias}
                </h2>

                <p className="hero-tagline">
                    {tagline}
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
                        {aboutTitle}
                    </h2>

                    {aboutParagraphs.length > 0 ? (
                        aboutParagraphs.map((p, i) => (
                            <p key={i} style={{
                                fontSize: i === 1 ? '1.15rem' : '1.1rem',
                                color: i === 1 ? '#222' : '#444',
                                fontWeight: i === 1 ? '500' : '400',
                                lineHeight: i === 1 ? '1.6' : '1.8',
                                marginBottom: i === aboutParagraphs.length - 1 ? '0' : '20px',
                                fontStyle: i === 1 ? 'italic' : 'normal'
                            }} dangerouslySetInnerHTML={{ __html: p }} />
                        ))
                    ) : (
                        <>
                            <p style={{ fontSize: '1.1rem', color: '#444', lineHeight: '1.8', marginBottom: '20px' }}>
                                Hi, I'm <strong>Jaiprakash</strong> — an Electronics & Communication Engineering student who learns by exploring and experimenting.
                            </p>
                            <p style={{ fontSize: '1.15rem', color: '#222', fontWeight: '500', lineHeight: '1.6', marginBottom: '20px', fontStyle: 'italic' }}>
                                I like noticing everyday things and wondering,<br />
                                "Why is it like this? What if it could be different?"
                            </p>
                            <p style={{ fontSize: '1.1rem', color: '#444', lineHeight: '1.8', marginBottom: '20px' }}>
                                Curiosity is what drives me — discovering new possibilities in normal things and seeing them from a fresh angle.
                            </p>
                            <p style={{ fontSize: '1.1rem', color: '#444', lineHeight: '1.8', marginBottom: '0' }}>
                                This portfolio highlights who I am — my skills, achievements, and the experience I gain as I continue to grow and stay open to new ideas.
                            </p>
                        </>
                    )}
                </div>

                <div style={{ textAlign: 'center', marginTop: '60px' }}>
                    <p style={{
                        fontSize: '1.3rem',
                        color: '#333',
                        fontWeight: '600',
                        marginBottom: '25px'
                    }}>
                        {contactPrompt}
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
