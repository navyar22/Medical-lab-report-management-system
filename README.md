# Automated UI-Tested Medical Lab Report Portal with Diagnostic Turnaround Metrics

## DevOps Tools Used (4 Tools)
1. **VS Code** – Source code development and integrated terminal workflow
2. **Git** – Version control and commit history tracking
3. **Docker Desktop** – Multi-container orchestration (`lab-portal`, `selenium-chrome`, `ui-tests`)
4. **Selenium** – Automated headless Chrome browser testing of UI tables, filters, forms, and charts

## Project Structure
```text
medical-lab-portal/
├── frontend/
│   ├── index.html          # Lab report tables, KPIs, and Chart.js graphs
│   ├── style.css           # High-contrast UI styling
│   ├── app.js              # Interactive filtering, form submission, and live chart updates
│   └── Dockerfile          # Nginx container for the frontend
├── selenium-tests/
│   ├── test_portal.py      # Automated Selenium WebDriver test suite
│   ├── requirements.txt    # Python Selenium dependency
│   └── Dockerfile          # Containerized test runner
├── docker-compose.yml      # Runs frontend + Selenium Chrome + UI tests together
├── .gitignore
└── README.md
```

## How to Run (Step-by-Step)
1. Open the `medical-lab-portal` folder in **VS Code**.
2. Initialize Git (if not already initialized):
   ```bash
   git init
   git add .
   git commit -m "feat: initial medical lab report portal with Selenium tests"
   ```
3. Ensure **Docker Desktop** is running, then run in the VS Code terminal:
   ```bash
   docker compose up --build
   ```
4. Open **http://localhost:8080** in your browser to view the live Medical Lab Report tables and Chart.js graphs.
5. Check the `ui-tests` container logs in Docker Desktop (or terminal) to see all 4 Selenium UI tests pass.
