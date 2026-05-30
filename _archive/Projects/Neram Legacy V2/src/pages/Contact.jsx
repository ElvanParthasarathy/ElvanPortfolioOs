import React, { useState } from "react";
import { FaPhoneAlt, FaEnvelope, FaLinkedin, FaGithub, FaMapMarkerAlt, FaPaperPlane } from "react-icons/fa";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Completely offline dummy simulation
    setTimeout(() => {
      alert("Message Simulated Successfully!\n\nSince this legacy portal operates 100% offline as a time capsule, your message was verified and recorded in your local browser sandbox without any internet connectivity.");
      setFormData({ name: "", mobile: "", email: "", message: "" }); 
      setIsSubmitting(false);
    }, 800);
  };

  return (
    <div className="contact-view">
      
      <div className="page-header">
        <h1 className="page-title">Contact & Complaints</h1>
        <p className="page-subtitle">Reach out for queries, feedback, or grievance redressal.</p>
      </div>

      <div className="contact-container">
        <main className="contact-content">
          
          {/* LEFT SIDE: Profile + Contact Info */}
          <section className="details-section">
            
            <header className="hero-header profile-intro">
              <p className="greeting">Hello, I Am</p>
              <h1 className="name-primary">Jaiprakash Parthasarathy</h1>
              <p className="name-alias">(Also known as: Elvan Parthasarathy)</p>
              
              <a 
                href="https://jaiprakashpartha.vercel.app/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="link-portfolio"
              >
                Visit My Portfolio
              </a>
            </header>
            
            <hr className="divider-line" />

            <h2 className="section-title">Contact Info</h2>

            <div className="details-list">
              <a href="tel:+919345128797" className="detail-item">
                <FaPhoneAlt className="item-icon" />
                <span className="detail-text">+91 93451 28797</span>
              </a>
              <a href="mailto:jaiprakashpartha@gmail.com" className="detail-item">
                <FaEnvelope className="item-icon" />
                <span className="detail-text">jaiprakashpartha@gmail.com</span>
              </a>
              <a href="https://linkedin.com/in/jaiprakashpartha" target="_blank" rel="noreferrer" className="detail-item">
                <FaLinkedin className="item-icon" />
                <span className="detail-text">/in/jaiprakashpartha</span>
              </a>
              <a href="https://github.com/elvanparthasarathy" target="_blank" rel="noreferrer" className="detail-item">
                <FaGithub className="item-icon" />
                <span className="detail-text">/elvanparthasarathy</span>
              </a>
              <div className="detail-item">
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
              Fill out the form below and it will simulate reaching me.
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
      </div>
    </div>
  );
}

export default Contact;