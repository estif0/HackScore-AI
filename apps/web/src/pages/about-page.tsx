import React from 'react';
import {
    Cpu,
    ShieldCheck,
    Zap,
    Terminal,
    User,
    Github,
    Award,
    Layers,
    Database,
    GitBranch
} from 'lucide-react';

const AboutPage = () => {
    return (
        <div className="min-h-screen bg-background text-foreground selection:bg-accent/30 font-sans">
            {/* Hero Section */}
            <section className="pt-24 pb-16 px-6 max-w-6xl mx-auto border-b border-border">
                <div className="flex flex-col items-center text-center">
                    <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary text-accent text-xs font-bold mb-8 tracking-widest uppercase border border-accent/20">
                        <Zap size={14} className="fill-accent" /> System Protocol v1.0
                    </div>
                    <h1 className="text-6xl md:text-7xl font-black mb-6 tracking-tighter text-primary">
                        HACKSCORE<span className="text-accent">.AI</span>
                    </h1>
                    <p className="text-xl text-muted-foreground max-w-3xl leading-relaxed">
                        A specialized multi-agent AI system designed to simulate professional
                        hackathon judging panels, providing real-time, rubric-driven feedback.
                    </p>
                </div>
            </section>

            {/* Developer Credit Section */}
            <section className="py-16 bg-card/30">
                <div className="max-w-4xl mx-auto px-6">
                    <div className="grid md:grid-cols-[1fr_2fr] items-center gap-10 bg-card p-10 rounded-2xl border border-border shadow-2xl">
                        <div className="flex flex-col items-center text-center md:border-r md:border-border md:pr-10">
                            <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center text-accent mb-4 border border-accent/30 shadow-[0_0_20px_rgba(var(--accent),0.2)]">
                                <User size={44} strokeWidth={1.5} />
                            </div>
                            <h3 className="font-bold text-lg text-primary uppercase tracking-tight">Lead Developer</h3>
                            <p className="text-accent font-mono text-sm mt-1">[Your Name]</p>
                        </div>
                        <div>
                            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-[0.2em] mb-3">Architectural Vision</h4>
                            <p className="text-foreground/80 leading-relaxed mb-8 italic font-serif text-lg">
                                "HackScore-AI bridge the gap between late-night coding and official judging. We built a deterministic engine to ensure transparency in a world of black-box AI."
                            </p>
                            <div className="flex gap-4">
                                <a href="#" className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:bg-accent transition-colors">
                                    <Github size={18} /> GITHUB
                                </a>
                                <a href="#" className="flex items-center gap-2 px-5 py-2.5 bg-secondary text-secondary-foreground border border-border rounded-lg text-sm font-bold hover:border-accent transition-all">
                                    <Terminal size={18} /> PORTFOLIO
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Philosophy & Design */}
            <section className="py-24 max-w-6xl mx-auto px-6">
                <div className="grid md:grid-cols-2 gap-20">
                    <div className="space-y-6">
                        <h2 className="text-3xl font-black mb-6 flex items-center gap-3 text-primary tracking-tight">
                            <ShieldCheck className="text-accent" size={32} /> THE CHALLENGE
                        </h2>
                        <p className="text-muted-foreground leading-relaxed">
                            Traditional judging is a bottleneck. It's subjective, inconsistent, and often too late for teams to make meaningful pivots.
                        </p>
                        <div className="space-y-3">
                            {['Subjective scoring bias', 'Limited feedback windows', 'Zero transparency'].map((item) => (
                                <div key={item} className="flex items-center gap-3 text-sm font-medium text-foreground">
                                    <div className="w-1.5 h-1.5 bg-accent rounded-full" /> {item}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="p-8 bg-secondary rounded-2xl border border-border relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Layers size={120} />
                        </div>
                        <h2 className="text-3xl font-black mb-6 flex items-center gap-3 text-primary tracking-tight">
                            THE LOGIC
                        </h2>
                        <p className="text-muted-foreground leading-relaxed mb-6">
                            Using <span className="text-primary font-bold">LangGraph</span>, we orchestrate a Directed Acyclic Graph (DAG) of agents that simulate independent judges.
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                            {['PARALLEL EVAL', 'RAG RUBRIC', 'SSE STREAM', 'HISTORY'].map((tag) => (
                                <span key={tag} className="text-[10px] font-black tracking-widest p-2 bg-background border border-border rounded text-accent text-center">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* System Architecture (Darker Section) */}
            <section className="py-24 border-y border-border bg-card">
                <div className="max-w-6xl mx-auto px-6">
                    <h2 className="text-center text-xs font-black tracking-[0.3em] text-muted-foreground uppercase mb-16">
                        Internal Node Architecture
                    </h2>
                    <div className="grid md:grid-cols-3 gap-12">
                        {[
                            { icon: Cpu, title: "LangGraph Orchestrator", text: "Manages state and agent transitions from Ingest to Aggregation." },
                            { icon: Database, title: "Real-time Persistence", text: "Every reasoning token is stored in SQL, enabling instant evaluation replay." },
                            { icon: GitBranch, title: "Deterministic RAG", text: "The rubric is injected as static context to ensure scoring consistency." }
                        ].map((box, i) => (
                            <div key={i} className="group flex flex-col items-center text-center">
                                <div className="mb-6 p-4 rounded-xl bg-background border border-border group-hover:border-accent transition-colors">
                                    <box.icon size={32} className="text-accent" />
                                </div>
                                <h3 className="text-primary font-bold mb-3">{box.title}</h3>
                                <p className="text-muted-foreground text-sm leading-relaxed">{box.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* The Rubric Table */}
            <section className="py-24 max-w-4xl mx-auto px-6">
                <div className="flex items-center justify-between mb-12">
                    <div className="flex items-center gap-3">
                        <Award className="text-accent" size={32} />
                        <h2 className="text-3xl font-black text-primary tracking-tight">JUDGING RUBRIC</h2>
                    </div>
                    <span className="text-[10px] font-mono text-muted-foreground bg-secondary px-3 py-1 rounded border border-border">SCALE: 1.0 — 10.0</span>
                </div>
                <div className="rounded-xl border border-border bg-background overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-secondary/50 text-accent text-[10px] font-black uppercase tracking-[0.2em]">
                                <th className="px-6 py-5 border-b border-border">Category</th>
                                <th className="px-6 py-5 border-b border-border">Evaluation Parameter</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {[
                                ["Innovation", "Originality and novelty of the concept."],
                                ["Technical Depth", "Engineering complexity and code quality."],
                                ["Practicality", "Real-world utility and problem-solving."],
                                ["Presentation", "Clarity of the README and documentation."],
                                ["Feasibility", "Likelihood of successful implementation."]
                            ].map(([title, desc]) => (
                                <tr key={title} className="hover:bg-secondary/30 transition-colors group">
                                    <td className="px-6 py-5 font-bold text-primary text-sm group-hover:text-accent">{title}</td>
                                    <td className="px-6 py-5 text-muted-foreground text-sm">{desc}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-16 border-t border-border text-center">
                <div className="flex justify-center gap-8 mb-10">
                    {['React', 'Tailwind v4', 'LangGraph', 'TypeScript', 'Express'].map((tech) => (
                        <span key={tech} className="text-[10px] font-black text-muted-foreground tracking-tighter hover:text-primary cursor-default transition-colors">
                            {tech.toUpperCase()}
                        </span>
                    ))}
                </div>
                <p className="text-[10px] font-mono text-muted-foreground tracking-widest">
                    &copy; 2026 HACKSCORE-AI // TERMINAL_ACCESS_GRANTED
                </p>
            </footer>
        </div>
    );
};
export default AboutPage;