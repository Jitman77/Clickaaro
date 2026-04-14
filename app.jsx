const { useState, useEffect, useRef } = React;
const { Engine, Render, Runner, Bodies, World, Events, Vector } = Matter;

const Navbar = ({ onLoginClick, user, onLogout }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <nav className={`navbar ${isMenuOpen ? 'menu-open' : ''}`}>
            <div className="logo" onClick={() => window.location.href = '#'}>
                <img src="assets/logo.png" alt="Clickaaro Logo" className="nav-logo" />
                Clickaaro
            </div>
            
            <div className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
                <a href="#hero" onClick={() => setIsMenuOpen(false)}>Home</a>
                <a href="#services" onClick={() => setIsMenuOpen(false)}>Services</a>
                <a href="#results" onClick={() => setIsMenuOpen(false)}>Results</a>
                <a href="#portfolio" onClick={() => setIsMenuOpen(false)}>Portfolio</a>
                <a href="#about" onClick={() => setIsMenuOpen(false)}>About</a>
                {user ? (
                    <React.Fragment>
                        <span className="user-greeting">Hi, {user.name}</span>
                        <a href="#" className="btn-outline" onClick={(e) => { e.preventDefault(); onLogout(); setIsMenuOpen(false); }}>Logout</a>
                    </React.Fragment>
                ) : (
                    <React.Fragment>
                        <a href="#contact-details" className="btn-outline contact-btn" onClick={() => setIsMenuOpen(false)}>Contact Us</a>
                        <a href="#" className="login-link" onClick={(e) => { e.preventDefault(); onLoginClick(); setIsMenuOpen(false); }}>Login</a>
                    </React.Fragment>
                )}
            </div>

            <div className="menu-toggle" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                <div className="bar"></div>
                <div className="bar"></div>
                <div className="bar"></div>
            </div>
        </nav>
    );
};

const LoginModal = ({ isOpen, onClose, onLogin }) => {
    const [isSignup, setIsSignup] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [authMessage, setAuthMessage] = useState(null);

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

    const handleSubmit = (e) => {
        e.preventDefault();
        setAuthMessage(null);

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedPassword = password;

        if (!normalizedEmail) {
            setAuthMessage({ type: 'error', text: 'Please enter your Gmail address.' });
            return;
        }

        if (isSignup && !name.trim()) {
            setAuthMessage({ type: 'error', text: 'Please enter your full name.' });
            return;
        }

        if (!normalizedPassword) {
            setAuthMessage({ type: 'error', text: 'Please enter your password.' });
            return;
        }

        if (!isGmailAddress(normalizedEmail)) {
            setAuthMessage({ type: 'error', text: 'Please use a valid Gmail address (example@gmail.com).' });
            return;
        }

        if (isSignup) {
            const { score } = getPasswordStrength(normalizedPassword);
            if (score < 5) {
                setAuthMessage({ type: 'error', text: 'Use a strong password: 8+ chars with uppercase, lowercase, number, and special character.' });
                return;
            }
        }

        setIsLoading(true);
        setTimeout(() => {
            const accounts = JSON.parse(localStorage.getItem('accounts') || '{}');

            if (normalizedEmail === 'clickaro30@gmail.com' && normalizedPassword === 'deba@2004') {
                setIsLoading(false);
                onLogin({ name: 'Admin', isAdmin: true });
                onClose();
                window.location.hash = '#admin/requests';
                return;
            }

            if (isSignup) {
                if (accounts[normalizedEmail]) {
                    setIsLoading(false);
                    setAuthMessage({ type: 'error', text: 'Account already exists. Please sign in.' });
                    return;
                }

                accounts[normalizedEmail] = {
                    name: name.trim() || 'Explorer',
                    password: normalizedPassword,
                    createdAt: Date.now()
                };
                localStorage.setItem('accounts', JSON.stringify(accounts));

                setIsLoading(false);
                onLogin({ name: accounts[normalizedEmail].name, isAdmin: false });
                onClose();
                return;
            }

            if (!accounts[normalizedEmail]) {
                setIsLoading(false);
                setAuthMessage({ type: 'error', text: 'No account found. Please create an account first.' });
                return;
            }

            if (accounts[normalizedEmail].password !== normalizedPassword) {
                setIsLoading(false);
                setAuthMessage({ type: 'error', text: 'Incorrect password.' });
                return;
            }

            setIsLoading(false);
            onLogin({ name: accounts[normalizedEmail].name || 'Explorer', isAdmin: false });
            onClose();
        }, 1500);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="login-card" onClick={(e) => e.stopPropagation()}>
                <button className="close-btn" onClick={onClose}>&times;</button>
                <h2>{isSignup ? 'Create Account' : 'Welcome'} <span className="neon-text">{isSignup ? 'Now' : 'Explorer'}</span></h2>
                <p>{isSignup ? 'Join the marketing revolution' : 'Launch your marketing dashboard'}</p>
                <form className="login-form" onSubmit={handleSubmit} noValidate>
                    {isSignup && (
                        <div className="input-field">
                            <input 
                                type="text" 
                                placeholder="Full Name" 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required 
                            />
                        </div>
                    )}
                    <div className="input-field">
                        <input 
                            type="email" 
                            placeholder="Email Address" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value.replace(/\s+/g, '').toLowerCase())}
                            required 
                        />
                    </div>
                    <div className="input-field">
                        <input 
                            type="password" 
                            placeholder="Password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={isSignup ? 8 : undefined}
                            required 
                        />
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
                    {authMessage && (
                        <div className={`auth-message ${authMessage.type}`}>
                            {authMessage.text}
                        </div>
                    )}
                    <button type="submit" className="btn-primary neon-glow" disabled={isLoading}>
                        {isLoading ? <span className="loader"></span> : (isSignup ? 'Create Account' : 'Launch Account')}
                    </button>
                </form>
                <div className="form-footer">
                    <p>
                        {isSignup ? 'Already have an account?' : 'New to the galaxy?'} 
                        <a href="#" onClick={(e) => { 
                            e.preventDefault(); 
                            setIsSignup(!isSignup); 
                            setAuthMessage(null);
                            setPassword('');
                        }}>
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
    const elementsRef = useRef([]);

    useEffect(() => {
        const container = containerRef.current;
        const width = container.clientWidth;
        const height = container.clientHeight;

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

        const domElements = document.querySelectorAll('.physics-element');
        const bodiesMap = new Map();

        const isMobile = window.innerWidth <= 768;

        domElements.forEach((el, index) => {
            el.style.left = '0px';
            el.style.top = '0px';
            
            const rect = el.getBoundingClientRect();
            const elWidth = rect.width;
            const elHeight = rect.height;
            const type = el.getAttribute('data-type');
            
            const radius = Math.min(width, height) / (isMobile ? 4 : 3);
            const angleSpan = (Math.PI * 2) / domElements.length;
            
            let x = width / 2 + Math.cos(angleSpan * index) * radius * (Math.random() * 0.5 + 0.5);
            let y = height / 2 + Math.sin(angleSpan * index) * radius * (Math.random() * 0.5 + 0.5);

            // Add some padding to keep away from edges
            const padding = isMobile ? 40 : 100;
            x = Math.max(elWidth/2 + padding, Math.min(width - elWidth/2 - padding, x));
            y = Math.max(elHeight/2 + padding, Math.min(height - elHeight/2 - padding, y));

            const commonOptions = {
                frictionAir: 0.015,
                restitution: 0.7,
                density: type === 'circle' ? 0.001 : 0.003
            };

            let body = type === 'circle' 
                ? Bodies.circle(x, y, elWidth / 2, commonOptions)
                : Bodies.rectangle(x, y, elWidth, elHeight, { ...commonOptions, chamfer: { radius: 10 } });
            
            Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.02);
            Matter.Body.setVelocity(body, {
                x: (Math.random() - 0.5) * 2,
                y: (Math.random() - 0.5) * 2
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
        const handleMouseLeave = () => isMouseOver = false;

        container.addEventListener('mousemove', handleMouseMove);
        container.addEventListener('mouseleave', handleMouseLeave);

        Events.on(engine, 'beforeUpdate', () => {
            bodiesMap.forEach(({ body }) => {
                if (Math.random() < 0.02) {
                    Matter.Body.applyForce(body, body.position, {
                        x: (Math.random() - 0.5) * 0.0003 * body.mass,
                        y: (Math.random() - 0.5) * 0.0003 * body.mass
                    });
                }

                if (isMouseOver) {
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
                if(distFromCenter > Math.min(width, height) / 3) {
                     const centerForceMag = 0.000005 * body.mass;
                     const centerVector = Matter.Vector.normalise({ x: centerX - body.position.x, y: centerY - body.position.y });
                     Matter.Body.applyForce(body, body.position, Matter.Vector.mult(centerVector, centerForceMag));
                }
            });
        });

        let animationFrameId;
        const syncDOM = () => {
            bodiesMap.forEach(({ body, width, height }, el) => {
                const x = body.position.x - width / 2;
                const y = body.position.y - height / 2;
                const angle = body.angle;
                el.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad)`;
            });
            animationFrameId = requestAnimationFrame(syncDOM);
        };

        const runner = Runner.create();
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
            container.removeEventListener('mousemove', handleMouseMove);
            container.removeEventListener('mouseleave', handleMouseLeave);
            cancelAnimationFrame(animationFrameId);
            Runner.stop(runner);
            Engine.clear(engine);
        };
    }, []);

    return (
        <section className="hero-section" id="hero" ref={containerRef}>
            <div id="matter-container"></div>
            <div className="hero-content">
                <h1 id="hero-headline" className="physics-element" data-type="rectangle">
                    Defying the Gravity of<br/><span className="neon-text">Traditional Marketing</span>
                </h1>
                <a href="#services" id="hero-cta" className="physics-element btn-primary neon-glow" data-type="rectangle">
                    Explore the Universe
                </a>
                <img src="assets/megaphone.png" id="icon-megaphone" className="physics-element floating-icon" data-type="circle" alt="Megaphone" />
                <img src="assets/graph.png" id="icon-graph" className="physics-element floating-icon" data-type="rectangle" alt="Graph" />
                <img src="assets/heart.png" id="icon-heart" className="physics-element floating-icon" data-type="circle" alt="Heart" />
            </div>
        </section>
    );
};

const Services = () => (
    <section className="services-section" id="services">
        <h2>Our <span className="neon-text-blue">Services</span></h2>
        <div className="services-grid">
            <div className="service-card">
                <h3>SEO Optimization</h3>
                <p>Propel your visibility to the top of search galaxies.</p>
            </div>
            <div className="service-card">
                <h3>PPC Campaigns</h3>
                <p>Hyper-targeted ads that deliver astronomical ROI.</p>
            </div>
            <div className="service-card">
                <h3>Social Media</h3>
                <p>Create gravity around your brand with stellar content.</p>
            </div>
        </div>
    </section>
);

const Portfolio = () => (
    <section className="portfolio-section" id="portfolio">
        <h2 className="section-title">Case <span className="neon-text-pink">Studies</span></h2>
        <div className="portfolio-grid">
            <div className="portfolio-card glass-card">
                <div className="portfolio-img-wrapper">
                    <img src="assets/portfolio_real_estate.png" alt="NexGen Real Estate" />
                </div>
                <div className="portfolio-info">
                    <h3>NexGen Real Estate</h3>
                    <p>AI-driven property valuation & SEO dominance.</p>
                    <span className="tag">Web Design & SEO</span>
                </div>
            </div>
            <div className="portfolio-card glass-card">
                <div className="portfolio-img-wrapper">
                    <img src="assets/portfolio_fashion.png" alt="Aero Fashion" />
                </div>
                <div className="portfolio-info">
                    <h3>Aero Fashion</h3>
                    <p>Cross-platform PPC campaign resulting in 7.8x ROAS.</p>
                    <span className="tag">Paid Ads</span>
                </div>
            </div>
            <div className="portfolio-card glass-card">
                <div className="portfolio-img-wrapper portfolio-placeholder">
                    <div className="placeholder-content">
                        <i className="fas fa-rocket"></i>
                        <span>Coming Soon</span>
                    </div>
                </div>
                <div className="portfolio-info">
                    <h3>TechNova Branding</h3>
                    <p>Future-proof social identity & brand strategy.</p>
                    <span className="tag">Branding</span>
                </div>
            </div>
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
                    <div className="result-value">300%</div>
                    <div className="result-label">Average ROI Growth</div>
                </div>
                <div className="result-card glass-card">
                    <div className="result-icon pink-glow"><i className="fas fa-users"></i></div>
                    <div className="result-value">1.2M+</div>
                    <div className="result-label">Reach per Campaign</div>
                </div>
                <div className="result-card glass-card">
                    <div className="result-icon green-glow"><i className="fas fa-rocket"></i></div>
                    <div className="result-value">50k+</div>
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

    useEffect(() => {
        if (user && !user.isAdmin) {
            setName(user.name || '');
        }
    }, [user]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!user) {
            onLoginClick();
            return;
        }
        const proposal = {
            id: Date.now(),
            name,
            phone,
            goal,
            timestamp: new Date().toLocaleString()
        };
        const existingProposals = JSON.parse(localStorage.getItem('proposals') || '[]');
        localStorage.setItem('proposals', JSON.stringify([...existingProposals, proposal]));
        
        setIsSubmitted(true);
        setName(user ? user.name : '');
        setPhone('');
        setGoal('');
        setTimeout(() => setIsSubmitted(false), 3000);
    };

    return (
        <section className="contact-highlight-section" id="contact-details">
            <div className="contact-highlight-container">
                <div className="info-card glass-card">
                    <div className="info-header">
                        <img src="assets/logo.png" alt="Clickaaro Logo" className="info-logo" />
                        <span className="brand-name">Clickaaro</span>
                    </div>
                    <div className="highlight-tag">START TODAY</div>
                    <h3>Design, Innovation and Growth</h3>
                    <div className="contact-details">
                        <p>📞 <strong>Phone:</strong> +91-7908755843</p>
                        <p>📧 <strong>Gmail:</strong> clickaro30@gmail.com</p>
                        <p>📍 <strong>Address:</strong> English Bazar, Malda, West Bengal - 732101</p>
                    </div>
                    <div className="social-follow">
                        <h4>Follow us</h4>
                        <div className="social-row">
                            <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" title="Facebook">
                                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                            </a>
                            <a href="https://www.instagram.com/clickaaro/" target="_blank" rel="noopener noreferrer" title="Instagram">
                                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                            </a>
                        </div>
                    </div>
                </div>

                <div className="form-card glass-card">
                    <form className="proposal-form" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Full Name</label>
                            <input 
                                type="text" 
                                placeholder="Your name" 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required 
                            />
                        </div>
                        <div className="form-group">
                                <label>Phone Number</label>
                                <input 
                                    type="tel" 
                                    placeholder="Your phone number" 
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value.replace(/[^0-9+]/g, ''))}
                                    pattern="^[+]?[0-9]{10,15}$"
                                    title="Please enter a valid phone number (10-15 digits, optional + prefix)"
                                    required 
                                />
                            </div>
                        <div className="form-group">
                            <label>Business Goal</label>
                            <textarea 
                                placeholder="Tell us what growth looks like for you" 
                                rows="4"
                                value={goal}
                                onChange={(e) => setGoal(e.target.value)}
                            ></textarea>
                        </div>
                        <button type="submit" className="btn-primary neon-glow" disabled={isSubmitted}>
                            {isSubmitted ? 'Sent Successfully!' : 'Request Proposal'}
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
};

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [sessionId] = useState(() => `session_${Date.now()}`);
    const [messages, setMessages] = useState([
        { type: 'bot', text: 'Hi! I am Clickaaro AI. How can I help you today?', timestamp: new Date().toLocaleString() }
    ]);

    useEffect(() => {
        if (messages.length > 1) {
            const chatHistory = JSON.parse(localStorage.getItem('chatHistory') || '{}');
            chatHistory[sessionId] = {
                id: sessionId,
                messages,
                lastUpdated: new Date().toLocaleString(),
                lastUpdatedAt: Date.now()
            };
            localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
        }
    }, [messages, sessionId]);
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

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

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
        
        // Check for contact related keywords specifically to ensure accuracy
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
            <div className="chatbot-window glass-card">
                <div className="chatbot-header">
                    <img src="assets/logo.png" alt="Bot Logo" className="bot-logo-small" />
                    <span>Clickaaro AI</span>
                    <button className="close-chat" onClick={() => setIsOpen(false)}>&times;</button>
                </div>
                <div className="chatbot-messages">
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
                    />
                    <button type="submit"><i className="fas fa-paper-plane"></i></button>
                </form>
            </div>
            <button className="chatbot-btn neon-glow" onClick={() => setIsOpen(!isOpen)}>
                <i className="fas fa-robot"></i> <span>Chat with AI</span>
            </button>
        </div>
    );
};

const FloatingActions = () => (
    <React.Fragment>
        <a href="https://wa.me/917908755843" className="floating-btn whatsapp-btn" target="_blank" rel="noopener noreferrer">
            <i className="fa-brands fa-whatsapp"></i> <span>WhatsApp Us</span>
        </a>
        <a href="tel:+917908755843" className="floating-btn call-btn">
            <i className="fas fa-phone-alt"></i> <span>Give Us a Call</span>
        </a>
        <button className="back-to-top" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            <i className="fas fa-arrow-up"></i>
        </button>
    </React.Fragment>
);

const Footer = ({ user, onLoginClick }) => (
    <footer className="footer-section" id="contact">
        <div className="footer-grid">
            <div className="footer-col brand-col">
                <div className="logo">Clickaaro</div>
                <p className="tagline">Defying the physical limits of traditional marketing through data and design.</p>
                <div className="social-links">
                    <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer"><i className="fa-brands fa-facebook-f"></i></a>
                    <a href="https://www.instagram.com/clickaaro/" target="_blank" rel="noopener noreferrer"><i className="fa-brands fa-instagram"></i></a>
                </div>
            </div>
            
            <div className="footer-col">
                <h4>Services</h4>
                <ul>
                    <li><a href="#services">SEO Optimization</a></li>
                    <li><a href="#services">PPC Campaigns</a></li>
                    <li><a href="#services">Social Media</a></li>
                    <li><a href="#services">Brand Strategy</a></li>
                </ul>
            </div>
            
            <div className="footer-col">
                <h4>Resources</h4>
                <ul>
                    <li><a href="#">Case Studies</a></li>
                    <li><a href="#">Gravity Guide</a></li>
                    <li><a href="#">Agency Blog</a></li>
                    <li><a href="#">Support Center</a></li>
                </ul>
            </div>
            
            <div className="footer-col contact-form-col">
                <h4>Ready to Launch?</h4>
                <form className="contact-form" onSubmit={(e) => { 
                    e.preventDefault(); 
                    if (!user) {
                        onLoginClick();
                    } else {
                        window.location.hash = '#contact-details';
                    }
                }}>
                    {!user ? (
                        <React.Fragment>
                            <input type="email" placeholder="Your Email" required />
                            <button type="submit" className="btn-submit">Start Journey</button>
                        </React.Fragment>
                    ) : (
                        <React.Fragment>
                            <p className="footer-welcome">Welcome back, <strong>{user.name}</strong>!</p>
                            <button type="submit" className="btn-submit">Request Proposal</button>
                        </React.Fragment>
                    )}
                </form>
            </div>
        </div>
        <div className="footer-bottom">
            <p>&copy; 2026 Clickaaro Digital Marketing. All rights reserved.</p>
        </div>
    </footer>
);

const AdminPanel = ({ onLogout }) => {
    const [proposals, setProposals] = useState([]);
    const [chatHistory, setChatHistory] = useState({});
    const [activePage, setActivePage] = useState('requests');

    useEffect(() => {
        const savedProposals = JSON.parse(localStorage.getItem('proposals') || '[]');
        const savedChats = JSON.parse(localStorage.getItem('chatHistory') || '{}');
        setProposals([...savedProposals].sort((a, b) => b.id - a.id));
        setChatHistory(savedChats);
    }, []);

    useEffect(() => {
        const syncFromHash = () => {
            const hash = window.location.hash || '';
            if (hash.startsWith('#admin/chats')) {
                setActivePage('chats');
                return;
            }
            setActivePage('requests');
        };
        syncFromHash();
        window.addEventListener('hashchange', syncFromHash);
        return () => window.removeEventListener('hashchange', syncFromHash);
    }, []);

    const deleteProposal = (id) => {
        const updated = proposals.filter(p => p.id !== id);
        setProposals(updated);
        localStorage.setItem('proposals', JSON.stringify([...updated].sort((a, b) => a.id - b.id)));
    };

    const deleteChat = (id) => {
        const updated = { ...chatHistory };
        delete updated[id];
        setChatHistory(updated);
        localStorage.setItem('chatHistory', JSON.stringify(updated));
    };

    return (
        <div className="admin-panel">
            <div className="admin-header">
                <h2>Admin <span className="neon-text">Panel</span></h2>
                <div className="admin-nav">
                    <button 
                        className={activePage === 'requests' ? 'active' : ''} 
                        onClick={() => window.location.hash = '#admin/requests'}
                    >
                        Requests
                    </button>
                    <button 
                        className={activePage === 'chats' ? 'active' : ''} 
                        onClick={() => window.location.hash = '#admin/chats'}
                    >
                        Chat History
                    </button>
                    <button className="btn-outline" onClick={onLogout}>Logout</button>
                </div>
            </div>

            <div className="admin-content">
                {activePage === 'requests' ? (
                    proposals.length > 0 ? (
                        proposals.map(p => (
                            <div key={p.id} className="proposal-card">
                                <div className="card-header">
                                    <h4>Request from {p.name}</h4>
                                    <span className="timestamp">{p.timestamp}</span>
                                </div>
                                <div className="proposal-details">
                                    <p><strong>Phone:</strong> {p.phone}</p>
                                    <p><strong>Goal:</strong> {p.goal || 'N/A'}</p>
                                </div>
                                <div className="admin-controls">
                                    <button className="btn-delete" onClick={() => deleteProposal(p.id)}>Delete</button>
                                </div>
                            </div>
                        ))
                    ) : <div className="no-data">No requests received yet.</div>
                ) : (
                    Object.keys(chatHistory).length > 0 ? (
                        Object.values(chatHistory)
                            .sort((a, b) => (b.lastUpdatedAt || 0) - (a.lastUpdatedAt || 0))
                            .map(session => (
                            <div key={session.id} className="chat-session-card">
                                <div className="card-header">
                                    <h4>Session: {session.id}</h4>
                                    <span className="timestamp">Last Active: {session.lastUpdated}</span>
                                </div>
                                <div className="chat-history-viewer">
                                    {session.messages.map((msg, idx) => (
                                        <div key={idx} className={`chat-msg ${msg.type}`}>
                                            <strong>{msg.type === 'bot' ? 'AI:' : 'User:'}</strong> {msg.text}
                                            <div className="timestamp" style={{fontSize: '0.7rem'}}>{msg.timestamp}</div>
                                        </div>
                                    ))}
                                </div>
                                <div className="admin-controls">
                                    <button className="btn-delete" onClick={() => deleteChat(session.id)}>Delete Session</button>
                                </div>
                            </div>
                        ))
                    ) : <div className="no-data">No chat history available.</div>
                )}
            </div>
        </div>
    );
};

const App = () => {
    const [user, setUser] = useState(null);
    const [showLoginModal, setShowLoginModal] = useState(false);

    const handleLogin = (userData) => setUser(userData);
    const handleLogout = () => {
        setUser(null);
        window.location.hash = '#';
    };

    if (user && user.isAdmin) {
        return (
            <React.Fragment>
                <Navbar user={user} onLogout={handleLogout} />
                <AdminPanel onLogout={handleLogout} />
            </React.Fragment>
        );
    }

    return (
        <React.Fragment>
            <Navbar 
                onLoginClick={() => setShowLoginModal(true)} 
                user={user}
                onLogout={handleLogout}
            />
            <Hero />
            <Services />
            <Portfolio />
            <ResultsSection />
            <AboutSection />
            <ContactSection user={user} onLoginClick={() => setShowLoginModal(true)} />
            <Footer user={user} onLoginClick={() => setShowLoginModal(true)} />
            <LoginModal 
                isOpen={showLoginModal} 
                onClose={() => setShowLoginModal(false)}
                onLogin={handleLogin}
            />
            <Chatbot />
            <FloatingActions />
        </React.Fragment>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
