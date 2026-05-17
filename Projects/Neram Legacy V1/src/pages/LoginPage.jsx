import React from "react";
import { Link } from "react-router-dom";
import Logo from "../assets/neramv.svg";

const LoginPage = () => {
  return (
    <div className="login-body-wrapper">
      <div className="glass-login-card">
        <img 
          src={Logo} 
          alt="RMD Neram Logo" 
          style={{ height: '60px', width: 'auto', display: 'block', margin: '0 auto 10px auto' }} 
        />
        <p className="brand-subtitle">Department Portal Access</p>
        <p style={{ margin: '20px 0', opacity: 0.8 }}>
          The portal has been transitioned to a fully offline, high-speed mode.
        </p>
        <Link to="/" className="login-btn" style={{ display: 'block', textDecoration: 'none', textAlign: 'center', lineHeight: '2.5' }}>
          Enter Portal Directly
        </Link>
      </div>
    </div>
  );
};

export default LoginPage;