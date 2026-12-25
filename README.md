# DEVOPS ACADEMY – AWS + AZURE DEVOPS MASTERCLASS

A complete, full-stack **15-Day Intensive DevOps Learning Management System (LMS)** designed to take a beginner to practical confidence in **Linux, Git, Networking, Azure DevOps, AWS, Docker, Kubernetes, Jenkins, Terraform, Ansible, CI/CD, DevSecOps, and Monitoring**.

- **Total Training**: 15 Days · 4 hours/day · 60 hours
- **Stack**: React 18 + Vite + TypeScript + Tailwind CSS + Recharts + highlight.js + Express API + SQLite (`sql.js`)
- **Zero native build headaches**: `sql.js` persists a real SQLite database file to `server/data/devops-academy.db` on Linux, Windows, and macOS without C++ Build Tools.

---

## Features

1. **Interactive Dashboard**: Real-time SQLite metrics across overall progress, completed/pending lessons, daily study time, quiz scores, assignments, upcoming projects, weak topics, and **13 individual skill tracks**.
2. **Complete 15-Day Curriculum**: Every lesson includes all **20 required sections** (introduction, definition, why needed, internals, architecture diagram, components, use cases, detailed technical explanation, practical implementation, commands + flag explanations + expected outputs, runnable configs, common errors, troubleshooting, security, AWS example, Azure equivalent, interview Q&A, practical assignment).
3. **Hands-on Labs & Downloadable Starter Files**: WSL2/local-first practical labs with verification commands, common failures, persistent checklist, and downloadable scripts/configs.
4. **Simulated Ubuntu WSL2 + Git Practice Terminal**: Safe in-browser sandbox clearly separated from your real machine, with guided challenges, history navigation, and virtual filesystem inspector.
5. **100-Point Daily Assessments**: 20 MCQs + 10 technical questions + 5 command tasks + 5 troubleshooting scenarios + 3 real-world scenarios + 1 practical mini-project. Days are NOT marked complete without passing assessment.
6. **Interview Preparation & Mock Simulator**: Question bank across all 7 categories (Beginner, Intermediate, Advanced, Scenario, Troubleshooting, Command, Incident) + interactive evaluator with feedback, missing concepts, and follow-up questions.
7. **Command Cheat Sheets & Code Snippets Library**: Linux, Git, AWS CLI, Azure CLI, Docker, Kubernetes, Terraform, and Ansible cheat sheets plus searchable production config snippets from all 15 days.
8. **Global Search (`Ctrl+K`), Notes, Bookmarks, Study Timer & Revision Mode**.
9. **Final Certification-Style Exam**: 45-question capstone exam drawing 3 questions from every day (Days 1–15).
10. **Backup & Restore**: One-click JSON export and import of all SQLite learning state.

---

## Run Locally on Windows 10/11 using VS Code + Ubuntu WSL2

### Prerequisites
- Windows 10/11 (16 GB RAM recommended)
- Ubuntu 22.04 WSL2 (`wsl --install -d Ubuntu-22.04`)
- Node.js 20+ (LTS) installed inside WSL2 (or Windows)
- VS Code with the **WSL** extension

### Recommended `.wslconfig` for 16 GB RAM
Create `C:\Users\<YourUser>\.wslconfig`:
```ini
[wsl2]
memory=8GB
processors=4
swap=4GB
```
Restart WSL2 from PowerShell: `wsl --shutdown`.

### Quick Start
```bash
# 1. Open in VS Code inside Ubuntu WSL2
cd devops-academy
code .

# 2. Install all workspace dependencies (root + server + client)
npm run install:all

# 3. Verify all 15 days of curriculum content
npm run verify:content

# 4. Build frontend & backend and start on single port (http://localhost:3001)
npm run build
npm start
```

Or run development mode with hot reload:
```bash
npm run dev
# Frontend: http://localhost:5173
# Backend API: http://localhost:3001
```

---

## Cost Control Policy
- Local WSL2 labs are prioritized throughout (Linux, Git, Docker, Compose, kind/minikube, Jenkins, Ansible, Trivy, Prometheus, Grafana).
- Cloud days (AWS, Azure, VPC/VNet, EKS/AKS, Terraform) include explicit cost warnings and mandatory teardown commands (`terraform destroy`, `az group delete`, EC2/NAT/ALB cleanup).
- Never create paid cloud resources without setting a billing alarm first.

## Project Structure
```text
devops-academy/
├── shared/types.ts              # Shared TypeScript schema for all 15 days & API
├── server/
│   ├── data/devops-academy.db   # Persistent SQLite database (auto-created)
│   └── src/
│       ├── index.ts             # Express API + static SPA server
│       ├── db/database.ts       # sql.js SQLite engine & relational schema
│       ├── data/cheatsheets.ts  # 8 DevOps command cheat sheets
│       ├── data/curriculum/     # day01.ts .. day15.ts complete educational content
│       └── scripts/verifyContent.ts
└── client/
    └── src/
        ├── App.tsx
        ├── components/          # Sidebar, TopBar, SearchModal, CodeBlock, AssessmentTab
        ├── lib/                 # API client, simulated WSL2/Git terminal engine
        └── pages/               # Dashboard, DayView, Terminal, Interviews, CheatSheets, etc.
```
