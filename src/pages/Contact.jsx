import React from 'react';
import './Contact.css';

const Contact = () => {
    return (
        <>
            <div className="title-pill">Get in Touch</div>

            <div className="contact-container">

                <div className="page-header animate-card">
                    <h1>Let's Connect</h1>
                    <p>Open for collaborations, opportunities, or just a chat.</p>
                </div>

                <div className="contact-grid">

                    <div className="glass-card animate-card delay-1">
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <i className="ri-contacts-book-2-fill" style={{ color: '#ff9e18' }}></i> Contact Details
                        </h2>

                        <div className="contact-list">

                            <a href="tel:+919345128797" className="contact-item">
                                <i className="ri-phone-fill item-icon"></i>
                                <span className="item-text">+91 93451 28797</span>
                            </a>

                            <a href="mailto:jaiprakashpartha@gmail.com" className="contact-item">
                                <i className="ri-mail-fill item-icon"></i>
                                <span className="item-text">jaiprakashpartha@gmail.com</span>
                            </a>

                            <a href="https://linkedin.com/in/jaiprakashpartha" target="_blank" rel="noopener noreferrer" className="contact-item">
                                <i className="ri-linkedin-box-fill item-icon"></i>
                                <span className="item-text">linkedin.com/in/jaiprakashpartha</span>
                            </a>

                            <a href="https://github.com/elvanparthasarathy" target="_blank" rel="noopener noreferrer" className="contact-item">
                                <i className="ri-github-fill item-icon"></i>
                                <span className="item-text">github.com/elvanparthasarathy</span>
                            </a>

                            <div className="contact-item" style={{ alignItems: 'flex-start', cursor: 'default' }}>
                                <i className="ri-map-pin-2-fill item-icon" style={{ marginTop: '4px' }}></i>
                                <div>
                                    <span className="item-text">Arani, Tamil Nadu - 632317</span>
                                    <div className="address-text" style={{ fontSize: '0.85rem', opacity: '0.8' }}>(Currently in Chennai)</div>
                                </div>
                            </div>

                        </div>
                    </div>

                    <div className="glass-card cta-card animate-card delay-2">
                        <div>
                            <h2>Thank You!</h2>
                            <p>I am always excited to discuss new projects, creative ideas, or engineering solutions. Feel free to reach out directly.</p>

                            <a href="mailto:jaiprakashpartha@gmail.com" className="cta-button">
                                Write me an Email <i className="ri-arrow-right-up-line"></i>
                            </a>
                        </div>
                    </div>

                </div>
            </div>
        </>
    );
};

export default Contact;
