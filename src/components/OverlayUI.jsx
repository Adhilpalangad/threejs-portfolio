import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Mail, FileText, ArrowRight, ArrowLeft, Award, Briefcase, Cpu } from 'lucide-react';
import { useJourney } from '../hooks/useJourney';
import { soundCtrl } from '../utils/SoundController';

const Github = (props) => (
  <svg viewBox="0 0 24 24" width={props.size || 24} height={props.size || 24} stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
  </svg>
);

const Linkedin = (props) => (
  <svg viewBox="0 0 24 24" width={props.size || 24} height={props.size || 24} stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
    <rect x="2" y="9" width="4" height="12"></rect>
    <circle cx="4" cy="4" r="2"></circle>
  </svg>
);


const SECTION_LABELS = [
  'Entrance',
  'About Me',
  'Skills Bookshelf',
  'Project Doors',
  'Experience Wall',
  'Achievements',
  'Contact Corner',
];

const SKILLS_LIST = [
  { name: 'React', level: 95, icon: '/react.png' },
  { name: 'Node.js', level: 85, icon: '/node.png' },
  { name: 'MongoDB', level: 80, icon: '/mongodb.png' },
  { name: 'JavaScript', level: 90, icon: '/javascript.png' },
  { name: 'Python', level: 75, icon: '/python.jpg' },
  { name: 'Power BI', level: 85, icon: null },
  { name: 'Three.js / R3F', level: 88, icon: null },
];

const PROJECTS_LIST = [
  {
    title: 'E-Commerce Platform',
    desc: 'A premium, high-speed online shopping platform featuring fully animated shopping carts, secured Stripe payments, and a fully featured admin inventory panel.',
    tech: ['React', 'Node.js', 'Express', 'MongoDB', 'Stripe API'],
    demo: 'https://github.com',
    github: 'https://github.com',
  },
  {
    title: 'Analytics & Power BI Solutions',
    desc: 'Enterprise-level business dashboards translating complex raw database structures into clean interactive visual charts, using DAX calculations and data pipelines.',
    tech: ['Power BI', 'SQL Server', 'Python', 'DAX', 'Pandas'],
    demo: 'https://github.com',
    github: 'https://github.com',
  },
  {
    title: 'AI & Experimental Systems',
    desc: 'A suite of creative AI integrations, including speech recognition models, procedural assets generation, and WebGL shader animations with neural network hooks.',
    tech: ['React Three Fiber', 'Python', 'TensorFlow', 'OpenAI API', 'GLSL Shaders'],
    demo: 'https://github.com',
    github: 'https://github.com',
  },
];

export default function OverlayUI({ 
  skillsCollected,
  projectsRepaired,
  activeDoor,
  setActiveDoor,
  activeSkill,
  setActiveSkill,
  onCollectSkill,
}) {
  const { currentSection, goToSection } = useJourney();
  const [muted, setMuted] = useState(true);
  const [audioStarted, setAudioStarted] = useState(false);

  // Contact form state
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSoundToggle = () => {
    if (!audioStarted) {
      soundCtrl.init();
      setAudioStarted(true);
      setMuted(false);
    } else {
      const isMuted = soundCtrl.toggleMute();
      setMuted(isMuted);
    }
  };

  const handleEnterWorkspace = () => {
    if (!audioStarted) {
      soundCtrl.init();
      setAudioStarted(true);
      setMuted(false);
    }
    goToSection(1); // enter room
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    soundCtrl.playChime();
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', message: '' });
    }, 3000);
  };

  return (
    <div className={`ui-overlay-container theme-section-${currentSection}`}>
      {/* 1. Header (Branding & Sound Control) */}
      <header className="header-glass">
        <div className="brand-group">
          <span className="brand-logo">ADHIL</span>
          <span className="brand-dot"></span>
          <span className="brand-subtitle">WORKSPACE PORTFOLIO</span>
        </div>
        
        <div className="header-controls">
          <button className="sound-toggle-btn" onClick={handleSoundToggle} aria-label="Toggle Sound">
            {muted ? <VolumeX size={18} /> : <Volume2 className="pulse-icon" size={18} />}
          </button>
        </div>
      </header>

      {/* 2. Sidebar Navigation Indicator */}
      <nav className="sidebar-navigation">
        {SECTION_LABELS.map((label, idx) => (
          <div 
            key={idx} 
            className={`nav-item-wrapper ${currentSection === idx ? 'active' : ''}`}
            onClick={() => goToSection(idx)}
          >
            <span className="nav-item-number">0{idx + 1}</span>
            <div className="nav-item-line"></div>
            <span className="nav-item-label">{label}</span>
          </div>
        ))}
      </nav>

      {/* 3. Section Informational Panel (Only visible if entered) */}
      <AnimatePresence mode="wait">
        {currentSection > 0 && (
          <motion.div 
            key={currentSection}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className={`section-panel theme-section-${currentSection}`}
          >
            {/* Section: About Me */}
            {currentSection === 1 && (
              <>
                <h3 className="section-panel-subtitle">Section 01</h3>
                <h2 className="section-panel-title">About Me</h2>
                <div className="section-panel-content">
                  <p style={{ marginBottom: '16px' }}>
                    Welcome to my personalized workspace. I build web applications, analytics solutions, and interactive experiences.
                  </p>
                  <p style={{ marginBottom: '16px' }}>
                    I design premium software architectures with custom responsive styling, volumetric 3D spaces, and robust database backends.
                  </p>
                  <p>
                    My goal is to translate creative concepts into optimized, scalable code. Explore the workspace using the indicators below or click interactive elements!
                  </p>
                </div>
              </>
            )}

            {/* Section: Skills Bookshelf */}
            {currentSection === 2 && (
              <>
                <h3 className="section-panel-subtitle">Section 02</h3>
                <h2 className="section-panel-title">Skills Bookshelf</h2>
                <div className="section-panel-content">
                  <p style={{ marginBottom: '20px' }}>
                    Hover or click the 3D books on the shelf to examine tech stacks.
                  </p>
                  <div className="skills-grid">
                    {SKILLS_LIST.map((skill) => {
                      const isActive = activeSkill && (skill.name.toLowerCase().includes(activeSkill.toLowerCase()) || activeSkill.toLowerCase().includes(skill.name.toLowerCase()));
                      return (
                        <div 
                          key={skill.name} 
                          className={`skill-row ${isActive ? 'active' : ''}`}
                          onClick={() => {
                            if (onCollectSkill) {
                              onCollectSkill(skill.name);
                            }
                          }}
                        >
                          <div className="skill-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              {skill.icon ? (
                                <img 
                                  src={skill.icon} 
                                  alt={skill.name} 
                                  style={{ width: '20px', height: '20px', objectFit: 'contain', borderRadius: '4px' }} 
                                />
                              ) : (
                                <div style={{ width: '20px', height: '20px', borderRadius: '4px', background: 'var(--accent-primary)', opacity: 0.3 }}></div>
                              )}
                              <span className="skill-name">{skill.name}</span>
                            </div>
                            <span className="skill-level-pct">{skill.level}%</span>
                          </div>
                          <div className="skill-bar-bg">
                            <div 
                              className="skill-bar-fill" 
                              style={{ width: `${skill.level}%`, backgroundColor: isActive ? 'var(--accent-primary)' : '' }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* Section: Project Doors */}
            {currentSection === 3 && (
              <>
                <h3 className="section-panel-subtitle">Section 03</h3>
                <h2 className="section-panel-title">Project Doors</h2>
                <div className="section-panel-content">
                  <p style={{ marginBottom: '16px' }}>
                    Click a project door in the workspace to swing it open and examine.
                  </p>
                  
                  <div className="project-tabs">
                    {PROJECTS_LIST.map((p, idx) => (
                      <button 
                        key={idx}
                        className={`project-tab-btn ${activeDoor === idx ? 'active' : ''}`}
                        onClick={() => {
                          soundCtrl.playRepair();
                          setActiveDoor(idx);
                        }}
                      >
                        Door {idx + 1}
                      </button>
                    ))}
                  </div>

                  {activeDoor !== null ? (
                    <div className="project-card">
                      <div className="project-media-mock">
                        <span>PORTAL VIEW // ACTIVE</span>
                      </div>
                      <h3 style={{ fontSize: '1.25rem', color: '#fff' }}>{PROJECTS_LIST[activeDoor].title}</h3>
                      <p>{PROJECTS_LIST[activeDoor].desc}</p>
                      
                      <div className="tech-tag-container">
                        {PROJECTS_LIST[activeDoor].tech.map((t) => (
                          <span key={t} className="tech-tag">{t}</span>
                        ))}
                      </div>

                      <div className="project-links">
                        <a href={PROJECTS_LIST[activeDoor].demo} target="_blank" rel="noreferrer" className="contact-btn email-btn">Live Demo</a>
                        <a href={PROJECTS_LIST[activeDoor].github} target="_blank" rel="noreferrer" className="contact-btn">GitHub</a>
                      </div>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '36px 0', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '16px' }}>
                      <p style={{ color: 'var(--text-muted)' }}>Select a Door in 3D or click a tab to begin travel.</p>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Section: Experience Wall */}
            {currentSection === 4 && (
              <>
                <h3 className="section-panel-subtitle">Section 04</h3>
                <h2 className="section-panel-title">Experience Wall</h2>
                <div className="section-panel-content">
                  <p style={{ marginBottom: '24px' }}>Hanging cards represent professional milestones. Click cards in 3D to highlight.</p>
                  
                  <div className="timeline-list">
                    <div className="timeline-card-item">
                      <div className="timeline-dot-active"></div>
                      <h4 className="timeline-duration">2024 - PRESENT</h4>
                      <h3 className="timeline-card-title">Software Developer</h3>
                      <h5 className="timeline-card-org">Freelance & Contract Collaborations</h5>
                      <p className="timeline-card-desc">Designing custom React UI wrappers, 3D WebGL scenes, and Node.js REST schemas.</p>
                    </div>

                    <div className="timeline-card-item">
                      <div className="timeline-dot-active"></div>
                      <h4 className="timeline-duration">2024</h4>
                      <h3 className="timeline-card-title">Full Stack Developer Intern</h3>
                      <h5 className="timeline-card-org">Tech Solutions Corp</h5>
                      <p className="timeline-card-desc">Maintained data analytics scripts using Python and built full-stack microservices.</p>
                    </div>

                    <div className="timeline-card-item">
                      <div className="timeline-dot-active"></div>
                      <h4 className="timeline-duration">2020 - 2023</h4>
                      <h3 className="timeline-card-title">B.Tech Computer Science</h3>
                      <h5 className="timeline-card-org">AWH Engineering College</h5>
                      <p className="timeline-card-desc">Core studies in databases, networking algorithms, and web application design.</p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Section: Achievements Area */}
            {currentSection === 5 && (
              <>
                <h3 className="section-panel-subtitle">Section 05</h3>
                <h2 className="section-panel-title">Achievements</h2>
                <div className="section-panel-content">
                  <p style={{ marginBottom: '20px' }}>Digital certificate displays representing hackathons and certifications.</p>
                  
                  <div className="achievements-grid">
                    <div className="achievement-card-glass">
                      <div className="achievement-icon">🏆</div>
                      <div className="achievement-title">Hackathon Award</div>
                      <div className="achievement-org">IEDC Hack</div>
                    </div>
                    <div className="achievement-card-glass">
                      <div className="achievement-icon">🎨</div>
                      <div className="achievement-title">Three.js WebGL</div>
                      <div className="achievement-org">ThreeJS Journey</div>
                    </div>
                    <div className="achievement-card-glass">
                      <div className="achievement-icon">📊</div>
                      <div className="achievement-title">Data Analyst</div>
                      <div className="achievement-org">Microsoft BI</div>
                    </div>
                    <div className="achievement-card-glass">
                      <div className="achievement-icon">🤖</div>
                      <div className="achievement-title">AI Workshop</div>
                      <div className="achievement-org">DeepLearning</div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Section: Contact Corner */}
            {currentSection === 6 && (
              <>
                <h3 className="section-panel-subtitle">Section 06</h3>
                <h2 className="section-panel-title">Contact</h2>
                <div className="section-panel-content">
                  {submitted ? (
                    <div style={{ textAlign: 'center', padding: '40px 0' }}>
                      <h3 style={{ color: 'var(--accent-tertiary)', marginBottom: '12px' }}>Message Sent!</h3>
                      <p>Thank you. Adhil will get back to you shortly.</p>
                    </div>
                  ) : (
                    <form className="contact-form" onSubmit={handleFormSubmit}>
                      <div className="form-group">
                        <label htmlFor="name">Name</label>
                        <input 
                          type="text" 
                          id="name" 
                          required
                          className="form-control"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input 
                          type="email" 
                          id="email" 
                          required
                          className="form-control"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="message">Message</label>
                        <textarea 
                          id="message" 
                          required
                          className="form-control form-control-area"
                          value={formData.message}
                          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        />
                      </div>
                      <button type="submit" className="btn-submit-form">Send Message</button>
                    </form>
                  )}

                  <div className="contact-socials-grid">
                    <a href="https://github.com" target="_blank" rel="noreferrer" className="social-circle-btn">
                      <Github size={18} />
                    </a>
                    <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="social-circle-btn">
                      <Linkedin size={18} />
                    </a>
                    <a href="/resume.pdf" download className="social-circle-btn" style={{ color: 'var(--accent-primary)' }}>
                      <FileText size={18} />
                    </a>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Entry Screen Overlay (Splash) */}
      <AnimatePresence>
        {currentSection === 0 && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.6 }}
            className="intro-splash-card"
          >
            <h3 className="section-panel-subtitle" style={{ fontSize: '0.85rem' }}>3D Interactive Experience</h3>
            <h1 className="brand-logo" style={{ fontSize: '3rem', margin: '12px 0 24px 0' }}>Adhil's Workspace</h1>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.8' }}>
              Step into a high-fidelity 3D developer workspace. Learn about Adhil's skills, explore interactive doors, review timeline logs, and download credentials.
            </p>
            <button className="btn-enter-room" onClick={handleEnterWorkspace}>
              Enter Workspace
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. Bottom Navigation Control Bar */}
      <div className="bottom-controls-bar">
        <button 
          className="btn-story btn-story-nav" 
          disabled={currentSection <= 0}
          onClick={() => goToSection(currentSection - 1)}
          aria-label="Previous Station"
        >
          <ArrowLeft size={18} />
        </button>

        <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', opacity: 0.6 }}>
          STATION {currentSection} / 6
        </span>

        <button 
          className="btn-story btn-story-nav" 
          disabled={currentSection >= 6}
          onClick={() => goToSection(currentSection + 1)}
          aria-label="Next Station"
        >
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
