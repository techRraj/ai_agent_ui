import { useState, useEffect } from 'react';
import ChatWidget from './ChatWidget';
import './App.css';

/* ==================== ICONS (inline SVG) ==================== */
const IconHome = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 10.5L12 3l9 7.5" />
    <path d="M5 9.5V21h5v-6h4v6h5V9.5" />
  </svg>
);

const IconBuilding = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="3" width="16" height="18" rx="1" />
    <path d="M8 7h1M8 11h1M8 15h1M15 7h1M15 11h1M15 15h1M11 21v-3h2v3" />
  </svg>
);

const IconPaint = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 3l7 7-4 4-7-7 4-4z" />
    <path d="M10 7L3 14v7h7l7-7" />
    <path d="M14 14l-4 4" />
  </svg>
);

const IconHammer = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 3l7 7-3 3-2-2-8 8-2 2-4-4 2-2 8-8-2-2 4-2z" />
  </svg>
);

const IconCheck = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12l4 4L20 5" />
  </svg>
);

const IconPhone = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.37 1.9.72 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.35 1.85.59 2.81.72A2 2 0 0122 16.92z" />
  </svg>
);

const IconMail = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="M22 6l-10 7L2 6" />
  </svg>
);

const IconMapPin = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const IconArrowRight = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const IconChat = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
  </svg>
);

const IconStar = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

/* ==================== DATA ==================== */
const BUSINESS = {
  name: import.meta.env.VITE_BUSINESS_NAME || 'Rajkumar Constructions',
  owner: import.meta.env.VITE_OWNER_NAME || 'Rajkumar Chourasiya',
  city: 'Indore, MP',
  address: '204, Sapphire Trade Centre, Vijay Nagar, Indore, MP 452010',
  phone: '+91 98765 43210',
  email: 'hello@rajkumarconstructs.com',
  hours: 'Mon–Sat · 9:00 AM – 7:00 PM',
  tagline: 'Building Dreams, Crafting Spaces',
  description:
    'Premier construction and interior design firm delivering quality residential and commercial projects across Indore since 2010.',
  mapEmbed:
    'https://www.google.com/maps?q=Vijay+Nagar+Indore+Madhya+Pradesh&output=embed',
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
    Icon: IconHome,
    title: 'Residential Construction',
    desc: 'Custom homes, villas, duplexes and apartments built with precision and lasting quality.',
  },
  {
    Icon: IconBuilding,
    title: 'Commercial Projects',
    desc: 'Offices, showrooms and retail spaces designed for impact and everyday functionality.',
  },
  {
    Icon: IconPaint,
    title: 'Interior Design',
    desc: 'Modern, functional interiors that reflect your personality and lifestyle.',
  },
  {
    Icon: IconHammer,
    title: 'Renovation & Remodeling',
    desc: 'Transform your existing space with expert renovation and structural remodeling.',
  },
];

const WHY_US = [
  { title: 'Quality Materials', desc: 'Only trusted, premium-grade materials for lasting results.' },
  { title: 'On-Time Delivery', desc: 'Projects delivered on schedule — every single time.' },
  { title: 'Transparent Pricing', desc: 'No hidden costs. Clear, itemised quotes from day one.' },
  { title: 'Expert Team', desc: 'Skilled architects, engineers and craftsmen on every project.' },
];

/* Real Indore locations + real architecture photos */
const PROJECTS = [
  {
    title: 'Sunrise Villa',
    location: 'Vijay Nagar, Indore',
    tag: 'Residential',
    image:
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Palasia Plaza',
    location: 'Palasia, Indore',
    tag: 'Commercial',
    image:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Modern 3BHK Interior',
    location: 'Bicholi Mardana, Indore',
    tag: 'Interior',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Heritage Renovation',
    location: 'Old Palasia, Indore',
    tag: 'Renovation',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Skyline Apartments',
    location: 'Super Corridor, Indore',
    tag: 'Residential',
    image:
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Cafe Bloom',
    location: 'AB Road, Indore',
    tag: 'Commercial',
    image:
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80',
  },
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
      'Rajkumar Constructions delivered our dream home ahead of schedule. Quality and communication were outstanding throughout.',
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

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=2000&q=80';

/* ==================== COMPONENTS ==================== */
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
          <span className="logo-mark">
            <IconHome size={20} />
          </span>
          <span>{BUSINESS.name}</span>
        </a>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          {NAV.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <button
            className="btn btn-primary nav-cta"
            onClick={() => {
              setOpen(false);
              onChat();
            }}
          >
            Get Free Quote
          </button>
        </nav>
        <button className="nav-toggle" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? '✕' : '☰'}
        </button>
      </div>
    </header>
  );
}

function Hero({ onChat }) {
  return (
    <section
      className="hero"
      id="top"
      style={{ '--hero-img': `url(${HERO_IMAGE})` }}
    >
      <div className="hero-bg" />
      <div className="hero-inner">
        <div className="hero-badge">
          <span className="badge-dot" />
          Serving Indore since 2010
        </div>
        <h1 className="hero-title">
          <span className="hero-line">Building Dreams,</span>
          <span className="hero-line">Crafting Spaces</span>
        </h1>
        <p className="hero-sub">{BUSINESS.description}</p>
        <div className="hero-ctas">
          <button className="btn btn-accent btn-lg" onClick={onChat}>
            <IconChat size={18} />
            Free Consultation
          </button>
          <a href="#projects" className="btn btn-outline btn-lg">
            View Projects
            <IconArrowRight size={18} />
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
          {SERVICES.map(({ Icon, title, desc }) => (
            <div key={title} className="service-card">
              <div className="service-icon">
                <Icon size={28} />
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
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
              We combine craftsmanship, transparency and care — so your project is a smooth,
              stress-free experience from first meeting to final handover.
            </p>
            <button className="btn btn-accent" onClick={() => window.__openChat?.()}>
              Talk to Us
              <IconArrowRight size={16} />
            </button>
          </div>
          <div className="why-us-list">
            {WHY_US.map((w) => (
              <div key={w.title} className="why-item">
                <div className="why-check">
                  <IconCheck size={18} />
                </div>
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
          <p>A glimpse into spaces we've crafted for our clients across Indore.</p>
        </div>
        <div className="projects-grid">
          {PROJECTS.map((p) => (
            <article key={p.title} className="project-card">
              <div className="project-img">
                <img src={p.image} alt={p.title} loading="lazy" />
                <span className="project-tag">{p.tag}</span>
              </div>
              <div className="project-body">
                <h3>{p.title}</h3>
                <p className="project-loc">
                  <IconMapPin size={14} />
                  {p.location}
                </p>
              </div>
            </article>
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
              {i < PROCESS.length - 1 && (
                <div className="process-arrow">
                  <IconArrowRight size={20} />
                </div>
              )}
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
              <div className="testi-stars">
                {[...Array(5)].map((_, i) => (
                  <IconStar key={i} size={16} />
                ))}
              </div>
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

function Contact({ onChat }) {
  return (
    <section className="section section-soft" id="contact">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Visit Us</span>
          <h2>Let's Build Something Together</h2>
          <p>Drop by our office or start a free consultation online.</p>
        </div>

        <div className="contact-grid">
          <div className="contact-map">
            <iframe
              title="Rajkumar Constructions — Vijay Nagar, Indore"
              src={BUSINESS.mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>

          <div className="contact-card">
            <h3>Get in Touch</h3>
            <ul className="contact-list">
              <li>
                <span className="contact-icon">
                  <IconMapPin size={18} />
                </span>
                <div>
                  <div className="contact-label">Office</div>
                  <div className="contact-value">{BUSINESS.address}</div>
                </div>
              </li>
              <li>
                <span className="contact-icon">
                  <IconPhone size={18} />
                </span>
                <div>
                  <div className="contact-label">Phone</div>
                  <a href={`tel:${BUSINESS.phone.replace(/\s/g, '')}`} className="contact-value">
                    {BUSINESS.phone}
                  </a>
                </div>
              </li>
              <li>
                <span className="contact-icon">
                  <IconMail size={18} />
                </span>
                <div>
                  <div className="contact-label">Email</div>
                  <a href={`mailto:${BUSINESS.email}`} className="contact-value">
                    {BUSINESS.email}
                  </a>
                </div>
              </li>
              <li>
                <span className="contact-icon">
                  <IconCheck size={18} />
                </span>
                <div>
                  <div className="contact-label">Working Hours</div>
                  <div className="contact-value">{BUSINESS.hours}</div>
                </div>
              </li>
            </ul>

            <button className="btn btn-accent btn-block" onClick={onChat}>
              <IconChat size={18} />
              Start Free Consultation
            </button>

            <a
              className="contact-directions"
              href="https://www.google.com/maps/search/?api=1&query=Vijay+Nagar+Indore"
              target="_blank"
              rel="noreferrer"
            >
              Get directions
              <IconArrowRight size={14} />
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
            <span className="logo-mark">
              <IconHome size={20} />
            </span>
            <span>{BUSINESS.name}</span>
          </div>
          <p>{BUSINESS.description}</p>
        </div>
        <div className="footer-col">
          <h4>Services</h4>
          {SERVICES.map((s) => (
            <a key={s.title} href="#services">
              {s.title}
            </a>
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
          <a href={`tel:${BUSINESS.phone.replace(/\s/g, '')}`} className="footer-line">
            <IconPhone size={14} /> {BUSINESS.phone}
          </a>
          <a href={`mailto:${BUSINESS.email}`} className="footer-line">
            <IconMail size={14} /> {BUSINESS.email}
          </a>
          <span className="footer-line">
            <IconMapPin size={14} /> {BUSINESS.address}
          </span>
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

/* ==================== APP ==================== */
export default function App() {
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    window.__openChat = () => setChatOpen(true);
    return () => {
      delete window.__openChat;
    };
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
        <Contact onChat={() => setChatOpen(true)} />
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