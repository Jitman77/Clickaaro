window.addEventListener('load', () => {
    const Engine = Matter.Engine,
          Render = Matter.Render,
          Runner = Matter.Runner,
          Bodies = Matter.Bodies,
          World = Matter.World,
          Events = Matter.Events,
          Vector = Matter.Vector;

    const engine = Engine.create();
    // Zero Gravity!
    engine.world.gravity.y = 0; 
    engine.world.gravity.x = 0;

    const container = document.getElementById('hero');
    let width = container.clientWidth;
    let height = container.clientHeight;
    
    // Create soft boundaries so elements don't fly away infinitely
    const wallOptions = { isStatic: true, restitution: 0.8, friction: 0 };
    // We add padding out of bounds so they can fly slightly offscreen before bouncing back
    let ground, ceiling, leftWall, rightWall;

    const createWalls = () => {
        ground = Bodies.rectangle(width / 2, height + 100, width * 2, 100, wallOptions);
        ceiling = Bodies.rectangle(width / 2, -100, width * 2, 100, wallOptions);
        leftWall = Bodies.rectangle(-100, height / 2, 100, height * 2, wallOptions);
        rightWall = Bodies.rectangle(width + 100, height / 2, 100, height * 2, wallOptions);
        World.add(engine.world, [ground, ceiling, leftWall, rightWall]);
    };
    createWalls();

    // Map DOM elements to Physics Bodies
    const elements = document.querySelectorAll('.physics-element');
    const bodiesMap = new Map();

    elements.forEach((el, index) => {
        // Render it initially at 0,0 to get exact dimensions
        el.style.left = '0px';
        el.style.top = '0px';
        
        const rect = el.getBoundingClientRect();
        const elWidth = rect.width;
        const elHeight = rect.height;
        
        const type = el.getAttribute('data-type');
        
        // Distribute them radially around the center to avoid stacking
        const radius = Math.min(width, height) / 3;
        const angleSpan = (Math.PI * 2) / elements.length;
        
        let x = width / 2 + Math.cos(angleSpan * index) * radius * (Math.random() * 0.5 + 0.5);
        let y = height / 2 + Math.sin(angleSpan * index) * radius * (Math.random() * 0.5 + 0.5);

        // Keep them inside initially
        x = Math.max(elWidth/2, Math.min(width - elWidth/2, x));
        y = Math.max(elHeight/2, Math.min(height - elHeight/2, y));

        let body;
        const commonOptions = {
            frictionAir: 0.015, // Light friction in space
            restitution: 0.7, // Bounciness
            density: type === 'circle' ? 0.001 : 0.003
        };

        if (type === 'circle') {
            body = Bodies.circle(x, y, elWidth / 2, commonOptions);
        } else {
            body = Bodies.rectangle(x, y, elWidth, elHeight, {
                ...commonOptions,
                chamfer: { radius: 10 }
            });
        }
        
        // Add minimal random starting motion
        Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.02);
        Matter.Body.setVelocity(body, {
            x: (Math.random() - 0.5) * 2,
            y: (Math.random() - 0.5) * 2
        });

        World.add(engine.world, body);
        bodiesMap.set(el, { body, width: elWidth, height: elHeight });
        
        // Reveal element
        el.classList.add('loaded');
    });

    // Mouse Repulsion logic
    let mousePosition = { x: width / 2, y: height / 2 };
    let isMouseOver = false;

    container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        mousePosition.x = e.clientX - rect.left;
        mousePosition.y = e.clientY - rect.top;
        isMouseOver = true;
    });

    container.addEventListener('mouseleave', () => {
        isMouseOver = false;
    });

    Events.on(engine, 'beforeUpdate', () => {
        bodiesMap.forEach(({ body }) => {
            // Random tiny cosmic drift forces so they never stop moving completely
            if (Math.random() < 0.02) {
                Matter.Body.applyForce(body, body.position, {
                    x: (Math.random() - 0.5) * 0.0003 * body.mass,
                    y: (Math.random() - 0.5) * 0.0003 * body.mass
                });
            }

            // Mouse Repulsion
            if (isMouseOver) {
                const dx = body.position.x - mousePosition.x;
                const dy = body.position.y - mousePosition.y;
                const distSq = dx*dx + dy*dy;
                const maxDist = 300; // Interaction radius

                if (distSq < maxDist * maxDist) {
                    const dist = Math.sqrt(distSq);
                    const forceMagnitude = (maxDist - dist) * 0.00001 * body.mass;
                    const forceVector = Matter.Vector.normalise({ x: dx, y: dy });
                    Matter.Body.applyForce(body, body.position, Matter.Vector.mult(forceVector, forceMagnitude));
                }
            }
            
            // Soft centering force so they don't drift completely to edges and stay there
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

    // Sync DOM elements to Matter.js bodies loop
    const syncDOM = () => {
        bodiesMap.forEach(({ body, width, height }, el) => {
            const x = body.position.x - width / 2;
            const y = body.position.y - height / 2;
            const angle = body.angle;
            
            el.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad)`;
        });
        requestAnimationFrame(syncDOM);
    };

    Runner.run(Runner.create(), engine);
    syncDOM();
    
    // Resize Handler
    window.addEventListener('resize', () => {
        width = container.clientWidth;
        height = container.clientHeight;
        Matter.Body.setPosition(ground, { x: width / 2, y: height + 100 });
        Matter.Body.setPosition(ceiling, { x: width / 2, y: -100 });
        Matter.Body.setPosition(leftWall, { x: -100, y: height / 2 });
        Matter.Body.setPosition(rightWall, { x: width + 100, y: height / 2 });
    });
});
