/* ==========================================================================
   ALBIN K THOMAS PORTFOLIO - CORE ENGINE & INTERACTION UTILITIES
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Core Modules
    initStatusTicker();
    initThemeSwitcher();
    initTextScramble();
    initReactiveCanvas();
    init3dTilt();
    initMagneticHover();
    initSkillsGrid();
    initHackCraftMock();
    initTimelineAccordion();
    initContactTerminal();
    initUptimeCounter();
});

/* --------------------------------------------------------------------------
   1. Live Status Ticker Latency Fluctuations
   -------------------------------------------------------------------------- */
function initStatusTicker() {
    const latencyIndicator = document.getElementById('telemetryLatency');
    if (!latencyIndicator) return;
    
    // Simulate real-time backend API ping variation
    setInterval(() => {
        const randomPing = Math.floor(Math.random() * 8) + 20; // 20ms to 27ms
        latencyIndicator.textContent = `${randomPing} ms`;
        
        // Also update ticker if present
        const ticker = document.getElementById('topTicker');
        if (ticker) {
            const systemPingSpan = ticker.querySelector('.ticker-content span:last-child');
            if (systemPingSpan) {
                systemPingSpan.innerHTML = `SYSTEM METRICS: STABLE // LATENCY: ${randomPing}MS`;
            }
        }
    }, 4000);
}

/* --------------------------------------------------------------------------
   2. Floating Theme Swapper (Global Accent Config)
   -------------------------------------------------------------------------- */
function initThemeSwitcher() {
    const switcher = document.getElementById('themeSwitcher');
    const accentLabel = document.getElementById('activeAccentLabel');
    if (!switcher || !accentLabel) return;

    // Default configuration (saved state or blue default)
    const storedTheme = localStorage.getItem('portfolio-accent') || 'blue';
    if (storedTheme === 'orange') {
        document.body.classList.remove('theme-blue');
        document.body.classList.add('theme-orange');
        accentLabel.textContent = 'ORANGE';
    } else {
        document.body.classList.remove('theme-orange');
        document.body.classList.add('theme-blue');
        accentLabel.textContent = 'BLUE';
    }

    switcher.addEventListener('click', () => {
        if (document.body.classList.contains('theme-blue')) {
            document.body.classList.remove('theme-blue');
            document.body.classList.add('theme-orange');
            accentLabel.textContent = 'ORANGE';
            localStorage.setItem('portfolio-accent', 'orange');
            showToast('Accent Config swapped globally to HYPER_ORANGE');
        } else {
            document.body.classList.remove('theme-orange');
            document.body.classList.add('theme-blue');
            accentLabel.textContent = 'BLUE';
            localStorage.setItem('portfolio-accent', 'blue');
            showToast('Accent Config swapped globally to NEON_BLUE');
        }
        
        // Refresh canvas colors
        if (window.refreshCanvasTheme) {
            window.refreshCanvasTheme();
        }
    });
}

/* --------------------------------------------------------------------------
   3. Text Scramble & Decoding Effects
   -------------------------------------------------------------------------- */
function initTextScramble() {
    const scrambleElements = document.querySelectorAll('.text-scramble');
    
    class Scrambler {
        constructor(el) {
            this.el = el;
            this.chars = '!<>-_\\/[]{}—=+*^?#________0123456789';
            this.update = this.update.bind(this);
        }
        
        setText(newText) {
            const oldText = this.el.innerText;
            const length = Math.max(oldText.length, newText.length);
            const promise = new Promise((resolve) => this.resolve = resolve);
            this.queue = [];
            for (let i = 0; i < length; i++) {
                const from = oldText[i] || '';
                const to = newText[i] || '';
                const start = Math.floor(Math.random() * 40);
                const end = start + Math.floor(Math.random() * 40);
                this.queue.push({ from, to, start, end, char: '' });
            }
            cancelAnimationFrame(this.frameRequest);
            this.frame = 0;
            this.update();
            return promise;
        }
        
        update() {
            let output = '';
            let complete = 0;
            for (let i = 0, n = this.queue.length; i < n; i++) {
                let { from, to, start, end, char } = this.queue[i];
                if (this.frame >= end) {
                    complete++;
                    output += to;
                } else if (this.frame >= start) {
                    if (!char || Math.random() < 0.28) {
                        char = this.randomChar();
                        this.queue[i].char = char;
                    }
                    output += `<span class="text-accent">${char}</span>`;
                } else {
                    output += from;
                }
            }
            this.el.innerHTML = output;
            if (complete === this.queue.length) {
                this.resolve();
            } else {
                this.frameRequest = requestAnimationFrame(this.update);
                this.frame++;
            }
        }
        
        randomChar() {
            return this.chars[Math.floor(Math.random() * this.chars.length)];
        }
    }

    scrambleElements.forEach((el) => {
        const text = el.getAttribute('data-scramble-text') || el.innerText;
        const scrambler = new Scrambler(el);
        
        // Initial Scramble
        setTimeout(() => {
            scrambler.setText(text);
        }, 300);

        // Hover Scramble
        el.addEventListener('mouseenter', () => {
            scrambler.setText(text);
        });
    });
}

/* --------------------------------------------------------------------------
   4. High-Performance Particle Grid Background
   -------------------------------------------------------------------------- */
function initReactiveCanvas() {
    const canvas = document.getElementById('heroCanvasGrid');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;

    let points = [];
    const spacing = 45; // grid cell dimension
    let mouse = { x: null, y: null, targetX: null, targetY: null, radius: 140 };

    // Accent colors extracted from styles
    let primaryAccentColor = '';
    
    function updateColors() {
        primaryAccentColor = getComputedStyle(document.body).getPropertyValue('--accent-primary').trim();
    }
    updateColors();
    window.refreshCanvasTheme = updateColors;

    class GridPoint {
        constructor(x, y) {
            this.baseX = x;
            this.baseY = y;
            this.x = x;
            this.y = y;
            this.vx = 0;
            this.vy = 0;
            this.angle = Math.random() * Math.PI * 2;
            this.driftSpeed = 0.2 + Math.random() * 0.4;
            this.driftRadius = 3 + Math.random() * 6;
        }

        update() {
            // 1. Core drift rotation oscillation
            this.angle += 0.01 * this.driftSpeed;
            const targetDriftX = this.baseX + Math.cos(this.angle) * this.driftRadius;
            const targetDriftY = this.baseY + Math.sin(this.angle) * this.driftRadius;

            // 2. Mouse Repel Warp force
            if (mouse.x !== null) {
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < mouse.radius) {
                    const force = (mouse.radius - dist) / mouse.radius;
                    // repel away from mouse position
                    const forceDirectionX = dx / dist;
                    const forceDirectionY = dy / dist;
                    
                    const targetX = this.x - forceDirectionX * force * 35;
                    const targetY = this.y - forceDirectionY * force * 35;
                    
                    this.x += (targetX - this.x) * 0.1;
                    this.y += (targetY - this.y) * 0.1;
                    return; // skip standard drift return
                }
            }

            // Return to drift state
            this.x += (targetDriftX - this.x) * 0.08;
            this.y += (targetDriftY - this.y) * 0.08;
        }
    }

    function initPoints() {
        points = [];
        const cols = Math.ceil(width / spacing) + 2;
        const rows = Math.ceil(height / spacing) + 2;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const x = c * spacing - spacing / 2;
                const y = r * spacing - spacing / 2;
                points.push(new GridPoint(x, y));
            }
        }
    }

    function drawGrid() {
        ctx.clearRect(0, 0, width, height);
        ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--border-gunmetal').trim() || '#1F2833';
        ctx.lineWidth = 1;

        // Draw connections / mesh segments
        const cols = Math.ceil(width / spacing) + 2;
        
        for (let i = 0; i < points.length; i++) {
            const p = points[i];
            const col = i % cols;
            
            // Connect to right neighbor
            if (col < cols - 1 && i + 1 < points.length) {
                const rightNode = points[i + 1];
                const dx = rightNode.x - p.x;
                const dy = rightNode.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < spacing * 1.8) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(rightNode.x, rightNode.y);
                    ctx.stroke();
                }
            }

            // Connect to bottom neighbor
            if (i + cols < points.length) {
                const bottomNode = points[i + cols];
                const dx = bottomNode.x - p.x;
                const dy = bottomNode.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < spacing * 1.8) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(bottomNode.x, bottomNode.y);
                    ctx.stroke();
                }
            }

            // Draw glowing points near the cursor
            if (mouse.x !== null) {
                const dx = mouse.x - p.x;
                const dy = mouse.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < mouse.radius) {
                    const opacity = (1 - dist / mouse.radius) * 0.7;
                    ctx.fillStyle = primaryAccentColor;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = primaryAccentColor;
                    ctx.fill();
                    ctx.shadowBlur = 0; // reset
                }
            }
        }
    }

    function animate() {
        // Smooth mouse move coordinates
        if (mouse.targetX !== null) {
            mouse.x += (mouse.targetX - mouse.x) * 0.15;
            mouse.y += (mouse.targetY - mouse.y) * 0.15;
        }

        points.forEach(p => p.update());
        drawGrid();
        requestAnimationFrame(animate);
    }

    // Event Handlers
    window.addEventListener('resize', () => {
        width = canvas.width = canvas.offsetWidth;
        height = canvas.height = canvas.offsetHeight;
        initPoints();
    });

    window.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.targetX = e.clientX - rect.left;
        mouse.targetY = e.clientY - rect.top;
    });

    window.addEventListener('mouseleave', () => {
        mouse.targetX = null;
        mouse.targetY = null;
        mouse.x = null;
        mouse.y = null;
    });

    // Initialize
    initPoints();
    animate();
}

/* --------------------------------------------------------------------------
   5. 3D Tilt Card Effects & Light Glare Calculations
   -------------------------------------------------------------------------- */
function init3dTilt() {
    const cards = document.querySelectorAll('.tilt-card');
    
    cards.forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // x coordinate inside element
            const y = e.clientY - rect.top;  // y coordinate inside element
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Calculate tilt percentages
            const rotateY = ((x - centerX) / centerX) * 8; // Max 8 deg rotation
            const rotateX = -((y - centerY) / centerY) * 8;
            
            // Apply transformations
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
            
            // Update light glare layer if it exists
            const glow = card.querySelector('.card-glow-layer');
            if (glow) {
                const xPercent = (x / rect.width) * 100;
                const yPercent = (y / rect.height) * 100;
                const primaryColor = getComputedStyle(document.body).getPropertyValue('--accent-primary-rgb').trim();
                glow.style.background = `radial-gradient(circle 220px at ${xPercent}% ${yPercent}%, rgba(${primaryColor}, 0.18), transparent 70%)`;
            }
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
            
            // Reset glow layer positioning
            const glow = card.querySelector('.card-glow-layer');
            if (glow) {
                const primaryColor = getComputedStyle(document.body).getPropertyValue('--accent-primary-rgb').trim();
                glow.style.background = `radial-gradient(circle 200px at 0% 0%, rgba(${primaryColor}, 0.12), transparent 70%)`;
            }
        });
    });
}

/* --------------------------------------------------------------------------
   6. Magnetic Hover Attraction Pull
   -------------------------------------------------------------------------- */
function initMagneticHover() {
    const magneticItems = document.querySelectorAll('.magnetic');
    
    magneticItems.forEach((item) => {
        item.addEventListener('mousemove', (e) => {
            const rect = item.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            
            // Distance between cursor and button center
            const deltaX = e.clientX - centerX;
            const deltaY = e.clientY - centerY;
            
            // Pull the element subtly (max offset 12px)
            const magneticPullX = deltaX * 0.32;
            const magneticPullY = deltaY * 0.32;
            
            item.style.transform = `translate3d(${magneticPullX}px, ${magneticPullY}px, 0)`;
            item.style.transition = 'none'; // absolute raw alignment
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.transform = 'translate3d(0, 0, 0)';
            item.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)'; // smooth bounce back
        });
    });
}

/* --------------------------------------------------------------------------
   7. Bento Grid Skills Highlight & Link Nodes
   -------------------------------------------------------------------------- */
function initSkillsGrid() {
    const skillNodes = document.querySelectorAll('.skill-node');
    
    skillNodes.forEach((node) => {
        node.addEventListener('mouseenter', () => {
            const linkIdsStr = node.getAttribute('data-links');
            if (!linkIdsStr) return;
            
            const linkIds = linkIdsStr.split(' ');
            linkIds.forEach((id) => {
                const targetNode = document.getElementById(id);
                if (targetNode) {
                    targetNode.classList.add('highlighted');
                }
            });
            
            // Highlight current element as secondary focal
            node.classList.add('highlighted-secondary');
        });
        
        node.addEventListener('mouseleave', () => {
            skillNodes.forEach((node) => {
                node.classList.remove('highlighted');
                node.classList.remove('highlighted-secondary');
            });
        });
    });
}

/* --------------------------------------------------------------------------
   8. HackCraft Sandbox Simulator Mockup (Signature Case Study)
   -------------------------------------------------------------------------- */
const hackCraftNiches = {
    ai: {
        prefixes: ['Neural', 'Synapse', 'Cortex', 'Cognitive', 'Tensor', 'Aether', 'Deep', 'Omni', 'Soma', 'Vector'],
        suffixes: ['Forge', 'Grid', 'Flow', 'Labs', 'IQ', 'Wave', 'Path', 'Nexus', 'Node', 'Core'],
        sloganTemplates: [
            "{name}: Intelligence, redefined.",
            "{name}: Shaping the neural landscape.",
            "{name}: Decentralizing cognitive power."
        ],
        palettes: [
            ['#0B0C10', '#00E5FF', '#1F2833', '#FFFFFF'],
            ['#090d16', '#ec4899', '#3b82f6', '#e2e8f0']
        ],
        logoConcepts: [
            {
                title: "Neural Mesh",
                desc: "A central node pulsing connection points.",
                draw: (color) => `<svg class="mock-logo-svg" viewBox="0 0 100 100" width="55" height="55">
                    <circle cx="50" cy="50" r="10" fill="none" stroke="${color}" stroke-width="4"/>
                    <circle cx="25" cy="30" r="5" fill="none" stroke="${color}" stroke-width="3"/>
                    <circle cx="75" cy="30" r="5" fill="none" stroke="${color}" stroke-width="3"/>
                    <circle cx="25" cy="70" r="5" fill="none" stroke="${color}" stroke-width="3"/>
                    <circle cx="75" cy="70" r="5" fill="none" stroke="${color}" stroke-width="3"/>
                    <line x1="50" y1="50" x2="25" y2="30" stroke="${color}" stroke-width="2" stroke-dasharray="2,2"/>
                    <line x1="50" y1="50" x2="75" y2="30" stroke="${color}" stroke-width="2" stroke-dasharray="2,2"/>
                    <line x1="50" y1="50" x2="25" y2="70" stroke="${color}" stroke-width="2" stroke-dasharray="2,2"/>
                    <line x1="50" y1="50" x2="75" y2="70" stroke="${color}" stroke-width="2" stroke-dasharray="2,2"/>
                </svg>`
            }
        ]
    },
    web3: {
        prefixes: ['Block', 'Ether', 'Chain', 'Ledger', 'Mint', 'Hash', 'Token', 'Helios', 'Peer'],
        suffixes: ['Pulse', 'Shift', 'Zero', 'Link', 'Mesh', 'Wave', 'Base', 'Vault', 'Flow', 'Key'],
        sloganTemplates: [
            "{name}: Decentralizing the modern world.",
            "{name}: Scalable trust, zero dependencies.",
            "{name}: Unlocking the peer-to-peer ledger."
        ],
        palettes: [
            ['#0c0f16', '#8b5cf6', '#10b981', '#f1f5f9'],
            ['#022c22', '#14b8a6', '#f59e0b', '#fafaf9']
        ],
        logoConcepts: [
            {
                title: "Isometric Block",
                desc: "Transparent isometric dimensional box.",
                draw: (color) => `<svg class="mock-logo-svg" viewBox="0 0 100 100" width="55" height="55">
                    <polygon points="50,20 80,35 80,65 50,80 20,65 20,35" fill="none" stroke="${color}" stroke-width="4"/>
                    <line x1="50" y1="80" x2="50" y2="50" stroke="${color}" stroke-width="3"/>
                    <line x1="20" y1="35" x2="50" y2="50" stroke="${color}" stroke-width="3"/>
                    <line x1="80" y1="35" x2="50" y2="50" stroke="${color}" stroke-width="3"/>
                </svg>`
            }
        ]
    },
    fintech: {
        prefixes: ['Apex', 'Volt', 'Capital', 'Yield', 'Ledger', 'Spend', 'Coin', 'Asset', 'Sentry'],
        suffixes: ['Flow', 'Pay', 'Zen', 'Vault', 'Scale', 'Link', 'Trust', 'Line', 'Metrics'],
        sloganTemplates: [
            "{name}: Finance at the speed of thought.",
            "{name}: Securing your digital asset velocity."
        ],
        palettes: [
            ['#0b1329', '#3a86c8', '#fbbf24', '#f8fafc'],
            ['#1c1917', '#0ea5e9', '#22c55e', '#f5f5f4']
        ],
        logoConcepts: [
            {
                title: "Asset Flow",
                desc: "An ascending dynamic scale curve.",
                draw: (color) => `<svg class="mock-logo-svg" viewBox="0 0 100 100" width="55" height="55">
                    <polyline points="20,80 40,65 55,70 80,30" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>
                    <polygon points="80,30 68,32 78,44" fill="${color}"/>
                </svg>`
            }
        ]
    },
    sustainability: {
        prefixes: ['Eco', 'Terra', 'Solar', 'Green', 'Bio', 'Enviro', 'Leaf', 'Root', 'Hydro'],
        suffixes: ['Sync', 'Loop', 'Grid', 'Wind', 'Sprout', 'Cycle', 'Hedge', 'Flow', 'Soil'],
        sloganTemplates: [
            "{name}: Engineering a circular, greener tomorrow.",
            "{name}: Eco-efficiency, powered by design."
        ],
        palettes: [
            ['#0f1710', '#10b981', '#a7f3d0', '#fafaf9'],
            ['#111827', '#84cc16', '#06b6d4', '#fcf8f2']
        ],
        logoConcepts: [
            {
                title: "Bio Leaf",
                desc: "Symmetrical structural leaf layout.",
                draw: (color) => `<svg class="mock-logo-svg" viewBox="0 0 100 100" width="55" height="55">
                    <path d="M50,18 C68,35 68,65 50,82 C32,65 32,35 50,18 Z" fill="none" stroke="${color}" stroke-width="4"/>
                    <line x1="50" y1="18" x2="50" y2="82" stroke="${color}" stroke-width="3"/>
                    <line x1="50" y1="45" x2="62" y2="35" stroke="${color}" stroke-width="2"/>
                    <line x1="50" y1="58" x2="38" y2="48" stroke="${color}" stroke-width="2"/>
                </svg>`
            }
        ]
    },
    healthtech: {
        prefixes: ['Bio', 'Gene', 'Life', 'Pulse', 'Health', 'Cure', 'Neuro', 'Synap', 'Cell'],
        suffixes: ['Matrix', 'Sentry', 'Pulse', 'Link', 'Forge', 'Base', 'Flow', 'Med', 'Care'],
        sloganTemplates: [
            "{name}: Precision diagnostics for vital wellness.",
            "{name}: Decoding biology, one cellular node at a time."
        ],
        palettes: [
            ['#081c15', '#0d9488', '#f43f5e', '#f8fafc'],
            ['#111827', '#a855f7', '#38bdf8', '#fafaf9']
        ],
        logoConcepts: [
            {
                title: "Vital Pulse",
                desc: "An organic heartbeat frequency line.",
                draw: (color) => `<svg class="mock-logo-svg" viewBox="0 0 100 100" width="55" height="55">
                    <polyline points="15,50 35,50 42,25 48,75 55,42 62,50 85,50" fill="none" stroke="${color}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
                </svg>`
            }
        ]
    },
    cybersecurity: {
        prefixes: ['Shield', 'Sentinel', 'Crypta', 'Zero', 'Lock', 'Secure', 'Fortress', 'Volt', 'Aegis'],
        suffixes: ['Lock', 'X', 'Wall', 'Trust', 'Key', 'Forge', 'Sentry', 'Armor', 'Vault'],
        sloganTemplates: [
            "{name}: Fortifying the decentralized parameters.",
            "{name}: Zero trust architectures, absolute integrity."
        ],
        palettes: [
            ['#0c0a09', '#ea580c', '#78716c', '#f5f5f4'],
            ['#0f172a', '#38bdf8', '#94a3b8', '#ffffff']
        ],
        logoConcepts: [
            {
                title: "Shield Vault",
                desc: "Secure outline containment shield.",
                draw: (color) => `<svg class="mock-logo-svg" viewBox="0 0 100 100" width="55" height="55">
                    <path d="M50,18 C65,18 80,25 80,45 C80,65 65,80 50,85 C35,80 20,65 20,45 C20,25 35,18 50,18 Z" fill="none" stroke="${color}" stroke-width="4"/>
                    <circle cx="50" cy="50" r="8" fill="none" stroke="${color}" stroke-width="3"/>
                </svg>`
            }
        ]
    }
};

function initHackCraftMock() {
    const trigger = document.getElementById('mockupTrigger');
    const nicheDropdown = document.getElementById('mockupNiche');
    const outputContainer = document.getElementById('mockupOutput');
    const liveDemoBtn = document.getElementById('demoMockBtn');

    if (!trigger || !nicheDropdown || !outputContainer) return;

    trigger.addEventListener('click', () => {
        const niche = nicheDropdown.value;
        const data = hackCraftNiches[niche];
        if (!data) return;

        // Random generation selections
        const prefix = data.prefixes[Math.floor(Math.random() * data.prefixes.length)];
        const suffix = data.suffixes[Math.floor(Math.random() * data.suffixes.length)];
        const name = `${prefix} ${suffix}`;
        
        const sloganTemplate = data.sloganTemplates[Math.floor(Math.random() * data.sloganTemplates.length)];
        const slogan = sloganTemplate.replace('{name}', name);
        
        const palette = data.palettes[Math.floor(Math.random() * data.palettes.length)];
        
        const logoConcept = data.logoConcepts[Math.floor(Math.random() * data.logoConcepts.length)];
        
        // Dynamic loading screen simulation
        outputContainer.innerHTML = `<div class="font-mono text-muted">
            <p>&gt; INITIALIZING GENERATOR MODULE...</p>
            <p>&gt; FETCHING DATA MATRICES FOR NICHE [${niche.toUpperCase()}]</p>
            <p>&gt; REDIRECTING COMPILATION STREAM...</p>
        </div>`;

        setTimeout(() => {
            // Render the elements cleanly
            let colorsHtml = '';
            palette.forEach((hex) => {
                colorsHtml += `<div class="mock-swatch" style="background-color: ${hex}">${hex}</div>`;
            });

            // Accent color for current logo trace
            const activeAccent = getComputedStyle(document.body).getPropertyValue('--accent-primary').trim();

            outputContainer.innerHTML = `
                <div class="mock-identity-box">
                    <div class="mock-output-header">
                        <span class="mock-output-title">&gt; IDENTITY: ${name.toUpperCase()}</span>
                        <span class="text-accent font-mono" style="font-size: 0.6rem">OK_V1.0</span>
                    </div>
                    
                    <div class="mock-slogan">"${slogan}"</div>
                    
                    <div>
                        <div class="mock-palette-title">COLOR_PALETTE</div>
                        <div class="mock-colors-row">
                            ${colorsHtml}
                        </div>
                    </div>
                    
                    <div class="mock-logo-wrapper">
                        ${logoConcept.draw(activeAccent)}
                        <div class="mock-logo-meta">
                            <span class="mock-logo-name">${logoConcept.title}</span>
                            <span class="mock-logo-desc">${logoConcept.desc}</span>
                        </div>
                    </div>
                </div>
            `;
        }, 600);
    });

    if (liveDemoBtn) {
        liveDemoBtn.addEventListener('click', () => {
            // Trigger mockup compilation as live-demo feedback
            nicheDropdown.scrollIntoView({ behavior: 'smooth' });
            setTimeout(() => {
                trigger.click();
            }, 600);
        });
    }
}

/* --------------------------------------------------------------------------
   9. Timeline Accumulator Accordion
   -------------------------------------------------------------------------- */
function initTimelineAccordion() {
    const toggleButtons = document.querySelectorAll('.btn-timeline-toggle');
    
    toggleButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const details = document.getElementById(targetId);
            if (!details) return;

            if (details.classList.contains('active')) {
                details.classList.remove('active');
                btn.textContent = 'EXAMINE_STACK_LOGS';
            } else {
                details.classList.add('active');
                btn.textContent = 'COLLAPSE_LOGS';
            }
        });
    });
}

/* --------------------------------------------------------------------------
   10. Unix-Like Connect Command Terminal Input & Fallbacks
   -------------------------------------------------------------------------- */
function initContactTerminal() {
    const input = document.getElementById('termInput');
    const history = document.getElementById('terminalHistory');
    const toggleGuiBtn = document.getElementById('toggleGuiBtn');
    const guiForm = document.getElementById('graphicalContactForm');
    const inputRow = document.querySelector('.terminal-input-row');
    const welcomeBlock = document.querySelector('.terminal-welcome');
    
    // Command helper buttons
    const helpBtn = document.getElementById('helpCmdBtn');
    const socialsBtn = document.getElementById('socialsCmdBtn');
    const clearBtn = document.getElementById('clearCmdBtn');

    if (!input || !history) return;

    // Command Parser
    function executeCommand(cmdStr) {
        const trimmed = cmdStr.trim();
        if (trimmed === '') return;

        // Print user input in log
        appendRow(`guest@albin-ds-terminal:~$ ${trimmed}`, 'history-cmd-row');

        const args = trimmed.split(' ');
        const baseCmd = args[0].toLowerCase();

        switch (baseCmd) {
            case 'help':
                appendRow(`AVAILABLE COMMANDS:
  help                    - Display diagnostic capabilities and commands.
  socials                 - Print secure social links and integrations.
  clear                   - Clear screen buffers and execution logs.
  send --email [e] --msg "[m]" - Transmit secure message payload directly.
  gui                     - Switch to standard graphic input form wrapper.`);
                break;
            
            case 'clear':
                history.innerHTML = '';
                welcomeBlock.classList.add('hidden');
                break;
                
            case 'socials':
                appendRow(`SECURITY TUNNEL LINKS:
  * GitHub    : https://github.com/Albinkthomas-07
  * LinkedIn  : https://linkedin.com/in/albin-k-thomas
  * Email     : albinkthomas07@gmail.com`);
                break;
                
            case 'gui':
                toggleGUI();
                break;

            case 'send':
                // Custom command argument parsing: send --email e@domain.com --message "msg text"
                parseSendCommand(args);
                break;
                
            default:
                appendRow(`command not found: '${baseCmd}'. Type 'help' for instructions.`, 'error');
        }
        
        // Scroll terminal body
        input.scrollIntoView({ behavior: 'smooth' });
    }

    function parseSendCommand(args) {
        const fullString = args.join(' ');
        
        // RegEx captures
        const emailMatch = fullString.match(/--email\s+([^\s]+)/i);
        const msgMatch = fullString.match(/--message\s+"([^"]+)"/i) || fullString.match(/--msg\s+"([^"]+)"/i);

        const email = emailMatch ? emailMatch[1] : null;
        const msg = msgMatch ? msgMatch[1] : null;

        if (!email || !msg) {
            appendRow(`ERROR: Missing arguments. Use syntax: send --email [your_email] --message "[your_message]"`, 'error');
            return;
        }

        // Validate Email
        if (!validateEmail(email)) {
            appendRow(`ERROR: Invalid email format syntax validation failed.`, 'error');
            return;
        }

        // Simulate transmit
        appendRow(`&gt; PACKAGING PAYLOAD...`);
        appendRow(`&gt; ENCRYPTING TUNNEL STREAM...`);
        
        setTimeout(() => {
            appendRow(`TRANSMISSION SUCCESSFUL! Data packet sent to albinkthomas07@gmail.com. Thank you!`, 'success');
            showToast('Message payload transmitted securely!');
        }, 1200);
    }

    function appendRow(text, className = '') {
        const row = document.createElement('div');
        row.className = className ? `history-response-row ${className}` : 'history-response-row';
        row.innerHTML = text.replace(/\n/g, '<br>');
        history.appendChild(row);
    }

    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function toggleGUI() {
        if (guiForm.classList.contains('hidden')) {
            guiForm.classList.remove('hidden');
            inputRow.classList.add('hidden');
            toggleGuiBtn.textContent = 'TOGGLE_COMMAND_LINE';
            showToast('Swapped to Graphical GUI Input');
        } else {
            guiForm.classList.add('hidden');
            inputRow.classList.remove('hidden');
            toggleGuiBtn.textContent = 'TOGGLE_GRAPHICAL_GUI';
            showToast('Swapped to UNIX Command Prompt');
        }
    }

    // Input listeners
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const cmd = input.value;
            executeCommand(cmd);
            input.value = '';
        }
    });

    // GUI Form Submit Fallback handler
    guiForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailVal = document.getElementById('formEmail').value;
        const msgVal = document.getElementById('formMessage').value;

        showToast('Packaging secure packets...');
        
        setTimeout(() => {
            showToast('Transmission Successful!');
            guiForm.reset();
            // Append success status back into terminal
            appendRow(`TRANSMISSION RECEIVED FROM GUI:
  * FROM   : ${emailVal}
  * PAYLOAD: ${msgVal}`, 'success');
        }, 1200);
    });

    // Button helpers hooks
    if (toggleGuiBtn) toggleGuiBtn.addEventListener('click', toggleGUI);
    if (helpBtn) helpBtn.addEventListener('click', () => executeCommand('help'));
    if (socialsBtn) socialsBtn.addEventListener('click', () => executeCommand('socials'));
    if (clearBtn) clearBtn.addEventListener('click', () => executeCommand('clear'));
}

/* --------------------------------------------------------------------------
   11. Realtime Uptime Clock Counters
   -------------------------------------------------------------------------- */
function initUptimeCounter() {
    const startTime = Date.now();
    const uptimeFooter = document.getElementById('footerUptime');
    const telemetryTimer = document.getElementById('telemetryUptime');

    function updateCounters() {
        const delta = Math.floor((Date.now() - startTime) / 1000);
        
        const days = Math.floor(delta / 86400);
        const hours = Math.floor((delta % 86400) / 3600);
        const minutes = Math.floor((delta % 3600) / 60);
        const seconds = delta % 60;

        const pad = (num) => String(num).padStart(2, '0');

        // Uptime Footer readout: 00d 00h 02m 45s
        if (uptimeFooter) {
            uptimeFooter.textContent = `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
        }

        // Telemetry readout: 00:02:45
        if (telemetryTimer) {
            telemetryTimer.textContent = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
        }
        
        // Randomise active graph telemetry elements slightly
        const trafficBars = document.querySelectorAll('.traffic-bar');
        if (trafficBars.length > 0 && Math.random() < 0.22) {
            trafficBars.forEach((bar) => {
                const randomHeight = Math.floor(Math.random() * 70) + 20; // 20% to 90%
                bar.style.height = `${randomHeight}%`;
            });
        }
    }

    setInterval(updateCounters, 1000);
    updateCounters();
}

/* --------------------------------------------------------------------------
   12. Global Toast Notification Helper
   -------------------------------------------------------------------------- */
let toastTimeout;
function showToast(message) {
    const toast = document.getElementById('globalToast');
    if (!toast) return;

    clearTimeout(toastTimeout);
    toast.textContent = `> ${message}`;
    toast.classList.remove('hidden');

    toastTimeout = setTimeout(() => {
        toast.classList.add('hidden');
    }, 3500);
}
