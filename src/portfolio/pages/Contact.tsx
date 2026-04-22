import React from 'react';
import {
    IconContacts, IconPhone, IconMail,
    IconLinkedin, IconGithub, IconMapPin,
    IconArrowUpRight
} from '../icons';

const Contact: React.FC = () => {
    return (
        <div className="contact-page">
            <div className="page-header">
                <h1>Let's Connect</h1>
                <p>Open for collaborations, opportunities, or just a chat.</p>
            </div>

            <div className="content-section">
                <div className="contact-grid">

                    <div className="glass-card">
                        <h2 className="section-title">{IconContacts} Contact Details</h2>
                        <div className="contact-list">
                            <a href="tel:+919345128797" className="contact-item">
                                <span className="item-icon">{IconPhone}</span>
                                <span className="item-text">+91 93451 28797</span>
                            </a>
                            <a href="mailto:jaiprakashpartha@gmail.com" className="contact-item">
                                <span className="item-icon">{IconMail}</span>
                                <span className="item-text">jaiprakashpartha@gmail.com</span>
                            </a>
                            <a href="https://linkedin.com/in/jaiprakashpartha" target="_blank" rel="noopener noreferrer" className="contact-item">
                                <span className="item-icon">{IconLinkedin}</span>
                                <span className="item-text">linkedin.com/in/jaiprakashpartha</span>
                            </a>
                            <a href="https://github.com/elvanparthasarathy" target="_blank" rel="noopener noreferrer" className="contact-item">
                                <span className="item-icon">{IconGithub}</span>
                                <span className="item-text">github.com/elvanparthasarathy</span>
                            </a>
                            <div className="contact-item" style={{ alignItems: 'flex-start', cursor: 'default' }}>
                                <span className="item-icon" style={{ marginTop: '4px' }}>{IconMapPin}</span>
                                <div>
                                    <span className="item-text">Arani, Tamil Nadu - 632317</span>
                                    <div className="address-text">(Currently in Chennai)</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card cta-card">
                        <div>
                            <h2>Thank You!</h2>
                            <p>I am always excited to discuss new projects, creative ideas, or engineering solutions. Feel free to reach out directly.</p>
                            <a href="mailto:jaiprakashpartha@gmail.com" className="cta-button">
                                {"Write me an Email "}{IconArrowUpRight}
                            </a>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Contact;
