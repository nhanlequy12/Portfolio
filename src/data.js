// Single source of truth for the portfolio content (mirrors the CV).

export const PROFILE = {
  name: "Le Quy Nhan",
  shortName: "Nhân",
  role: "AI Engineer",
  location: "Binh Thanh, Ho Chi Minh City",
  email: "nhan.lequy12@gmail.com",
  phone: "0987 735 699",
  phoneHref: "tel:0987735699",
  github: "https://github.com/nhanlequy12",
  linkedin: "https://www.linkedin.com/in/nhanlequy/",
  facebook: "https://www.facebook.com/nhan.lequy.12/",
  objective:
    "Focused on leveraging deep learning model design and robust data processing to drive practical business solutions. Dedicated to transforming academic research into scalable product features, deploying state-of-the-art AI to maximize system efficiency and user experience.",
  tagline: "I turn research papers into products: diffusion models, RAG pipelines, LLM agents and the MLOps that keeps them running.",
};


// milestones of the timeline in About, in the order shown; `current` marks the ongoing one, which is open at first
export const JOURNEY = [
  {
    date: "2022", title: "UIT · VNUHCM",
    heading: "University of Information Technology, VNUHCM",
    role: "Bachelor of Computer Science · 08/2022 – 11/2026",
    bullets: ["Two of my course projects are on the television below: virtual try-on (channel 2) and network anomaly detection (channel 4)."],
    tags: ["Computer Science"],
  },
  {
    date: "2025", title: "NVIDIA Certificate",
    heading: "Applications of AI for Anomaly Detection",
    role: "Certification · NVIDIA · 2025",
    bullets: ["The same subject as my network anomaly detection project: see channel 4 below."],
    tags: ["Anomaly Detection"],
  },
  {
    date: "08/2025 – 02/2026", title: "Bosch",
    heading: "Bosch Global Software Technologies",
    role: "Software Engineering Intern · 08/2025 – 02/2026 · Ho Chi Minh City",
    bullets: [
      "Navigated Linux-based environments using Vim and CLI tools, adhering to standard Git workflows for code integration and peer reviews.",
      "Collaborated within an Agile/Kanban framework, efficiently managing task progress and actively participating in team syncs.",
      "Integrated a custom Vehicle Hardware Abstraction Layer (VHAL) service into the Android Open Source Project build system.",
    ],
    tags: ["Linux", "Git", "AOSP", "Agile / Kanban"],
  },
  {
    date: "26/11/2026", title: "Graduated",
    heading: "B.Sc. Computer Science",
    role: "University of Information Technology, VNUHCM · 26/11/2026",
    bullets: ["Finished the degree one month after joining LetranLaw."],
    tags: ["GPA 3.2 / 4.0", "TOEIC 820"],
  },
  {
    date: "26/10/2026 – now", title: "LetranLaw", current: true,
    heading: "LetranLaw",
    role: "AI Engineer · 10/2026 – Present",
    bullets: ["Building an internal AI executive assistant on Microsoft Teams that turns one message into emails, tasks, meetings and plans: see channel 1 below."],
    tags: ["LLM Agents", "MCP", "Azure Bot Service", "Microsoft 365"],
  },
];

// every project is a channel of the television; its clip and poster are src/assets/products/<id>.mp4 / .webp
export const PROJECTS = [
  {
    id: "teams-agent",
    title: "Internal AI Executive Assistant on Microsoft Teams",
    short: "Teams AI Assistant", // label on the skill map
    kind: "Internal company project",
    period: "10/2026 – Present",
    summary:
      "An AI agent living inside Microsoft Teams that acts as an executive assistant for a leadership team: one natural-language message sends Outlook emails, assigns tasks, schedules meetings, posts Teams messages and drafts plans from SharePoint documents.",
    facts: ["40% less time drafting plans"],
    clip: "A message travels from Teams through the bot to Claude, is approved, and becomes an email, a meeting and a plan",
    bullets: [
      "Designed and built the agent on Azure Bot Service with Microsoft Entra ID authentication.",
      "Architected the message pipeline (Teams → Azure Bot Service → MCP server → Claude Code) so the agent can run multi-step tasks per conversation.",
      "Added human-in-the-loop confirmation for sensitive actions such as email and calendar.",
      "Integrated Microsoft 365 actions via natural language and automated plan generation from SharePoint content.",
      "Applied access controls so only authorized users can trigger the agent's actions.",
    ],
    tags: ["Azure Bot Service", "Microsoft Entra ID", "MCP", "Claude Code", "Microsoft 365", "LLM Agents"],
    note: "Internal project, source is private.",
  },
  {
    id: "tryon",
    title: "Automated Virtual Try-On with Diffusion Models",
    short: "Virtual Try-On",
    kind: "Course project",
    period: "05/2026 – 06/2026",
    summary:
      "A generative AI web platform that lets users visualize themselves wearing custom outfits. Refactored an academic research framework (StableVITON + Latent Diffusion) into a fully automated, end-to-end pipeline.",
    facts: ["LPIPS −0.026", "FID −47.27", "KID −0.020", "vs. StableVITON baseline"],
    clip: "A bead portrait trying on three jackets, each one forming out of noise",
    bullets: [
      "Integrated SAM and DINO for precise foreground segmentation, preserving hands, arms and accessories without distortion.",
      "Outperformed the StableVITON baseline across every evaluation metric through custom pipeline optimizations.",
      "Built and deployed an interactive web app where users upload a photo and see garments in real time.",
    ],
    tags: ["StableVITON", "Latent Diffusion", "SAM", "DINO", "PyTorch"],
    action: { label: "View on GitHub", href: "https://github.com/nhanlequy12" },
  },
  {
    id: "rag-quiz",
    title: "AI-Driven RAG & Automated Quiz Generation Platform",
    short: "RAG & Quiz Platform",
    kind: "Personal project",
    period: "04/2026 – 06/2026",
    summary:
      "Chat with unstructured PDF documents through an end-to-end Retrieval-Augmented Generation pipeline, then turn them into context-aware quizzes automatically.",
    clip: "A PDF is cut into chunks, a question finds the nearest ones, and they come back as a quiz",
    bullets: [
      "Engineered the RAG pipeline with FastAPI and Pinecone for high-accuracy semantic search and multi-turn Q&A.",
      "Built ingestion workflows with OCR for scanned documents, optimized chunking and OpenAI / Gemini embeddings.",
      "Used prompt engineering and structured LLM outputs to generate quizzes from dense documents.",
      "Shipped a responsive React frontend with JWT and OAuth2 authentication.",
    ],
    tags: ["RAG", "FastAPI", "Pinecone", "LangChain", "OCR", "React"],
    repo: "https://github.com/NahwngLe/Infobot",
  },
  {
    id: "anomaly",
    title: "Network Anomaly Detection (MLOps)",
    short: "Anomaly Detection",
    kind: "Course project",
    period: "03/2026 – 04/2026",
    summary:
      "An end-to-end machine learning pipeline that detects network anomalies on the CICIDS2017 benchmark, with the full model lifecycle tracked and deployed.",
    clip: "Network traffic running past, with an attack boxed in red as an anomaly",
    bullets: [
      "Built the pipeline with Scikit-learn, including advanced feature selection and handling of severe class imbalance.",
      "Managed the model lifecycle with MLflow for reproducible experiment tracking and scalable deployment.",
      "Packaged and deployed the model API with Docker and FastAPI.",
    ],
    tags: ["Scikit-learn", "MLflow", "Docker", "FastAPI", "CICIDS2017"],
    repo: "https://github.com/NahwngLe/mlflow-network-anomaly-cicids2017",
  },
];

// my own apps: the channels after the projects
export const PRODUCTS = [
  {
    id: "ccna",
    title: "CCNA Bits",
    summary: "A free course for the Cisco CCNA 200-301 v2.0 exam that runs offline in the browser. You wire up networks in a 2D lab, type real IOS commands and watch packets change hop by hop.",
    facts: ["35 lessons", "18 cabling labs", "241 exam questions"],
    stack: "Astro · React · TypeScript · Tailwind CSS",
    clip: "CCNA Bits home page with packets moving across a network",
    action: { label: "Open the app", href: "https://nhanlequy12.github.io/CCNA_Web/" },
    repo: "https://github.com/nhanlequy12/CCNA_Web",
  },
  {
    id: "nihao",
    title: "Nihao Study",
    summary: "Mandarin for Vietnamese speakers, from zero to HSK 6. It covers stroke-by-stroke handwriting, speaking practice, spaced repetition and mock exams in the official format, with no account needed.",
    facts: ["279 lessons", "5,000 words", "HSK 1–6 mock exams"],
    stack: "JavaScript · Web Speech API · Hanzi Writer · PWA",
    clip: "The characters 你好 being written stroke by stroke",
    action: { label: "Open the app", href: "https://nhanlequy12.github.io/NihaoStudy/" },
    repo: "https://github.com/nhanlequy12/NihaoStudy",
  },
  {
    id: "meo-xu",
    title: "Mèo Xu",
    summary: "A cozy pixel-art game about running a house full of cats. It ships as a Windows app that updates itself, and friends on the same network can visit each other.",
    facts: ["80+ real breeds", "17 rooms"],
    stack: "JavaScript · Canvas · Tauri · Python",
    clip: "Pixel-art cats walking around a living room",
    action: { label: "Download for Windows", href: "https://github.com/nhanlequy12/meowmeow/releases" },
    repo: "https://github.com/nhanlequy12/meowmeow",
  },
  {
    id: "agent-office",
    title: "Agent Office",
    summary: "Turns the Claude Code and Codex sessions on your machine into a pixel-art office. Every agent gets a desk, so you can see who is working, who is stuck and who needs your approval.",
    facts: ["~95 fps with 50 agents", "Runs locally"],
    stack: "Node.js · WebSocket · Canvas · Playwright",
    clip: "Pixel-art office where AI agents walk between desks",
    repo: "https://github.com/nhanlequy12/AgeCo",
  },
  {
    id: "kinh-dich",
    title: "Kính Dịch",
    summary: "A Chrome and Edge extension that translates comics, novels and PDFs in place. Put a frame on the page and the text inside turns Vietnamese, speech bubbles included. Images never leave the browser.",
    facts: ["On-device OCR", "No API key"],
    stack: "Manifest V3 · Tesseract.js · OpenCV.js · PDF.js",
    clip: "A webtoon scrolling under a frame that translates its speech bubbles",
    note: "Source is private for now.",
  },
];

export const SKILLS = [
  { group: "Languages", items: ["Python", "JavaScript", "TypeScript", "C++"] },
  {
    group: "AI Agent",
    items: ["LLM Agents", "Model Context Protocol (MCP)", "Claude Code", "Prompt Engineering", "Tool / Function Calling"],
  },
  { group: "AI / ML", items: ["PyTorch", "LangChain", "LangGraph", "Pandas", "NumPy", "Scikit-learn"] },
  {
    group: "Microsoft Ecosystem",
    items: ["Azure Bot Service", "Microsoft Teams", "Microsoft Entra ID", "Microsoft 365 (Outlook, SharePoint)", "Microsoft Graph API"],
  },
  {
    group: "Web & Apps",
    items: ["React", "Astro", "Node.js", "Tailwind CSS", "WebSocket", "Canvas", "PWA", "Tauri", "Chrome Extensions (MV3)"],
  },
  { group: "Databases", items: ["PostgreSQL", "MSSQL", "MongoDB", "Pinecone", "Firebase"] },
  { group: "Backend & MLOps", items: ["FastAPI", "Docker", "MLflow", "Prometheus", "Grafana", "Loki"] },
  { group: "Tools", items: ["Git", "GitHub", "GitHub Actions", "Playwright", "DVC"] },
];
