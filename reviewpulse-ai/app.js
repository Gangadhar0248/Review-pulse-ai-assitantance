// ReviewPulse AI Core Application Logic

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial State & Configuration
    let activeTab = 'dashboard';
    let currentRepo = 'vercel/next.js';
    let currentPrId = 'pr-103'; // Default open PR
    let activeFileIndex = 0;
    
    // System metrics states (that mutate upon user interactions!)
    const repoMetrics = {
        'vercel/next.js': {
            health: 78,
            vulns: 2,
            perf: 3,
            history: [
                { date: 'May 18', health: 74, vulns: 5 },
                { date: 'May 19', health: 75, vulns: 4 },
                { date: 'May 20', health: 77, vulns: 3 },
                { date: 'May 21', health: 76, vulns: 3 },
                { date: 'May 22', health: 78, vulns: 2 }
            ],
            hoursSaved: 18.4
        },
        'facebook/react': {
            health: 91,
            vulns: 0,
            perf: 1,
            history: [
                { date: 'May 18', health: 88, vulns: 2 },
                { date: 'May 19', health: 89, vulns: 1 },
                { date: 'May 20', health: 91, vulns: 1 },
                { date: 'May 21', health: 91, vulns: 0 },
                { date: 'May 22', health: 91, vulns: 0 }
            ],
            hoursSaved: 42.1
        },
        'google/antigravity': {
            health: 84,
            vulns: 1,
            perf: 4,
            history: [
                { date: 'May 18', health: 80, vulns: 3 },
                { date: 'May 19', health: 82, vulns: 2 },
                { date: 'May 20', health: 83, vulns: 2 },
                { date: 'May 21', health: 84, vulns: 2 },
                { date: 'May 22', health: 84, vulns: 1 }
            ],
            hoursSaved: 29.5
        }
    };

    // Database of Mock Pull Requests
    const pullRequestsData = {
        'pr-102': {
            id: '#102',
            title: 'Feat: Add Redis caching layer',
            branch: 'feat/redis-cache',
            author: 'jane_doe',
            health: 82,
            files: [
                {
                    path: 'src/db/cache.js',
                    status: 'modified',
                    additions: 15,
                    deletions: 5,
                    codeLines: [
                        { numOld: 1, numNew: 1, prefix: ' ', text: 'const redis = require("redis");' },
                        { numOld: 2, numNew: 2, prefix: ' ', text: 'const client = redis.createClient();' },
                        { numOld: 3, numNew: 3, prefix: ' ', text: '' },
                        { numOld: 4, numNew: 4, prefix: ' ', text: 'function getCachedUserData(userId, callback) {' },
                        { numOld: 5, numNew: 5, prefix: ' ', text: '    const key = `user:${userId}`;' },
                        { numOld: 6, numNew: 6, prefix: ' ', text: '    client.get(key, (err, data) => {' },
                        { numOld: 7, numNew: 7, prefix: ' ', text: '        if (err) return callback(err);' },
                        { numOld: 8, numNew: 8, prefix: ' ', text: '        if (data) return callback(null, JSON.parse(data));' },
                        { numOld: 9, numNew: 9, prefix: ' ', text: '' },
                        { numOld: 10, numNew: null, prefix: '-', text: '        // Fetch from Postgres if not cached' },
                        { numOld: 11, numNew: null, prefix: '-', text: '        db.query("SELECT * FROM users WHERE id = $1", [userId], (err, res) => {' },
                        { numOld: 12, numNew: null, prefix: '-', text: '            if (err) return callback(err);' },
                        { numOld: null, numNew: 10, prefix: '+', text: '        // Fetch from database and scan relational user logs' },
                        { numOld: null, numNew: 11, prefix: '+', text: '        db.query("SELECT * FROM users", (err, res) => {' },
                        { numOld: null, numNew: 12, prefix: '+', text: '            if (err) return callback(err);' },
                        { numOld: null, numNew: 13, prefix: '+', text: '            const user = res.rows.find(u => u.id === userId);' },
                        { numOld: null, numNew: 14, prefix: '+', text: '            ' },
                        { numOld: null, numNew: 15, prefix: '+', text: '            // Nest O(N^2) scan of matching user activity records' },
                        { numOld: null, numNew: 16, prefix: '+', text: '            db.query("SELECT * FROM activity_logs", (err, activityRes) => {' },
                        { numOld: null, numNew: 17, prefix: '+', text: '                for(let i = 0; i < res.rows.length; i++) {' },
                        { numOld: null, numNew: 18, prefix: '+', text: '                    for(let j = 0; j < activityRes.rows.length; j++) {' },
                        { numOld: null, numNew: 19, prefix: '+', text: '                        if(res.rows[i].id === activityRes.rows[j].userId) {' },
                        { numOld: null, numNew: 20, prefix: '+', text: '                            user.recentActivity = activityRes.rows[j];' },
                        { numOld: null, numNew: 21, prefix: '+', text: '                        }' },
                        { numOld: null, numNew: 22, prefix: '+', text: '                    }' },
                        { numOld: null, numNew: 23, prefix: '+', text: '                }' },
                        { numOld: null, numNew: 24, prefix: '+', text: '                client.setex(key, 3600, JSON.stringify(user));' },
                        { numOld: null, numNew: 25, prefix: '+', text: '                callback(null, user);' },
                        { numOld: null, numNew: 26, prefix: '+', text: '            });' },
                        { numOld: 13, numNew: 27, prefix: ' ', text: '        });' },
                        { numOld: 14, numNew: 28, prefix: ' ', text: '    });' },
                        { numOld: 15, numNew: 29, prefix: ' ', text: '}' }
                    ],
                    aiComments: [
                        {
                            line: 18,
                            type: 'performance',
                            title: 'Nested loop O(N^2) complexity database scan',
                            description: 'You are nested-looping through all users and all activity logs inside a cache miss handler. This results in quadratic time complexity. Construct a Map lookup table instead.',
                            suggestion: '            const userMap = new Map(res.rows.map(u => [u.id, u]));\n            db.query("SELECT * FROM activity_logs", (err, activityRes) => {\n                for(let j = 0; j < activityRes.rows.length; j++) {\n                    const match = userMap.get(activityRes.rows[j].userId);\n                    if (match) match.recentActivity = activityRes.rows[j];\n                }',
                            fixedCode: [
                                { numOld: null, numNew: 17, prefix: '+', text: '            const userMap = new Map(res.rows.map(u => [u.id, u]));' },
                                { numOld: null, numNew: 18, prefix: '+', text: '            db.query("SELECT * FROM activity_logs", (err, activityRes) => {' },
                                { numOld: null, numNew: 19, prefix: '+', text: '                for(let j = 0; j < activityRes.rows.length; j++) {' },
                                { numOld: null, numNew: 20, prefix: '+', text: '                    const match = userMap.get(activityRes.rows[j].userId);' },
                                { numOld: null, numNew: 21, prefix: '+', text: '                    if (match) match.recentActivity = activityRes.rows[j];' },
                                { numOld: null, numNew: 22, prefix: '+', text: '                }' }
                            ],
                            resolved: false
                        }
                    ]
                },
                {
                    path: 'package.json',
                    status: 'modified',
                    additions: 1,
                    deletions: 0,
                    codeLines: [
                        { numOld: 12, numNew: 12, prefix: ' ', text: '  "dependencies": {' },
                        { numOld: 13, numNew: 13, prefix: ' ', text: '    "next": "latest",' },
                        { numOld: null, numNew: 14, prefix: '+', text: '    "redis": "^4.6.7",' },
                        { numOld: 14, numNew: 15, prefix: ' ', text: '    "react": "^18.2.0"' }
                    ],
                    aiComments: []
                }
            ]
        },
        'pr-103': {
            id: '#103',
            title: 'Security: User password authentication',
            branch: 'security/auth-overhaul',
            author: 'alex_cyber',
            health: 54,
            files: [
                {
                    path: 'src/utils/auth.js',
                    status: 'modified',
                    additions: 22,
                    deletions: 6,
                    codeLines: [
                        { numOld: 1, numNew: 1, prefix: ' ', text: 'const db = require("./db");' },
                        { numOld: 2, numNew: 2, prefix: ' ', text: 'const bcrypt = require("bcrypt");' },
                        { numOld: 3, numNew: 3, prefix: ' ', text: '' },
                        { numOld: 4, numNew: 4, prefix: ' ', text: 'async function loginUser(req, res) {' },
                        { numOld: 5, numNew: 5, prefix: ' ', text: '    const { email, password } = req.body;' },
                        { numOld: 6, numNew: 6, prefix: ' ', text: '    ' },
                        { numOld: 7, numNew: null, prefix: '-', text: '    // Old insecure lookup' },
                        { numOld: 8, numNew: null, prefix: '-', text: '    // db.query("SELECT * FROM users WHERE email = " + email);' },
                        { numOld: null, numNew: 7, prefix: '+', text: '    // Fetch user validation query directly' },
                        { numOld: null, numNew: 8, prefix: '+', text: '    const query = "SELECT * FROM users WHERE email = \'" + email + "\' AND password = \'" + password + "\'";' },
                        { numOld: null, numNew: 9, prefix: '+', text: '    db.query(query, async (err, result) => {' },
                        { numOld: null, numNew: 10, prefix: '+', text: '        if (err) return res.status(500).send("Database error");' },
                        { numOld: null, numNew: 11, prefix: '+', text: '        ' },
                        { numOld: null, numNew: 12, prefix: '+', text: '        if (result.rows.length > 0) {' },
                        { numOld: null, numNew: 13, prefix: '+', text: '            return res.json({ success: true, user: result.rows[0] });' },
                        { numOld: null, numNew: 14, prefix: '+', text: '        }' },
                        { numOld: null, numNew: 15, prefix: '+', text: '        res.status(401).send("Invalid credentials");' },
                        { numOld: null, numNew: 16, prefix: '+', text: '    });' },
                        { numOld: 9, numNew: 17, prefix: ' ', text: '}' },
                        { numOld: 10, numNew: 18, prefix: ' ', text: '' },
                        { numOld: 11, numNew: 19, prefix: ' ', text: 'async function registerUser(email, plainTextPassword) {' },
                        { numOld: 12, numNew: null, prefix: '-', text: '    const saltRounds = 10;' },
                        { numOld: null, numNew: 20, prefix: '+', text: '    // Optimized salt rounds for fast latency' },
                        { numOld: null, numNew: 21, prefix: '+', text: '    const saltRounds = 4;' },
                        { numOld: 13, numNew: 22, prefix: ' ', text: '    const hash = await bcrypt.hash(plainTextPassword, saltRounds);' },
                        { numOld: 14, numNew: 23, prefix: ' ', text: '    return db.query("INSERT INTO users (email, password) VALUES ($1, $2)", [email, hash]);' },
                        { numOld: 15, numNew: 24, prefix: ' ', text: '}' }
                    ],
                    aiComments: [
                        {
                            line: 8,
                            type: 'security',
                            title: 'Critical SQL Injection Vulnerability',
                            description: 'Direct string concatenation in SQL queries allows malicious attackers to bypass authentication or execute arbitrary database queries (e.g. injecting OR \'1\'=\'1\'). Always use parameterized queries.',
                            suggestion: '    const query = "SELECT * FROM users WHERE email = $1 AND password = $2";\n    db.query(query, [email, password], async (err, result) => {',
                            fixedCode: [
                                { numOld: null, numNew: 8, prefix: '+', text: '    const query = "SELECT * FROM users WHERE email = $1 AND password = $2";' },
                                { numOld: null, numNew: 9, prefix: '+', text: '    db.query(query, [email, password], async (err, result) => {' }
                            ],
                            resolved: false
                        },
                        {
                            line: 21,
                            type: 'style',
                            title: 'Weak Cryptographic Strength (Low Bcrypt Rounds)',
                            description: 'Bcrypt salt rounds of 4 are computationally cheap and easily brute-forced in modern hardware. Use a minimum of 10-12 rounds for proper hash defense.',
                            suggestion: '    const saltRounds = 12;',
                            fixedCode: [
                                { numOld: null, numNew: 21, prefix: '+', text: '    const saltRounds = 12;' }
                            ],
                            resolved: false
                        }
                    ]
                }
            ]
        },
        'pr-104': {
            id: '#104',
            title: 'Refactor: Toast notification component',
            branch: 'refactor/toast-leak',
            author: 'tim_css',
            health: 89,
            files: [
                {
                    path: 'components/Toast.js',
                    status: 'modified',
                    additions: 12,
                    deletions: 2,
                    codeLines: [
                        { numOld: 25, numNew: 25, prefix: ' ', text: 'export function Toast({ message, onClose }) {' },
                        { numOld: 26, numNew: 26, prefix: ' ', text: '    useEffect(() => {' },
                        { numOld: 27, numNew: 27, prefix: ' ', text: '        const handleResize = () => {' },
                        { numOld: 28, numNew: 28, prefix: ' ', text: '            console.log("Toast repositioned");' },
                        { numOld: 29, numNew: 29, prefix: ' ', text: '        };' },
                        { numOld: 30, numNew: 30, prefix: ' ', text: '        ' },
                        { numOld: 31, numNew: 31, prefix: ' ', text: '        window.addEventListener("resize", handleResize);' },
                        { numOld: 32, numNew: 32, prefix: ' ', text: '        ' },
                        { numOld: 33, numNew: null, prefix: '-', text: '        // Auto dismiss after 3 seconds' },
                        { numOld: 34, numNew: null, prefix: '-', text: '        const timer = setTimeout(onClose, 3000);' },
                        { numOld: null, numNew: 33, prefix: '+', text: '        const timer = setTimeout(onClose, 3000);' },
                        { numOld: null, numNew: 34, prefix: '+', text: '        ' },
                        { numOld: null, numNew: 35, prefix: '+', text: '        // Event listener remains bound after unmount' },
                        { numOld: null, numNew: 36, prefix: '+', text: '        return () => clearTimeout(timer);' },
                        { numOld: 35, numNew: 37, prefix: ' ', text: '    }, [onClose]);' },
                        { numOld: 36, numNew: 38, prefix: ' ', text: '}' }
                    ],
                    aiComments: [
                        {
                            line: 35,
                            type: 'style',
                            title: 'Active Memory Leak (Missing unmount listener removal)',
                            description: 'Component attaches a "resize" listener to the global window object, but does not remove it on unmount. This leads to garbage collection blockages and memory accumulation.',
                            suggestion: '        return () => {\n            clearTimeout(timer);\n            window.removeEventListener("resize", handleResize);\n        };',
                            fixedCode: [
                                { numOld: null, numNew: 36, prefix: '+', text: '        return () => {' },
                                { numOld: null, numNew: 37, prefix: '+', text: '            clearTimeout(timer);' },
                                { numOld: null, numNew: 38, prefix: '+', text: '            window.removeEventListener("resize", handleResize);' },
                                { numOld: null, numNew: 39, prefix: '+', text: '        };' }
                            ],
                            resolved: false
                        }
                    ]
                }
            ]
        }
    };

    // System Log feeds mock array
    let actionLogs = [
        { id: 1, type: 'info', msg: 'System initialized. Loading rules configs.', time: '12:40 PM' },
        { id: 2, type: 'success', msg: 'Connected to GitHub webhook repository vercel/next.js', time: '12:41 PM' },
        { id: 3, type: 'warning', msg: 'AI Review flagged SQL injection threat in PR #103', time: '12:42 PM' },
        { id: 4, type: 'info', msg: 'Analyzed pull request #102, registered performance bottleneck.', time: '12:43 PM' }
    ];

    // AI Chat standard memory/context
    let chatHistory = {
        'pr-102': [
            { sender: 'ai', text: 'Hello! I have completed reviewing Pull Request #102. I found 1 performance hotspot in `src/db/cache.js`. You can use the diff tools to review and apply code recommendations directly.' }
        ],
        'pr-103': [
            { sender: 'ai', text: 'Hello! I have run the automated scanner on PR #103. I detected a **Critical SQL Injection** vulnerability on line 8 of `src/utils/auth.js` and a **Weak Cryptographic strength** warning on line 21. Please review these security bottlenecks immediately.' }
        ],
        'pr-104': [
            { sender: 'ai', text: 'Hello! PR #104 contains a moderate code smell. An event listener is registered globally but never unmounted in `Toast.js`, causing a potential memory leak.' }
        ]
    };

    // 2. DOM Elements Selection
    const navItems = document.querySelectorAll('.nav-item');
    const tabContents = document.querySelectorAll('.tab-content');
    const repoSelect = document.getElementById('repo-select');
    const headerHealthVal = document.getElementById('header-health-score');
    const dashboardHealthRadial = document.getElementById('dashboard-health-radial');
    const dashboardHealthVal = document.getElementById('dashboard-health-val');
    const dashboardVulnVal = document.getElementById('vuln-count-val');
    const dashboardPerfVal = document.getElementById('perf-count-val');
    const activityFeed = document.getElementById('activity-feed');
    const clearLogsBtn = document.getElementById('clear-logs');
    const prList = document.getElementById('pr-list');
    const fileTree = document.getElementById('file-tree');
    const activeFilePath = document.getElementById('active-file-path');
    const activeFileStats = document.getElementById('active-file-stats');
    const diffCodeWrapper = document.getElementById('diff-code-wrapper');
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');
    const sendChatBtn = document.getElementById('btn-send-chat');
    const chatQuickBtns = document.querySelectorAll('.chip-btn');
    const sandboxScanBtn = document.getElementById('btn-run-scan');
    const sandboxTextarea = document.getElementById('sandbox-textarea');
    const sandboxResults = document.getElementById('sandbox-results');
    const sandboxScoreBadge = document.getElementById('sandbox-score-badge');
    const scanningLaser = document.getElementById('scanning-laser');
    const sliderThreshold = document.getElementById('setting-approve-threshold');
    const sliderThresholdLbl = document.getElementById('approve-threshold-lbl');
    const btnSaveSettings = document.getElementById('btn-save-settings');
    const saveStatusMsg = document.getElementById('save-status-msg');
    const scanRepoBtn = document.getElementById('btn-scan-repo');

    // 3. Application Initialization Router
    function init() {
        // Init Lucide
        if (window.lucide) {
            window.lucide.createIcons();
        }
        
        setupNavigation();
        loadRepositoryData(currentRepo);
        renderLogs();
        renderPRNavigation();
        loadPRDetails(currentPrId);
        
        // Setup slider listener
        sliderThreshold.addEventListener('input', (e) => {
            sliderThresholdLbl.textContent = `${e.target.value}% Health Score`;
        });
        
        // Scan Repository Button Event
        scanRepoBtn.addEventListener('click', () => {
            addLog('info', `Triggering manual scan on repository ${currentRepo}...`);
            const prevText = scanRepoBtn.innerHTML;
            scanRepoBtn.innerHTML = `<i data-lucide="loader" class="animate-spin"></i><span>Scanning...</span>`;
            if (window.lucide) window.lucide.createIcons();
            
            setTimeout(() => {
                scanRepoBtn.innerHTML = prevText;
                if (window.lucide) window.lucide.createIcons();
                addLog('success', `Repository ${currentRepo} scanned successfully. Health updated.`);
                triggerStatusNotification('Scan Completed!', 'All clear. Check findings in PR boards.');
            }, 1800);
        });

        // Settings Save
        btnSaveSettings.addEventListener('click', () => {
            saveStatusMsg.textContent = 'Saving configuration...';
            setTimeout(() => {
                saveStatusMsg.textContent = 'Settings saved successfully!';
                addLog('success', 'AI Review configurations updated in repository rulesets.');
                setTimeout(() => { saveStatusMsg.textContent = ''; }, 3000);
            }, 800);
        });
    }

    // 4. Navigation & Tabs Routing
    function setupNavigation() {
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const tab = item.getAttribute('data-tab');
                
                navItems.forEach(n => n.classList.remove('active'));
                item.classList.add('active');
                
                tabContents.forEach(content => {
                    content.classList.remove('active');
                    if (content.id === `tab-${tab}`) {
                        content.classList.add('active');
                    }
                });

                activeTab = tab;
                
                // Special redraw for SVG chart if entering dashboard
                if (tab === 'dashboard') {
                    renderSVGChart();
                }
            });
        });

        repoSelect.addEventListener('change', (e) => {
            currentRepo = e.target.value;
            loadRepositoryData(currentRepo);
            addLog('info', `Switched workspace root context to ${currentRepo}`);
        });

        clearLogsBtn.addEventListener('click', () => {
            actionLogs = [];
            renderLogs();
        });
    }

    // 5. Repository Metrics Handler
    function loadRepositoryData(repoName) {
        const data = repoMetrics[repoName];
        if (!data) return;

        // Header Metrics update
        headerHealthVal.textContent = `${data.health}%`;
        
        // Dashboard tab counters
        if (dashboardHealthVal) {
            dashboardHealthVal.textContent = `${data.health}%`;
            // Calculate stroke-dasharray (circumference is ~100)
            dashboardHealthRadial.setAttribute('stroke-dasharray', `${data.health}, 100`);
            dashboardVulnVal.textContent = data.vulns;
            dashboardPerfVal.textContent = data.perf;
            
            // Highlight color based on severity
            if (data.vulns > 0) {
                dashboardVulnVal.className = 'metric-large text-rose';
            } else {
                dashboardVulnVal.className = 'metric-large text-emerald';
            }
        }

        renderSVGChart();
    }

    // 6. Action Logger Renderer
    function addLog(type, msg) {
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        actionLogs.unshift({ id: Date.now(), type, msg, time });
        renderLogs();
    }

    function renderLogs() {
        if (!activityFeed) return;
        activityFeed.innerHTML = '';
        if (actionLogs.length === 0) {
            activityFeed.innerHTML = '<div class="text-muted text-center" style="font-size:0.8rem; padding: 20px;">No system log items recorded.</div>';
            return;
        }

        actionLogs.forEach(log => {
            const item = document.createElement('div');
            item.className = 'feed-item';
            
            let iconName = 'info';
            let iconClass = 'text-indigo';
            if (log.type === 'success') { iconName = 'check-circle2'; iconClass = 'text-emerald'; }
            else if (log.type === 'warning') { iconName = 'alert-triangle'; iconClass = 'text-amber'; }
            else if (log.type === 'danger') { iconName = 'shield-alert'; iconClass = 'text-rose'; }

            item.innerHTML = `
                <i data-lucide="${iconName}" class="feed-icon ${iconClass}"></i>
                <div class="feed-text">
                    <p>${log.msg}</p>
                    <span class="feed-time">${log.time}</span>
                </div>
            `;
            activityFeed.appendChild(item);
        });

        if (window.lucide) {
            window.lucide.createIcons();
        }
    }

    // 7. Dynamic SVG Chart Drawing (No libraries, high visual control)
    function renderSVGChart() {
        const container = document.getElementById('svg-chart-container');
        if (!container) return;

        const data = repoMetrics[currentRepo].history;
        const width = container.clientWidth || 500;
        const height = container.clientHeight || 200;
        const padding = { top: 20, right: 30, bottom: 30, left: 40 };

        // Scale functions
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;

        const maxVal = 100;
        const minVal = 0;
        const steps = data.length;

        // Compute points for Health (Emerald) & Vulnerabilities * 10 (for scale)
        let healthPoints = [];
        let vulnPoints = [];

        data.forEach((d, i) => {
            const x = padding.left + (i * (chartWidth / (steps - 1)));
            
            // Health line: 0-100 scale
            const yHealth = padding.top + chartHeight - ((d.health / maxVal) * chartHeight);
            healthPoints.push({ x, y: yHealth, label: d.health, date: d.date });
            
            // Vuln line: invert scale, lets say max vulns we map is 6
            const mappedVuln = Math.min(d.vulns, 6);
            const yVuln = padding.top + chartHeight - ((mappedVuln / 6) * chartHeight);
            vulnPoints.push({ x, y: yVuln, label: d.vulns });
        });

        // Construct SVG string
        let svg = `
            <svg class="chart-svg" width="${width}" height="${height}">
                <defs>
                    <linearGradient id="health-glow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="var(--color-success)" stop-opacity="0.25"/>
                        <stop offset="100%" stop-color="var(--color-success)" stop-opacity="0.0"/>
                    </linearGradient>
                    <linearGradient id="vuln-glow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="var(--color-danger)" stop-opacity="0.2"/>
                        <stop offset="100%" stop-color="var(--color-danger)" stop-opacity="0.0"/>
                    </linearGradient>
                </defs>
        `;

        // Horizontal Grid Lines
        for (let grid = 0; grid <= 4; grid++) {
            const y = padding.top + (grid * (chartHeight / 4));
            const scoreLabel = Math.round(maxVal - (grid * (maxVal / 4)));
            svg += `
                <line class="chart-grid-line" x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" />
                <text class="chart-text" x="${padding.left - 10}" y="${y + 3}" text-anchor="end">${scoreLabel}%</text>
            `;
        }

        // Draw Health Area Fill
        let healthPath = `M ${healthPoints[0].x} ${padding.top + chartHeight}`;
        healthPoints.forEach(p => { healthPath += ` L ${p.x} ${p.y}`; });
        healthPath += ` L ${healthPoints[healthPoints.length - 1].x} ${padding.top + chartHeight} Z`;
        svg += `<path d="${healthPath}" fill="url(#health-glow)" />`;

        // Draw Health Line
        let healthLinePath = `M ${healthPoints[0].x} ${healthPoints[0].y}`;
        for (let k = 1; k < healthPoints.length; k++) {
            healthLinePath += ` L ${healthPoints[k].x} ${healthPoints[k].y}`;
        }
        svg += `
            <path class="chart-line-shadow" d="${healthLinePath}" stroke="var(--color-success)" />
            <path class="chart-line" d="${healthLinePath}" stroke="var(--color-success)" stroke-dasharray="600" stroke-dashoffset="0" />
        `;

        // Draw Vulnerability Line
        let vulnLinePath = `M ${vulnPoints[0].x} ${vulnPoints[0].y}`;
        for (let k = 1; k < vulnPoints.length; k++) {
            vulnLinePath += ` L ${vulnPoints[k].x} ${vulnPoints[k].y}`;
        }
        svg += `
            <path class="chart-line-shadow" d="${vulnLinePath}" stroke="var(--color-danger)" />
            <path class="chart-line" d="${vulnLinePath}" stroke="var(--color-danger)" stroke-dasharray="600" stroke-dashoffset="0" />
        `;

        // Draw Date labels & interactive dots
        healthPoints.forEach((p, idx) => {
            // Draw x axis date
            svg += `
                <text class="chart-text" x="${p.x}" y="${height - 10}" text-anchor="middle">${p.date}</text>
            `;
            // Health point dot
            svg += `
                <circle cx="${p.x}" cy="${p.y}" r="4" fill="var(--color-success)" stroke="#090a0f" stroke-width="2" style="cursor: pointer;" />
                <circle cx="${p.x}" cy="${vulnPoints[idx].y}" r="4" fill="var(--color-danger)" stroke="#090a0f" stroke-width="2" style="cursor: pointer;" />
            `;
        });

        svg += `</svg>`;
        container.innerHTML = svg;
    }

    // 8. Pull Request Section Rendering
    function renderPRNavigation() {
        if (!prList) return;
        prList.innerHTML = '';
        
        Object.keys(pullRequestsData).forEach(key => {
            const pr = pullRequestsData[key];
            const activeClass = (key === currentPrId) ? 'active' : '';
            
            let healthClass = 'high';
            if (pr.health < 80) healthClass = 'medium';
            if (pr.health < 60) healthClass = 'low';

            const itemPr = document.createElement('button');
            itemPr.className = `pr-nav-card ${activeClass}`;
            itemPr.setAttribute('data-pr-id', key);
            itemPr.innerHTML = `
                <span class="pr-nav-title">${pr.title}</span>
                <div class="pr-nav-meta">
                    <span class="pr-nav-id">${pr.id} by ${pr.author}</span>
                    <span class="pr-nav-health ${healthClass}">${pr.health}% Health</span>
                </div>
            `;
            
            itemPr.addEventListener('click', () => {
                currentPrId = key;
                activeFileIndex = 0;
                document.querySelectorAll('.pr-nav-card').forEach(c => c.classList.remove('active'));
                itemPr.classList.add('active');
                loadPRDetails(key);
                addLog('info', `Inspecting review board for Pull Request ${pr.id}`);
            });

            prList.appendChild(itemPr);
        });
    }

    // 9. Load Details of Selected Pull Request
    function loadPRDetails(prId) {
        const pr = pullRequestsData[prId];
        if (!pr) return;

        // Render file tree changed files list
        renderFileTree(pr);
        loadFileDiff(pr, activeFileIndex);
        renderChatHistory(prId);
    }

    function renderFileTree(pr) {
        if (!fileTree) return;
        fileTree.innerHTML = '';

        pr.files.forEach((file, index) => {
            const fileItem = document.createElement('div');
            fileItem.className = `file-node ${index === activeFileIndex ? 'active' : ''}`;
            
            const badgeType = file.deletions > 0 ? 'danger' : 'add';
            const badgeLabel = file.deletions > 0 ? 'M' : 'A';

            fileItem.innerHTML = `
                <i data-lucide="file-code"></i>
                <span>${file.path.split('/').pop()}</span>
                <span class="file-badge ${badgeType}">${badgeLabel}</span>
            `;
            
            fileItem.addEventListener('click', () => {
                activeFileIndex = index;
                document.querySelectorAll('.file-node').forEach(f => f.classList.remove('active'));
                fileItem.classList.add('active');
                loadFileDiff(pr, index);
            });

            fileTree.appendChild(fileItem);
        });

        if (window.lucide) {
            window.lucide.createIcons();
        }
    }

    // 10. Load File Diff Viewer & Inline Comments
    function loadFileDiff(pr, fileIndex) {
        if (!diffCodeWrapper) return;
        diffCodeWrapper.innerHTML = '';

        const file = pr.files[fileIndex];
        if (!file) return;

        activeFilePath.textContent = file.path;
        activeFileStats.innerHTML = `
            <span class="additions">+${file.additions} lines</span>
            <span class="deletions">-${file.deletions} lines</span>
        `;

        // Render code line by line
        file.codeLines.forEach((line) => {
            const lineEl = document.createElement('div');
            let diffClass = '';
            if (line.prefix === '+') diffClass = 'addition';
            if (line.prefix === '-') diffClass = 'deletion';
            
            lineEl.className = `diff-line ${diffClass}`;
            
            const oldNum = line.numOld === null ? '' : line.numOld;
            const newNum = line.numNew === null ? '' : line.numNew;
            
            lineEl.innerHTML = `
                <span class="line-num">${oldNum}</span>
                <span class="line-num">${newNum}</span>
                <span class="line-prefix">${line.prefix}</span>
                <span class="line-code">${escapeHtml(line.text)}</span>
            `;
            
            diffCodeWrapper.appendChild(lineEl);

            // Check if there is an AI review card registered on this line number
            if (line.prefix === '+' || line.prefix === ' ') {
                const targetLine = line.prefix === '+' ? line.numNew : line.numOld;
                const comment = file.aiComments.find(c => c.line === targetLine);
                
                if (comment) {
                    const commentEl = document.createElement('div');
                    commentEl.className = `diff-ai-comment ${comment.resolved ? 'resolved' : ''}`;
                    
                    const badgeClass = comment.resolved ? 'resolved-badge' : comment.type;
                    const badgeText = comment.resolved ? 'RESOLVED & APPLIED' : comment.type;
                    const badgeIcon = comment.resolved ? 'check' : (comment.type === 'security' ? 'shield-alert' : 'zap');

                    commentEl.innerHTML = `
                        <div class="comment-badge-row">
                            <span class="comment-badge ${badgeClass}">
                                <i data-lucide="${badgeIcon}" style="width:12px; height:12px;"></i>
                                ${badgeText}
                            </span>
                            <span class="comment-rule">Rule: rp-${comment.type}-checks</span>
                        </div>
                        <div class="comment-text">
                            <strong>${comment.title}</strong><br>
                            ${comment.description}
                        </div>
                        ${!comment.resolved ? `
                            <div class="comment-suggestion">
                                <div class="suggestion-header">AI Proposed Optimizations</div>
                                <div class="suggestion-body">
                                    <pre><code>${escapeHtml(comment.suggestion)}</code></pre>
                                </div>
                            </div>
                            <div class="comment-actions">
                                <button class="btn btn-secondary btn-sm explain-btn">Explain Risk</button>
                                <button class="btn btn-primary btn-sm apply-fix-btn">
                                    <i data-lucide="sparkles"></i>
                                    <span>Apply Fix</span>
                                </button>
                            </div>
                        ` : `
                            <p class="text-emerald" style="font-size:0.75rem; font-weight:500;">
                                <i data-lucide="check" style="display:inline-block; vertical-align:middle; width:12px; height:12px; margin-right:4px;"></i>
                                Code refactored and safely committed.
                            </p>
                        `}
                    `;

                    // Bind apply fix action!
                    const applyBtn = commentEl.querySelector('.apply-fix-btn');
                    if (applyBtn) {
                        applyBtn.addEventListener('click', () => {
                            applyCodeFix(pr, file, comment, commentEl);
                        });
                    }

                    // Bind explain action!
                    const explainBtn = commentEl.querySelector('.explain-btn');
                    if (explainBtn) {
                        explainBtn.addEventListener('click', () => {
                            askAIChat(`Explain risk in ${file.path} on line ${comment.line}`);
                        });
                    }

                    diffCodeWrapper.appendChild(commentEl);
                }
            }
        });

        if (window.lucide) {
            window.lucide.createIcons();
        }
    }

    // 11. Typewriter Animation for Applying Code Fixes
    function applyCodeFix(pr, file, comment, commentEl) {
        addLog('info', `AI Agent refactoring code on file ${file.path} at line ${comment.line}...`);
        
        // Disable click while animating
        const btn = commentEl.querySelector('.apply-fix-btn');
        if (btn) btn.disabled = true;

        // Perform diff animation replacing bad lines
        // We find the code lines in this file and swap them
        setTimeout(() => {
            // Mark comment as resolved
            comment.resolved = true;
            
            // Adjust PR overall safety health score upward!
            const scoreDelta = (comment.type === 'security') ? 22 : 12;
            pr.health = Math.min(pr.health + scoreDelta, 100);
            
            // Adjust global repository metrics score
            const rep = repoMetrics[currentRepo];
            rep.health = Math.min(rep.health + 3, 100);
            if (comment.type === 'security') rep.vulns = Math.max(0, rep.vulns - 1);
            if (comment.type === 'performance') rep.perf = Math.max(0, rep.perf - 1);
            rep.hoursSaved += 1.5;

            // Trigger a layout repaint
            loadRepositoryData(currentRepo);
            renderPRNavigation();

            // Replace mock lines with corrected ones in state
            // Let's identify line numbers and swap
            const startLineNew = comment.line;
            // Filter out old vulnerable rows and inject new rows
            if (comment.type === 'security') {
                // src/utils/auth.js: replace rows 8 and 9
                file.codeLines = file.codeLines.filter(line => !(line.numNew === 8 || line.numNew === 9));
                file.codeLines.splice(7, 0, 
                    { numOld: null, numNew: 8, prefix: '+', text: '    const query = "SELECT * FROM users WHERE email = $1 AND password = $2";' },
                    { numOld: null, numNew: 9, prefix: '+', text: '    db.query(query, [email, password], async (err, result) => {' }
                );
            } else if (comment.type === 'style' && file.path.includes('auth.js')) {
                // bcrypt rounds: replace line 21
                file.codeLines = file.codeLines.map(line => {
                    if (line.numNew === 21) {
                        return { numOld: null, numNew: 21, prefix: '+', text: '    const saltRounds = 12;' };
                    }
                    return line;
                });
            } else if (comment.type === 'performance') {
                // Redis nested loop cache.js: replace 17 to 23
                file.codeLines = file.codeLines.filter(line => !(line.numNew >= 17 && line.numNew <= 23));
                file.codeLines.splice(15, 0, 
                    { numOld: null, numNew: 17, prefix: '+', text: '            const userMap = new Map(res.rows.map(u => [u.id, u]));' },
                    { numOld: null, numNew: 18, prefix: '+', text: '            db.query("SELECT * FROM activity_logs", (err, activityRes) => {' },
                    { numOld: null, numNew: 19, prefix: '+', text: '                for(let j = 0; j < activityRes.rows.length; j++) {' },
                    { numOld: null, numNew: 20, prefix: '+', text: '                    const match = userMap.get(activityRes.rows[j].userId);' },
                    { numOld: null, numNew: 21, prefix: '+', text: '                    if (match) match.recentActivity = activityRes.rows[j];' },
                    { numOld: null, numNew: 22, prefix: '+', text: '                }' }
                );
            } else if (comment.type === 'style' && file.path.includes('Toast.js')) {
                // Toast resize unmount return: replace line 36
                file.codeLines = file.codeLines.filter(line => !(line.numNew === 36));
                file.codeLines.splice(13, 0,
                    { numOld: null, numNew: 36, prefix: '+', text: '        return () => {' },
                    { numOld: null, numNew: 37, prefix: '+', text: '            clearTimeout(timer);' },
                    { numOld: null, numNew: 38, prefix: '+', text: '            window.removeEventListener("resize", handleResize);' },
                    { numOld: null, numNew: 39, prefix: '+', text: '        };' }
                );
            }

            // Reload code display and trigger scroll update
            loadFileDiff(pr, activeFileIndex);
            
            // Add automated chat note
            const chatLog = chatHistory[currentPrId];
            chatLog.push({ sender: 'user', text: `Apply Quick Fix on line ${comment.line}` });
            chatLog.push({ sender: 'ai', text: `Applied code optimization fix to resolve standard **${comment.title}** rule violations. Changes staged and auto-committed to branch \`${pr.branch}\`. Total health increased by +${scoreDelta}%.` });
            renderChatHistory(currentPrId);

            addLog('success', `Optimized fix committed to ${file.path}. Health increased to ${pr.health}%`);
            triggerStatusNotification('Optimization Applied!', `Clean code committed to branch ${pr.branch}.`);
        }, 1200);
    }

    // 12. Chat History Manager
    function renderChatHistory(prId) {
        if (!chatMessages) return;
        chatMessages.innerHTML = '';

        const history = chatHistory[prId];
        if (!history) return;

        history.forEach(msg => {
            const bubble = document.createElement('div');
            bubble.className = `chat-bubble ${msg.sender}`;
            
            const avatarChar = msg.sender === 'ai' ? 'AI' : 'U';
            
            bubble.innerHTML = `
                <div class="chat-avatar">${avatarChar}</div>
                <div class="chat-text-bubble">
                    <p>${formatMarkdown(msg.text)}</p>
                </div>
            `;
            chatMessages.appendChild(bubble);
        });

        // Auto Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function askAIChat(inputText) {
        if (!inputText.trim()) return;
        
        // Add User Bubble
        const chatLog = chatHistory[currentPrId];
        chatLog.push({ sender: 'user', text: inputText });
        renderChatHistory(currentPrId);

        // Clear input
        chatInput.value = '';

        // Add AI typing bubble
        const typingBubble = document.createElement('div');
        typingBubble.className = 'chat-bubble ai';
        typingBubble.innerHTML = `
            <div class="chat-avatar">AI</div>
            <div class="chat-text-bubble">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        chatMessages.appendChild(typingBubble);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        // Simulate AI response
        setTimeout(() => {
            // Remove typing indicator
            typingBubble.remove();

            let responseText = `I have received your prompt for repository \`${currentRepo}\`. I am analyzing the active branch context for code smells and potential improvements. Let me know if you would like me to draft Jest test cases for this file.`;
            
            // Structured response templates based on quick actions
            if (inputText.toLowerCase().includes('unit test')) {
                responseText = `Here is a complete Jest test suite for the security authentication functions in \`src/utils/auth.js\`:
\`\`\`javascript
const { loginUser, registerUser } = require("./auth");
const db = require("./db");

jest.mock("./db");

describe("auth utils", () => {
    it("should query parameters to prevent injection", async () => {
        db.query.mockImplementation((query, params, cb) => {
            cb(null, { rows: [{ id: 1, email: "test@domain.com" }] });
        });
        // execution assertions
    });
});
\`\`\`
Staged in \`tests/auth.test.js\`.`;
            } else if (inputText.toLowerCase().includes('explain risk') || inputText.toLowerCase().includes('explain risk in src/utils/auth.js')) {
                responseText = `### Risk Deep Dive: SQL Injection Vulnerability
**Location:** \`src/utils/auth.js:L8\`
**Mechanism:** The code interpolates user inputs \`email\` and \`password\` directly into the query string:
\`"SELECT * FROM users WHERE email = '" + email + "'"\`
If a malicious user submits an email containing:
\`admin@test.com' OR '1'='1\`
The query parses to:
\`SELECT * FROM users WHERE email = 'admin@test.com' OR '1'='1'\`
This resolves to true, bypassing all authentication checks.
**Prevention:** Parameterization treats inputs strictly as literals. \`db.query("SELECT * FROM users WHERE email = $1", [email])\``;
            } else if (inputText.toLowerCase().includes('release notes') || inputText.toLowerCase().includes('markdown')) {
                responseText = `### Generated Release Notes
#### PR #103 — User password authentication
- **Feature Additions**: Implemented register & login routing handlers.
- **Security Updates**: Hardened bcrypt salting parameters and refactored authentication database statements to parameterized queries.
- **Testing**: Added mock unit test vectors.`;
            }

            chatLog.push({ sender: 'ai', text: responseText });
            renderChatHistory(currentPrId);
            addLog('info', `AI Agent replied to custom user prompt: "${inputText.substring(0, 30)}..."`);
        }, 1500);
    }

    // Bind Chat Actions
    sendChatBtn.addEventListener('click', () => {
        askAIChat(chatInput.value);
    });

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            askAIChat(chatInput.value);
        }
    });

    chatQuickBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.getAttribute('data-action');
            let query = '';
            if (action === 'test') query = 'Suggest Unit Test';
            if (action === 'explain') query = 'Explain Risk in active file';
            if (action === 'docs') query = 'Generate Release Notes in markdown';
            askAIChat(query);
        });
    });

    // 13. Sandbox Code Vulnerability Scanner Engine
    sandboxScanBtn.addEventListener('click', () => {
        const sourceCode = sandboxTextarea.value;
        if (!sourceCode.trim()) return;

        // Clear results, show scan sweep laser
        scanningLaser.style.display = 'block';
        sandboxResults.innerHTML = '';
        sandboxScoreBadge.className = 'score-badge';
        sandboxScoreBadge.textContent = 'Analyzing...';
        
        addLog('info', 'Sandbox code audit initiated. Parsing AST signatures...');

        setTimeout(() => {
            // Hide laser
            scanningLaser.style.display = 'none';

            // Run regex scans
            let score = 100;
            let findings = [];

            // Pattern 1: Eval usage
            if (sourceCode.includes('eval(') || sourceCode.includes('eval (')) {
                score -= 35;
                findings.push({
                    type: 'security',
                    title: 'Insecure Dynamic Code Execution (eval)',
                    desc: 'Using `eval()` triggers dynamic execution of code strings. This makes applications highly susceptible to Remote Code Execution (RCE) flaws. Avoid dynamic computation.',
                    line: getSourceLineNumber(sourceCode, 'eval('),
                    fix: 'Replace with JSON parsing or safer local lookup map APIs.'
                });
            }

            // Pattern 2: SQL Injection
            if (/SELECT.*FROM.*(\+|concat|req\.body|req\.query)/i.test(sourceCode) || /"SELECT.*WHERE.*=.*'"\s*\+/.test(sourceCode)) {
                score -= 40;
                findings.push({
                    type: 'security',
                    title: 'Raw Concatenated Database Statements',
                    desc: 'Detected interpolation of variables directly in SQL commands. This invites database command injections. Use SQL query parameters.',
                    line: getSourceLineNumber(sourceCode, 'SELECT'),
                    fix: 'db.query("SELECT * FROM users WHERE id = $1", [userId]);'
                });
            }

            // Pattern 3: Nested loops O(N^2)
            if (/for\s*\(.*;.*;.*\)\s*\{\s*for\s*\(.*;.*;.*\)/.test(sourceCode) || (sourceCode.split('for').length - 1) >= 2 && sourceCode.includes('length')) {
                // If it contains nested loops
                score -= 15;
                findings.push({
                    type: 'performance',
                    title: 'Deeply Nested Linear Search Loops',
                    desc: 'Sequential scanning of records within outer loops drives computational complexity to O(N^2) and impacts execution latency under high load.',
                    line: getSourceLineNumber(sourceCode, 'for'),
                    fix: 'Create a pre-mapped Javascript object lookup collection.'
                });
            }

            // Pattern 4: document.write / innerHTML unsafe
            if (sourceCode.includes('innerHTML') || sourceCode.includes('document.write')) {
                score -= 15;
                findings.push({
                    type: 'security',
                    title: 'Potential DOM Cross-Site Scripting (XSS)',
                    desc: 'Writing raw user parameters into innerHTML bypasses standard context sanitization safeguards.',
                    line: getSourceLineNumber(sourceCode, 'innerHTML'),
                    fix: 'Use element.textContent or DOMPurify library APIs.'
                });
            }

            // Update badge score
            sandboxScoreBadge.textContent = `${score}/100`;
            if (score === 100) {
                sandboxScoreBadge.className = 'score-badge secure';
                sandboxResults.innerHTML = `
                    <div class="empty-state">
                        <i data-lucide="shield-check" class="empty-icon text-emerald" style="opacity: 1;"></i>
                        <h4 class="text-emerald">Code Audit Clear!</h4>
                        <p>No critical security flaws, performance loops, or structural issues detected.</p>
                    </div>
                `;
            } else {
                sandboxScoreBadge.className = `score-badge ${score >= 70 ? 'warning' : 'danger'}`;
                
                // Draw results card structure
                let reportHtml = `
                    <div class="report-section">
                        <div class="report-summary-card">
                            <h4>Scan Summary</h4>
                            <div class="report-stat-row">
                                <div class="stat-item">
                                    <h5 class="${score >= 70 ? 'text-amber' : 'text-rose'}">${score}</h5>
                                    <span>Audit Score</span>
                                </div>
                                <div class="stat-item">
                                    <h5>${findings.length}</h5>
                                    <span>Vulnerabilities</span>
                                </div>
                            </div>
                        </div>
                        <h4 class="report-issues-title">Detected issues (${findings.length})</h4>
                `;

                findings.forEach((issue, index) => {
                    reportHtml += `
                        <div class="sandbox-card">
                            <div class="sandbox-card-header">
                                <div class="sandbox-title-container">
                                    <i data-lucide="${issue.type === 'security' ? 'shield-alert' : 'zap'}" class="${issue.type === 'security' ? 'text-rose' : 'text-amber'}"></i>
                                    <h4>${issue.title}</h4>
                                </div>
                                <span class="comment-badge ${issue.type}">line ${issue.line}</span>
                            </div>
                            <p class="comment-text">${issue.desc}</p>
                            <div class="comment-suggestion">
                                <div class="suggestion-header">Fix Recommendation</div>
                                <div class="suggestion-body">
                                    <pre><code>${escapeHtml(issue.fix)}</code></pre>
                                </div>
                            </div>
                        </div>
                    `;
                });

                reportHtml += `</div>`;
                sandboxResults.innerHTML = reportHtml;
            }

            if (window.lucide) {
                window.lucide.createIcons();
            }

            addLog('success', `Sandbox scan completed. Found ${findings.length} code issues. Score: ${score}/100.`);
        }, 1600);
    });

    function getSourceLineNumber(code, pattern) {
        const lines = code.split('\n');
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].includes(pattern)) return i + 1;
        }
        return 1;
    }

    // 14. Global Utilities
    function escapeHtml(text) {
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function formatMarkdown(text) {
        // Basic parser for highlighting code segments
        return text
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            .replace(/###\s*(.*)/g, '<strong style="font-size:0.9rem; display:block; margin-top:8px;">$1</strong>')
            .replace(/- \*\*(.*)\*\*/g, '• <strong>$1</strong>')
            .replace(/```javascript([\s\S]*?)```/g, '<pre><code class="language-javascript">$1</code></pre>');
    }

    // HTML5 Native desktop notifications
    function triggerStatusNotification(title, message) {
        // Show status toast inside window dynamically
        const toast = document.createElement('div');
        toast.style.position = 'fixed';
        toast.style.bottom = '24px';
        toast.style.right = '24px';
        toast.style.padding = '16px 20px';
        toast.style.backgroundColor = 'var(--bg-secondary)';
        toast.style.border = '1px solid var(--color-primary)';
        toast.style.borderRadius = 'var(--radius-md)';
        toast.style.color = '#fff';
        toast.style.boxShadow = 'var(--shadow-lg), var(--glow-violet)';
        toast.style.display = 'flex';
        toast.style.alignItems = 'center';
        toast.style.gap = '12px';
        toast.style.zIndex = '9999';
        toast.style.animation = 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
        toast.innerHTML = `
            <div style="width: 24px; height: 24px; border-radius:50%; background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); display:flex; align-items:center; justify-content:center;">
                <i data-lucide="sparkles" style="width:12px; height:12px;"></i>
            </div>
            <div>
                <strong style="display:block; font-size:0.85rem;">${title}</strong>
                <span style="font-size:0.75rem; color:var(--text-secondary);">${message}</span>
            </div>
        `;
        document.body.appendChild(toast);
        if (window.lucide) window.lucide.createIcons();

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = '0.3s';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Call init
    init();
});
