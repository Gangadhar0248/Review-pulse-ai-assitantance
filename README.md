# ReviewPulse AI — Intelligent Pull Request & Code Review Assistant 🚀

**ReviewPulse AI** is a state-of-the-art developer dashboard simulating an AI-powered agent that reviews code in real-time, detects security vulnerabilities, performance bottlenecks, and code smells, and provides interactive, one-click automatic refactoring.

Built for the **2-Day Hackathon**, this project solves **Problem Statement 1: AI-Powered Code Review Assistant for Engineering Teams** by providing a premium, client-side, interactive Single Page Application (SPA).

---

## 💡 The Problem & Solution

* **The Problem:** Software engineering teams spend hours reviewing pull requests manually. Fatal security vulnerabilities (like SQL injections), memory leaks, and inefficient algorithms (like nested O(N^2) loops) are often missed, causing performance degradation and database leaks.
* **The Solution:** An automated AI reviewer that highlights issues inline in the code diff, explains the underlying computer science concepts in simple terms, and commits fixes automatically with a single click.

---

## ✨ Key Features

### 1. 📊 Unified Code Quality Dashboard
* **Dynamic Code Health Indicator**: Live animated radial gauge reflecting the current state of code safety.
* **Vulnerability & Performance Tracking**: Bullet-point tracking of critical issues and performance hotspots.
* **Responsive SVG Vector Charting**: A custom-coded SVG chart showing code health trend lines over time.
* **Live Action Log Feed**: Real-time event ticker displaying simulated background checks, webhook triggers, and code commits.

### 2. 🔍 Interactive Pull Request Diff Board
* **Repository & Branch Switcher**: Switch between code repos and open PRs (e.g. PR #102 Redis Caching, PR #103 SQL Auth, PR #104 Memory Leak refactoring).
* **Git Diff Highlight**: Green line highlights for code additions and red line highlights for deletions.
* **Floating AI Review Cards**: Context-aware comments highlighting security issues and coding standards directly underneath the vulnerable line of code.
* **One-Click Code Fixing**: Click **"Apply Fix"** to watch the AI rewrite the code in the diff viewer, mark the card resolved, and boost the repository's health score!

### 3. 🤖 AI Chat Assistant Drawer
* **Quick-Action Prompt Chips**: Instant clicks for "Suggest Unit Test", "Explain Security Risks", or "Generate Release Notes in Markdown".
* **Typing Animation**: Simulated context-aware chat logs with code formatting.

### 4. 🛡️ Interactive Code Sandbox Scanner
* **Code Playground Editor**: Paste any block of custom code (JS, SQL, Python) to scan.
* **Laser Scan Sweep**: Animated glowing scanner line that runs while parsing code.
* **Audit Analyzer**: Scans code for vulnerability signatures (`eval()`, dynamic SQL concatenation, unsafe `innerHTML`, and nested arrays), outputting an audit safety grade card.

---

## 🛠️ Technology Stack

* **Structure:** HTML5 (Semantic tags, SVG structures).
* **Styles:** Custom CSS3 variables, Flexbox & Grid layouts, Backdrop-filter glassmorphism, keyframe animations.
* **Logic:** Modern ES6 JavaScript (routing, state managers, custom SVG charting engine, regex static analysis scanner).
* **Icons & Fonts:** Lucide Icons, Google Fonts (Inter, Outfit, Fira Code).

---

## 📂 Project Structure

```bash
reviewpulse-ai/
├── index.html   # Main dashboard layout
├── styles.css   # Responsive styles, theme tokens, and animations
├── app.js       # Core logic, mock datasets, and scanner engine
└── README.md    # Repository details and walkthrough
