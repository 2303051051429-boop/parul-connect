import { useState, useCallback } from 'react';
import {
    Zap, ClipboardList, Play, Shield, GitBranch, AlertTriangle,
    BookOpen, Copy, Check, Plus, Trash2, CheckSquare,
    Square, ChevronRight, Bot, ArrowLeft, Target, Code2,
    FlaskConical, Users, Package
} from 'lucide-react';
import { useApp } from '../context/AppContext';

type TabId = 'overview' | 'gsd' | 'tasks' | 'ralph' | 'coderabbit' | 'userflow' | 'llmformat' | 'mistakes';

interface Task {
    id: string;
    description: string;
    output: string;
    validation: string;
    done: boolean;
}

interface FlowStep {
    id: string;
    text: string;
}

function useCopy() {
    const [copied, setCopied] = useState('');
    const copy = useCallback((text: string, key: string) => {
        navigator.clipboard.writeText(text).catch(() => { });
        setCopied(key);
        setTimeout(() => setCopied(''), 2000);
    }, []);
    return { copied, copy };
}

function CopyBtn({ text, id, copied, copy }: { text: string; id: string; copied: string; copy: (t: string, k: string) => void }) {
    const done = copied === id;
    return (
        <button
            onClick={() => copy(text, id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${done ? 'bg-green-100 text-green-700' : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'}`}
        >
            {done ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {done ? 'Copied!' : 'Copy'}
        </button>
    );
}

function OverviewTab() {
    const roles = [
        { name: 'GSD', role: 'Architect / Planner', desc: 'Breaks the project into atomic, independently testable tasks. Asks: what, not how.', icon: Target, color: 'from-violet-500 to-purple-600' },
        { name: 'Ralph Loop', role: 'Engineer / Executor', desc: 'Executes ONE task at a time. Plans, implements, and tests each task before moving on.', icon: Code2, color: 'from-blue-500 to-cyan-600' },
        { name: 'CodeRabbit', role: 'Senior Reviewer', desc: 'Reviews every change before merge. Catches security holes, edge cases, and duplication.', icon: Shield, color: 'from-green-500 to-emerald-600' },
        { name: 'You', role: 'System Designer', desc: 'Define intent, validate results, control iteration loops. You are the product owner.', icon: Users, color: 'from-orange-500 to-rose-600' },
    ];
    const principles = [
        'One task at a time — never batch',
        'Every task must be independently testable',
        'Define expected output BEFORE execution',
        'Never merge without CodeRabbit review',
        'Never build the entire app in one prompt',
    ];
    return (
        <div className="space-y-6">
            <div className="bg-gradient-to-br from-[#1a0533] to-[#0d1b3e] rounded-2xl p-6 text-white">
                <p className="text-xs font-bold uppercase tracking-widest text-purple-300 mb-2">System Model</p>
                <h2 className="text-2xl font-black mb-1">Plan → Execute → Review → Iterate</h2>
                <p className="text-white/60 text-sm">AI works best when treated as a structured system, not a chatbot.</p>
                <div className="flex items-center gap-2 mt-4 text-sm text-white/70 flex-wrap">
                    <span className="bg-violet-600/40 border border-violet-400/30 px-3 py-1 rounded-full">GSD</span>
                    <ChevronRight className="w-4 h-4" />
                    <span className="bg-blue-600/40 border border-blue-400/30 px-3 py-1 rounded-full">Ralph Loop</span>
                    <ChevronRight className="w-4 h-4" />
                    <span className="bg-green-600/40 border border-green-400/30 px-3 py-1 rounded-full">CodeRabbit</span>
                    <ChevronRight className="w-4 h-4" />
                    <span className="bg-orange-600/40 border border-orange-400/30 px-3 py-1 rounded-full">You Review</span>
                </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {roles.map(r => (
                    <div key={r.name} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${r.color} flex items-center justify-center mb-3`}>
                            <r.icon className="w-5 h-5 text-white" />
                        </div>
                        <p className="font-black text-gray-900">{r.name}</p>
                        <p className="text-xs font-semibold text-purple-600 mb-1">{r.role}</p>
                        <p className="text-xs text-gray-500 leading-relaxed">{r.desc}</p>
                    </div>
                ))}
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <p className="font-black text-gray-900 mb-3 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-red-500" /> Core Principles — Non-Negotiable
                </p>
                <ol className="space-y-2">
                    {principles.map((p, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                            <span className="w-6 h-6 rounded-full bg-[#7B1C1C] text-white text-xs font-black flex items-center justify-center flex-shrink-0">{i + 1}</span>
                            {p}
                        </li>
                    ))}
                </ol>
            </div>
        </div>
    );
}

function GSDTab() {
    const [goal, setGoal] = useState('');
    const [stack, setStack] = useState('');
    const [generated, setGenerated] = useState('');
    const { copied, copy } = useCopy();

    const generate = () => {
        if (!goal.trim()) return;
        const stackLine = stack ? `Tech Stack:\n${stack}\n` : '';
        const prompt = `Break this project into small, atomic, independently testable development tasks.\n\nProject Goal:\n${goal}\n\n${stackLine}Rules:\n- Each task must have a clear output\n- No task should depend on unfinished future tasks\n- Each task should take less than 1 hour\n- Include expected validation criteria for each task\n\nFormat each task as:\nTask N:\nDescription: [what to build]\nExpected Output: [specific result]\nValidation: [how to confirm it works]`;
        setGenerated(prompt);
    };

    return (
        <div className="space-y-5">
            <div className="bg-gradient-to-r from-violet-600 to-purple-700 rounded-2xl p-5 text-white">
                <p className="text-xs font-bold uppercase tracking-widest text-purple-200 mb-1">GSD — Planning Phase</p>
                <h2 className="text-xl font-black">Atomic Task Generator</h2>
                <p className="text-white/70 text-sm mt-1">Convert a project goal into small, independently testable tasks.</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
                <div>
                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1.5">Project Goal *</label>
                    <textarea value={goal} onChange={e => setGoal(e.target.value)} rows={3}
                        placeholder="e.g. Build authentication system with login and registration for a Node.js API"
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 resize-none" />
                </div>
                <div>
                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1.5">Tech Stack (optional)</label>
                    <input value={stack} onChange={e => setStack(e.target.value)} placeholder="e.g. Node.js + Express + MongoDB + JWT"
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400" />
                </div>
                <button onClick={generate} disabled={!goal.trim()}
                    className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all">
                    <Zap className="w-4 h-4" /> Generate GSD Prompt
                </button>
            </div>
            {generated && (
                <div className="bg-gray-900 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Generated Prompt</p>
                        <CopyBtn text={generated} id="gsd" copied={copied} copy={copy} />
                    </div>
                    <pre className="text-xs text-green-300 whitespace-pre-wrap leading-relaxed font-mono">{generated}</pre>
                </div>
            )}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                <p className="text-xs font-bold text-amber-700 mb-2">✅ Example of Correct Atomic Tasks</p>
                {['Create user model schema with email + hashed password', 'Implement registration route with input validation', 'Add password hashing using bcrypt', 'Implement login route', 'Add JWT token generation on login', 'Add authentication middleware', 'Write unit tests for login and registration'].map((t, i) => (
                    <p key={i} className="text-xs text-amber-700 py-0.5">• {t}</p>
                ))}
            </div>
        </div>
    );
}

function TaskBoardTab() {
    const [tasks, setTasks] = useState<Task[]>([
        { id: 't1', description: 'Set up project structure and install dependencies', output: 'Package.json configured, dev server running', validation: 'npm run dev starts without errors', done: true },
        { id: 't2', description: 'Define TypeScript interfaces for core data models', output: 'types/index.ts with all interfaces exported', validation: 'tsc --noEmit passes', done: true },
        { id: 't3', description: 'Build Login Page with dual-role selector', output: 'Login form routes to correct dashboard on submit', validation: 'Student creds → student page; Admin creds → admin page', done: false },
    ]);
    const [form, setForm] = useState({ description: '', output: '', validation: '' });
    const [adding, setAdding] = useState(false);

    const add = () => {
        if (!form.description.trim()) return;
        setTasks(p => [...p, { id: `t${Date.now()}`, ...form, done: false }]);
        setForm({ description: '', output: '', validation: '' });
        setAdding(false);
    };
    const toggle = (id: string) => setTasks(p => p.map(t => t.id === id ? { ...t, done: !t.done } : t));
    const remove = (id: string) => setTasks(p => p.filter(t => t.id !== id));
    const done = tasks.filter(t => t.done).length;

    return (
        <div className="space-y-5">
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-5 text-white">
                <p className="text-xs font-bold uppercase tracking-widest text-blue-200 mb-1">Task Board</p>
                <h2 className="text-xl font-black">TASKS.md — Live Tracker</h2>
                <p className="text-white/70 text-sm mt-1">Manage atomic tasks with expected output and validation criteria.</p>
                <div className="flex items-center gap-3 mt-3">
                    <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-bold">{done}/{tasks.length} Complete</div>
                    <div className="flex-1 bg-white/20 rounded-full h-2 overflow-hidden">
                        <div className="h-full bg-white rounded-full transition-all" style={{ width: `${tasks.length ? (done / tasks.length) * 100 : 0}%` }} />
                    </div>
                </div>
            </div>
            <div className="space-y-3">
                {tasks.map(t => (
                    <div key={t.id} className={`bg-white rounded-2xl border p-4 transition-all ${t.done ? 'border-green-200 opacity-70' : 'border-gray-100 shadow-sm'}`}>
                        <div className="flex items-start gap-3">
                            <button onClick={() => toggle(t.id)} className="mt-0.5 flex-shrink-0">
                                {t.done ? <CheckSquare className="w-5 h-5 text-green-500" /> : <Square className="w-5 h-5 text-gray-300" />}
                            </button>
                            <div className="flex-1 min-w-0">
                                <p className={`text-sm font-semibold ${t.done ? 'line-through text-gray-400' : 'text-gray-900'}`}>{t.description}</p>
                                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    <div className="bg-blue-50 rounded-xl px-3 py-2">
                                        <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-0.5">Expected Output</p>
                                        <p className="text-xs text-gray-600">{t.output}</p>
                                    </div>
                                    <div className="bg-green-50 rounded-xl px-3 py-2">
                                        <p className="text-[10px] font-bold text-green-600 uppercase tracking-wider mb-0.5">Validation</p>
                                        <p className="text-xs text-gray-600">{t.validation}</p>
                                    </div>
                                </div>
                            </div>
                            <button onClick={() => remove(t.id)} className="flex-shrink-0 p-1.5 hover:bg-red-50 rounded-lg transition-colors text-gray-300 hover:text-red-400">
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            {adding ? (
                <div className="bg-white rounded-2xl border border-blue-200 p-5 space-y-3">
                    <p className="font-bold text-gray-900 text-sm">New Task</p>
                    {(['description', 'output', 'validation'] as const).map(f => (
                        <div key={f}>
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                {f === 'description' ? 'Task Description *' : f === 'output' ? 'Expected Output' : 'Validation Method'}
                            </label>
                            <input value={form[f]} onChange={e => setForm(p => ({ ...p, [f]: e.target.value }))}
                                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/20" />
                        </div>
                    ))}
                    <div className="flex gap-2">
                        <button onClick={add} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold">Add Task</button>
                        <button onClick={() => setAdding(false)} className="bg-gray-100 text-gray-600 px-4 py-2 rounded-xl text-sm font-semibold">Cancel</button>
                    </div>
                </div>
            ) : (
                <button onClick={() => setAdding(true)} className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 hover:border-blue-400 text-gray-400 hover:text-blue-500 py-4 rounded-2xl text-sm font-semibold transition-all">
                    <Plus className="w-4 h-4" /> Add Task
                </button>
            )}
        </div>
    );
}

function RalphTab() {
    const [fields, setFields] = useState({ task: '', stack: '', folder: '', standards: '', output: '', validation: '' });
    const [prompt, setPrompt] = useState('');
    const { copied, copy } = useCopy();

    const set = (k: keyof typeof fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setFields(p => ({ ...p, [k]: e.target.value }));

    const build = () => {
        const p = `Execute the following task:\n\nTask:\n${fields.task}\n\nContext:\n- Tech Stack: ${fields.stack || 'Not specified'}\n- Folder Structure: ${fields.folder || 'Standard project layout'}\n- Coding Standards: ${fields.standards || 'Follow existing codebase conventions'}\n\nExpected Output:\n${fields.output}\n\nValidation Criteria:\n${fields.validation}`;
        setPrompt(p);
    };

    const sections: { key: keyof typeof fields; label: string; placeholder: string; multi?: boolean }[] = [
        { key: 'task', label: 'Task *', placeholder: 'e.g. Implement login route with JWT token generation', multi: true },
        { key: 'stack', label: 'Tech Stack', placeholder: 'e.g. Node.js + Express + MongoDB + bcrypt + JWT' },
        { key: 'folder', label: 'Folder Structure', placeholder: 'e.g. src/routes, src/models, src/middleware' },
        { key: 'standards', label: 'Coding Standards', placeholder: 'e.g. Use async/await, no var, JSDoc comments' },
        { key: 'output', label: 'Expected Output *', placeholder: 'e.g. POST /auth/login returns { token, message } with 200/401 status', multi: true },
        { key: 'validation', label: 'Validation Criteria *', placeholder: 'e.g. 401 on wrong password, 400 on missing email, 200 on success', multi: true },
    ];

    return (
        <div className="space-y-5">
            <div className="bg-gradient-to-r from-blue-700 to-indigo-700 rounded-2xl p-5 text-white">
                <p className="text-xs font-bold uppercase tracking-widest text-blue-200 mb-1">Ralph Loop — Execution Phase</p>
                <h2 className="text-xl font-black">Prompt Template Builder</h2>
                <p className="text-white/70 text-sm mt-1">Build a structured execution prompt. Execute ONE task per loop.</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
                {sections.map(s => (
                    <div key={s.key}>
                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1.5">{s.label}</label>
                        {s.multi ? (
                            <textarea value={fields[s.key]} onChange={set(s.key)} rows={2} placeholder={s.placeholder}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none" />
                        ) : (
                            <input value={fields[s.key]} onChange={set(s.key)} placeholder={s.placeholder}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                        )}
                    </div>
                ))}
                <button onClick={build} disabled={!fields.task.trim()}
                    className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-40 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all">
                    <Play className="w-4 h-4" /> Build Prompt
                </button>
            </div>
            {prompt && (
                <div className="bg-gray-900 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Ralph Loop Prompt</p>
                        <CopyBtn text={prompt} id="ralph" copied={copied} copy={copy} />
                    </div>
                    <pre className="text-xs text-blue-300 whitespace-pre-wrap leading-relaxed font-mono">{prompt}</pre>
                </div>
            )}
        </div>
    );
}

function CodeRabbitTab() {
    const checks = [
        { cat: 'Security', items: ['No hardcoded secrets or API keys', 'User inputs are validated and sanitized', 'Authentication is enforced on protected routes', 'SQL/NoSQL injection prevented', 'CORS configured correctly'] },
        { cat: 'Edge Cases', items: ['Empty/null inputs handled gracefully', 'Network failure fallback exists', 'Boundary values tested (0, max, negative)', 'Concurrent request race conditions considered', 'Pagination limits enforced'] },
        { cat: 'Error Handling', items: ['All errors return consistent JSON format', 'HTTP status codes are correct (400/401/403/404/500)', 'Error messages are user-friendly, not stack traces', 'Async errors are caught (try/catch or .catch)', 'Unhandled promise rejections logged'] },
        { cat: 'Code Quality', items: ['No logic duplication — DRY principle applied', 'Functions are single-responsibility', 'Variable names are descriptive', 'Dead code removed', 'No console.log left in production code'] },
    ];
    const [checked, setChecked] = useState<Set<string>>(new Set());
    const toggle = (key: string) => setChecked(p => { const n = new Set(p); n.has(key) ? n.delete(key) : n.add(key); return n; });
    const total = checks.reduce((a, c) => a + c.items.length, 0);
    const done = checked.size;
    const pct = Math.round((done / total) * 100);

    return (
        <div className="space-y-5">
            <div className="bg-gradient-to-r from-green-600 to-emerald-700 rounded-2xl p-5 text-white">
                <p className="text-xs font-bold uppercase tracking-widest text-green-200 mb-1">CodeRabbit — Review Phase</p>
                <h2 className="text-xl font-black">Pre-Merge Review Checklist</h2>
                <p className="text-white/70 text-sm mt-1">Run this checklist before every merge or deployment.</p>
                <div className="flex items-center gap-3 mt-3">
                    <span className="bg-white/20 rounded-full px-3 py-1 text-xs font-bold">{done}/{total} Passed</span>
                    <div className="flex-1 bg-white/20 rounded-full h-2">
                        <div className="h-full bg-white rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs font-bold">{pct}%</span>
                </div>
            </div>
            <div className="space-y-4">
                {checks.map(cat => (
                    <div key={cat.cat} className="bg-white rounded-2xl border border-gray-100 p-5">
                        <p className="font-bold text-gray-900 text-sm mb-3">{cat.cat}</p>
                        <div className="space-y-2">
                            {cat.items.map(item => {
                                const key = `${cat.cat}-${item}`;
                                const ok = checked.has(key);
                                return (
                                    <button key={item} onClick={() => toggle(key)}
                                        className={`w-full flex items-center gap-3 text-left px-3 py-2.5 rounded-xl border transition-all text-sm ${ok ? 'bg-green-50 border-green-200 text-green-800' : 'border-gray-100 text-gray-700 hover:border-gray-200'}`}>
                                        {ok ? <CheckSquare className="w-4 h-4 text-green-500 flex-shrink-0" /> : <Square className="w-4 h-4 text-gray-300 flex-shrink-0" />}
                                        {item}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
            {pct === 100 && (
                <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-center">
                    <Check className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <p className="font-bold text-green-700">All checks passed! Safe to merge. ✅</p>
                </div>
            )}
        </div>
    );
}

function UserFlowTab() {
    const [steps, setSteps] = useState<FlowStep[]>([
        { id: 'f1', text: 'User opens app → sees Login Page' },
        { id: 'f2', text: 'Enters email + password + selects role' },
        { id: 'f3', text: 'Clicks Login button' },
        { id: 'f4', text: 'If valid → redirect to Student/Admin Dashboard' },
        { id: 'f5', text: 'If invalid → show inline error message' },
    ]);
    const [newStep, setNewStep] = useState('');
    const [tasks, setTasks] = useState<string[]>([]);

    const addStep = () => {
        if (!newStep.trim()) return;
        setSteps(p => [...p, { id: `f${Date.now()}`, text: newStep }]);
        setNewStep('');
    };
    const removeStep = (id: string) => setSteps(p => p.filter(s => s.id !== id));
    const convert = () => {
        setTasks(steps.map((s, i) => `Task ${i + 1}: Implement "${s.text.replace(/→.*/, '').trim()}" — validate that the UI matches this flow step correctly.`));
    };

    return (
        <div className="space-y-5">
            <div className="bg-gradient-to-r from-orange-600 to-rose-600 rounded-2xl p-5 text-white">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-200 mb-1">User Flow Method</p>
                <h2 className="text-xl font-black">Behavior-First Task Generator</h2>
                <p className="text-white/70 text-sm mt-1">Describe what the user does → AI converts steps into implementation tasks.</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
                <p className="text-sm font-bold text-gray-700">User Flow Steps</p>
                <div className="space-y-2">
                    {steps.map((s, i) => (
                        <div key={s.id} className="flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-2.5">
                            <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-700 text-xs font-black flex items-center justify-center flex-shrink-0">{i + 1}</span>
                            <p className="text-sm text-gray-700 flex-1">{s.text}</p>
                            <button onClick={() => removeStep(s.id)} className="p-1 text-gray-300 hover:text-red-400 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                    ))}
                </div>
                <div className="flex gap-2">
                    <input value={newStep} onChange={e => setNewStep(e.target.value)} onKeyDown={e => e.key === 'Enter' && addStep()}
                        placeholder="e.g. User clicks Submit → sees success confirmation"
                        className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400/20" />
                    <button onClick={addStep} className="bg-orange-600 text-white px-3 py-2 rounded-xl text-sm font-bold"><Plus className="w-4 h-4" /></button>
                </div>
                <button onClick={convert} disabled={steps.length === 0}
                    className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all">
                    <GitBranch className="w-4 h-4" /> Convert to Tasks
                </button>
            </div>
            {tasks.length > 0 && (
                <div className="bg-white rounded-2xl border border-orange-200 p-5 space-y-2">
                    <p className="font-bold text-gray-900 text-sm mb-3">Generated Tasks</p>
                    {tasks.map((t, i) => (
                        <div key={i} className="flex items-start gap-2 bg-orange-50 rounded-xl px-3 py-2.5 text-sm text-orange-800">
                            <Package className="w-4 h-4 flex-shrink-0 mt-0.5" />{t}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function LLMFormatTab() {
    const [f, setF] = useState({ objective: '', context: '', constraints: '', output: '', validation: '' });
    const [prompt, setPrompt] = useState('');
    const { copied, copy } = useCopy();
    const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF(p => ({ ...p, [k]: e.target.value }));

    const build = () => {
        setPrompt(`Objective:\n${f.objective}\n\nContext:\n${f.context}\n\nConstraints:\n${f.constraints}\n\nExpected Output:\n${f.output}\n\nValidation Criteria:\n${f.validation}`);
    };

    const items = [
        { key: 'objective' as const, label: 'Objective *', placeholder: 'e.g. Implement login route', multi: false },
        { key: 'context' as const, label: 'Context *', placeholder: 'e.g. Node.js + Express + MongoDB', multi: true },
        { key: 'constraints' as const, label: 'Constraints', placeholder: 'e.g. Use JWT\nUse bcrypt\nFollow REST conventions', multi: true },
        { key: 'output' as const, label: 'Expected Output *', placeholder: 'e.g. JSON response with token + message', multi: true },
        { key: 'validation' as const, label: 'Validation Criteria *', placeholder: 'e.g. 401 on invalid password\n400 on missing fields\n200 on success', multi: true },
    ];

    return (
        <div className="space-y-5">
            <div className="bg-gradient-to-r from-slate-700 to-gray-800 rounded-2xl p-5 text-white">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">LLM-Optimized Format</p>
                <h2 className="text-xl font-black">Instruction Format Builder</h2>
                <p className="text-white/70 text-sm mt-1">The 5-part format that maximises AI output reliability.</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
                {items.map(item => (
                    <div key={item.key}>
                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1.5">{item.label}</label>
                        {item.multi ? (
                            <textarea value={f[item.key]} onChange={set(item.key)} rows={2} placeholder={item.placeholder}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-400/20 resize-none" />
                        ) : (
                            <input value={f[item.key]} onChange={set(item.key)} placeholder={item.placeholder}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-400/20" />
                        )}
                    </div>
                ))}
                <button onClick={build} disabled={!f.objective.trim()}
                    className="flex items-center gap-2 bg-gray-800 hover:bg-gray-900 disabled:opacity-40 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all">
                    <FlaskConical className="w-4 h-4" /> Generate Formatted Prompt
                </button>
            </div>
            {prompt && (
                <div className="bg-gray-900 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">LLM-Optimized Prompt</p>
                        <CopyBtn text={prompt} id="llm" copied={copied} copy={copy} />
                    </div>
                    <pre className="text-xs text-gray-300 whitespace-pre-wrap leading-relaxed font-mono">{prompt}</pre>
                </div>
            )}
        </div>
    );
}

function MistakesTab() {
    const mistakes = [
        { num: 1, wrong: '"Build full authentication system."', fix: 'Break into 5-7 atomic tasks. Each task = one responsibility, one hour, one testable output.', tag: 'Too Vague' },
        { num: 2, wrong: 'No validation criteria defined.', fix: 'Always define: exact HTTP status codes, response shape, error cases. AI needs explicit pass/fail conditions.', tag: 'No Criteria' },
        { num: 3, wrong: 'Multiple tasks batched in one execution.', fix: 'One task per Ralph Loop cycle. Never batch tasks. Finish, review, then move to the next.', tag: 'Batching' },
        { num: 4, wrong: 'Skipping code review before merge.', fix: 'Always run through the CodeRabbit checklist before merging to main or deploying.', tag: 'Skip Review' },
        { num: 5, wrong: '"Build the entire app in one prompt."', fix: 'Break the app into modules. Break modules into tasks. Execute one task at a time.', tag: 'Mega Prompt' },
    ];
    return (
        <div className="space-y-5">
            <div className="bg-gradient-to-r from-red-600 to-rose-700 rounded-2xl p-5 text-white">
                <p className="text-xs font-bold uppercase tracking-widest text-red-200 mb-1">Common Mistakes</p>
                <h2 className="text-xl font-black">What Not To Do</h2>
                <p className="text-white/70 text-sm mt-1">The most common Antigravity anti-patterns and how to fix them.</p>
            </div>
            <div className="space-y-4">
                {mistakes.map(m => (
                    <div key={m.num} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-start gap-3">
                            <span className="w-8 h-8 rounded-full bg-red-100 text-red-600 text-sm font-black flex items-center justify-center flex-shrink-0">{m.num}</span>
                            <div className="flex-1">
                                <span className="inline-block px-2 py-0.5 bg-red-100 text-red-700 text-[10px] font-bold rounded-full uppercase tracking-wider mb-2">{m.tag}</span>
                                <div className="bg-red-50 border border-red-100 rounded-xl px-3 py-2.5 mb-3">
                                    <p className="text-xs font-bold text-red-600 mb-0.5">❌ Mistake</p>
                                    <p className="text-sm text-red-700 italic">{m.wrong}</p>
                                </div>
                                <div className="bg-green-50 border border-green-100 rounded-xl px-3 py-2.5">
                                    <p className="text-xs font-bold text-green-600 mb-0.5">✅ Fix</p>
                                    <p className="text-sm text-green-700">{m.fix}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

const TABS: { id: TabId; label: string; icon: typeof Zap }[] = [
    { id: 'overview', label: 'Overview', icon: BookOpen },
    { id: 'gsd', label: 'GSD Planner', icon: Zap },
    { id: 'tasks', label: 'Task Board', icon: ClipboardList },
    { id: 'ralph', label: 'Ralph Loop', icon: Play },
    { id: 'coderabbit', label: 'Code Review', icon: Shield },
    { id: 'userflow', label: 'User Flow', icon: GitBranch },
    { id: 'llmformat', label: 'LLM Format', icon: Code2 },
    { id: 'mistakes', label: 'Mistakes', icon: AlertTriangle },
];

export default function AntigravitySystem() {
    const { setPage } = useApp();
    const [tab, setTab] = useState<TabId>('overview');

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-gradient-to-r from-[#0d0221] via-[#1a0533] to-[#0d1225] text-white px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-xl">
                <div className="flex items-center gap-3">
                    <button onClick={() => setPage('student')} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors">
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="w-9 h-9 bg-gradient-to-br from-violet-500 to-purple-700 rounded-xl flex items-center justify-center shadow-lg">
                        <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="hidden sm:block">
                        <h1 className="font-black text-base tracking-tight leading-none">Antigravity</h1>
                        <p className="text-white/40 text-[10px] tracking-widest uppercase">AI Dev Operating System</p>
                    </div>
                </div>
                <span className="text-[10px] font-bold bg-violet-600/40 border border-violet-400/30 px-3 py-1 rounded-full text-violet-300">Solo Dev Workflow</span>
            </nav>

            <div className="bg-white border-b border-gray-100 sticky top-[57px] z-40 overflow-x-auto">
                <div className="flex gap-0 max-w-7xl mx-auto px-4">
                    {TABS.map(t => (
                        <button key={t.id} onClick={() => setTab(t.id)}
                            className={`flex items-center gap-1.5 px-3 py-3.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-all ${tab === t.id ? 'border-violet-600 text-violet-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                            <t.icon className="w-3.5 h-3.5" />
                            {t.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
                {tab === 'overview' && <OverviewTab />}
                {tab === 'gsd' && <GSDTab />}
                {tab === 'tasks' && <TaskBoardTab />}
                {tab === 'ralph' && <RalphTab />}
                {tab === 'coderabbit' && <CodeRabbitTab />}
                {tab === 'userflow' && <UserFlowTab />}
                {tab === 'llmformat' && <LLMFormatTab />}
                {tab === 'mistakes' && <MistakesTab />}
            </div>
        </div>
    );
}
