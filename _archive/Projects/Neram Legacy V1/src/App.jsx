import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

// Styles
import "./App.css"; 
import "./mobile.css"; 
import "./mobileapp.css"; 

// Offline Data from new.json
import newData from "../new.json";
 

// Data & Components
import Navbar from "./components/Navbar";
import MobileNavbar from "./components/MobileNavbar";
import Footer from "./components/Footer";
import Home from "./pages/Home"; 
import Schedule from "./pages/Schedule";
import Calendar from "./pages/Calendar";
import CollegeSites from "./pages/CollegeSites";
import Contact from "./pages/Contact";

// A small wrapper component to access Router hooks like useLocation
function AppContent({ user, isAdminUser, liveData, generalUpdate, isMobile, handleProfileUpdate, updateLiveData, updateGeneralUpdate }) {
  const navigate = useNavigate();
  const location = useLocation();

  // [CRITICAL] Back-Button Interceptor for Mobile
  useEffect(() => {
    if (!isMobile || !user) return;

    // 1. History Guard: If the user lands on a sub-page directly (History stack = 1),
    // we inject Home into the history so 'Back' has somewhere to go.
    if (location.pathname !== "/" && window.history.length === 1) {
      window.history.replaceState(null, '', '/'); // Put home at the bottom
      window.history.pushState(null, '', location.pathname); // Put sub-page on top
    }

    const handleBackButton = () => {
      // If the user is on a sub-page and hits back, 
      // we manually ensure they go to Home instead of exiting the site immediately.
      if (location.pathname !== "/") {
        navigate("/", { replace: true });
      }
    };

    // Listen for the browser back button
    window.addEventListener("popstate", handleBackButton);
    
    return () => window.removeEventListener("popstate", handleBackButton);
  }, [location.pathname, isMobile, user, navigate]);

  return (
    <div id="app-shell" className={isMobile ? "mobile-mode-active" : "desktop-mode-active"}>
      <MobileNavbar user={user} onProfileUpdate={handleProfileUpdate} />
      <div className="sidebar">
        <Navbar user={user} isAdmin={isAdminUser} onProfileUpdate={handleProfileUpdate} />
      </div>
      <main id="main-viewport">
        <div className="main-content-area">
          <Routes>
            <Route path="/" element={<Home user={user} isAdmin={isAdminUser} liveData={liveData} generalUpdate={generalUpdate} updateLiveData={updateLiveData} updateGeneralUpdate={updateGeneralUpdate} />} />
            <Route path="/schedule" element={<Schedule />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/college-sites" element={<CollegeSites />} />
            <Route path="/contact" element={<Contact user={user} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <Footer />
      </main>
    </div>
  );
}

function App() {
  const defaultUser = {
    uid: "o9zVO06rkgOK5XSw8MIIYxGnJpt2",
    displayName: "Jaiprakash Parthasarathy",
    email: "23104055@rmd.ac.in",
    role: "admin",
    photoURL: "https://lh3.googleusercontent.com/a/ACg8ocIrS5jnkwgLoH1_c-iEXLtEP00nWEFTHzpOZINHrtivuCqlwjxT=s96-c"
  };

  const [user, setUser] = useState(defaultUser);

  const [liveData, setLiveData] = useState(() => {
    const saved = localStorage.getItem("neram_live_data");
    const parsedSaved = saved ? JSON.parse(saved) : {};

    const defaultLiveData = {};
    const eceAUpdates = newData?.updates?.["2023-2027"]?.["ECE"]?.["A"] || {};

    if (eceAUpdates.live_daily) {
      Object.entries(eceAUpdates.live_daily).forEach(([dateStr, val]) => {
        if (val && val.note) {
          defaultLiveData[dateStr] = {
            note: val.note,
            author: val.author || ""
          };
        }
      });
    }

    if (eceAUpdates.daily_update) {
      Object.entries(eceAUpdates.daily_update).forEach(([dateStr, val]) => {
        if (val && val.note) {
          defaultLiveData[dateStr] = {
            note: val.note,
            author: val.author || ""
          };
        }
      });
    }

    return {
      ...defaultLiveData,
      ...parsedSaved
    };
  });

  const [generalUpdate, setGeneralUpdate] = useState(() => {
    const saved = localStorage.getItem("neram_general_update");
    if (saved) return saved;

    const eceAUpdates = newData?.updates?.["2023-2027"]?.["ECE"]?.["A"] || {};
    return eceAUpdates.general_text || "Welcome to the offline RMD NERAM Portal! You can now manage updates locally.";
  });

  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  const isAdminUser = user ? user.role === "admin" : false;

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleProfileUpdate = (updatedUser) => {
    // Profile is locked - updates disabled.
  };

  const updateLiveData = (dateStr, newNote) => {
    // Dummy updates - do not modify state
  };

  const updateGeneralUpdate = (newText) => {
    // Dummy updates - do not modify state
  };

  return (
    <BrowserRouter>
      <AppContent 
        user={user} 
        isAdminUser={isAdminUser} 
        liveData={liveData} 
        generalUpdate={generalUpdate} 
        isMobile={isMobile} 
        handleProfileUpdate={handleProfileUpdate}
        updateLiveData={updateLiveData}
        updateGeneralUpdate={updateGeneralUpdate}
      />
    </BrowserRouter>
  );
}

export default App;