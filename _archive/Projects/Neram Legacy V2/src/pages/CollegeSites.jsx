import React, { useState } from "react";

const CollegeSites = () => {
  const [activeSite, setActiveSite] = useState(null);

  const links = [
    {
      name: "RMD College Website",
      url: "https://rmd.ac.in/",
      description: "Official RMD college website.",
      icon: "ri-building-4-fill"
    },
    {
      name: "ECE Digital Notes",
      url: "https://rmd.ac.in/dept/ece/notes.html",
      description: "Access the ECE department's digital notes.",
      icon: "ri-book-open-fill"
    },
    {
      name: "RMK Nextgen Student",
      url: "https://nextgen.rmd.ac.in/",
      description: "Nextgen platform for student login and academic tracking.",
      icon: "ri-user-follow-fill"
    },
    {
      name: "RMK Nextgen Faculty",
      url: "https://nextgenfaculty.rmd.ac.in/login.html",
      description: "Faculty login for RMK Nextgen academic management.",
      icon: "ri-team-fill"
    },
    {
      name: "IamNeo",
      url: "https://rmk685.examly.io/login",
      description: "Learning, assessment, and recruitment solutions.",
      icon: "ri-code-box-fill"
    },
    {
      name: "Skill Rack",
      url: "https://www.skillrack.com/faces/ui/profile.xhtml",
      description: "Daily coding challenges and problem-solving tasks.",
      icon: "ri-terminal-box-fill"
    },
    {
      name: "ChatGPT",
      url: "https://chatgpt.com/",
      description: "Access OpenAI's ChatGPT platform for conversational AI.",
      icon: "ri-openai-fill"
    },
    {
      name: "Code Tantra",
      url: "https://rmd.codetantra.com/",
      description: "Platform for classes, assignments, and assessments.",
      icon: "ri-code-s-slash-fill"
    }
  ];

  return (
    <div className="sites-view">
      <div className="sites-container">
        
        <header className="page-header">
          <h1 className="page-title">College Sites & Platforms</h1>
          <p className="page-subtitle">Quick access to essential academic resources</p>
        </header>

        <section className="sites-grid">
          {links.map((site, index) => (
            <a
              key={index}
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setActiveSite(site);
              }}
              className="site-link-card"
            >
              <div className="site-icon">
                <i className={site.icon}></i>
              </div>
              
              <h2 className="site-name">{site.name}</h2>
              <p className="site-description">{site.description}</p>
              
              <div className="arrow-indicator">
                <i className="ri-arrow-right-up-line"></i>
              </div>
            </a>
          ))}
        </section>

      </div>

      {activeSite && (
        <>
          <div 
            className="switcher-backdrop" 
            onClick={() => setActiveSite(null)} 
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 10000,
              background: "rgba(0, 0, 0, 0.4)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              animation: "fadeBackdrop 0.2s ease"
            }}
          />
          <div 
            className="logout-confirm-modal"
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 10001,
              width: "90%",
              maxWidth: "340px",
              background: "var(--bg-modal-solid)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              border: "var(--glass-border)",
              boxShadow: "var(--shadow-dock)",
              borderRadius: "24px",
              padding: "28px 24px",
              textAlign: "center",
              animation: "modalPopIn 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
              color: "var(--text-primary)"
            }}
          >
            <div 
              style={{
                width: "64px",
                height: "64px",
                background: "var(--bg-button-secondary)",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 20px auto",
                color: "var(--accent-primary)",
                fontSize: "30px"
              }}
            >
              <i className={activeSite.icon}></i>
            </div>
            <h3 className="confirm-title" style={{ margin: "0 0 10px 0" }}>Demo Platform</h3>
            <p className="confirm-text" style={{ margin: "0 0 24px 0", fontSize: "14px", lineHeight: "1.5" }}>
              This is a dummy placeholder for <strong>{activeSite.name}</strong>. In the live production portal, this directs to the academic site.
            </p>
            <button 
              className="confirm-btn confirm"
              onClick={() => setActiveSite(null)}
              style={{
                width: "100%",
                background: "var(--accent-primary)"
              }}
            >
              Close Preview
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default CollegeSites;