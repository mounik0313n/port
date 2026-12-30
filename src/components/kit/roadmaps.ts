// Roadmap templates for the Roadmap Maker. Hours are honest estimates for focused study
// plus the build; hours[1] is the intermediate figure (0 = skip, you already know it).

export type Module = { title: string; hours: [number, number]; topics: string[]; build: string; checkpoint: string };
export type Template = { id: string; name: string; goal: string; modules: Module[] };

const m = (title: string, b: number, i: number, topics: string[], build: string, checkpoint: string): Module => ({ title, hours: [b, i], topics, build, checkpoint });

const PY_BASICS = m("Python basics", 25, 0, ["Variables, types, loops, functions", "Lists, dicts, sets, comprehensions", "Files, errors, virtual environments"], "A CLI expense tracker that saves to CSV", "Solve 15 easy problems on HackerRank or LeetCode without hints");
const GIT = m("Git and GitHub", 6, 2, ["commit, branch, merge, pull requests", "README and .gitignore", "GitHub profile basics"], "Push every project so far with a clear README", "Open a pull request on your own repo and merge it");
const SQL = m("SQL for analysis", 30, 15, ["SELECT, WHERE, GROUP BY, HAVING", "JOINs and subqueries", "CTEs and window functions"], "20 business questions answered on a public sales dataset", "Solve 25 SQL problems (easy + medium) in under 20 minutes each");

export const TEMPLATES: Template[] = [
  {
    id: "data-analyst", name: "Data Analyst", goal: "Entry-level data analyst / BI roles",
    modules: [
      m("Excel and spreadsheets", 20, 6, ["Formulas, lookups (XLOOKUP), pivots", "Cleaning messy data", "Charts that answer one question"], "A sales dashboard in Excel or Google Sheets", "Rebuild the dashboard from raw data in under an hour"),
      SQL,
      m("Statistics for analysts", 20, 10, ["Mean, median, spread, distributions", "Sampling and confidence intervals", "A/B tests and p-values in plain words"], "A short write-up: did a price change move sales?", "Explain a p-value and a confidence interval to a friend"),
      PY_BASICS,
      m("pandas and EDA", 30, 18, ["Loading, cleaning, merging", "groupby, pivot_table", "matplotlib / seaborn charts"], "EDA notebook on a Kaggle dataset with 5 clear findings", "Answer 10 questions on a new dataset in 2 hours"),
      m("Power BI or Tableau", 30, 18, ["Data model and relationships", "DAX measures basics", "Dashboard design for one audience"], "Interactive KPI dashboard published online", "Someone else can use it without your explanation"),
      m("Capstone and portfolio", 35, 25, ["Pick a real question", "Clean → analyse → dashboard → write-up", "Résumé bullets with numbers"], "End-to-end analytics project on GitHub with a dashboard link", "Present it in 5 minutes to a friend; they repeat the main finding"),
      m("Interview prep", 15, 12, ["SQL and case questions", "Explaining your projects", "Mock interviews"], "A one-page project story sheet", "Pass 2 mock interviews"),
    ],
  },
  {
    id: "data-scientist", name: "Data Scientist", goal: "Junior data scientist / ML analyst roles",
    modules: [
      PY_BASICS,
      m("NumPy, pandas, visualisation", 30, 12, ["Arrays and vectorisation", "Cleaning and feature tables", "Plots for EDA"], "EDA report on a messy real dataset", "Clean a new dataset end to end in 2 hours"),
      SQL,
      m("Maths for ML", 35, 15, ["Linear algebra: vectors, matrices", "Probability and distributions", "Gradients and optimisation intuition"], "Notebook implementing linear regression from scratch", "Derive and code gradient descent without notes"),
      m("Classical ML with scikit-learn", 45, 25, ["Train/test split, cross-validation", "Regression, trees, ensembles", "Metrics: precision, recall, AUC"], "Churn or credit model with a proper validation setup", "Explain why you chose your metric and threshold"),
      m("Feature engineering and pipelines", 20, 12, ["Encoding, scaling, leakage", "Pipelines and ColumnTransformer", "Experiment tracking"], "Reusable training pipeline with a config file", "Retrain on new data with one command"),
      m("Deep learning basics", 35, 20, ["Neural nets in PyTorch", "CNNs and transfer learning", "Overfitting and regularisation"], "Image classifier with transfer learning", "Beat a simple baseline and explain the gap"),
      m("Deploy a model", 20, 12, ["FastAPI or Streamlit", "Docker basics", "Monitoring drift (concept)"], "Model served behind an API with a demo UI", "A stranger can use the demo from a link"),
      m("Capstone and interviews", 40, 30, ["Real problem, real data", "Write-up with limitations", "ML interview questions"], "Portfolio-grade project with README, results and a demo", "Pass 2 mock ML interviews"),
    ],
  },
  {
    id: "ai-ml-engineer", name: "AI/ML Engineer", goal: "ML engineer roles that ship models to production",
    modules: [
      PY_BASICS, GIT,
      m("Software engineering for ML", 25, 12, ["Clean code, typing, tests (pytest)", "Packaging and environments", "APIs with FastAPI"], "A tested Python package with a FastAPI endpoint", "CI runs your tests on every push"),
      m("ML foundations", 45, 20, ["Supervised learning and evaluation", "scikit-learn end to end", "Bias, leakage, baselines"], "Benchmarked model vs a baseline with a short report", "Explain every metric on your report"),
      m("Deep learning with PyTorch", 50, 30, ["Training loops, optimisers", "CNNs, RNNs, transformers (concepts)", "GPU basics and mixed precision"], "Fine-tune a pretrained model on a custom dataset", "Reproduce your result from a clean clone"),
      m("MLOps", 35, 25, ["Docker, model registry, experiment tracking", "Batch vs real-time serving", "Monitoring and retraining"], "Containerised training + serving pipeline with tracking", "Roll back to a previous model version"),
      m("Cloud deployment", 25, 15, ["One cloud (AWS / GCP / Azure) basics", "Storage, compute, IAM", "Cost awareness"], "Model deployed on a managed service with a public demo", "Estimate the monthly cost of your deployment"),
      m("Capstone and interviews", 40, 30, ["System design for ML", "Coding rounds (DSA basics)", "Project deep dives"], "End-to-end ML system with a design doc", "Whiteboard your system in 20 minutes"),
    ],
  },
  {
    id: "genai-agents", name: "GenAI & AI Agents Engineer", goal: "LLM application, RAG and agent engineering roles",
    modules: [
      PY_BASICS,
      m("APIs and backends", 20, 8, ["HTTP, JSON, REST", "FastAPI or Next.js API routes", "Auth and environment secrets"], "A small API that stores and serves notes", "Deploy it and call it from another machine"),
      m("LLM fundamentals", 15, 8, ["Tokens, context windows, temperature", "Prompting patterns", "Costs and rate limits"], "Prompt experiments notebook with measured outputs", "Explain why an output changed when you changed one thing"),
      m("Retrieval (RAG)", 30, 18, ["Chunking and embeddings", "Vector + keyword (hybrid) search", "Citations and 'I don't know' answers"], "Document Q&A with cited answers over your own PDFs", "Score 30 test questions and report accuracy"),
      m("Tools and agents", 30, 20, ["Function / tool calling", "Agent loops with limits", "MCP servers (concept and one example)"], "An agent with 3 tools and a hard step limit", "It refuses or stops safely on 5 tricky inputs"),
      m("Evals and guardrails", 25, 18, ["Test sets and graders", "Prompt injection and PII", "Tracing and cost per request"], "Eval suite + guardrails for your RAG or agent", "Change a prompt and prove it did not get worse"),
      m("Ship it", 25, 18, ["Deploy (Vercel / cloud)", "Logging, rate limits, budgets", "A short demo video"], "Live assistant with a public link and a README with measured numbers", "Ten friends use it; you fix the top 3 issues"),
      m("Portfolio and interviews", 20, 15, ["System design for LLM apps", "Explaining trade-offs", "Mock interviews"], "Write-up: architecture, evals, costs, what you'd do next", "Pass 2 mock interviews on your project"),
    ],
  },
  {
    id: "fde", name: "Forward-Deployed Engineer", goal: "FDE / solutions engineering roles: build with customers",
    modules: [
      PY_BASICS, SQL,
      m("Full-stack basics", 35, 15, ["One frontend (React / Next.js)", "One backend and a database", "Deploying web apps"], "A CRUD app for a real workflow (e.g. a club's events)", "A non-technical person completes a task in it"),
      m("Data pipelines", 25, 15, ["Ingest, clean, schedule", "Data quality checks", "Dashboards"], "Pipeline from a messy source to a live dashboard", "Pipeline survives a bad input row"),
      m("LLM apps and agents", 35, 20, ["RAG with citations", "Tool-using agents", "Evals and costs"], "Assistant built for a specific team's documents", "Measured accuracy and cost per answer"),
      m("Customer skills", 15, 10, ["Discovery questions", "Writing specs from conversations", "Demos and status updates"], "Interview 3 users, write a 1-page spec, ship v1", "Users say v1 solved their main pain"),
      m("Capstone: deploy for a real user", 45, 35, ["Pick a real person or small business", "Ship in 2-week loops", "Measure before/after"], "A deployed tool with a case study (problem, build, result)", "A real user still uses it a month later"),
      m("Interview prep", 20, 15, ["Case-style problem solving", "System design basics", "Story of your capstone"], "Case-study page + 2-minute pitch", "Pass 2 mock case interviews"),
    ],
  },
  {
    id: "web-dev", name: "Full-stack Web Developer", goal: "Junior frontend / full-stack developer roles",
    modules: [
      m("HTML and CSS", 30, 6, ["Semantic HTML, forms", "Flexbox and grid", "Responsive design and accessibility"], "Responsive personal portfolio page", "Lighthouse accessibility score 90+"),
      m("JavaScript", 40, 15, ["Types, functions, arrays, objects", "DOM and events", "async/await and fetch"], "A to-do app with local storage", "Build it again without notes in 2 hours"),
      GIT,
      m("React and Next.js", 45, 25, ["Components, props, state, effects", "Routing and data fetching", "Tailwind CSS"], "Multi-page app consuming a public API", "Deploy on Vercel and share the link"),
      m("Backend and databases", 40, 25, ["Node.js / Express or Next.js API", "SQL (Postgres) and an ORM", "Auth, sessions, validation"], "Full-stack app with login and a database", "No unhandled errors on bad input"),
      m("Testing and deployment", 20, 12, ["Unit and end-to-end tests", "CI with GitHub Actions", "Environment variables and secrets"], "CI that tests and deploys on push", "Break something; CI catches it"),
      m("Capstone and DSA basics", 50, 40, ["Real project for real users", "Arrays, strings, hashing, recursion", "Interview practice"], "Portfolio capstone with users and a write-up", "Solve 60 easy/medium problems"),
    ],
  },
  {
    id: "cloud-devops", name: "Cloud / DevOps", goal: "Junior cloud, DevOps or SRE roles",
    modules: [
      m("Linux and networking", 35, 12, ["Shell, files, permissions, processes", "Bash scripting", "DNS, HTTP, TCP/IP, ports"], "Scripts that set up a fresh server", "Debug a broken service from logs alone"),
      GIT,
      m("One cloud provider", 45, 25, ["Compute, storage, networking (VPC)", "IAM and least privilege", "Pricing and budgets"], "Static site + API deployed with a budget alert", "Explain every resource you created and what it costs"),
      m("Docker and containers", 25, 12, ["Images, layers, volumes", "Compose for multi-service apps", "Registries"], "Containerised 3-service app with compose", "Rebuild it on a new machine with one command"),
      m("CI/CD", 20, 12, ["GitHub Actions pipelines", "Tests, builds, deploys", "Secrets handling"], "Pipeline that deploys on merge to main", "A failed test blocks the deploy"),
      m("Infrastructure as code and Kubernetes", 45, 30, ["Terraform basics", "Kubernetes: pods, deployments, services", "Helm (intro)"], "Terraform-built cluster running your app", "Destroy and recreate everything from code"),
      m("Monitoring and certification", 40, 30, ["Prometheus/Grafana or cloud monitoring", "Alerts and incident basics", "Associate-level cert prep"], "Dashboard + alert for your app", "Pass a full practice exam above 75%"),
    ],
  },
  {
    id: "cybersecurity", name: "Cybersecurity (entry)", goal: "SOC analyst / junior security roles",
    modules: [
      m("Networking and Linux", 40, 15, ["OSI/TCP-IP, ports, protocols", "Linux command line", "Wireshark basics"], "Packet capture write-up of a normal web visit", "Identify protocols in an unknown capture"),
      m("Security fundamentals", 30, 15, ["CIA triad, threats, controls", "Authentication and crypto basics", "Common attacks (phishing, malware)"], "One-page threat model of a college app", "Explain 10 attack types in plain words"),
      m("Web security", 35, 20, ["OWASP Top 10", "Burp Suite basics", "Legal labs only (PortSwigger Academy)"], "Lab write-ups for 10 OWASP issues", "Solve 15 apprentice-level labs"),
      m("SOC skills", 40, 25, ["Logs and SIEM concepts", "Alert triage", "Incident response steps"], "Investigation report on a sample incident dataset", "Triage 20 sample alerts with reasons"),
      m("Scripting for security", 25, 12, ["Python for automation", "Parsing logs", "APIs for threat intel"], "Log parser that flags suspicious logins", "Run it on a new log file correctly"),
      m("Hands-on practice and cert", 50, 40, ["TryHackMe / HTB beginner paths", "Entry cert prep (e.g. Security+ / CC)", "Interview prep"], "Public write-ups of 10 rooms (no spoilers of live boxes)", "Pass a full practice exam above 75%"),
    ],
  },
  {
    id: "placement", name: "Placement prep (DSA + aptitude)", goal: "Campus placements: online tests and interviews",
    modules: [
      m("One language well", 20, 0, ["C++, Java or Python syntax", "STL / collections", "Input/output speed"], "Solve 30 basic problems", "Write common patterns from memory"),
      m("Arrays, strings, hashing", 30, 18, ["Two pointers, sliding window", "Prefix sums", "Hash maps and sets"], "50 problems in a tracked sheet", "Solve a new medium in 30 minutes"),
      m("Recursion, sorting, searching", 25, 15, ["Recursion and backtracking", "Binary search on answers", "Sorting patterns"], "40 problems with notes on the pattern used", "Explain your approach before coding"),
      m("Linked lists, stacks, queues, trees", 35, 22, ["Pointer problems", "Monotonic stack", "BFS/DFS, BST"], "50 problems", "Solve 2 mediums in 60 minutes"),
      m("Graphs and dynamic programming", 40, 30, ["Graph traversal, shortest paths", "1D/2D DP, knapsack, LIS", "Greedy"], "40 problems", "Identify the pattern of 10 unseen problems"),
      m("Aptitude and reasoning", 30, 15, ["Quant: percentages, time-work, P&C, probability", "Logical reasoning", "Verbal ability"], "Timed sectional tests twice a week", "Score 70%+ on a full mock test"),
      m("CS fundamentals", 25, 15, ["OOP, DBMS, OS, networks basics", "SQL queries", "Your projects in depth"], "One-page notes per subject", "Answer 30 common questions aloud"),
      m("Mock interviews and HR", 15, 12, ["Mock technical rounds", "HR questions and your story", "Résumé review"], "A final one-page résumé", "Pass 3 mock interviews"),
    ],
  },
  {
    id: "research", name: "Research track (first paper)", goal: "Publish a first paper or book chapter with your guide",
    modules: [
      m("Pick a problem", 10, 6, ["Read 10 recent papers in one area", "Find gaps (limitations, future work)", "Agree scope with your guide"], "A one-page problem statement", "Your guide approves it"),
      m("Literature review", 30, 20, ["Search Google Scholar, IEEE Xplore, Scopus", "Reference manager (Zotero)", "Comparison table of methods"], "Review table of 25–40 papers", "You can explain how your idea differs from the closest 3"),
      m("Method and dataset", 25, 15, ["Choose datasets and baselines", "Metrics and experiment plan", "Ethics and data licences"], "Experiment plan with baselines", "Someone else could run your plan"),
      m("Experiments", 45, 30, ["Reproduce a baseline first", "Run, log, compare", "Ablations"], "Results table with baselines and ablations", "Results reproduce from a clean run"),
      m("Writing", 35, 25, ["IMRaD structure", "Figures and tables", "Your own words; cite every borrowed idea"], "Full draft with references in the venue's style", "Similarity under your institution's limit, all quotes cited"),
      m("Choose a venue and submit", 10, 8, ["Scopus/Web of Science/UGC-CARE indexed venues", "Avoid predatory journals and paid 'guaranteed publication'", "Cover letter and formatting"], "Submitted manuscript", "Venue checked in Scopus or the publisher's site, not an email offer"),
      m("Revise and respond", 15, 12, ["Reviewer responses point by point", "Revise without overclaiming", "Camera-ready"], "Response letter", "Every reviewer point answered"),
    ],
  },
  { id: "blank", name: "Blank roadmap", goal: "Your own plan", modules: [] },
];

export type Level = "beginner" | "intermediate";

/** Modules for a level: intermediate drops modules with 0 hours. */
export function modulesFor(t: Template, level: Level): { title: string; hours: number; topics: string[]; build: string; checkpoint: string }[] {
  return t.modules
    .map((x) => ({ title: x.title, hours: level === "beginner" ? x.hours[0] : x.hours[1], topics: x.topics, build: x.build, checkpoint: x.checkpoint }))
    .filter((x) => x.hours > 0);
}
