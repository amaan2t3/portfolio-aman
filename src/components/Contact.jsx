import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check } from 'lucide-react';
import { trackContactInitiate, trackSocialClick } from '../utils/analytics';
import { usePortfolio } from '../context/usePortfolio';
import './Contact.css';

const Contact = () => {
  const { data: { profile, contact } } = usePortfolio();
  const [copiedContact, setCopiedContact] = useState('');

  const copyContact = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedContact(label);
      window.setTimeout(() => setCopiedContact(''), 2200);
    } catch (error) {
      console.error(`Could not copy ${label.toLowerCase()}:`, error);
    }
  };

  return (
    <section id="contact" className="contact-section editorial-section">
      <div className="editorial-shell">
        <div className="section-marker"><span>07</span><span>Say hello</span></div>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .6 }} className="contact-close">
          <h2>Let&apos;s build<br /><em>something.</em></h2>
          <p>Have a project, an internship lead, or a particularly good keyboard recommendation? My inbox is open.</p>
          <a className="contact-email-link" href={`mailto:${contact.email}`} onClick={() => trackContactInitiate('Email Link Click')}>{contact.email}</a>
          <span className="contact-whatsapp-label">WhatsApp</span>
          <a className="contact-email-link contact-whatsapp-link" href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer" onClick={() => trackContactInitiate('WhatsApp Link Click')}>{contact.phoneLink}</a>
          <div className="contact-actions">
            <button type="button" className="contact-copy-button" onClick={() => copyContact(contact.email, 'Email')}>{copiedContact === 'Email' ? <Check size={14} /> : <Copy size={14} />}{copiedContact === 'Email' ? 'Email copied.' : 'Copy email'}</button>
            <button type="button" className="contact-copy-button" onClick={() => copyContact(contact.phoneLink, 'WhatsApp')}>{copiedContact === 'WhatsApp' ? <Check size={14} /> : <Copy size={14} />}{copiedContact === 'WhatsApp' ? 'WhatsApp number copied.' : 'Copy WhatsApp number'}</button>
            <span className="contact-location">{contact.location}</span>
          </div>
          <div className="contact-social-row">
            <span>Elsewhere</span>
            <a href={profile.github} target="_blank" rel="noopener noreferrer" onClick={() => trackSocialClick('GitHub Contact')}>GitHub</a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" onClick={() => trackSocialClick('LinkedIn Contact')}>LinkedIn</a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;
