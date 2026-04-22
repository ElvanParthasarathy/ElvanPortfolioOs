import React, { useEffect, useState } from 'react';
import Home from './pages/Home';
import About from './pages/About';
import Skills from './pages/Skills';
import Experience from './pages/Experience';
import Contact from './pages/Contact';

// Import all the portfolio page CSS
import './styles/navbar.css';
import './styles/theme.css';
import './styles/embedded.css';

import { 
  RiHomeSmile2Line, 
  RiUserSmileLine, 
  RiToolsLine, 
  RiBriefcase4Line,
  RiChatSmile2Fill
} from 'react-icons/ri';

type PortfolioPage = 'home' | 'about' | 'skills' | 'experience' | 'contact';

interface PortfolioAppProps {
  /** When true, uses its own scroll container instead of the window */
  embedded?: boolean;
}

const PortfolioApp: React.FC<PortfolioAppProps> = ({ embedded = false }) => {
  const [currentPage, setCurrentPage] = useState<PortfolioPage>('home');
  const [scrolled, setScrolled] = useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  // Handle scroll for navbar styling
  useEffect(() => {
    const target = embedded ? scrollRef.current : window;
    if (!target) return;

    const handleScroll = () => {
      const scrollTop = embedded
        ? (scrollRef.current?.scrollTop ?? 0)
        : window.scrollY;
      setScrolled(scrollTop > 10);
    };

    target.addEventListener('scroll', handleScroll);
    return () => target.removeEventListener('scroll', handleScroll);
  }, [embedded]);

  // Scroll to top on page change
  useEffect(() => {
    if (embedded && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    } else {
      window.scrollTo(0, 0);
    }
  }, [currentPage, embedded]);

  const navItems: { id: PortfolioPage; label: string; icon: React.ElementType }[] = [
    { id: 'home', label: 'Home', icon: RiHomeSmile2Line },
    { id: 'about', label: 'About', icon: RiUserSmileLine },
    { id: 'skills', label: 'Skills', icon: RiToolsLine },
    { id: 'experience', label: 'Experience', icon: RiBriefcase4Line },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'home': return <Home />;
      case 'about': return <About />;
      case 'skills': return <Skills />;
      case 'experience': return <Experience />;
      case 'contact': return <Contact />;
      default: return <Home />;
    }
  };

  const navBar = (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-content">
        <div className="nav-elements">
          <button className="logo-pill" onClick={() => setCurrentPage('home')}>
            <img src="/assets/icons/jai.svg" alt="Jai Logo" className="nav-logo" />
          </button>

          <div className="nav-links">
            <div className="nav-indicator"></div>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
                  onClick={() => setCurrentPage(item.id)}
                >
                  <Icon className="nav-icon" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            className={`cta-pill ${currentPage === 'contact' ? 'active' : ''}`}
            onClick={() => setCurrentPage('contact')}
          >
            <RiChatSmile2Fill className="nav-icon" />
            <span>Contact</span>
          </button>
        </div>
      </div>
    </nav>
  );

  const footer = (
    <footer className="global-footer">
      <p>Made with passion & curiosity</p>
      <p>&copy; 2026 — Elvan Parthasarathy</p>
    </footer>
  );

  // EMBEDDED MODE:
  // Uses data-pf-embed attribute for CSS isolation (no class name conflicts)
  // navbar above scroll container, page content inside [data-pf-page] wrapper
  if (embedded) {
    return (
      <div
        className="portfolio-app-root"
        data-pf-embed=""
      >
        {navBar}
        <div ref={scrollRef} data-pf-scroll="" id="content">
          <div data-pf-page="">
            {renderPage()}
            {footer}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="portfolio-app-root" style={{ width: '100vw', minHeight: '100vh' }}>
      {navBar}

      <div ref={scrollRef} id="content">
        {renderPage()}
      </div>

      {footer}
    </div>
  );
};

export default PortfolioApp;
