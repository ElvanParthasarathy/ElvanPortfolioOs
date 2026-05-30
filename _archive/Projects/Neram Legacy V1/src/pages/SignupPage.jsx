import React from "react";
import { Link } from "react-router-dom";
import Logo from "../assets/neramv.svg";

const SignupPage = () => {
  return (
    <div className="signup-body-wrapper">
      <div className="glass-signup-card">
        <img 
          src={Logo} 
          alt="RMD Neram Logo" 
          style={{ height: '60px', width: 'auto', display: 'block', margin: '0 auto 10px auto' }} 
        />
        <p className="brand-subtitle">Create Student Account</p>
        <p style={{ margin: '20px 0', opacity: 0.8 }}>
          Registration has been bypassed as the portal runs fully offline.
        </p>
        <Link to="/" className="signup-btn" style={{ display: 'block', textDecoration: 'none', textAlign: 'center', lineHeight: '2.5' }}>
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default SignupPage;