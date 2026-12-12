export interface Project {
  title: string
  url: string
  image: string
  role: string
  stack: string
  outcome: string
}

export interface Repo {
  name: string
  url: string
  description: string
}

export interface Link {
  name: string
  url: string
}

export interface Config {
  name: string
  first: string
  last: string
  email: string
  location: string
  position: string
  intro: string
  statement: string
  bio: string[]
  projects: Project[]
  stack: Record<string, string[]>
  repos: Repo[]
  links: Link[]
}

export const CONFIG: Config = {
  name: "Arpan Sharma",
  first: "Arpan",
  last: "Sharma",
  email: "arpansharmadev@outlook.com",
  location: "Dehradun, India",
  position: "AI/ML developer who measures the result.",
  intro: "I fine-tune language models, build retrieval systems and write the Python backends under them.",
  statement: "A demo that works once proves very little.",
  bio: [
    "I like the held-out set, the p95 and the number that has to move.",
    "I am a computer science student at Graphic Era Hill University, specialising in AI and machine learning. I graduate in 2027 and I am open to relocating.",
  ],
  projects: [
    {
      title: "TuningSea",
      url: "https://github.com/Arpansharma7/TuningSea",
      image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=640&q=80",
      role: "Engineering",
      stack: "PyTorch, PEFT, LoRA/QLoRA",
      outcome:
        "A local-first fine-tuning studio. Mistral-7B pass rate went from 42% to 71% on 250 held-out examples.",
    },
    {
      title: "Hybrid RAG",
      url: "https://github.com/Arpansharma7/Rag_system",
      image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=640&q=80",
      role: "Engineering",
      stack: "Python, ChromaDB, cross-encoder reranking, Llama 3.3 70B",
      outcome:
        "90% recall@5 over 150 PDFs. Manually assessed hallucination rate fell from 28% to 6%.",
    },
    {
      title: "AI Browser Agent",
      url: "https://github.com/Arpansharma7/ai-browser-agent/",
      image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=640&q=80",
      role: "Architecture",
      stack: "asyncio, browser-use, httpx, Chrome DevTools Protocol",
      outcome:
        "An async agent runtime for browser tasks, targeting 94%+ verified completion across 1,000 workflows.",
    },
  ],
  stack: {
    "Languages and data": ["Python", "SQL", "Java", "Pandas", "NumPy"],
    Models: ["PyTorch", "TensorFlow", "Transformers", "PEFT", "scikit-learn"],
    Retrieval: ["ChromaDB", "Sentence Transformers", "Reranking"],
    "Backend and tools": ["FastAPI", "Django", "MySQL", "Supabase", "Docker", "AWS", "Git"],
  },
  repos: [
    {
      name: "TuningSea",
      url: "https://github.com/Arpansharma7/TuningSea",
      description: "No-code LLM fine-tuning",
    },
    {
      name: "Rag_system",
      url: "https://github.com/Arpansharma7/Rag_system",
      description: "Source-grounded document QA",
    },
    {
      name: "ai-browser-agent",
      url: "https://github.com/Arpansharma7/ai-browser-agent/",
      description: "Async browser automation",
    },
  ],
  links: [
    { name: "GitHub", url: "https://github.com/Arpansharma7" },
    {
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/arpan-sharma-aiml",
    },
  ],
}
