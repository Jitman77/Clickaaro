import { useState, useEffect, useRef } from 'react';
import Matter from 'matter-js';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

const getToken = () => {
  try {
    return localStorage.getItem('token') || '';
  } catch {
    return '';
  }
};

const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const NeonLoader = ({ variant = 'dot' }) =>
  variant === 'bar' ? (
    <span className="neon-loader neon-loader-bar" aria-hidden="true"><span /></span>
  ) : (
    <span className="neon-loader neon-loader-dot" aria-hidden="true" />
  );

const ScrollProgressBar = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  return (
    <div className="scroll-progress-track" aria-hidden="true">
      <div className="scroll-progress-fill" style={{ transform: `scaleX(${progress / 100})` }} />
    </div>
  );
};

const AnimatedCounter = ({ end, suffix, decimals = 0, className = '' }) => {
  const ref = useRef(null);
  const hasRun = useRef(false);
  const [display, setDisplay] = useState(() =>
    decimals > 0 ? `0.${'0'.repeat(decimals)}${suffix}` : `0${suffix}`
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const formatValue = (val) =>
      decimals > 0 ? `${val.toFixed(decimals)}${suffix}` : `${Math.round(val)}${suffix}`;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(formatValue(end));
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasRun.current) return;
        hasRun.current = true;

        const duration = 1800;
        let startTime = null;

        const tick = (timestamp) => {
          if (!startTime) startTime = timestamp;
          const progress = Math.min((timestamp - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(formatValue(end * eased));
          if (progress < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [end, suffix, decimals]);

  return (
    <div ref={ref} className={`result-value ${className}`}>
      {display}
    </div>
  );
};

const PORTFOLIO_ITEMS = [
  {
    id: 'real-estate',
    image: '/assets/portfolio_real_estate.png',
    alt: 'NexGen Real Estate case study: AI-driven property valuation and SEO dominance project',
    title: 'NexGen Real Estate',
    description: 'AI-driven property valuation & SEO dominance.',
    tag: 'Web Design & SEO',
    placeholder: false,
  },
  {
    id: 'fashion',
    image: '/assets/portfolio_fashion.png',
    alt: 'Aero Fashion case study: cross-platform PPC campaign achieving 7.8x return on ad spend',
    title: 'Aero Fashion',
    description: 'Cross-platform PPC campaign resulting in 7.8x ROAS.',
    tag: 'Paid Ads',
    placeholder: false,
  },
  {
    id: 'technova',
    image: null,
    alt: '',
    title: 'TechNova Branding',
    description: 'Future-proof social identity & brand strategy.',
    tag: 'Branding',
    placeholder: true,
  },
];

const Navbar = ({ onLoginClick, user, onLogout }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const firstLinkRef = useRef(null);
  const menuToggleRef = useRef(null);
  const navLinksRef = useRef(null);

  useEffect(() => {
    if (isMenuOpen && firstLinkRef.current && window.innerWidth <= 992) {
      firstLinkRef.current.focus();
    }
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
        menuToggleRef.current?.focus();
        return;
      }
      if (e.key === 'Tab' && navLinksRef.current && window.innerWidth <= 992) {
        const focusable = navLinksRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const handleMenuKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleMenu();
    }
  };

  return (
    <nav className={`navbar ${isMenuOpen ? 'menu-open' : ''}`} aria-label="Main navigation">
      <a href="#hero" className="logo" onClick={() => { setIsMenuOpen(false); }} style={{ textDecoration: 'none' }}>
        <img src="/assets/logo.png" alt="Clickaaro Digital Marketing Agency logo" className="nav-logo" />
        Clickaaro
      </a>
      
      <div id="main-nav-links" className={`nav-links ${isMenuOpen ? 'active' : ''}`} role="menu" ref={navLinksRef}>
        <a href="#hero" onClick={() => setIsMenuOpen(false)} role="menuitem" ref={firstLinkRef} tabIndex={isMenuOpen || window.innerWidth > 992 ? 0 : -1}>Home</a>
        <a href="#services" onClick={() => setIsMenuOpen(false)} role="menuitem" tabIndex={isMenuOpen || window.innerWidth > 992 ? 0 : -1}>Services</a>
        <a href="#results" onClick={() => setIsMenuOpen(false)} role="menuitem" tabIndex={isMenuOpen || window.innerWidth > 992 ? 0 : -1}>Results</a>
        <a href="#portfolio" onClick={() => setIsMenuOpen(false)} role="menuitem" tabIndex={isMenuOpen || window.innerWidth > 992 ? 0 : -1}>Portfolio</a>
        <a href="#about" onClick={() => setIsMenuOpen(false)} role="menuitem" tabIndex={isMenuOpen || window.innerWidth > 992 ? 0 : -1}>About</a>
        {user ? (
          <>
            <span className="user-greeting">Hi, {user.name}</span>
            <a href="#" className="btn-outline" onClick={(e) => { e.preventDefault(); onLogout(); setIsMenuOpen(false); }} role="menuitem" tabIndex={isMenuOpen || window.innerWidth > 992 ? 0 : -1}>Logout</a>
          </>
        ) : (
          <>
            <a href="#contact-details" className="btn-outline contact-btn" onClick={() => setIsMenuOpen(false)} role="menuitem" tabIndex={isMenuOpen || window.innerWidth > 992 ? 0 : -1}>Contact Us</a>
            <a href="#" className="login-link" onClick={(e) => { e.preventDefault(); onLoginClick(); setIsMenuOpen(false); }} role="menuitem" tabIndex={isMenuOpen || window.innerWidth > 992 ? 0 : -1}>Login</a>
          </>
        )}
      </div>

      <button
        type="button"
        className="menu-toggle"
        onClick={toggleMenu}
        onKeyDown={handleMenuKeyDown}
        ref={menuToggleRef}
        aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={isMenuOpen}
        aria-controls="main-nav-links"
      >
        <div className="bar"></div>
        <div className="bar"></div>
        <div className="bar"></div>
      </button>
    </nav>
  );
};

const LoginModal = ({ isOpen, onClose, onLogin }) => {
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const modalRef = useRef(null);
  const previouslyFocusedRef = useRef(null);
  const firstFocusableRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setName('');
      setEmail('');
      setPassword('');
      setFieldErrors({});
      setFormError('');
      setIsLoading(false);
    }
  }, [isOpen]);

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  useEffect(() => {
    if (!isOpen) return;

    previouslyFocusedRef.current = document.activeElement;

    const timer = setTimeout(() => {
      if (firstFocusableRef.current) {
        firstFocusableRef.current.focus();
      } else if (closeBtnRef.current) {
        closeBtnRef.current.focus();
      }
    }, 50);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
      if (previouslyFocusedRef.current && previouslyFocusedRef.current.focus) {
        previouslyFocusedRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isGmailAddress = (value) => {
    const v = String(value || '').trim();
    return /^[^\s@]+@gmail\.com$/i.test(v);
  };

  const getPasswordStrength = (pwd) => {
    const p = String(pwd || '');
    const hasLower = /[a-z]/.test(p);
    const hasUpper = /[A-Z]/.test(p);
    const hasDigit = /\d/.test(p);
    const hasSpecial = /[^A-Za-z0-9]/.test(p);
    const isLongEnough = p.length >= 8;
    const score = [isLongEnough, hasLower, hasUpper, hasDigit, hasSpecial].filter(Boolean).length;

    if (score <= 2) return { label: 'Weak', score };
    if (score <= 4) return { label: 'Medium', score };
    return { label: 'Strong', score };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError('');

    const normalizedEmail = email.trim().toLowerCase();
    const errors = {};

    if (isSignup && !name.trim()) {
      errors.name = 'Enter your full name.';
    }

    if (!normalizedEmail) {
      errors.email = 'Enter your email address.';
    } else if (!isGmailAddress(normalizedEmail)) {
      errors.email = 'Enter a valid Gmail address (example@gmail.com).';
    }

    if (!password) {
      errors.password = 'Enter your password.';
    } else if (isSignup && getPasswordStrength(password).score < 5) {
      errors.password = 'Use 8+ characters with uppercase, lowercase, a number, and a special character.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = isSignup ? '/auth/signup' : '/auth/login';
      const payload = isSignup
        ? { name: name.trim(), email: normalizedEmail, password }
        : { email: normalizedEmail, password };

      const { data } = await apiClient.post(endpoint, payload);

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify({
        _id: data._id,
        name: data.name,
        email: data.email,
        isAdmin: data.isAdmin,
      }));

      setIsLoading(false);
      onLogin({ name: data.name, isAdmin: data.isAdmin });
      onClose();
      if (data.isAdmin) {
        window.location.hash = '#admin/requests';
      }
    } catch (error) {
      setIsLoading(false);
      const msg = error?.response?.data?.message || error.message || 'Something went wrong. Please try again.';
      if (/email|gmail|user/i.test(msg)) {
        setFieldErrors({ email: msg });
      } else if (/password/i.test(msg)) {
        setFieldErrors({ password: msg });
      } else {
        setFormError(msg);
      }
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      aria-describedby="login-modal-desc"
    >
      <div className="login-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          ref={closeBtnRef}
          aria-label="Close login dialog"
        >&times;</button>
        <h2 id="login-modal-title">
          {isSignup ? 'Create Account' : 'Welcome'} <span className="neon-text">{isSignup ? 'Now' : 'Explorer'}</span>
        </h2>
        <p id="login-modal-desc">{isSignup ? 'Join the marketing revolution' : 'Launch your marketing dashboard'}</p>
        <form className="login-form" onSubmit={handleSubmit} noValidate>
          {isSignup && (
            <div className={`input-field ${fieldErrors.name ? 'has-error' : ''}`}>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => { setName(e.target.value); clearFieldError('name'); }}
                ref={firstFocusableRef}
                aria-invalid={!!fieldErrors.name}
                aria-describedby={fieldErrors.name ? 'login-name-error' : undefined}
                required
              />
              {fieldErrors.name && <p className="field-error" id="login-name-error" role="alert">{fieldErrors.name}</p>}
            </div>
          )}
          <div className={`input-field ${fieldErrors.email ? 'has-error' : ''}`}>
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => { setEmail(e.target.value.replace(/\s+/g, '').toLowerCase()); clearFieldError('email'); }}
              ref={!isSignup ? firstFocusableRef : undefined}
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
              required
            />
            {fieldErrors.email && <p className="field-error" id="login-email-error" role="alert">{fieldErrors.email}</p>}
          </div>
          <div className={`input-field ${fieldErrors.password ? 'has-error' : ''}`}>
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => { setPassword(e.target.value); clearFieldError('password'); }}
              minLength={isSignup ? 8 : undefined}
              aria-invalid={!!fieldErrors.password}
              aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
              required 
            />
            {fieldErrors.password && <p className="field-error" id="login-password-error" role="alert">{fieldErrors.password}</p>}
          </div>
          {isSignup && (
            <div className="password-strength">
              <div className={`strength-badge ${getPasswordStrength(password).label.toLowerCase()}`}>
                Password strength: {getPasswordStrength(password).label}
              </div>
              <div className="password-rules">
                <span>8+ characters</span>
                <span>Uppercase</span>
                <span>Lowercase</span>
                <span>Number</span>
                <span>Special</span>
              </div>
            </div>
          )}
          {formError && (
            <div className="auth-message error" role="alert">
              {formError}
            </div>
          )}
          <button type="submit" className="btn-primary neon-glow" disabled={isLoading}>
            {isLoading ? <NeonLoader /> : (isSignup ? 'Create Account' : 'Launch Account')}
          </button>
        </form>
        <div className="form-footer">
          <p>
            {isSignup ? 'Already have an account?' : 'New to the galaxy?'} 
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setIsSignup(!isSignup);
                setFieldErrors({});
                setFormError('');
                setPassword('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIsSignup(!isSignup);
                  setFieldErrors({});
                  setFormError('');
                  setPassword('');
                }
              }}
            >
              {isSignup ? ' Sign In' : ' Create Account'}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

const Hero = () => {
  const containerRef = useRef(null);
  const engineRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const domElements = container.querySelectorAll('.physics-element');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth <= 768;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

    if (prefersReducedMotion) {
      domElements.forEach((el) => {
        el.classList.add('loaded', 'physics-static');
      });
      return;
    }

    const width = container.clientWidth;
    const height = container.clientHeight;

    const { Engine, Runner, Bodies, World, Events } = Matter;

    const engine = Engine.create();
    engine.world.gravity.y = 0;
    engine.world.gravity.x = 0;
    engineRef.current = engine;

    const wallOptions = { isStatic: true, restitution: 0.8, friction: 0 };
    const ground = Bodies.rectangle(width / 2, height + 100, width * 2, 100, wallOptions);
    const ceiling = Bodies.rectangle(width / 2, -100, width * 2, 100, wallOptions);
    const leftWall = Bodies.rectangle(-100, height / 2, 100, height * 2, wallOptions);
    const rightWall = Bodies.rectangle(width + 100, height / 2, 100, height * 2, wallOptions);
    World.add(engine.world, [ground, ceiling, leftWall, rightWall]);

    const bodiesMap = new Map();
    const useLitePhysics = isMobile || isCoarsePointer;
    const randomForceChance = useLitePhysics ? 0.005 : 0.02;

    domElements.forEach((el, index) => {
      el.style.left = '0px';
      el.style.top = '0px';
      
      const rect = el.getBoundingClientRect();
      const elWidth = rect.width;
      const elHeight = rect.height;
      const type = el.getAttribute('data-type');
      
      const radius = Math.min(width, height) / (useLitePhysics ? 5 : 3);
      const angleSpan = (Math.PI * 2) / domElements.length;
      
      let x = width / 2 + Math.cos(angleSpan * index) * radius * (Math.random() * 0.5 + 0.5);
      let y = height / 2 + Math.sin(angleSpan * index) * radius * (Math.random() * 0.5 + 0.5);

      const padding = useLitePhysics ? 30 : 100;
      x = Math.max(elWidth/2 + padding, Math.min(width - elWidth/2 - padding, x));
      y = Math.max(elHeight/2 + padding, Math.min(height - elHeight/2 - padding, y));

      const commonOptions = {
        frictionAir: useLitePhysics ? 0.03 : 0.015,
        restitution: useLitePhysics ? 0.5 : 0.7,
        density: type === 'circle' ? 0.001 : 0.003
      };

      let body = type === 'circle' 
        ? Bodies.circle(x, y, elWidth / 2, commonOptions)
        : Bodies.rectangle(x, y, elWidth, elHeight, { ...commonOptions, chamfer: { radius: 10 } });
      
      Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * (useLitePhysics ? 0.01 : 0.02));
      Matter.Body.setVelocity(body, {
        x: (Math.random() - 0.5) * (useLitePhysics ? 1 : 2),
        y: (Math.random() - 0.5) * (useLitePhysics ? 1 : 2)
      });

      World.add(engine.world, body);
      bodiesMap.set(el, { body, width: elWidth, height: elHeight });
      
      setTimeout(() => el.classList.add('loaded'), 50);
    });

    let mousePosition = { x: width / 2, y: height / 2 };
    let isMouseOver = false;

    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      mousePosition.x = e.clientX - rect.left;
      mousePosition.y = e.clientY - rect.top;
      isMouseOver = true;
    };
    const handleMouseLeave = () => { isMouseOver = false; };

    if (!useLitePhysics) {
      container.addEventListener('mousemove', handleMouseMove);
      container.addEventListener('mouseleave', handleMouseLeave);
    }

    Events.on(engine, 'beforeUpdate', () => {
      bodiesMap.forEach(({ body }) => {
        if (Math.random() < randomForceChance) {
          Matter.Body.applyForce(body, body.position, {
            x: (Math.random() - 0.5) * 0.0003 * body.mass,
            y: (Math.random() - 0.5) * 0.0003 * body.mass
          });
        }

        if (!useLitePhysics && isMouseOver) {
          const dx = body.position.x - mousePosition.x;
          const dy = body.position.y - mousePosition.y;
          const distSq = dx*dx + dy*dy;
          const maxDist = 300;

          if (distSq < maxDist * maxDist) {
            const dist = Math.sqrt(distSq);
            const forceMagnitude = (maxDist - dist) * 0.00001 * body.mass;
            const forceVector = Matter.Vector.normalise({ x: dx, y: dy });
            Matter.Body.applyForce(body, body.position, Matter.Vector.mult(forceVector, forceMagnitude));
          }
        }
        
        const centerX = width/2;
        const centerY = height/2;
        const distFromCenter = Math.sqrt(Math.pow(body.position.x - centerX, 2) + Math.pow(body.position.y - centerY, 2));
        if (distFromCenter > Math.min(width, height) / 3) {
          const centerForceMag = (useLitePhysics ? 0.000003 : 0.000005) * body.mass;
          const centerVector = Matter.Vector.normalise({ x: centerX - body.position.x, y: centerY - body.position.y });
          Matter.Body.applyForce(body, body.position, Matter.Vector.mult(centerVector, centerForceMag));
        }
      });
    });

    let animationFrameId;
    let frameCount = 0;
    const syncDOM = () => {
      frameCount += 1;
      if (!useLitePhysics || frameCount % 2 === 0) {
        bodiesMap.forEach(({ body, width: w, height: h }, el) => {
          const x = body.position.x - w / 2;
          const y = body.position.y - h / 2;
          const angle = body.angle;
          el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle}rad)`;
        });
      }
      animationFrameId = requestAnimationFrame(syncDOM);
    };

    const runner = Runner.create();
    if (useLitePhysics) {
      runner.delta = 1000 / 30;
    }
    Runner.run(runner, engine);
    syncDOM();

    const handleResize = () => {
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      Matter.Body.setPosition(ground, { x: newWidth / 2, y: newHeight + 100 });
      Matter.Body.setPosition(ceiling, { x: newWidth / 2, y: -100 });
      Matter.Body.setPosition(leftWall, { x: -100, y: newHeight / 2 });
      Matter.Body.setPosition(rightWall, { x: newWidth + 100, y: newHeight / 2 });
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (!useLitePhysics) {
        container.removeEventListener('mousemove', handleMouseMove);
        container.removeEventListener('mouseleave', handleMouseLeave);
      }
      cancelAnimationFrame(animationFrameId);
      Runner.stop(runner);
      Engine.clear(engine);
    };
  }, []);

  return (
    <section className="hero-section" id="hero" ref={containerRef}>
      <div className="hero-bg-grid" aria-hidden="true" />
      <div id="matter-container"></div>
      <div className="hero-content">
        <h1 id="hero-headline" className="physics-element" data-type="rectangle">
          Defying the Gravity of<br/><span className="neon-text">Traditional Marketing</span>
        </h1>
        <a href="#services" id="hero-cta" className="physics-element btn-primary neon-glow" data-type="rectangle">
          Explore the Universe
        </a>
        <img src="/assets/megaphone.png" id="icon-megaphone" className="physics-element floating-icon" data-type="circle" alt="Marketing megaphone icon representing social outreach and promotion" />
        <img src="/assets/graph.png" id="icon-graph" className="physics-element floating-icon" data-type="rectangle" alt="Growth chart icon representing measurable ROI and campaign performance" />
        <img src="/assets/heart.png" id="icon-heart" className="physics-element floating-icon" data-type="circle" alt="Heart icon representing customer engagement, brand love, and audience connection" />
      </div>
    </section>
  );
};

const Services = () => (
  <section className="services-section" id="services">
    <h2 className="section-title">Our <span className="neon-text-blue">Services</span></h2>
    <div className="services-grid">
      <div className="service-card branding-card-compact">
        <div className="card-header-compact">
          <h3>Branding</h3>
          <i className="fas fa-crown neon-icon-small"></i>
        </div>
        <div className="branding-grid-compact">
          <div className="branding-item-compact" title="Logo Design">
            <i className="fas fa-pen-nib"></i>
            <span>Logo Design</span>
          </div>
          <div className="branding-item-compact" title="Brand Name & Tagline">
            <i className="fas fa-quote-left"></i>
            <span>Brand Name & Tagline</span>
          </div>
          <div className="branding-item-compact" title="Brand Story">
            <i className="fas fa-book-open"></i>
            <span>Brand Story</span>
          </div>
          <div className="branding-item-compact" title="Packaging Design">
            <i className="fas fa-box-open"></i>
            <span>Packaging Design</span>
          </div>
          <div className="branding-item-compact" title="Color & Font">
            <i className="fas fa-palette"></i>
            <span>Color & Font</span>
          </div>
          <div className="branding-item-compact" title="Brand Guidelines">
            <i className="fas fa-file-signature"></i>
            <span>Brand Guidelines</span>
          </div>
          <div className="branding-item-compact" title="Positioning">
            <i className="fas fa-bullseye"></i>
            <span>Positioning</span>
          </div>
        </div>
      </div>
      <div className="service-card branding-card-compact">
        <div className="card-header-compact">
          <h3>Graphic Design</h3>
          <i className="fas fa-paint-brush neon-icon-small"></i>
        </div>
        <div className="branding-grid-compact">
          <div className="branding-item-compact" title="Poster Design">
            <i className="fas fa-image"></i>
            <span>Poster Design</span>
          </div>
          <div className="branding-item-compact" title="Banner Design">
            <i className="fas fa-flag"></i>
            <span>Banner Design</span>
          </div>
          <div className="branding-item-compact" title="Visiting Card Design">
            <i className="fas fa-id-card"></i>
            <span>Visiting Card Design</span>
          </div>
        </div>
      </div>
      <div className="service-card branding-card-compact">
        <div className="card-header-compact">
          <h3>Social Marketing</h3>
          <i className="fas fa-bullhorn neon-icon-small"></i>
        </div>
        <div className="branding-grid-compact">
          <div className="branding-item-compact" title="Post Design - Facebook, Instagram, Youtube">
            <i className="fas fa-image"></i>
            <span>Post Design</span>
          </div>
          <div className="branding-item-compact" title="Content Planning">
            <i className="fas fa-calendar-alt"></i>
            <span>Content Planning</span>
          </div>
          <div className="branding-item-compact" title="Ads - Facebook and Instagram">
            <i className="fas fa-ad"></i>
            <span>Ads Management</span>
          </div>
          <div className="branding-item-compact" title="Page Growth">
            <i className="fas fa-chart-line"></i>
            <span>Page Growth</span>
          </div>
          <div className="branding-item-compact" title="Engagement">
            <i className="fas fa-comments"></i>
            <span>Engagement</span>
          </div>
          <div className="branding-item-compact" title="Hashtag Strategy">
            <i className="fas fa-hashtag"></i>
            <span>Hashtag Strategy</span>
          </div>
          <div className="branding-item-compact" title="Community Management">
            <i className="fas fa-users"></i>
            <span>Community Mgmt</span>
          </div>
          <div className="branding-item-compact" title="Trending-Base Content (Reels, Memes)">
            <i className="fas fa-fire"></i>
            <span>Trending Content</span>
          </div>
        </div>
      </div>
      <div className="service-card branding-card-compact">
        <div className="card-header-compact">
          <h3>Video Editing & Content Creation</h3>
          <i className="fas fa-video neon-icon-small"></i>
        </div>
        <div className="branding-grid-compact">
          <div className="branding-item-compact" title="Reels">
            <i className="fas fa-film"></i>
            <span>Reels</span>
          </div>
          <div className="branding-item-compact" title="Youtube Shorts">
            <i className="fab fa-youtube"></i>
            <span>YouTube Shorts</span>
          </div>
          <div className="branding-item-compact" title="Cinematic Ads">
            <i className="fas fa-clapperboard"></i>
            <span>Cinematic Ads</span>
          </div>
          <div className="branding-item-compact" title="Product Video">
            <i className="fas fa-shopping-bag"></i>
            <span>Product Video</span>
          </div>
        </div>
      </div>
      <div className="service-card branding-card-compact">
        <div className="card-header-compact">
          <h3>Website Development</h3>
          <i className="fas fa-code neon-icon-small"></i>
        </div>
        <div className="branding-grid-compact">
          <div className="branding-item-compact" title="Business Website">
            <i className="fas fa-briefcase"></i>
            <span>Business Website</span>
          </div>
          <div className="branding-item-compact" title="E-commerce Site">
            <i className="fas fa-shopping-cart"></i>
            <span>E-commerce Site</span>
          </div>
          <div className="branding-item-compact" title="Landing Page">
            <i className="fas fa-file-alt"></i>
            <span>Landing Page</span>
          </div>
        </div>
      </div>
      <div className="service-card branding-card-compact">
        <div className="card-header-compact">
          <h3>Copy Writing</h3>
          <i className="fas fa-pen-fancy neon-icon-small"></i>
        </div>
        <div className="branding-grid-compact">
          <div className="branding-item-compact" title="Script writing">
            <i className="fas fa-scroll"></i>
            <span>Script Writing</span>
          </div>
          <div className="branding-item-compact" title="Product Description">
            <i className="fas fa-file-invoice"></i>
            <span>Product Description</span>
          </div>
          <div className="branding-item-compact" title="Caption">
            <i className="fas fa-comment-alt"></i>
            <span>Caption</span>
          </div>
          <div className="branding-item-compact" title="Ads copy">
            <i className="fas fa-ad"></i>
            <span>Ads Copy</span>
          </div>
          <div className="branding-item-compact" title="Website Content">
            <i className="fas fa-file-code"></i>
            <span>Website Content</span>
          </div>
        </div>
      </div>
      <div className="service-card branding-card-compact">
        <div className="card-header-compact">
          <h3>Influencer Marketing</h3>
          <i className="fas fa-user-friends neon-icon-small"></i>
        </div>
        <div className="branding-grid-compact">
          <div className="branding-item-compact" title="Insta Influencer">
            <i className="fab fa-instagram"></i>
            <span>Insta Influencer</span>
          </div>
          <div className="branding-item-compact" title="Youtube Creator">
            <i className="fab fa-youtube"></i>
            <span>YouTube Creator</span>
          </div>
          <div className="branding-item-compact" title="Facebook Creator">
            <i className="fab fa-facebook"></i>
            <span>Facebook Creator</span>
          </div>
          <div className="branding-item-compact" title="Local Page Promotion">
            <i className="fas fa-map-marker-alt"></i>
            <span>Local Page Promotion</span>
          </div>
        </div>
      </div>
      <div className="service-card branding-card-compact">
        <div className="card-header-compact">
          <h3>E-Commerce Management</h3>
          <i className="fas fa-store neon-icon-small"></i>
        </div>
        <div className="branding-grid-compact">
          <div className="branding-item-compact" title="Product update">
            <i className="fas fa-sync-alt"></i>
            <span>Product Update</span>
          </div>
          <div className="branding-item-compact" title="Order Manage">
            <i className="fas fa-shipping-fast"></i>
            <span>Order Manage</span>
          </div>
          <div className="branding-item-compact" title="Customer Support">
            <i className="fas fa-headset"></i>
            <span>Customer Support</span>
          </div>
          <div className="branding-item-compact" title="Payout System">
            <i className="fas fa-money-bill-wave"></i>
            <span>Payout System</span>
          </div>
        </div>
      </div>
      <div className="service-card branding-card-compact">
        <div className="card-header-compact">
          <h3>WhatsApp Marketing</h3>
          <i className="fab fa-whatsapp neon-icon-small"></i>
        </div>
        <div className="branding-grid-compact">
          <div className="branding-item-compact" title="Broadcast">
            <i className="fas fa-broadcast-tower"></i>
            <span>Broadcast</span>
          </div>
          <div className="branding-item-compact" title="Offer Promotion">
            <i className="fas fa-percent"></i>
            <span>Offer Promotion</span>
          </div>
          <div className="branding-item-compact" title="Bulk Manage">
            <i className="fas fa-users-cog"></i>
            <span>Bulk Manage</span>
          </div>
          <div className="branding-item-compact" title="Auto Reply Setup">
            <i className="fas fa-robot"></i>
            <span>Auto Reply Setup</span>
          </div>
        </div>
      </div>
      <div className="service-card branding-card-compact">
        <div className="card-header-compact">
          <h3>Marketing Strategy & Planning</h3>
          <i className="fas fa-chess neon-icon-small"></i>
        </div>
        <div className="branding-grid-compact">
          <div className="branding-item-compact" title="Fix Target Audience">
            <i className="fas fa-bullseye"></i>
            <span>Fix Target Audience</span>
          </div>
          <div className="branding-item-compact" title="Budget Planning">
            <i className="fas fa-calculator"></i>
            <span>Budget Planning</span>
          </div>
          <div className="branding-item-compact" title="Campaign plan">
            <i className="fas fa-calendar-check"></i>
            <span>Campaign Plan</span>
          </div>
          <div className="branding-item-compact" title="Growth Strategy">
            <i className="fas fa-rocket"></i>
            <span>Growth Strategy</span>
          </div>
        </div>
      </div>
      <div className="service-card branding-card-compact">
        <div className="card-header-compact">
          <h3>Offline Marketing</h3>
          <i className="fas fa-store-alt neon-icon-small"></i>
        </div>
        <div className="branding-grid-compact">
          <div className="branding-item-compact" title="Flex">
            <i className="fas fa-flag"></i>
            <span>Flex</span>
          </div>
          <div className="branding-item-compact" title="Hoarding">
            <i className="fas fa-sign"></i>
            <span>Hoarding</span>
          </div>
          <div className="branding-item-compact" title="Pamphlet">
            <i className="fas fa-file"></i>
            <span>Pamphlet</span>
          </div>
          <div className="branding-item-compact" title="Local Promotion">
            <i className="fas fa-map-marked-alt"></i>
            <span>Local Promotion</span>
          </div>
        </div>
      </div>
      <div className="service-card branding-card-compact">
        <div className="card-header-compact">
          <h3>Marketing Automation</h3>
          <i className="fas fa-robot neon-icon-small"></i>
        </div>
        <div className="branding-grid-compact">
          <div className="branding-item-compact" title="Auto Email">
            <i className="fas fa-envelope"></i>
            <span>Auto Email</span>
          </div>
          <div className="branding-item-compact" title="Auto Whatsapp reply">
            <i className="fab fa-whatsapp"></i>
            <span>Auto WhatsApp Reply</span>
          </div>
          <div className="branding-item-compact" title="Chatbot">
            <i className="fas fa-robot"></i>
            <span>Chatbot</span>
          </div>
        </div>
      </div>
      <div className="service-card branding-card-compact">
        <div className="card-header-compact">
          <h3>Lead Generation</h3>
          <i className="fas fa-hand-pointer neon-icon-small"></i>
        </div>
        <div className="branding-grid-compact">
          <div className="branding-item-compact" title="Whatsapp Leads">
            <i className="fab fa-whatsapp"></i>
            <span>WhatsApp Leads</span>
          </div>
          <div className="branding-item-compact" title="Form Fill">
            <i className="fas fa-file-contract"></i>
            <span>Form Fill</span>
          </div>
          <div className="branding-item-compact" title="Call Enquiry">
            <i className="fas fa-phone-alt"></i>
            <span>Call Enquiry</span>
          </div>
        </div>
      </div>
      <div className="service-card branding-card-compact">
        <div className="card-header-compact">
          <h3>Performance Marketing</h3>
          <i className="fas fa-chart-bar neon-icon-small"></i>
        </div>
        <div className="branding-grid-compact">
          <div className="branding-item-compact" title="Meta Ads">
            <i className="fab fa-facebook"></i>
            <span>Meta Ads</span>
          </div>
          <div className="branding-item-compact" title="ROI (coming soon)">
            <i className="fas fa-chart-line"></i>
            <span>ROI (Coming Soon)</span>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const Portfolio = () => (
  <section className="portfolio-section" id="portfolio">
    <h2 className="section-title">Case <span className="neon-text-pink">Studies</span></h2>
    <div className="portfolio-grid">
      {PORTFOLIO_ITEMS.map((item) => (
        <div key={item.id} className="portfolio-card glass-card">
          <div className={`portfolio-img-wrapper${item.placeholder ? ' portfolio-placeholder' : ''}`}>
            {item.placeholder ? (
              <div className="placeholder-content">
                <i className="fas fa-rocket"></i>
                <span>Coming Soon</span>
              </div>
            ) : (
              <>
                <img src={item.image} alt={item.alt} loading="lazy" decoding="async" />
                <div className="portfolio-overlay">
                  <h3>{item.title}</h3>
                  <a href="#portfolio" className="portfolio-case-link">View case study</a>
                </div>
              </>
            )}
          </div>
          <div className="portfolio-info">
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <span className="tag">{item.tag}</span>
          </div>
        </div>
      ))}
    </div>
  </section>
);

const ResultsSection = () => (
  <section className="results-section" id="results">
    <div className="results-container">
      <h2 className="section-title">Measurable <span className="neon-text-blue">Impact</span></h2>
      <div className="results-grid">
        <div className="result-card glass-card">
          <div className="result-icon blue-glow"><i className="fas fa-chart-line"></i></div>
          <AnimatedCounter end={300} suffix="%" />
          <div className="result-label">Average ROI Growth</div>
        </div>
        <div className="result-card glass-card">
          <div className="result-icon pink-glow"><i className="fas fa-users"></i></div>
          <AnimatedCounter end={1.2} suffix="M+" decimals={1} />
          <div className="result-label">Reach per Campaign</div>
        </div>
        <div className="result-card glass-card">
          <div className="result-icon green-glow"><i className="fas fa-rocket"></i></div>
          <AnimatedCounter end={50} suffix="k+" className="result-value--green" />
          <div className="result-label">Qualified Leads Generated</div>
        </div>
      </div>
    </div>
  </section>
);

const AboutSection = () => (
  <section className="about-section" id="about">
    <div className="about-container">
      <div className="about-content">
        <h2 className="section-title">Beyond the <span className="neon-text">Horizon</span></h2>
        <p className="mission-text">
          At Clickaaro, we don't just follow trends—we create the gravitational pull that brings the world to your brand. 
          Combining data precision with boundary-pushing creativity, we build digital ecosystems that defy the expected.
        </p>
        <div className="mission-stats">
          <div className="m-stat"><span>5+</span> Years Experience</div>
          <div className="m-stat"><span>100+</span> Launch Successes</div>
        </div>
      </div>
    </div>
  </section>
);

const ContactSection = ({ user, onLoginClick }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [goal, setGoal] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (user && !user.isAdmin) {
      setName(user.name || '');
    }
  }, [user]);

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError('');

    if (!user) {
      setFormError('Sign in to submit a proposal.');
      onLoginClick();
      return;
    }

    const errors = {};
    if (!name.trim()) {
      errors.name = 'Enter your full name.';
    }
    if (!phone.trim()) {
      errors.phone = 'Enter your phone number.';
    } else if (!/^[+]?[0-9]{10,15}$/.test(phone)) {
      errors.phone = 'Enter a valid phone number (10–15 digits).';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      await apiClient.post('/proposals', { name, phone, goal });
      
      setIsSubmitted(true);
      setName(user ? user.name : '');
      setPhone('');
      setGoal('');
      setTimeout(() => setIsSubmitted(false), 3000);
    } catch (error) {
      const msg = error?.response?.data?.message || error.message || 'Failed to send request. Please try again.';
      if (/phone/i.test(msg)) {
        setFieldErrors({ phone: msg });
      } else if (/name/i.test(msg)) {
        setFieldErrors({ name: msg });
      } else {
        setFormError(msg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="contact-highlight-section" id="contact-details">
      <div className="contact-highlight-container">
        <div className="info-card glass-card">
          <div className="info-header">
            <img src="/assets/logo.png" alt="Clickaaro Digital Marketing Agency circular logo" className="info-logo" loading="lazy" decoding="async" />
            <span className="brand-name">Clickaaro</span>
          </div>
          <div className="highlight-tag">START TODAY</div>
          <h2>Design, Innovation and Growth</h2>
          <div className="contact-details">
            <p>📞 <strong>Phone:</strong> +91-7908755843</p>
            <p>📧 <strong>Gmail:</strong> clickaro30@gmail.com</p>
            <p>📍 <strong>Address:</strong> English Bazar, Malda, West Bengal - 732101</p>
          </div>
          <div className="social-follow">
            <h3>Follow us</h3>
            <div className="social-row">
              <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" title="Facebook" aria-label="Follow Clickaaro on Facebook">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </a>
              <a href="https://www.instagram.com/clickaaro/" target="_blank" rel="noopener noreferrer" title="Instagram" aria-label="Follow Clickaaro on Instagram">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
              </a>
            </div>
          </div>
        </div>

        <div className="form-card glass-card">
          <form className="proposal-form" onSubmit={handleSubmit}>
            <div className={`form-group ${fieldErrors.name ? 'has-error' : ''}`}>
              <label htmlFor="proposal-name">Full Name</label>
              <input 
                id="proposal-name"
                type="text" 
                placeholder="Your name" 
                value={name}
                onChange={(e) => { setName(e.target.value); clearFieldError('name'); }}
                aria-invalid={!!fieldErrors.name}
                aria-describedby={fieldErrors.name ? 'proposal-name-error' : undefined}
                required 
              />
              {fieldErrors.name && <p className="field-error" id="proposal-name-error" role="alert">{fieldErrors.name}</p>}
            </div>
            <div className={`form-group ${fieldErrors.phone ? 'has-error' : ''}`}>
                <label htmlFor="proposal-phone">Phone Number</label>
                <input 
                  id="proposal-phone"
                  type="tel" 
                  placeholder="Your phone number" 
                  value={phone}
                  onChange={(e) => { setPhone(e.target.value.replace(/[^0-9+]/g, '')); clearFieldError('phone'); }}
                  aria-invalid={!!fieldErrors.phone}
                  aria-describedby={fieldErrors.phone ? 'proposal-phone-error' : undefined}
                  required 
                />
                {fieldErrors.phone && <p className="field-error" id="proposal-phone-error" role="alert">{fieldErrors.phone}</p>}
              </div>
            <div className="form-group">
              <label htmlFor="proposal-goal">Business Goal</label>
              <textarea 
                id="proposal-goal"
                placeholder="Tell us what growth looks like for you" 
                rows="4"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              ></textarea>
            </div>
            {formError && (
              <div className="auth-message error" role="alert">{formError}</div>
            )}
            <button type="submit" className="btn-primary neon-glow" disabled={isSubmitted || isLoading}>
              {isLoading ? <NeonLoader /> : (isSubmitted ? 'Sent Successfully!' : 'Request Proposal')}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

const AdminPanel = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('requests');
  const [proposals, setProposals] = useState([]);
  const [chatSessions, setChatSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedChat, setExpandedChat] = useState(null);

  useEffect(() => {
    if (!user || !user.isAdmin) return;
    if (activeTab === 'requests') {
      loadProposals();
    } else if (activeTab === 'chat') {
      loadChatSessions();
    }
  }, [activeTab, user]);

  const loadProposals = async () => {
    setIsLoading(true);
    try {
      const { data } = await apiClient.get('/proposals');
      setProposals(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const loadChatSessions = async () => {
    setIsLoading(true);
    try {
      const { data } = await apiClient.get('/chat/sessions');
      setChatSessions(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProposal = async (id) => {
    if (!confirm('Delete this proposal?')) return;
    try {
      await apiClient.delete(`/proposals/${id}`);
      setProposals((prev) => prev.filter((p) => p._id !== id));
    } catch (e) {
      alert(e?.response?.data?.message || e.message);
    }
  };

  const handleDeleteChat = async (id) => {
    if (!confirm('Delete this chat session?')) return;
    try {
      await apiClient.delete(`/chat/sessions/${id}`);
      setChatSessions((prev) => prev.filter((c) => c._id !== id));
      if (expandedChat === id) setExpandedChat(null);
    } catch (e) {
      alert(e?.response?.data?.message || e.message);
    }
  };

  if (!user || !user.isAdmin) {
    return (
      <div className="admin-panel">
        <div className="login-prompt-overlay">
          <div className="prompt-content">
            <div className="lock-icon"><i className="fas fa-lock"></i></div>
            <h1>Admin Access Required</h1>
            <p>You need to be signed in as an admin to access this area.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h1 className="section-title" style={{ textAlign: 'left', marginBottom: 0 }}>
          Admin <span className="neon-text-blue">Dashboard</span>
        </h1>
        <div className="admin-nav">
          <button 
            className={activeTab === 'requests' ? 'active' : ''} 
            onClick={() => setActiveTab('requests')}
          >
            Requests
          </button>
          <button 
            className={activeTab === 'chat' ? 'active' : ''} 
            onClick={() => setActiveTab('chat')}
          >
            Chat Logs
          </button>
        </div>
      </div>

      <div className="admin-content">
        {activeTab === 'requests' && (
          isLoading ? (
            <div className="no-data"><NeonLoader variant="bar" /></div>
          ) : proposals.length === 0 ? (
            <div className="no-data">No proposals yet. When users submit the contact form, they'll appear here.</div>
          ) : (
            proposals.map((proposal) => (
              <div key={proposal._id} className="proposal-card">
                <div className="card-header">
                  <h3>{proposal.name}</h3>
                  <span className="timestamp">
                    {proposal.createdAt ? new Date(proposal.createdAt).toLocaleString() : proposal.timestamp}
                  </span>
                </div>
                <div className="proposal-details">
                  <p><strong>Email:</strong> {proposal.user?.email || 'N/A'}</p>
                  <p><strong>Phone:</strong> {proposal.phone}</p>
                  <p><strong>Goal:</strong> {proposal.goal || '—'}</p>
                </div>
                <div className="admin-controls">
                  <button className="btn-delete" onClick={() => handleDeleteProposal(proposal._id)}>Delete</button>
                </div>
              </div>
            ))
          )
        )}

        {activeTab === 'chat' && (
          isLoading ? (
            <div className="no-data"><NeonLoader variant="bar" /></div>
          ) : chatSessions.length === 0 ? (
            <div className="no-data">No chat sessions yet.</div>
          ) : (
            chatSessions.map((chat) => (
              <div key={chat._id} className="chat-session-card">
                <div className="card-header">
                  <h3>Session: {chat.sessionId}</h3>
                  <span className="timestamp">
                    {chat.lastUpdated || (chat.updatedAt ? new Date(chat.updatedAt).toLocaleString() : '')}
                  </span>
                </div>
                <div className="chat-details">
                  <p><strong>Messages:</strong> {chat.messages?.length || 0}</p>
                </div>
                {expandedChat === chat._id && chat.messages?.length > 0 && (
                  <div className="chat-history-viewer">
                    {chat.messages.map((m, i) => (
                      <div key={i} className={`chat-msg ${m.type}`}>
                        {m.text}
                      </div>
                    ))}
                  </div>
                )}
                <div className="admin-controls">
                  <button className="btn-delete" onClick={() => setExpandedChat(expandedChat === chat._id ? null : chat._id)}>
                    {expandedChat === chat._id ? 'Hide' : 'View'} Chat
                  </button>
                  <button className="btn-delete" onClick={() => handleDeleteChat(chat._id)}>Delete</button>
                </div>
              </div>
            ))
          )
        )}
      </div>
    </div>
  );
};

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [messages, setMessages] = useState([
    { type: 'bot', text: 'Hi! I am Clickaaro AI. How can I help you today?', timestamp: new Date().toLocaleString() }
  ]);
  const chatWindowRef = useRef(null);
  const inputRef = useRef(null);
  const toggleBtnRef = useRef(null);
  const closeBtnRef = useRef(null);
  const [input, setInput] = useState('');
  const [knowledgeBase, setKnowledgeBase] = useState({
    'name': 'Clickaaro',
    'services': 'We offer SEO Optimization, PPC Campaigns, Social Media Marketing, and Brand Strategy.',
    'location': 'Our office is at English Bazar, Malda, West Bengal - 732101.',
    'address': 'English Bazar, Malda, West Bengal - 732101.',
    'phone': 'You can call us at +91-7908755843.',
    'contact': 'Reach us via Phone: +91-7908755843 or Email: clickaro30@gmail.com.',
    'email': 'Our email is clickaro30@gmail.com.',
    'gmail': 'Our Gmail is clickaro30@gmail.com.',
    'mission': 'At Clickaaro, we defy the limits of traditional marketing through data and design.',
    'experience': 'We have 5+ years of experience with over 100 successful launches.',
    'results': 'Our impact is measurable: 300% average ROI growth and 1.2M+ reach per campaign.',
    'roi': 'Our clients see an average ROI growth of 300%.',
    'leads': 'We have generated over 50,000+ qualified leads.',
    'portfolio': 'Our case studies include NexGen Real Estate (SEO) and Aero Fashion (PPC with 7.8x ROAS).',
    'real estate': 'For NexGen Real Estate, we delivered AI-driven property valuation and SEO dominance.',
    'fashion': 'For Aero Fashion, our cross-platform PPC campaign resulted in a 7.8x ROAS.',
    'facebook': 'Follow us on Facebook to stay updated with our latest projects.',
    'instagram': 'Check out our Instagram @clickaaro for stellar content.',
    'whatsapp': 'You can WhatsApp us at +91-7908755843 for a quick chat.',
    'owner': 'Clickaaro is a leading digital marketing agency focused on growth and innovation.',
    'price': 'Our pricing is customized based on your business goals. Request a proposal to get a quote!',
    'proposal': 'You can request a proposal by filling out the form in the "Contact" section.'
  });
  const [isLearning, setIsLearning] = useState(false);
  const [lastQuestion, setLastQuestion] = useState('');
  const messagesEndRef = useRef(null);

  const saveChatToBackend = async (msgs) => {
    try {
      await apiClient.post(`/chat/${sessionId}`, { messages: msgs });
    } catch (e) {
      // ignore save errors silently
    }
  };

  useEffect(() => {
    if (messages.length > 1) {
      saveChatToBackend(messages);
    }
  }, [messages, sessionId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      if (inputRef.current) inputRef.current.focus();
    }, 50);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        if (toggleBtnRef.current) toggleBtnRef.current.focus();
        return;
      }
      if (e.key === 'Tab' && chatWindowRef.current) {
        const focusable = chatWindowRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { type: 'user', text: userMsg, timestamp: new Date().toLocaleString() }]);
    setInput('');

    if (isLearning) {
      setKnowledgeBase(prev => ({ ...prev, [lastQuestion.toLowerCase()]: userMsg }));
      setMessages(prev => [...prev, { type: 'bot', text: `Got it! I've added that to my knowledge. Anything else?`, timestamp: new Date().toLocaleString() }]);
      setIsLearning(false);
      setLastQuestion('');
      return;
    }

    const botReply = getBotReply(userMsg);
    setTimeout(() => {
      setMessages(prev => [...prev, { type: 'bot', text: botReply, timestamp: new Date().toLocaleString() }]);
    }, 500);
  };

  const getBotReply = (msg) => {
    const query = msg.toLowerCase();
    
    if (query.includes('contact') || query.includes('call') || query.includes('phone') || query.includes('number') || query.includes('email') || query.includes('gmail')) {
      return `You can reach Clickaaro at:\n📞 Phone: +91-7908755843\n📧 Email: clickaro30@gmail.com\n📍 Address: English Bazar, Malda, WB.`;
    }

    if (query.includes('location') || query.includes('address') || query.includes('where')) {
      return `We are located at: English Bazar, Malda, West Bengal - 732101.`;
    }

    for (let key in knowledgeBase) {
      if (query.includes(key)) {
        return knowledgeBase[key];
      }
    }

    if (query.includes('help') || query.includes('what can you do') || query.includes('who are you')) {
      return 'I am the Clickaaro Assistant! I can help you with services, contact info, ROI stats, or our portfolio. Try asking "What services do you provide?" or "How can I contact you?".';
    }

    setIsLearning(true);
    setLastQuestion(msg);
    return `I'm still learning! Could you tell me the answer for "${msg}"? I'll remember it for next time.`;
  };

  return (
    <div className={`chatbot-container ${isOpen ? 'open' : ''}`}>
      <div
        id="chatbot-window"
        className="chatbot-window glass-card"
        ref={chatWindowRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="chatbot-title"
        aria-hidden={!isOpen}
      >
        <div className="chatbot-header">
          <img src="/assets/logo.png" alt="Clickaaro AI chatbot avatar" className="bot-logo-small" loading="lazy" decoding="async" />
          <span id="chatbot-title">Clickaaro AI</span>
          <button
            type="button"
            className="close-chat"
            onClick={() => { setIsOpen(false); if (toggleBtnRef.current) toggleBtnRef.current.focus(); }}
            ref={closeBtnRef}
            aria-label="Close chatbot conversation"
            tabIndex={isOpen ? 0 : -1}
          >&times;</button>
        </div>
        <div className="chatbot-messages" role="log" aria-live="polite" aria-label="Chat messages">
          {messages.map((m, i) => (
            <div key={i} className={`message ${m.type}`}>
              {m.text}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <form className="chatbot-input" onSubmit={handleSend}>
          <input
            type="text"
            placeholder="Type a message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            ref={inputRef}
            aria-label="Send message to chatbot"
            tabIndex={isOpen ? 0 : -1}
          />
          <button type="submit" aria-label="Send message" tabIndex={isOpen ? 0 : -1}><i className="fas fa-paper-plane" aria-hidden="true"></i></button>
        </form>
      </div>
      <button
        type="button"
        className="chatbot-btn neon-glow"
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen(!isOpen);
          }
        }}
        ref={toggleBtnRef}
        aria-expanded={isOpen}
        aria-controls="chatbot-window"
        aria-label={isOpen ? 'Close Clickaaro AI chatbot' : 'Open Clickaaro AI chatbot assistant'}
      >
        <i className="fas fa-robot" aria-hidden="true"></i> <span>Chat with AI</span>
      </button>
    </div>
  );
};

const FloatingActions = () => (
  <>
    <a href="https://wa.me/917908755843" className="floating-btn whatsapp-btn" target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">
      <i className="fa-brands fa-whatsapp" aria-hidden="true"></i> <span>WhatsApp Us</span>
    </a>
    <a href="tel:+917908755843" className="floating-btn call-btn" aria-label="Call Clickaaro">
      <i className="fas fa-phone-alt" aria-hidden="true"></i> <span>Give Us a Call</span>
    </a>
    <button type="button" className="back-to-top" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} aria-label="Back to top">
      <i className="fas fa-arrow-up" aria-hidden="true"></i>
    </button>
  </>
);

const Footer = ({ user, onLoginClick }) => {
  const [email, setEmail] = useState('');
  const handleSubmit = (e) => { 
    e.preventDefault(); 
    if (!user) {
      onLoginClick();
    } else {
      window.location.hash = '#contact-details';
    }
  };
  return (
    <footer className="footer-section" id="contact">
      <div className="footer-grid">
        <div className="footer-col brand-col">
          <div className="logo">Clickaaro</div>
          <p className="tagline">Defying the physical limits of traditional marketing through data and design.</p>
          <div className="social-links">
            <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Follow Clickaaro on Facebook"><i className="fa-brands fa-facebook-f" aria-hidden="true"></i></a>
            <a href="https://www.instagram.com/clickaaro/" target="_blank" rel="noopener noreferrer" aria-label="Follow Clickaaro on Instagram"><i className="fa-brands fa-instagram" aria-hidden="true"></i></a>
          </div>
        </div>
        
        <div className="footer-col">
          <h3>Services</h3>
          <ul>
            <li><a href="#services">SEO Optimization</a></li>
            <li><a href="#services">Graphic Design</a></li>
            <li><a href="#services">Social Media</a></li>
            <li><a href="#services">Brand Strategy</a></li>
          </ul>
        </div>
        
        <div className="footer-col">
          <h3>Resources</h3>
          <ul>
            <li><a href="#portfolio">Case Studies</a></li>
            <li><a href="#contact-details">Gravity Guide</a></li>
            <li><a href="#contact-details">Agency Blog</a></li>
            <li><a href="#contact-details">Support Center</a></li>
          </ul>
        </div>
        
        <div className="footer-col contact-form-col">
          <h3>Ready to Launch?</h3>
          {user ? (
            <div className="footer-welcome">
              Welcome back, <strong>{user.name}</strong>! Ready to request your next proposal?
            </div>
          ) : (
            <div className="footer-login-prompt">
              <p>Sign in to save your work & request custom proposals.</p>
            </div>
          )}
          <form className="contact-form" onSubmit={handleSubmit}>
            <input 
              type="email" 
              placeholder="Enter your email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className="btn-submit">
              {user ? 'Go →' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; 2026 Clickaaro. All rights reserved. Powered by Gravity.</p>
        <div className="footer-legal-links">
          <a href="#privacy-policy">Privacy Policy</a>
          <span className="footer-dot">·</span>
          <a href="#terms-of-service">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
};

const YouTubeSection = () => (
  <section className="youtube-feature-section">
    <div className="youtube-container glass-card">
      <div className="youtube-info">
        <img src="/assets/youtube_logo.png" alt="Clickaaro YouTube channel - watch video case studies and marketing strategy content" className="youtube-logo-main" loading="lazy" decoding="async" />
        <div className="youtube-text">
          <h2 className="section-title">See Our Work in <span className="neon-text-pink">Action</span></h2>
          <p>Subscribe to our YouTube channel for behind-the-scenes content, strategy breakdowns, and real-time case studies.</p>
          <a 
            href="https://www.youtube.com" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="btn-primary neon-glow yt-btn"
          >
            <i className="fab fa-youtube" style={{ marginRight: '10px' }}></i>
            Visit Channel
          </a>
        </div>
      </div>
    </div>
  </section>
);

const NotFound = () => (
  <section className="not-found-section">
    <div className="not-found-card glass-card">
      <h1 className="nf-404 neon-text" aria-label="Error 404">404</h1>
      <h2>Lost in Space</h2>
      <p>The page you're looking for has drifted outside our galaxy.</p>
      <a href="#hero" className="btn-primary neon-glow nf-home">
        <i className="fas fa-rocket"></i> Back to Home
      </a>
    </div>
  </section>
);

const LegalPage = ({ title, icon, children }) => (
  <section className="legal-section">
    <div className="legal-container glass-card">
      <div className="legal-header">
        <div className="legal-icon"><i className={icon}></i></div>
        <h1>{title}</h1>
        <p className="legal-updated">Last updated: August 11, 2026</p>
      </div>
      <div className="legal-body">{children}</div>
      <div className="legal-footer">
        <a href="#hero" className="btn-outline">← Back to Home</a>
      </div>
    </div>
  </section>
);

const PrivacyPolicy = () => (
  <LegalPage title="Privacy Policy" icon="fas fa-user-shield">
    <p>
      [PLACEHOLDER — replace with real legal content before going to production.]
    </p>
    <p>
      This privacy policy describes how [PLACEHOLDER — Company Name] ("we", "us", or "our") collects, uses,
      and discloses information about you when you visit our website or use our services.
    </p>
    <h2>1. Information We Collect</h2>
    <p>
      [PLACEHOLDER — Describe what personal data is collected. Examples: account info (name, email),
      proposal form data (phone, business goal), analytics data, cookies, chatbot transcripts, etc.]
    </p>
    <h2>2. How We Use Your Information</h2>
    <p>
      [PLACEHOLDER — Describe purposes: providing services, sending proposals/quotes, analytics,
      marketing communications (with consent), security, compliance.]
    </p>
    <h2>3. Sharing Your Information</h2>
    <p>
      [PLACEHOLDER — List third-party processors (e.g. hosting, email, analytics, ad networks) and the
      legal basis for sharing. Also describe when we may share with law enforcement.]
    </p>
    <h2>4. Cookies & Tracking</h2>
    <p>
      [PLACEHOLDER — Describe cookies, GA4, advertising pixels, localStorage usage, and how users can
      opt out (browser settings, GA opt-out plugin, etc.).]
    </p>
    <h2>5. Your Rights</h2>
    <p>
      [PLACEHOLDER — Include access, correction, deletion, objection, data portability, withdraw
      consent, and lodge-with-supervisory-authority rights per GDPR / CCPA / PIPL / local laws.]
    </p>
    <h2>6. Data Retention</h2>
    <p>
      [PLACEHOLDER — How long each category of data is kept and the rationale (legal obligation,
      legitimate interest, consent withdrawal).]
    </p>
    <h2>7. Security</h2>
    <p>
      [PLACEHOLDER — Describe reasonable security measures but note no method is 100% secure.]
    </p>
    <h2>8. International Transfers</h2>
    <p>
      [PLACEHOLDER — If applicable: mention adequacy decisions, SCCs, or other transfer mechanisms.]
    </p>
    <h2>9. Children's Privacy</h2>
    <p>
      [PLACEHOLDER — Services are not directed at users under 13/16; we do not knowingly collect data.]
    </p>
    <h2>10. Changes to This Policy</h2>
    <p>
      [PLACEHOLDER — How updates are communicated (email, notice on-site, "Last updated" date).]
    </p>
    <h2>11. Contact</h2>
    <p>
      [PLACEHOLDER — Provide contact email/address for privacy inquiries and DPO info if applicable.]
    </p>
  </LegalPage>
);

const TermsOfService = () => (
  <LegalPage title="Terms of Service" icon="fas fa-file-contract">
    <p>
      [PLACEHOLDER — replace with real legal content before going to production.]
    </p>
    <p>
      These Terms of Service ("Terms") are a binding agreement between you and
      [PLACEHOLDER — Company Name] ("we", "us", or "our") that govern your access to and use of the
      Clickaaro website and services.
    </p>
    <h2>1. Acceptance of Terms</h2>
    <p>
      [PLACEHOLDER — By accessing or using the site you agree to be bound. If you do not agree, do not use.]
    </p>
    <h2>2. Account & Eligibility</h2>
    <p>
      [PLACEHOLDER — You must be of legal age/contractual capacity; accurate info; password security;
      no sharing of credentials; immediate notification of breach.]
    </p>
    <h2>3. Services & Payment</h2>
    <p>
      [PLACEHOLDER — Scope of marketing services; proposal process; payment terms, late fees,
      currency, refunds/cancellations, scope creep handling, change orders.]
    </p>
    <h2>4. Intellectual Property</h2>
    <p>
      [PLACEHOLDER — Ownership of pre-existing materials, deliverables upon full payment, client
      grants to use their trademarks/content during engagement, moral rights attribution if required.]
    </p>
    <h2>5. User Conduct</h2>
    <p>
      [PLACEHOLDER — No unlawful, infringing, disruptive, malware, spam, scraping, or attempt to
      bypass security; no reverse engineering of site; no impersonation.]
    </p>
    <h2>6. Confidentiality</h2>
    <p>
      [PLACEHOLDER — Mutual non-disclosure of non-public info; permitted exceptions (law, court order);
      return/destruction of materials on termination.]
    </p>
    <h2>7. Disclaimers</h2>
    <p>
      [PLACEHOLDER — Services provided on "as is, as available" basis; no warranty of merchantability,
      fitness, or non-infringement; ROI/results examples are not guarantees.]
    </p>
    <h2>8. Limitation of Liability</h2>
    <p>
      [PLACEHOLDER — Exclusion of indirect/consequential/punitive damages; total liability cap at
      fees paid by client in the last 6/12 months; carve-outs for gross negligence/willful misconduct if required.]
    </p>
    <h2>9. Indemnification</h2>
    <p>
      [PLACEHOLDER — Client indemnifies us for claims arising from their breach, their content,
      third-party IP claims related to their materials, etc.]
    </p>
    <h2>10. Term & Termination</h2>
    <p>
      [PLACEHOLDER — How either party may terminate (notice periods, for cause, for convenience);
      consequences: pro-rated fees, ownership of work-in-progress, survival of certain clauses.]
    </p>
    <h2>11. Governing Law & Dispute Resolution</h2>
    <p>
      [PLACEHOLDER — Jurisdiction and venue; arbitration vs. courts; choice of law; class action waiver if allowed.]
    </p>
    <h2>12. Modifications</h2>
    <p>
      [PLACEHOLDER — We may update Terms; material changes communicated via email or prominent notice;
      continued use = acceptance.]
    </p>
    <h2>13. Severability & Entire Agreement</h2>
    <p>
      [PLACEHOLDER — If any term is unenforceable it is severed; these Terms supersede prior oral/written agreements.]
    </p>
    <h2>14. Contact</h2>
    <p>
      [PLACEHOLDER — Email/address for notices and legal correspondence.]
    </p>
  </LegalPage>
);

const useHashRoute = () => {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
};

const KNOWN_HASHES = new Set([
  '',
  '#',
  '#hero',
  '#services',
  '#results',
  '#portfolio',
  '#about',
  '#contact-details',
  '#contact',
  '#privacy-policy',
  '#terms-of-service',
]);

function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loginOpen, setLoginOpen] = useState(false);
  const hash = useHashRoute();

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    window.location.hash = '';
  };

  const isAdminRoute = hash.startsWith('#admin') || hash.startsWith('#/admin');
  const normalizedHash = hash.split('?')[0].split('#/').join('#').split('#').filter(Boolean).map(s => `#${s}`).join('') || hash;
  const isPrivacyRoute = hash.startsWith('#privacy-policy') || normalizedHash.startsWith('#privacy-policy');
  const isTermsRoute = hash.startsWith('#terms-of-service') || normalizedHash.startsWith('#terms-of-service');
  const isLegalRoute = isPrivacyRoute || isTermsRoute;
  const isKnownHash = KNOWN_HASHES.has(hash) || isAdminRoute || isLegalRoute ||
    [...KNOWN_HASHES].some(k => k && hash.startsWith(k)) ||
    normalizedHash.startsWith('#admin') || normalizedHash.startsWith('#/admin');

  return (
    <div className="App">
      <ScrollProgressBar />
      <Navbar onLoginClick={() => setLoginOpen(true)} user={user} onLogout={handleLogout} />
      <LoginModal 
        isOpen={loginOpen} 
        onClose={() => setLoginOpen(false)} 
        onLogin={handleLogin}
      />
      
      {!isKnownHash && !isAdminRoute && !isLegalRoute ? (
        <NotFound />
      ) : isAdminRoute ? (
        <AdminPanel user={user} onLogout={handleLogout} />
      ) : isPrivacyRoute ? (
        <PrivacyPolicy />
      ) : isTermsRoute ? (
        <TermsOfService />
      ) : (
        <>
          <Hero />
          <Services />
          <ResultsSection />
          <Portfolio />
          <AboutSection />
          <YouTubeSection />
          <ContactSection user={user} onLoginClick={() => setLoginOpen(true)} />
        </>
      )}

      <Footer user={user} onLoginClick={() => setLoginOpen(true)} />
      {!isAdminRoute && (
        <>
          <Chatbot />
          <FloatingActions />
        </>
      )}
    </div>
  );
}

export default App;
