"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ChangeEvent } from "react";

type BuiltInSection =
  | "education"
  | "skills"
  | "experience"
  | "projects"
  | "publications"
  | "certifications"
  | "awards"
  | "languages"
  | "interests";
type ResumeSection = BuiltInSection | `custom:${string}`;
type ProfileField = Exclude<keyof ProfileData, "customSections" | "sections">;

type CustomSection = { title: string; content: string };
type GithubRepository = {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  language: string | null;
  stars: number;
  updatedAt: string;
  private: boolean;
};
type RepoDigest = {
  analysisTrace?: string[];
  action: string;
  fullName: string;
  repoContext: string;
  result: string;
  resumeEntry: string;
  situation: string;
  sourceFiles: string[];
  summary: string;
  task: string;
  technologies: string[];
};

type ProfileData = {
  name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  education: string;
  experience: string;
  skills: string;
  projects: string;
  publications: string;
  certifications: string;
  awards: string;
  languages: string;
  interests: string;
  customSections: Record<string, CustomSection>;
  sections: ResumeSection[];
};

const initialProfile: ProfileData = {
  name: "Muhammad Hariz Faizul Anwar",
  headline: "AI Research Fit: LLMs, VLMs, and Reinforcement Learning",
  email: "haeriz42069@gmail.com",
  phone: "+62 877 557 040 83",
  location: "Malang, Indonesia",
  website: "linkedin.com/in/muhammad-hariz-faizul-anwar-471241302",
  education: "B.Sc. in Informatics Engineering, Universitas Muhammadiyah Malang\nSep 2022 - April 2026 (Expected)\nGPA: 3.9/4.00",
  experience: "Fullstack Developer - CV Indo Azka Group\nJan 2025 - March 2025\nBuilt an e-commerce platform using the MERN stack and TypeScript.\n\nCoding Teacher - Timedoor Academy\nDec 2025 - Present\nTeach Python, JavaScript, and game development to students aged 7-17.",
  skills: "Python, SQL, JavaScript, TypeScript, C/C++, Java, C#\nPyTorch, TensorFlow, FastAPI, Transformers, Docker, Linux, Git\nRAG, LLM fine-tuning, reinforcement learning, experiment design",
  projects: "Windows Kernel Memory Introspection Engine\nUnofficial Gemini API Service Toolkit",
  publications: "Leveraging retrieval-augmented generation to support legal question answering\nLegal-case LLM: an open-source fine-tuned model for Indonesian jurisprudence",
  certifications: "NodeJS MongoDB Developer",
  awards: "",
  languages: "English (TOEIC 865), Japanese, Bahasa Indonesia (Native)",
  interests: "Camping, Composting, Yoga, Traveling, Fishing",
  customSections: {},
  sections: ["education", "skills", "experience", "publications", "projects"],
};

const sectionLabels: Record<BuiltInSection, string> = {
  education: "Education",
  skills: "Skills",
  experience: "Experience",
  projects: "Projects",
  publications: "Publications",
  certifications: "Certifications",
  awards: "Awards",
  languages: "Languages",
  interests: "Interests",
};

const builtInSections = Object.keys(sectionLabels) as BuiltInSection[];

const fieldGroups: Array<{ key: BuiltInSection; label: string; hint: string; multiline?: boolean }> = [
  { key: "education", label: "Education", hint: "School, degree, dates, GPA, and coursework.", multiline: true },
  { key: "experience", label: "Experience", hint: "One role at a time. Add a blank line between roles.", multiline: true },
  { key: "skills", label: "Skills", hint: "Group your skills with line breaks.", multiline: true },
  { key: "projects", label: "Projects", hint: "Projects, links, or a short description.", multiline: true },
  { key: "publications", label: "Publications", hint: "Papers, talks, or research highlights.", multiline: true },
  { key: "certifications", label: "Certifications", hint: "Certificates, licenses, or credentials.", multiline: true },
  { key: "awards", label: "Awards", hint: "Awards, honors, scholarships, or achievements.", multiline: true },
  { key: "languages", label: "Languages", hint: "Languages and proficiency levels.", multiline: true },
  { key: "interests", label: "Interests", hint: "A few personal interests, if relevant.", multiline: true },
];

function isBuiltInSection(section: ResumeSection): section is BuiltInSection {
  return builtInSections.includes(section as BuiltInSection);
}

function getSectionLabel(profile: ProfileData, section: ResumeSection) {
  return isBuiltInSection(section) ? sectionLabels[section] : profile.customSections[section]?.title || "Custom section";
}

function getSectionValue(profile: ProfileData, section: ResumeSection) {
  return isBuiltInSection(section) ? profile[section] : profile.customSections[section]?.content || "";
}

function getInitialProfile() {
  if (typeof window === "undefined") return initialProfile;
  const savedProfile = window.localStorage.getItem("resumex-profile");
  if (!savedProfile) return initialProfile;

  try {
    const parsed = JSON.parse(savedProfile) as Partial<ProfileData>;
    return { ...initialProfile, ...parsed, customSections: parsed.customSections ?? initialProfile.customSections, sections: parsed.sections ?? initialProfile.sections };
  } catch {
    return initialProfile;
  }
}

function getInitialLatex() {
  if (typeof window === "undefined") return toLatex(initialProfile);
  return window.localStorage.getItem("resumex-latex") || toLatex(getInitialProfile());
}

function getInitialRepoDigests() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem("resumex-github-context") || "[]") as RepoDigest[];
  } catch {
    return [];
  }
}

async function readDigestStream(response: Response, onProgress: (message: string) => void): Promise<{ digests: RepoDigest[] }> {
  if (!response.ok) {
    const result = (await response.json()) as { error?: string };
    throw new Error(result.error || "Repository analysis failed.");
  }
  if (!response.body) throw new Error("The repository analysis stream was unavailable.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let result: { digests?: RepoDigest[] } | null = null;
  while (true) {
    const chunk = await reader.read();
    buffer += decoder.decode(chunk.value || new Uint8Array(), { stream: !chunk.done });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      if (!line.trim()) continue;
      const event = JSON.parse(line) as { type: string; message?: string; error?: string; digests?: RepoDigest[] };
      if (event.type === "progress" && event.message) onProgress(event.message);
      if (event.type === "error") throw new Error(event.error || "Repository analysis failed.");
      if (event.type === "result") result = event;
    }
    if (chunk.done) break;
  }
  if (!result?.digests?.length) throw new Error("No repository digest was generated.");
  return { digests: result.digests };
}

function escapeLatex(value: string) {
  return value.replace(/[&%$#_{}~^\\]/g, (character) => `\\${character}`);
}

function toLatex(profile: ProfileData) {
  const sections = profile.sections
    .map((section) => `\\section{${escapeLatex(getSectionLabel(profile, section))}}\n${escapeLatex(getSectionValue(profile, section))}`)
    .join("\n\n");

  return `\\documentclass[letterpaper,9pt]{article}
\\usepackage[margin=0.62in]{geometry}
\\usepackage{hyperref}
\\pagenumbering{gobble}
\\begin{document}
\\begin{center}
{\\Large \\textbf{${escapeLatex(profile.name)}}} \\\\
${escapeLatex(profile.headline)} \\\\
${escapeLatex([profile.phone, profile.email, profile.location, profile.website].filter(Boolean).join(" | "))}
\\end{center}

${sections}
\\end{document}`;
}

function PreviewSection({ label, value }: { label: string; value: string }) {
  if (!value.trim()) return null;

  return (
    <section className="mt-4">
      <h3 className="border-b border-slate-300 pb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-700">{label}</h3>
      <div className="mt-2 whitespace-pre-line text-[10px] leading-[1.45] text-slate-800">{value}</div>
    </section>
  );
}

function SectionInput({
  profile,
  section,
  onProfileChange,
  onCustomChange,
}: {
  profile: ProfileData;
  section: ResumeSection;
  onProfileChange: (key: BuiltInSection, value: string) => void;
  onCustomChange: (id: string, key: keyof CustomSection, value: string) => void;
}) {
  if (isBuiltInSection(section)) {
    return <textarea className="textarea textarea-bordered min-h-28 w-full text-sm" value={profile[section]} onChange={(event) => onProfileChange(section, event.target.value)} />;
  }

  const customSection = profile.customSections[section];
  return <div className="space-y-3"><input className="input input-bordered w-full" aria-label="Custom section title" value={customSection?.title || ""} onChange={(event) => onCustomChange(section, "title", event.target.value)} /><textarea className="textarea textarea-bordered min-h-28 w-full text-sm" aria-label="Custom section content" value={customSection?.content || ""} onChange={(event) => onCustomChange(section, "content", event.target.value)} /></div>;
}

export function ProfileEditor() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData>(getInitialProfile);
  const [mode, setMode] = useState<"visual" | "latex">("visual");
  const [saved, setSaved] = useState(false);
  const [draggedSection, setDraggedSection] = useState<ResumeSection | null>(null);
  const [latexSource, setLatexSource] = useState(getInitialLatex);
  const [sectionToAdd, setSectionToAdd] = useState<BuiltInSection>("certifications");
  const [customSectionTitle, setCustomSectionTitle] = useState("");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [compileError, setCompileError] = useState<string | null>(null);
  const [compiling, setCompiling] = useState(false);
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubUser, setGithubUser] = useState<string | null>(null);
  const [githubRepositories, setGithubRepositories] = useState<GithubRepository[]>([]);
  const [selectedRepositoryIds, setSelectedRepositoryIds] = useState<number[]>([]);
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);
  const [githubTarget, setGithubTarget] = useState<"projects" | "experience">("projects");
  const [repoDigests, setRepoDigests] = useState<RepoDigest[]>(getInitialRepoDigests);
  const [digesting, setDigesting] = useState(false);
  const [digestStatus, setDigestStatus] = useState<string | null>(null);
  const [digestProgress, setDigestProgress] = useState<string[]>([]);
  const [digestError, setDigestError] = useState<string | null>(null);

  const loadGithubRepositories = useCallback(async () => {
    setGithubLoading(true);
    try {
      const response = await fetch("/api/github/repositories", { cache: "no-store" });
      if (response.status === 401) return false;
      const result = (await response.json()) as { connected?: boolean; user?: { login: string }; repositories?: GithubRepository[]; error?: string };
      if (!response.ok || !result.connected) throw new Error(result.error || "GitHub repositories could not be loaded.");
      setGithubConnected(true);
      setGithubUser(result.user?.login || null);
      setGithubRepositories(result.repositories || []);
      setGithubError(null);
      return true;
    } catch (error) {
      setGithubError(error instanceof Error ? error.message : "GitHub repositories could not be loaded.");
      return false;
    } finally {
      setGithubLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadGithubRepositories(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadGithubRepositories]);

  function updateProfile(key: ProfileField, value: string) {
    setProfile((current) => {
      const next = { ...current, [key]: value };
      setLatexSource(toLatex(next));
      return next;
    });
    setSaved(false);
  }

  function moveSection(section: ResumeSection, direction: -1 | 1) {
    setProfile((current) => {
      const index = current.sections.indexOf(section);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.sections.length) return current;
      const sections = [...current.sections];
      [sections[index], sections[nextIndex]] = [sections[nextIndex], sections[index]];
      const next = { ...current, sections };
      setLatexSource(toLatex(next));
      return next;
    });
    setSaved(false);
  }

  function dropSection(target: ResumeSection) {
    if (!draggedSection || draggedSection === target) return;
    setProfile((current) => {
      const sections = current.sections.filter((section) => section !== draggedSection);
      sections.splice(sections.indexOf(target), 0, draggedSection);
      const next = { ...current, sections };
      setLatexSource(toLatex(next));
      return next;
    });
    setDraggedSection(null);
    setSaved(false);
  }

  function saveProfile() {
    window.localStorage.setItem("resumex-profile", JSON.stringify(profile));
    window.localStorage.setItem("resumex-latex", latexSource);
    setSaved(true);
  }

  function updateLatexSource(value: string) {
    setLatexSource(value);
    setSaved(false);
  }

  async function connectGithub() {
    const connected = await loadGithubRepositories();
    if (!connected) router.push("/api/github/login");
  }

  async function digestSelectedRepositories() {
    const selectedRepositories = githubRepositories.filter((repository) => selectedRepositoryIds.includes(repository.id));
    if (!selectedRepositories.length) return;
    setDigesting(true);
    setDigestStatus("Preparing selected repositories...");
    setDigestProgress([]);
    setDigestError(null);
    try {
      const response = await fetch("/api/github/digest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileContext: { headline: profile.headline, skills: profile.skills },
          repositories: selectedRepositories,
        }),
      });
      const result = await readDigestStream(response, (message) => {
        setDigestStatus(message);
        setDigestProgress((current) => [...current, message]);
      });
      const digests = result.digests;
      const mergedDigests = [...repoDigests.filter((digest) => !digests.some((nextDigest) => nextDigest.fullName === digest.fullName)), ...digests];
      setRepoDigests(mergedDigests);
      window.localStorage.setItem("resumex-github-context", JSON.stringify(mergedDigests));
      const resumeText = digests.map((digest) => `${digest.fullName}\n${digest.resumeEntry}`).join("\n\n");
      const existingText = profile[githubTarget].trim();
      const nextProfile = { ...profile, [githubTarget]: existingText ? `${existingText}\n\n${resumeText}` : resumeText };
      setProfile(nextProfile);
      setLatexSource(toLatex(nextProfile));
      window.localStorage.setItem("resumex-profile", JSON.stringify(nextProfile));
      setSelectedRepositoryIds([]);
      setSaved(false);
    } catch (error) {
      setDigestError(error instanceof Error ? error.message : "Repository analysis failed.");
    } finally {
      setDigesting(false);
      setDigestStatus(null);
    }
  }

  function toggleRepository(repositoryId: number) {
    setSelectedRepositoryIds((current) => current.includes(repositoryId) ? current.filter((id) => id !== repositoryId) : [...current, repositoryId]);
  }

  function importSelectedRepositories() {
    const selectedRepositories = githubRepositories.filter((repository) => selectedRepositoryIds.includes(repository.id));
    if (!selectedRepositories.length) return;
    const importedText = selectedRepositories.map((repository) => [
      `${repository.name}${repository.language ? ` - ${repository.language}` : ""}`,
      repository.description || "A GitHub project.",
      repository.htmlUrl,
    ].join("\n")).join("\n\n");
    setProfile((current) => {
      const existingText = current[githubTarget].trim();
      const next = { ...current, [githubTarget]: existingText ? `${existingText}\n\n${importedText}` : importedText };
      setLatexSource(toLatex(next));
      return next;
    });
    setSelectedRepositoryIds([]);
    setSaved(false);
  }

  async function importLatexFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    updateLatexSource(await file.text());
    event.target.value = "";
  }

  function printResume() {
    window.print();
  }

  async function compileLatex() {
    setCompiling(true);
    setCompileError(null);

    try {
      const response = await fetch("/api/latex/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: latexSource }),
      });
      const result = (await response.json()) as { error?: string; pdf?: string };
      if (!response.ok || !result.pdf) throw new Error(result.error || "Compilation failed.");

      const binary = window.atob(result.pdf);
      const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
      setPdfUrl(URL.createObjectURL(new Blob([bytes], { type: "application/pdf" })));
    } catch (error) {
      setCompileError(error instanceof Error ? error.message : "Compilation failed.");
    } finally {
      setCompiling(false);
    }
  }

  function addSection() {
    if (profile.sections.includes(sectionToAdd)) return;
    setProfile((current) => {
      const next = { ...current, sections: [...current.sections, sectionToAdd] };
      setLatexSource(toLatex(next));
      return next;
    });
    const nextSection = builtInSections.find((section) => !profile.sections.includes(section) && section !== sectionToAdd);
    if (nextSection) setSectionToAdd(nextSection);
    setSaved(false);
  }

  function addCustomSection() {
    const title = customSectionTitle.trim();
    if (!title) return;
    const id = `custom:${Date.now()}`;
    setProfile((current) => {
      const next = {
        ...current,
        customSections: { ...current.customSections, [id]: { title, content: "" } },
        sections: [...current.sections, id as ResumeSection],
      };
      setLatexSource(toLatex(next));
      return next;
    });
    setCustomSectionTitle("");
    setSaved(false);
  }

  function updateCustomSection(id: string, key: keyof CustomSection, value: string) {
    setProfile((current) => {
      const next = {
        ...current,
        customSections: { ...current.customSections, [id]: { ...current.customSections[id], [key]: value } },
      };
      setLatexSource(toLatex(next));
      return next;
    });
    setSaved(false);
  }

  function removeSection(section: ResumeSection) {
    setProfile((current) => {
      const customSections = { ...current.customSections };
      if (!isBuiltInSection(section)) delete customSections[section];
      const next = { ...current, customSections, sections: current.sections.filter((item) => item !== section) };
      setLatexSource(toLatex(next));
      return next;
    });
    setSaved(false);
  }

  return (
    <div className="min-h-screen bg-base-200 text-base-content">
      <header className="navbar border-b border-base-300 bg-base-100 px-4 lg:px-8">
        <div className="navbar-start gap-3">
          <Link href="/" className="btn btn-ghost btn-sm">← Dashboard</Link>
          <div className="hidden border-l border-base-300 pl-3 sm:block"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-base-content/50">Resume builder</p><h1 className="font-semibold">Your profile</h1></div>
        </div>
        <div className="navbar-end gap-2"><span className="hidden text-sm text-base-content/60 sm:inline">{saved ? "Saved locally" : "Unsaved changes"}</span><button type="button" className="btn btn-ghost btn-sm" onClick={printResume}>Print / Save PDF</button><button type="button" className="btn btn-outline btn-sm" onClick={compileLatex} disabled={compiling}>{compiling ? <span className="loading loading-spinner loading-xs" /> : "Compile PDF"}</button><button type="button" className="btn btn-primary btn-sm" onClick={saveProfile}>Save profile</button></div>
      </header>

      <main className="mx-auto max-w-[1500px] space-y-5 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold text-primary">Step 1 of 2</p><h2 className="mt-1 text-3xl font-bold tracking-tight">Tell us about yourself</h2><p className="mt-2 max-w-2xl text-base-content/60">Fill in the basics once. Resumex keeps the formatting tidy and turns your answers into a polished resume.</p></div><div className="badge badge-outline gap-2 px-3 py-3"><span className="size-2 rounded-full bg-success" /> Autosave-ready</div></div>

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(520px,1.1fr)]">
          <section className="space-y-5">
            {githubConnected && selectedRepositoryIds.length > 0 && <div className="alert border border-primary/20 bg-primary/5"><span className="flex flex-col gap-1"><span><strong>{selectedRepositoryIds.length}</strong> repositories selected.</span>{digesting && digestStatus && <span className="text-xs text-base-content/60">{digestStatus}</span>}</span><button type="button" className="btn btn-primary btn-sm" onClick={digestSelectedRepositories} disabled={digesting}>{digesting ? <><span className="loading loading-spinner loading-xs" /> Working...</> : "Digest with AI"}</button></div>}
            {digesting && digestProgress.length > 0 && <details className="collapse collapse-arrow border border-primary/20 bg-primary/5"><summary className="collapse-title min-h-0 py-3 text-sm font-medium">Live analysis progress</summary><div className="collapse-content px-4 pb-3 text-xs text-base-content/70"><ol className="list-decimal space-y-1 pl-4">{digestProgress.map((step, index) => <li key={"digest-progress-" + index}>{step}</li>)}</ol></div></details>}
            {digestError && <div role="alert" className="alert alert-error"><span>{digestError}</span></div>}
            {repoDigests.length > 0 && <div className="card border border-success/30 bg-success/5 shadow-sm"><div className="card-body gap-2"><h3 className="card-title text-base">Saved repo context</h3><p className="text-sm text-base-content/60">AI digests are saved locally with this profile and can be reused when editing your resume.</p>{repoDigests.map((digest) => <details key={digest.fullName} className="rounded-box border border-base-300 bg-base-100 p-3"><summary className="cursor-pointer font-medium">{digest.fullName}</summary><p className="mt-2 text-sm text-base-content/70">{digest.repoContext}</p><p className="mt-2 whitespace-pre-line text-sm">{digest.resumeEntry}</p><details className="collapse collapse-arrow mt-3 border border-base-300 bg-base-200"><summary className="collapse-title min-h-0 py-2 text-sm font-medium">Analysis trace</summary><div className="collapse-content px-4 pb-3 text-xs text-base-content/70">{digest.analysisTrace?.length ? <ol className="list-decimal space-y-1 pl-4">{digest.analysisTrace.map((step, index) => <li key={`${digest.fullName}-trace-${index}`}>{step}</li>)}</ol> : <p>Trace unavailable for this older saved digest.</p>}</div></details></details>)}</div></div>}
            <div className="card border border-base-300 bg-base-100 shadow-sm">
              <div className="card-body gap-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><h3 className="card-title">Import from GitHub</h3><p className="text-sm text-base-content/60">Connect your account to choose repositories for your resume.</p></div>
                  {githubConnected ? <span className="badge badge-success">Connected as @{githubUser}</span> : <button type="button" className="btn btn-neutral btn-sm" onClick={connectGithub}>Continue with GitHub</button>}
                </div>
                {githubConnected && <>
                  <div className="flex flex-wrap items-end gap-2"><label className="form-control min-w-52 flex-1"><span className="label-text mb-1 text-xs font-medium">Insert selected repositories into</span><select className="select select-bordered w-full" value={githubTarget} onChange={(event) => setGithubTarget(event.target.value as "projects" | "experience")}><option value="projects">Projects</option><option value="experience">Experience</option></select></label><button type="button" className="btn btn-primary" onClick={importSelectedRepositories} disabled={!selectedRepositoryIds.length}>Insert selected</button><button type="button" className="btn btn-ghost" onClick={() => void loadGithubRepositories()} disabled={githubLoading}>{githubLoading ? <span className="loading loading-spinner loading-xs" /> : "Refresh"}</button></div>
                  {githubRepositories.length ? <div className="max-h-80 space-y-2 overflow-y-auto rounded-box border border-base-300 p-3">{githubRepositories.map((repository) => <label key={repository.id} className="flex cursor-pointer items-start gap-3 rounded-box p-2 transition hover:bg-base-200"><input type="checkbox" className="checkbox checkbox-primary mt-1" checked={selectedRepositoryIds.includes(repository.id)} onChange={() => toggleRepository(repository.id)} /><span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2 font-medium"><span className="truncate">{repository.name}</span>{repository.private && <span className="badge badge-warning badge-xs">Private</span>}{repository.language && <span className="badge badge-ghost badge-xs">{repository.language}</span>}</span><span className="mt-1 block text-xs text-base-content/60">{repository.description || "No description"}</span><span className="mt-1 block text-xs text-base-content/40">★ {repository.stars} · Updated {new Date(repository.updatedAt).toLocaleDateString()}</span></span></label>)}</div> : <div className="alert"><span>No repositories found for this account.</span></div>}
                </>}
                {githubLoading && !githubConnected && <div className="flex items-center gap-2 text-sm text-base-content/60"><span className="loading loading-spinner loading-xs" /> Checking GitHub connection...</div>}
                {githubError && <div role="alert" className="alert alert-error"><span>{githubError}</span></div>}
              </div>
            </div>
            <div className="card border border-base-300 bg-base-100 shadow-sm"><div className="card-body gap-4"><div><h3 className="card-title">Personal details</h3><p className="text-sm text-base-content/60">This appears at the top of your resume.</p></div><div className="grid gap-4 sm:grid-cols-2"><label className="form-control sm:col-span-2"><span className="label-text mb-1 font-medium">Full name</span><input className="input input-bordered w-full" value={profile.name} onChange={(event) => updateProfile("name", event.target.value)} /></label><label className="form-control sm:col-span-2"><span className="label-text mb-1 font-medium">Professional headline</span><input className="input input-bordered w-full" value={profile.headline} onChange={(event) => updateProfile("headline", event.target.value)} /></label><label className="form-control"><span className="label-text mb-1 font-medium">Email</span><input type="email" className="input input-bordered w-full" value={profile.email} onChange={(event) => updateProfile("email", event.target.value)} /></label><label className="form-control"><span className="label-text mb-1 font-medium">Phone</span><input className="input input-bordered w-full" value={profile.phone} onChange={(event) => updateProfile("phone", event.target.value)} /></label><label className="form-control"><span className="label-text mb-1 font-medium">Location</span><input className="input input-bordered w-full" value={profile.location} onChange={(event) => updateProfile("location", event.target.value)} /></label><label className="form-control"><span className="label-text mb-1 font-medium">LinkedIn or portfolio</span><input className="input input-bordered w-full" value={profile.website} onChange={(event) => updateProfile("website", event.target.value)} /></label></div></div></div>

            <div className="card border border-base-300 bg-base-100 shadow-sm"><div className="card-body gap-5"><div><h3 className="card-title">Resume sections</h3><p className="text-sm text-base-content/60">Drag sections to change the order. Add, name, or remove sections as your resume needs.</p></div>{profile.sections.map((section, index) => <div key={section} draggable onDragStart={() => setDraggedSection(section)} onDragOver={(event) => event.preventDefault()} onDrop={() => dropSection(section)} className="rounded-box border border-base-300 bg-base-200/50 p-4"><div className="mb-3 flex items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="cursor-grab text-base-content/40" aria-hidden="true">⠿</span><div><p className="font-semibold">{getSectionLabel(profile, section)}</p><p className="text-xs text-base-content/50">{index + 1} of {profile.sections.length}</p></div></div><div className="join"><button type="button" className="btn btn-ghost btn-xs join-item" aria-label={`Move ${getSectionLabel(profile, section)} up`} onClick={() => moveSection(section, -1)}>↑</button><button type="button" className="btn btn-ghost btn-xs join-item" aria-label={`Move ${getSectionLabel(profile, section)} down`} onClick={() => moveSection(section, 1)}>↓</button><button type="button" className="btn btn-ghost btn-xs join-item text-error" aria-label={`Remove ${getSectionLabel(profile, section)}`} onClick={() => removeSection(section)}>Remove</button></div></div><label className="form-control"><span className="label-text mb-1 text-xs text-base-content/60">{isBuiltInSection(section) ? fieldGroups.find((field) => field.key === section)?.hint : "Name your section and add anything you want here."}</span><SectionInput profile={profile} section={section} onProfileChange={updateProfile} onCustomChange={updateCustomSection} /></label></div>)}<div className="space-y-3 rounded-box border border-dashed border-base-300 p-4"><div className="flex flex-wrap items-end gap-2"><label className="form-control min-w-52 flex-1"><span className="label-text mb-1 text-xs font-medium">Add a standard section</span><select className="select select-bordered w-full" value={sectionToAdd} onChange={(event) => setSectionToAdd(event.target.value as BuiltInSection)}>{builtInSections.filter((section) => !profile.sections.includes(section)).map((section) => <option key={section} value={section}>{sectionLabels[section]}</option>)}</select></label><button type="button" className="btn btn-outline" onClick={addSection} disabled={builtInSections.every((section) => profile.sections.includes(section))}>Add section</button></div><div className="flex flex-wrap items-end gap-2"><label className="form-control min-w-52 flex-1"><span className="label-text mb-1 text-xs font-medium">Or create your own section</span><input className="input input-bordered w-full" placeholder="e.g. Volunteering, Coursework" value={customSectionTitle} onChange={(event) => setCustomSectionTitle(event.target.value)} /></label><button type="button" className="btn btn-primary" onClick={addCustomSection} disabled={!customSectionTitle.trim()}>Create custom section</button></div></div></div></div>
          </section>

          <section className="sticky top-4 space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-lg font-bold">Live preview</h3><p className="text-sm text-base-content/60">Your resume updates as you type.</p></div><div role="tablist" className="tabs tabs-boxed bg-base-100"><button type="button" role="tab" className={`tab ${mode === "visual" ? "tab-active" : ""}`} onClick={() => setMode("visual")}>Visual editor</button><button type="button" role="tab" className={`tab ${mode === "latex" ? "tab-active" : ""}`} onClick={() => setMode("latex")}>LaTeX source</button></div></div>{mode === "visual" ? <div className="resume-printable mx-auto min-h-[760px] max-w-[780px] overflow-hidden rounded-box border border-base-300 bg-white p-8 text-slate-900 shadow-lg sm:p-12"><header className="border-b border-slate-300 pb-3 text-center"><h1 className="text-xl font-bold tracking-tight">{profile.name || "Your name"}</h1><p className="mt-1 text-[10px] italic text-slate-600">{profile.headline || "Your professional headline"}</p><p className="mt-2 text-[10px] text-slate-600">{[profile.phone, profile.email, profile.location, profile.website].filter(Boolean).join("  |  ")}</p></header>{profile.sections.map((section) => <PreviewSection key={section} label={getSectionLabel(profile, section)} value={getSectionValue(profile, section)} />)}</div> : <div className="card border border-base-300 bg-neutral text-neutral-content shadow-lg"><div className="card-body"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="card-title">Advanced source mode</h3><p className="text-sm text-neutral-content/60">Optional: edit the generated LaTeX directly, like Overleaf.</p></div><div className="flex flex-wrap items-center justify-end gap-2"><span className="badge badge-warning">Advanced</span><label className="file-input file-input-bordered file-input-xs w-32"><span className="sr-only">Import LaTeX file</span><input type="file" accept=".tex,text/plain" onChange={importLatexFile} /></label><a className="btn btn-ghost btn-xs" href={`data:text/plain;charset=utf-8,${encodeURIComponent(latexSource)}`} download="resumex-resume.tex">Download .tex</a></div></div><textarea className="textarea mt-3 min-h-[680px] w-full resize-y border-neutral-content/20 bg-neutral font-mono text-xs leading-relaxed text-neutral-content" value={latexSource} onChange={(event) => updateLatexSource(event.target.value)} aria-label="Editable LaTeX source" /><p className="text-xs text-neutral-content/60">Visual edits remain the recommended path. Import, edit, and download source only when you need advanced control.</p></div></div>}{compileError && <div role="alert" className="alert alert-error"><span>{compileError}</span></div>}{pdfUrl && <div className="card border border-base-300 bg-base-100 shadow-sm"><div className="card-body gap-3"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="card-title">Compiled PDF</h3><p className="text-sm text-base-content/60">This is the actual LaTeX output, ready to inspect or download.</p></div><a className="btn btn-primary btn-sm" href={pdfUrl} download="resumex-resume.pdf">Download PDF</a></div><iframe title="Compiled resume PDF" src={pdfUrl} className="h-[720px] w-full rounded-box border border-base-300" /></div></div>}</section>
        </div>
      </main>
    </div>
  );
}
