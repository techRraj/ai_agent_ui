import { useState, useEffect } from 'react';
import ChatWidget from './ChatWidget';
import './App.css';

const BUSINESS = {
  name: import.meta.env.VITE_BUSINESS_NAME || 'Rajkumar Constructions',
  owner: import.meta.env.VITE_OWNER_NAME || 'Rajkumar Chourasiya',
  city: 'Indore, MP',
  phone: '+91 98765 43210',
  email: 'hello@rajkumarconstructs.com',
  tagline: 'Building Dreams, Crafting Spaces',
  description:
    'Premier construction & interior design firm delivering quality residential and commercial projects across Indore since 2010.',
};

const NAV = [
  { href: '#services', label: 'Services' },
  { href: '#why-us', label: 'Why Us' },
  { href: '#projects', label: 'Projects' },
  { href: '#process', label: 'Process' },
  { href: '#contact', label: 'Contact' },
];

const STATS = [
  { value: '500+', label: 'Projects Delivered' },
  { value: '15+', label: 'Years Experience' },
  { value: '200+', label: 'Happy Clients' },
  { value: '4.9★', label: 'Client Rating' },
];

const SERVICES = [
  {
    icon: '🏠',
    title: 'Residential Construction',
    desc: 'Custom homes, villas, duplexes and apartments built with precision and quality.',
  },
  {
    icon: '🏢',
    title: 'Commercial Projects',
    desc: 'Offices, showrooms and retail spaces designed for impact and functionality.',
  },
  {
    icon: '🎨',
    title: 'Interior Design',
    desc: 'Modern, functional interiors that reflect your personality and lifestyle.',
  },
  {
    icon: '🔨',
    title: 'Renovation & Remodeling',
    desc: 'Transform your existing space with expert renovation and remodeling services.',
  },
];

const WHY_US = [
  { title: 'Quality Materials', desc: 'Only trusted, premium materials for lasting results.' },
  { title: 'On-Time Delivery', desc: 'Projects delivered on schedule, every time.' },
  { title: 'Transparent Pricing', desc: 'No hidden costs. Clear quotes from day one.' },
  { title: 'Expert Team', desc: 'Skilled architects, engineers and craftsmen.' },
];

const PROJECTS = [
  { title: 'Sunrise Villa', location: 'Vijay Nagar, Indore', tag: 'Residential', theme: 'proj-a' },
  { title: 'Palasia Plaza', location: 'Palasia, Indore', tag: 'Commercial', theme: 'proj-b' },
  { title: 'Modern 3BHK Interior', location: 'Bicholi Mardana', tag: 'Interior', theme: 'proj-c' },
  { title: 'Heritage Renovation', location: 'Old Palasia', tag: 'Renovation', theme: 'proj-d' },
  { title: 'Skyline Apartments', location: 'Super Corridor', tag: 'Residential', theme: 'proj-e' },
  { title: 'Cafe Bloom', location: 'AB Road, Indore', tag: 'Commercial', theme: 'proj-f' },
];

const PROCESS = [
  { step: '01', title: 'Consult', desc: 'We listen to your vision, needs and budget.' },
  { step: '02', title: 'Design', desc: 'Detailed plans, 3D views and material selection.' },
  { step: '03', title: 'Build', desc: 'Skilled execution with regular progress updates.' },
  { step: '04', title: 'Handover', desc: 'On-time delivery with post-handover support.' },
];

const TESTIMONIALS = [
  {
    quote:
      'Rajkumar Constructions delivered our dream home ahead of schedule. Quality and communication were outstanding.',
    name: 'Ankit Sharma',
    role: 'Homeowner, Vijay Nagar',
  },
  {
    quote:
      'Our showroom renovation was handled professionally. The team understood our brand and delivered beyond expectations.',
    name: 'Priya Verma',
    role: 'Business Owner, Palasia',
  },
  {
    quote:
      'Transparent pricing and honest guidance from start to finish. Highly recommend for any construction project.',
    name: 'Rohit Mehta',
    role: 'Homeowner, Bicholi',
  },
];

/* ================= COMPONENTS ================= */
function Navbar({ onChat }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = () => setOpen(false);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <header className="nav">
      <div className="nav-inner">
        <a href="#top" className="nav-logo">
          <span className="logo-icon">🏗️</span>
          <span>{BUSINESS.name}</span>
        </a>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          {NAV.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <button className="btn btn-primary nav-cta" onClick={() => { setOpen(false); onChat(); }}>
            Get Free Quote
          </button>
        </nav>
        <button
          className="nav-toggle"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? '✕' : '☰'}
        </button>
      </div>
    </header>
  );
}

function Hero({ onChat }) {
  return (
    <section className="hero" id="top">
      <div className="hero-inner">
        <div className="hero-badge">
          <span className="badge-dot" />
          Serving Indore since 2010
        </div>
        <h1 className="hero-title">
          {BUSINESS.tagline.split(',').map((part, i) => (
            <span key={i} className="hero-line">
              {part.trim()}
              {i === 0 ? ',' : ''}
            </span>
          ))}
        </h1>
        <p className="hero-sub">{BUSINESS.description}</p>
        <div className="hero-ctas">
          <button className="btn btn-accent btn-lg" onClick={onChat}>
            💬 Free Consultation
          </button>
          <a href="#projects" className="btn btn-outline btn-lg">
            View Projects →
          </a>
        </div>
        <div className="hero-stats">
          {STATS.map((s) => (
            <div key={s.label} className="stat">
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section className="section" id="services">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">What We Do</span>
          <h2>End-to-End Construction Services</h2>
          <p>From concept to completion — we handle every stage of your project.</p>
        </div>
        <div className="services-grid">
          {SERVICES.map((s) => (
            <div key={s.title} className="service-card">
              <div className="service-icon">{s.icon}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhyUs() {
  return (
    <section className="section section-dark" id="why-us">
      <div className="container">
        <div className="why-us-grid">
          <div className="why-us-text">
            <span className="eyebrow">Why Choose Us</span>
            <h2>Trusted by 200+ Happy Clients</h2>
            <p>
              We combine craftsmanship, transparency and care — so your project is a
              smooth, stress-free experience from first meeting to final handover.
            </p>
            <button className="btn btn-accent" onClick={() => window.__openChat?.()}>
              Talk to Us →
            </button>
          </div>
          <div className="why-us-list">
            {WHY_US.map((w, i) => (
              <div key={w.title} className="why-item">
                <div className="why-check">✓</div>
                <div>
                  <h4>{w.title}</h4>
                  <p>{w.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Projects() {
  return (
    <section className="section" id="projects">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Our Work</span>
          <h2>Recent Projects</h2>
          <p>A glimpse into spaces we've crafted for our clients.</p>
        </div>
        <div className="projects-grid">
          {PROJECTS.map((p) => (
            <div key={p.title} className="project-card">
              <div className={`project-img ${p.theme}`}>
                <span className="project-tag">{p.tag}</span>
              </div>
              <div className="project-body">
                <h3>{p.title}</h3>
                <p>📍 {p.location}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section className="section section-soft" id="process">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">How It Works</span>
          <h2>Our Simple 4-Step Process</h2>
          <p>Transparent from day one — no surprises, no confusion.</p>
        </div>
        <div className="process-grid">
          {PROCESS.map((p, i) => (
            <div key={p.step} className="process-step">
              <div className="process-num">{p.step}</div>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
              {i < PROCESS.length - 1 && <div className="process-arrow">→</div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Testimonials</span>
          <h2>What Our Clients Say</h2>
        </div>
        <div className="testi-grid">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="testi-card">
              <div className="testi-stars">★★★★★</div>
              <p className="testi-quote">"{t.quote}"</p>
              <div className="testi-author">
                <div className="testi-avatar">{t.name.charAt(0)}</div>
                <div>
                  <div className="testi-name">{t.name}</div>
                  <div className="testi-role">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactCTA({ onChat }) {
  return (
    <section className="section cta-section" id="contact">
      <div className="container">
        <div className="cta-box">
          <h2>Ready to Build Your Dream Project?</h2>
          <p>Get a free consultation today. No obligation, just expert advice.</p>
          <div className="cta-actions">
            <button className="btn btn-accent btn-lg" onClick={onChat}>
              💬 Start Free Consultation
            </button>
            <a href={`tel:${BUSINESS.phone.replace(/\s/g, '')}`} className="btn btn-outline-light btn-lg">
              📞 {BUSINESS.phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="nav-logo">
            <span className="logo-icon">🏗️</span>
            <span>{BUSINESS.name}</span>
          </div>
          <p>{BUSINESS.description}</p>
        </div>
        <div className="footer-col">
          <h4>Services</h4>
          {SERVICES.map((s) => (
            <a key={s.title} href="#services">{s.title}</a>
          ))}
        </div>
        <div className="footer-col">
          <h4>Company</h4>
          <a href="#why-us">About Us</a>
          <a href="#projects">Projects</a>
          <a href="#process">Process</a>
          <a href="#contact">Contact</a>
        </div>
        <div className="footer-col">
          <h4>Get in Touch</h4>
          <a href={`tel:${BUSINESS.phone.replace(/\s/g, '')}`}>📞 {BUSINESS.phone}</a>
          <a href={`mailto:${BUSINESS.email}`}>✉️ {BUSINESS.email}</a>
          <span>📍 {BUSINESS.city}</span>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          © {new Date().getFullYear()} {BUSINESS.name}. All rights reserved. Built by {BUSINESS.owner}.
        </div>
      </div>
    </footer>
  );
}

/* ================= APP ================= */
export default function App() {
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    window.__openChat = () => setChatOpen(true);
    return () => { delete window.__openChat; };
  }, []);

  return (
    <div className="site">
      <Navbar onChat={() => setChatOpen(true)} />
      <main>
        <Hero onChat={() => setChatOpen(true)} />
        <Services />
        <WhyUs />
        <Projects />
        <Process />
        <Testimonials />
        <ContactCTA onChat={() => setChatOpen(true)} />
      </main>
      <Footer />
      <ChatWidget
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        businessName={BUSINESS.name}
      />
    </div>
  );
}