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


export const EDUCATION = {
  school: "University of Information Technology, VNUHCM",
  degree: "Bachelor of Computer Science",
  major: "Computer Science",
  period: "08/2022 – 11/2026",
  status: "Graduated",
  gpa: "3.2 / 4.0",
  toeic: "820",
};

// milestones for the timeline at the top of Experience, in the order shown; `current` marks the ongoing one
export const JOURNEY = [
  { date: "2022", title: "UIT · VNUHCM", text: "Started B.Sc. Computer Science" },
  { date: "2025", title: "NVIDIA Certificate", text: "Applications of AI for Anomaly Detection" },
  { date: "08/2025 – 02/2026", title: "Bosch Global Software", text: "Software Engineering Intern · AOSP / VHAL" },
  { date: "26/11/2026", title: "Graduated", text: "B.Sc. Computer Science, UIT · VNUHCM" },
  { date: "26/10/2026 – now", title: "LetranLaw", text: "AI Engineer", current: true },
];

export const EXPERIENCE = [
  {
    company: "LetranLaw",
    role: "AI Engineer",
    period: "10/2026 – Present",
    bullets: [
      "Building an internal AI executive assistant on Microsoft Teams that turns one message into emails, tasks, meetings and plans (see Projects).",
    ],
    tags: ["LLM Agents", "MCP", "Azure Bot Service", "Microsoft 365"],
  },
  {
    company: "Bosch Global Software Technologies",
    role: "Software Engineering Intern",
    period: "08/2025 – 02/2026",
    location: "Ho Chi Minh City",
    bullets: [
      "Navigated Linux-based environments using Vim and CLI tools, adhering to standard Git workflows for code integration and peer reviews.",
      "Collaborated within an Agile/Kanban framework, efficiently managing task progress and actively participating in team syncs.",
      "Integrated a custom Vehicle Hardware Abstraction Layer (VHAL) service into the Android Open Source Project build system.",
    ],
    tags: ["Linux", "Git", "AOSP", "Agile / Kanban"],
  },
];

export const PROJECTS = [
  {
    id: "teams-agent",
    featured: true,
    title: "Internal AI Executive Assistant on Microsoft Teams",
    short: "Teams AI Assistant", // label on the skill map
    kind: "Internal company project",
    period: "10/2026 – Present",
    summary:
      "An AI agent living inside Microsoft Teams that acts as an executive assistant for a leadership team: one natural-language message sends Outlook emails, assigns tasks, schedules meetings, posts Teams messages and drafts plans from SharePoint documents.",
    pipeline: ["Teams", "Azure Bot Service", "MCP server", "Claude Code session"],
    metric: { value: "40%", label: "less time drafting plans" },
    bullets: [
      "Designed and built the agent on Azure Bot Service with Microsoft Entra ID authentication.",
      "Architected the message pipeline (Teams → Azure Bot Service → MCP server → Claude Code) so the agent can run multi-step tasks per conversation.",
      "Added human-in-the-loop confirmation for sensitive actions such as email and calendar.",
      "Integrated Microsoft 365 actions via natural language and automated plan generation from SharePoint content.",
      "Applied access controls so only authorized users can trigger the agent's actions.",
    ],
    tags: ["Azure Bot Service", "Microsoft Entra ID", "MCP", "Claude Code", "Microsoft 365", "LLM Agents"],
    link: null,
  },
  {
    id: "tryon",
    title: "Automated Virtual Try-On with Diffusion Models",
    short: "Virtual Try-On",
    kind: "Course project",
    period: "05/2026 – 06/2026",
    summary:
      "A generative AI web platform that lets users visualize themselves wearing custom outfits. Refactored an academic research framework (StableVITON + Latent Diffusion) into a fully automated, end-to-end pipeline.",
    metrics: [
      { value: "−0.026", label: "LPIPS" },
      { value: "−47.27", label: "FID" },
      { value: "−0.020", label: "KID" },
    ],
    metricNote: "vs. StableVITON baseline",
    bullets: [
      "Integrated SAM and DINO for precise foreground segmentation, preserving hands, arms and accessories without distortion.",
      "Outperformed the StableVITON baseline across every evaluation metric through custom pipeline optimizations.",
      "Built and deployed an interactive web app where users upload a photo and see garments in real time.",
    ],
    tags: ["StableVITON", "Latent Diffusion", "SAM", "DINO", "PyTorch"],
    link: "https://github.com/nhanlequy12",
  },
  {
    id: "rag-quiz",
    title: "AI-Driven RAG & Automated Quiz Generation Platform",
    short: "RAG & Quiz Platform",
    kind: "Personal project",
    period: "04/2026 – 06/2026",
    summary:
      "Chat with unstructured PDF documents through an end-to-end Retrieval-Augmented Generation pipeline, then turn them into context-aware quizzes automatically.",
    bullets: [
      "Engineered the RAG pipeline with FastAPI and Pinecone for high-accuracy semantic search and multi-turn Q&A.",
      "Built ingestion workflows with OCR for scanned documents, optimized chunking and OpenAI / Gemini embeddings.",
      "Used prompt engineering and structured LLM outputs to generate quizzes from dense documents.",
      "Shipped a responsive React frontend with JWT and OAuth2 authentication.",
    ],
    tags: ["RAG", "FastAPI", "Pinecone", "LangChain", "OCR", "React"],
    link: "https://github.com/NahwngLe/Infobot",
  },
  {
    id: "anomaly",
    title: "Network Anomaly Detection (MLOps)",
    short: "Anomaly Detection",
    kind: "Course project",
    period: "03/2026 – 04/2026",
    summary:
      "An end-to-end machine learning pipeline that detects network anomalies on the CICIDS2017 benchmark, with the full model lifecycle tracked and deployed.",
    bullets: [
      "Built the pipeline with Scikit-learn, including advanced feature selection and handling of severe class imbalance.",
      "Managed the model lifecycle with MLflow for reproducible experiment tracking and scalable deployment.",
      "Packaged and deployed the model API with Docker and FastAPI.",
    ],
    tags: ["Scikit-learn", "MLflow", "Docker", "FastAPI", "CICIDS2017"],
    link: "https://github.com/NahwngLe/mlflow-network-anomaly-cicids2017",
  },
];

// personal products; the clip and its poster are src/assets/products/<id>.mp4 / .webp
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
  },
];

export const SKILLS = [
  { group: "Languages", span: 2, items: ["Python", "JavaScript", "TypeScript", "C++"] },
  {
    group: "AI Agent", span: 4,
    items: ["LLM Agents", "Model Context Protocol (MCP)", "Claude Code", "Prompt Engineering", "Tool / Function Calling"],
  },
  { group: "AI / ML", span: 3, items: ["PyTorch", "LangChain", "LangGraph", "Pandas", "NumPy", "Scikit-learn"] },
  {
    group: "Microsoft Ecosystem", span: 3,
    items: ["Azure Bot Service", "Microsoft Teams", "Microsoft Entra ID", "Microsoft 365 (Outlook, SharePoint)", "Microsoft Graph API"],
  },
  {
    group: "Web & Apps", span: 4,
    items: ["React", "Astro", "Node.js", "Tailwind CSS", "WebSocket", "Canvas", "PWA", "Tauri", "Chrome Extensions (MV3)"],
  },
  { group: "Databases", span: 2, items: ["PostgreSQL", "MSSQL", "MongoDB", "Pinecone", "Firebase"] },
  { group: "Backend & MLOps", span: 4, items: ["FastAPI", "Docker", "MLflow", "Prometheus", "Grafana", "Loki"] },
  { group: "Tools", span: 2, items: ["Git", "GitHub", "GitHub Actions", "Playwright", "DVC"] },
];

export const CERTIFICATIONS = [
  { title: "Applications of AI for Anomaly Detection", issuer: "NVIDIA", year: "2025" },
];
