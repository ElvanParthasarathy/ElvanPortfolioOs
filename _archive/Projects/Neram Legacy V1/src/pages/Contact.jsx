import React, { useState } from "react";
// 1. Import Icons
import { FaPhoneAlt, FaEnvelope, FaLinkedin, FaGithub, FaMapMarkerAlt, FaPaperPlane } from "react-icons/fa";

// 3. Import EmailJS
import emailjs from '@emailjs/browser';

const Contact = ({ user }) => {
  // Form State
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Local storage messages list state
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem("neram_messages");
    return saved ? JSON.parse(saved) : [];
  });

  // Handle Standard Input Change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const serviceID = import.meta.env.VITE_SERVICE_ID;
    const adminTemplateID = import.meta.env.VITE_TEMPLATE_ID;
    const autoReplyTemplateID = import.meta.env.VITE_AUTO_REPLY_ID;
    const publicKey = import.meta.env.VITE_PUBLIC_KEY;

    const templateParams = {
      name: formData.name,
      mobile: formData.mobile,
      email: formData.email,
      message: formData.message,
    };

    try {
      const newMessage = {
        id: Date.now(),
        name: formData.name,
        mobile: formData.mobile,
        email: formData.email,
        message: formData.message,
        timestamp: new Date().toLocaleString(),
      };

      const updated = [newMessage, ...messages];
      setMessages(updated);
      localStorage.setItem("neram_messages", JSON.stringify(updated));

      // Attempt EmailJS only if keys are configured
      if (serviceID && adminTemplateID && autoReplyTemplateID && publicKey) {
        try {
          await emailjs.send(serviceID, adminTemplateID, templateParams, publicKey);
          await emailjs.send(serviceID, autoReplyTemplateID, templateParams, publicKey);
          alert("Message sent successfully! (Sent via EmailJS and saved locally)");
        } catch (emailErr) {
          console.warn("EmailJS failed or skipped in offline mode:", emailErr);
          alert("Message saved locally! (Bypassed EmailJS in offline mode)");
        }
      } else {
        alert("Message saved locally! (Bypassed EmailJS in offline mode)");
      }

      setFormData({ name: "", mobile: "", email: "", message: "" });

    } catch (error) {
      console.error("FAILED...", error);
      alert(`Something went wrong: ${error.message || "Please check your internet connection."}`);
    }

    setIsSubmitting(false);
  };

  const handleClearMessages = () => {
    if (window.confirm("Are you sure you want to clear all received messages?")) {
      setMessages([]);
      localStorage.removeItem("neram_messages");
    }
  };

  const handleDeleteMessage = (id) => {
    const updated = messages.filter(m => m.id !== id);
    setMessages(updated);
    localStorage.setItem("neram_messages", JSON.stringify(updated));
  };

  return (
    <div className="contact-view">

      {/* 👇 NEW PAGE HEADER (Matches College Sites Style) 👇 */}
      <div className="page-header">
        <h1 className="page-title">Contact & Complaints</h1>
        <p className="page-subtitle">Reach out for queries, feedback, or grievance redressal.</p>
      </div>

      <div className="contact-container">
        <main className="contact-content">

          {/* LEFT SIDE: Profile + Contact Info */}
          <section className="details-section">

            {/* Profile Intro (Inside the box as requested previously) */}
            <header className="hero-header profile-intro">
              <p className="greeting">Hello, I Am</p>
              <h1 className="name-primary">Jaiprakash Parthasarathy</h1>
              <p className="name-alias">(Also known as: Elvan Parthasarathy)</p>

              <span className="link-portfolio" style={{ cursor: "default", opacity: 0.7, textDecoration: "none" }}>
                Official Developer Profile
              </span>
            </header>

            <hr className="divider-line" />

            {/* Sub-section Title */}
            <h2 className="section-title">Contact Info</h2>

            <div className="details-list">
              <div className="detail-item" style={{ cursor: "default" }}>
                <FaPhoneAlt className="item-icon" />
                <span className="detail-text">+91 93451 28797</span>
              </div>
              <div className="detail-item" style={{ cursor: "default" }}>
                <FaEnvelope className="item-icon" />
                <span className="detail-text">jaiprakashpartha@gmail.com</span>
              </div>
              <div className="detail-item" style={{ cursor: "default" }}>
                <FaLinkedin className="item-icon" />
                <span className="detail-text">/in/jaiprakashpartha</span>
              </div>
              <div className="detail-item" style={{ cursor: "default" }}>
                <FaGithub className="item-icon" />
                <span className="detail-text">/elvanparthasarathy</span>
              </div>
              <div className="detail-item" style={{ cursor: "default" }}>
                <FaMapMarkerAlt className="item-icon" />
                <div className="location-info">
                  <div className="location-main">Arani, Tamil Nadu - 632317</div>
                  <div className="location-sub">(Currently in Chennai)</div>
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT SIDE: Form */}
          <section className="cta-section">
            <h2 className="section-title">Send a Message</h2>
            <p className="cta-text">
              Fill out the form below and it will reach me directly.
            </p>

            <form onSubmit={handleSubmit} className="contact-form">
              <div className="form-group">
                <input
                  type="text"
                  name="name"
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <input
                  type="tel"
                  name="mobile"
                  placeholder="Mobile Number"
                  value={formData.mobile}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <textarea
                  name="message"
                  placeholder="Your Message / Review / Query"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  className="form-input form-textarea"
                ></textarea>
              </div>

              <button type="submit" className="btn-submit" disabled={isSubmitting}>
                {isSubmitting ? "Sending..." : "Send Message"} <FaPaperPlane />
              </button>
            </form>
          </section>

        </main>

        {/* ADMIN MESSAGES DASHBOARD - PREMIUM ADDITION */}
        {user?.role === "admin" && (
          <section className="admin-messages-section" style={{ marginTop: '3rem', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.75rem' }}>
              <h2 className="section-title" style={{ margin: 0 }}>Received Messages (Admin View)</h2>
              {messages.length > 0 && (
                <button
                  onClick={handleClearMessages}
                  style={{
                    background: 'rgba(229, 62, 62, 0.2)',
                    border: '1px solid rgba(229, 62, 62, 0.4)',
                    color: '#fc8181',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: '500'
                  }}
                >
                  Clear All
                </button>
              )}
            </div>
            {messages.length === 0 ? (
              <p style={{ opacity: 0.6, fontStyle: 'italic', textAlign: 'center', padding: '2.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.1)' }}>
                No messages received yet. Submit messages above to see them appear here instantly!
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    style={{
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.05)',
                      borderRadius: '12px',
                      padding: '1.5rem',
                      position: 'relative'
                    }}
                  >
                    <button
                      onClick={() => handleDeleteMessage(msg.id)}
                      style={{
                        position: 'absolute',
                        top: '1rem',
                        right: '1rem',
                        background: 'none',
                        border: 'none',
                        color: 'rgba(255,255,255,0.4)',
                        cursor: 'pointer',
                        fontSize: '16px'
                      }}
                      title="Delete Message"
                    >
                      ✕
                    </button>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', marginBottom: '1rem', fontSize: '13px' }}>
                      <div><strong style={{ opacity: 0.6 }}>Sender:</strong> {msg.name}</div>
                      <div><strong style={{ opacity: 0.6 }}>Mobile:</strong> {msg.mobile}</div>
                      <div><strong style={{ opacity: 0.6 }}>Email:</strong> {msg.email}</div>
                      <div><strong style={{ opacity: 0.6 }}>Time:</strong> {msg.timestamp}</div>
                    </div>
                    <div style={{ background: 'rgba(0,0,0,0.15)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid #3182ce', fontSize: '13.5px', lineHeight: '1.6' }}>
                      {msg.message}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

      </div>
    </div>
  );
};

export default Contact;