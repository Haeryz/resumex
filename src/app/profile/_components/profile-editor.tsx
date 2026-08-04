"use client";

import Link from "next/link";
import { useState } from "react";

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
  const [profile, setProfile] = useState<ProfileData>(getInitialProfile);
  const [mode, setMode] = useState<"visual" | "latex">("visual");
  const [saved, setSaved] = useState(false);
  const [draggedSection, setDraggedSection] = useState<ResumeSection | null>(null);
  const [latexSource, setLatexSource] = useState(() => toLatex(getInitialProfile()));
  const [sectionToAdd, setSectionToAdd] = useState<BuiltInSection>("certifications");
  const [customSectionTitle, setCustomSectionTitle] = useState("");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [compileError, setCompileError] = useState<string | null>(null);
  const [compiling, setCompiling] = useState(false);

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
    setSaved(true);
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
        <div className="navbar-end gap-2"><span className="hidden text-sm text-base-content/60 sm:inline">{saved ? "Saved locally" : "Unsaved changes"}</span><button type="button" className="btn btn-outline btn-sm" onClick={compileLatex} disabled={compiling}>{compiling ? <span className="loading loading-spinner loading-xs" /> : "Compile PDF"}</button><button type="button" className="btn btn-primary btn-sm" onClick={saveProfile}>Save profile</button></div>
      </header>

      <main className="mx-auto max-w-[1500px] space-y-5 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold text-primary">Step 1 of 2</p><h2 className="mt-1 text-3xl font-bold tracking-tight">Tell us about yourself</h2><p className="mt-2 max-w-2xl text-base-content/60">Fill in the basics once. Resumex keeps the formatting tidy and turns your answers into a polished resume.</p></div><div className="badge badge-outline gap-2 px-3 py-3"><span className="size-2 rounded-full bg-success" /> Autosave-ready</div></div>

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(520px,1.1fr)]">
          <section className="space-y-5">
            <div className="card border border-base-300 bg-base-100 shadow-sm"><div className="card-body gap-4"><div><h3 className="card-title">Personal details</h3><p className="text-sm text-base-content/60">This appears at the top of your resume.</p></div><div className="grid gap-4 sm:grid-cols-2"><label className="form-control sm:col-span-2"><span className="label-text mb-1 font-medium">Full name</span><input className="input input-bordered w-full" value={profile.name} onChange={(event) => updateProfile("name", event.target.value)} /></label><label className="form-control sm:col-span-2"><span className="label-text mb-1 font-medium">Professional headline</span><input className="input input-bordered w-full" value={profile.headline} onChange={(event) => updateProfile("headline", event.target.value)} /></label><label className="form-control"><span className="label-text mb-1 font-medium">Email</span><input type="email" className="input input-bordered w-full" value={profile.email} onChange={(event) => updateProfile("email", event.target.value)} /></label><label className="form-control"><span className="label-text mb-1 font-medium">Phone</span><input className="input input-bordered w-full" value={profile.phone} onChange={(event) => updateProfile("phone", event.target.value)} /></label><label className="form-control"><span className="label-text mb-1 font-medium">Location</span><input className="input input-bordered w-full" value={profile.location} onChange={(event) => updateProfile("location", event.target.value)} /></label><label className="form-control"><span className="label-text mb-1 font-medium">LinkedIn or portfolio</span><input className="input input-bordered w-full" value={profile.website} onChange={(event) => updateProfile("website", event.target.value)} /></label></div></div></div>

            <div className="card border border-base-300 bg-base-100 shadow-sm"><div className="card-body gap-5"><div><h3 className="card-title">Resume sections</h3><p className="text-sm text-base-content/60">Drag sections to change the order. Add, name, or remove sections as your resume needs.</p></div>{profile.sections.map((section, index) => <div key={section} draggable onDragStart={() => setDraggedSection(section)} onDragOver={(event) => event.preventDefault()} onDrop={() => dropSection(section)} className="rounded-box border border-base-300 bg-base-200/50 p-4"><div className="mb-3 flex items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="cursor-grab text-base-content/40" aria-hidden="true">⠿</span><div><p className="font-semibold">{getSectionLabel(profile, section)}</p><p className="text-xs text-base-content/50">{index + 1} of {profile.sections.length}</p></div></div><div className="join"><button type="button" className="btn btn-ghost btn-xs join-item" aria-label={`Move ${getSectionLabel(profile, section)} up`} onClick={() => moveSection(section, -1)}>↑</button><button type="button" className="btn btn-ghost btn-xs join-item" aria-label={`Move ${getSectionLabel(profile, section)} down`} onClick={() => moveSection(section, 1)}>↓</button><button type="button" className="btn btn-ghost btn-xs join-item text-error" aria-label={`Remove ${getSectionLabel(profile, section)}`} onClick={() => removeSection(section)}>Remove</button></div></div><label className="form-control"><span className="label-text mb-1 text-xs text-base-content/60">{isBuiltInSection(section) ? fieldGroups.find((field) => field.key === section)?.hint : "Name your section and add anything you want here."}</span><SectionInput profile={profile} section={section} onProfileChange={updateProfile} onCustomChange={updateCustomSection} /></label></div>)}<div className="space-y-3 rounded-box border border-dashed border-base-300 p-4"><div className="flex flex-wrap items-end gap-2"><label className="form-control min-w-52 flex-1"><span className="label-text mb-1 text-xs font-medium">Add a standard section</span><select className="select select-bordered w-full" value={sectionToAdd} onChange={(event) => setSectionToAdd(event.target.value as BuiltInSection)}>{builtInSections.filter((section) => !profile.sections.includes(section)).map((section) => <option key={section} value={section}>{sectionLabels[section]}</option>)}</select></label><button type="button" className="btn btn-outline" onClick={addSection} disabled={builtInSections.every((section) => profile.sections.includes(section))}>Add section</button></div><div className="flex flex-wrap items-end gap-2"><label className="form-control min-w-52 flex-1"><span className="label-text mb-1 text-xs font-medium">Or create your own section</span><input className="input input-bordered w-full" placeholder="e.g. Volunteering, Coursework" value={customSectionTitle} onChange={(event) => setCustomSectionTitle(event.target.value)} /></label><button type="button" className="btn btn-primary" onClick={addCustomSection} disabled={!customSectionTitle.trim()}>Create custom section</button></div></div></div></div>
          </section>

          <section className="sticky top-4 space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-lg font-bold">Live preview</h3><p className="text-sm text-base-content/60">Your resume updates as you type.</p></div><div role="tablist" className="tabs tabs-boxed bg-base-100"><button type="button" role="tab" className={`tab ${mode === "visual" ? "tab-active" : ""}`} onClick={() => setMode("visual")}>Visual editor</button><button type="button" role="tab" className={`tab ${mode === "latex" ? "tab-active" : ""}`} onClick={() => setMode("latex")}>LaTeX source</button></div></div>{mode === "visual" ? <div className="mx-auto min-h-[760px] max-w-[780px] overflow-hidden rounded-box border border-base-300 bg-white p-8 text-slate-900 shadow-lg sm:p-12"><header className="border-b border-slate-300 pb-3 text-center"><h1 className="text-xl font-bold tracking-tight">{profile.name || "Your name"}</h1><p className="mt-1 text-[10px] italic text-slate-600">{profile.headline || "Your professional headline"}</p><p className="mt-2 text-[10px] text-slate-600">{[profile.phone, profile.email, profile.location, profile.website].filter(Boolean).join("  |  ")}</p></header>{profile.sections.map((section) => <PreviewSection key={section} label={getSectionLabel(profile, section)} value={getSectionValue(profile, section)} />)}</div> : <div className="card border border-base-300 bg-neutral text-neutral-content shadow-lg"><div className="card-body"><div className="flex items-center justify-between gap-3"><div><h3 className="card-title">Advanced source mode</h3><p className="text-sm text-neutral-content/60">Optional: edit the generated LaTeX directly, like Overleaf.</p></div><span className="badge badge-warning">Advanced</span></div><textarea className="textarea mt-3 min-h-[680px] w-full resize-y border-neutral-content/20 bg-neutral font-mono text-xs leading-relaxed text-neutral-content" value={latexSource} onChange={(event) => setLatexSource(event.target.value)} aria-label="Editable LaTeX source" /><p className="text-xs text-neutral-content/60">Visual edits remain the recommended path. Source edits stay in this draft and can be compiled/exported below.</p></div></div>}{compileError && <div role="alert" className="alert alert-error"><span>{compileError}</span></div>}{pdfUrl && <div className="card border border-base-300 bg-base-100 shadow-sm"><div className="card-body gap-3"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="card-title">Compiled PDF</h3><p className="text-sm text-base-content/60">This is the actual LaTeX output, ready to inspect or download.</p></div><a className="btn btn-primary btn-sm" href={pdfUrl} download="resumex-resume.pdf">Download PDF</a></div><iframe title="Compiled resume PDF" src={pdfUrl} className="h-[720px] w-full rounded-box border border-base-300" /></div></div>}</section>
        </div>
      </main>
    </div>
  );
}
