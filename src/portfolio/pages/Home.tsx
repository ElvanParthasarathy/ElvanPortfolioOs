import React from 'react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { IconArrowDown } from '../icons';

const getStyleForScript = (text: string): React.CSSProperties => {
    const orangeStyle: React.CSSProperties = { color: 'var(--portfolio-accent, #088370)', fontWeight: '700' };
    // Malayalam
    if (/[\u0D00-\u0D7F]/.test(text)) return { ...orangeStyle, fontFamily: '"Google Sans", sans-serif' };
    // Tamil
    if (/[\u0B80-\u0BFF]/.test(text)) return { ...orangeStyle, fontFamily: '"Google Sans", sans-serif' };
    // Japanese
    if (/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(text)) return { ...orangeStyle, fontFamily: "'Noto Sans JP', sans-serif" };
    // English
    if (/[a-zA-Z]/.test(text)) return orangeStyle;
    return { color: '#555', fontWeight: '400' };
};

const renderMixedGreeting = (text: string) => {
    const parts = text.split(/(\s+|·|&|\|)/);
    return parts.map((part, index) => (
        <span key={index} style={getStyleForScript(part)}>{part}</span>
    ));
};

const Home: React.FC = () => {
    const { data, loading } = usePortfolioData('home');

    if (loading) {
        return (
            <section className="hero-container">
                <div className="hero-greeting">
                    <span>Loading...</span>
                </div>
            </section>
        );
    }

    const d = data || {};
    let greetings: string[] = d.greetings || [d.greetingTamil || 'வணக்கம்! · Welcome!'];
    greetings = greetings.map((g: any) => typeof g === 'object' ? g.text : g);
    const name: string = d.name || 'Jaiprakash Parthasarathy';
    const alias: string = d.alias || '(also known as Elvan Parthasarathy)';
    const tagline: string = d.tagline || 'Every idea begins with a simple question — why not?';
    const aboutTitle: string = d.aboutTitle || 'Who I Am';
    const aboutParagraphs: string[] = d.aboutParagraphs || [];
    const contactPrompt: string = d.contactPrompt || 'Want to talk, collaborate, or just say hi? 👇';

    return (
        <div className="home-page">
            <section className="hero-container">
                <div className="hero-greeting">
                    {greetings.map((g, i) => (
                        <React.Fragment key={i}>
                            {i > 0 && <span style={{ color: '#555', fontWeight: '400' }}>&amp;</span>}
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
 
                <h2 className="hero-alias">{alias}</h2>
                <p className="hero-tagline">{tagline}</p>

                <div className="scroll-indicator">
                    <p>Scroll Down</p>
                    {IconArrowDown}
                </div>
            </section>
 
            <div className="content-section">
                <div className="glass-card dynamic-card">
                    <h2 className="about-card-title">
                        {aboutTitle}
                    </h2>
                    {aboutParagraphs.length > 0 ? (
                        aboutParagraphs.map((p, i) => (
                            <p key={i} className={`about-para ${i === 1 ? 'about-para-highlight' : ''}`} dangerouslySetInnerHTML={{ __html: p }} />
                        ))
                    ) : (
                        <>
                            <p className="about-para">
                                Hi, I'm <strong>Jaiprakash</strong> — an Electronics & Communication Engineering student who learns by exploring and experimenting.
                            </p>
                            <p className="about-para about-para-highlight">
                                I like noticing everyday things and wondering,<br />
                                "Why is it like this? What if it could be different?"
                            </p>
                            <p className="about-para">
                                Curiosity is what drives me — discovering new possibilities in normal things and seeing them from a fresh angle.
                            </p>
                            <p className="about-para" style={{ marginBottom: 0 }}>
                                This portfolio highlights who I am — my skills, achievements, and the experience I gain as I continue to grow and stay open to new ideas.
                            </p>
                        </>
                    )}
                </div>
 
                <div className="home-cta-section">
                    <p className="home-cta-prompt">
                        {contactPrompt}
                    </p>
                    <button onClick={() => window.location.hash = '#contact'} className="cta-button">
                        Contact Me
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Home;
