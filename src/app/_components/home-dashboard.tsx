import Link from "next/link";

const resumeSections = [
  { label: "Profile", detail: "Add your name and contact details", complete: true },
  { label: "Experience", detail: "Show what you have accomplished", complete: false },
  { label: "Education", detail: "Add your academic background", complete: false },
];

const templates = [
  { name: "Minimal", tone: "bg-base-200", accent: "bg-primary" },
  { name: "Executive", tone: "bg-neutral", accent: "bg-secondary" },
  { name: "Creative", tone: "bg-accent/20", accent: "bg-accent" },
];

export function HomeDashboard() {
  return (
    <div className="min-h-screen bg-base-200 text-base-content">
      <div className="drawer lg:drawer-open">
        <input id="app-drawer" type="checkbox" className="drawer-toggle" />
        <div className="drawer-content">
          <header className="navbar border-b border-base-300 bg-base-100 px-4 lg:px-8">
            <div className="navbar-start gap-3">
              <label htmlFor="app-drawer" className="btn btn-ghost btn-square lg:hidden" aria-label="Open navigation">☰</label>
              <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-base-content/50">Workspace</p><h1 className="font-semibold">My resumes</h1></div>
            </div>
            <div className="navbar-end gap-2"><button className="btn btn-ghost btn-circle" aria-label="Notifications">◌</button><Link href="/profile" className="avatar placeholder" aria-label="Open profile"><div className="w-10 rounded-full bg-primary text-primary-content"><span>JD</span></div></Link></div>
          </header>

          <main className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6 lg:p-10">
            <section className="hero overflow-hidden rounded-box bg-primary text-primary-content shadow-sm"><div className="hero-content w-full items-start justify-between gap-8 px-6 py-8 sm:px-10 sm:py-10"><div className="max-w-xl"><p className="mb-2 text-sm font-medium text-primary-content/70">Tuesday, August 4</p><h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Let&apos;s build your next opportunity.</h2><p className="mt-3 text-primary-content/80">Create a clear, confident resume that makes your experience easy to remember.</p><a href="#templates" className="btn mt-6 bg-base-100 text-base-content hover:bg-base-200">Start a new resume <span aria-hidden="true">→</span></a></div><div className="hidden rounded-box bg-primary-content/10 p-5 sm:block" aria-hidden="true"><div className="w-40 space-y-3 rounded bg-base-100 p-4 shadow-lg"><div className="h-2 w-16 rounded bg-primary/70" /><div className="h-1.5 w-full rounded bg-base-300" /><div className="h-1.5 w-4/5 rounded bg-base-300" /><div className="mt-5 h-1.5 w-12 rounded bg-primary/70" /><div className="h-1.5 w-full rounded bg-base-300" /><div className="h-1.5 w-3/4 rounded bg-base-300" /></div></div></div></section>

            <section className="grid gap-4 sm:grid-cols-3" aria-label="Resume progress"><div className="stat rounded-box bg-base-100 shadow-sm"><div className="stat-title">Resumes</div><div className="stat-value text-primary">0</div><div className="stat-desc">Ready when you are</div></div><div className="stat rounded-box bg-base-100 shadow-sm"><div className="stat-title">Profile completion</div><div className="stat-value">12%</div><div className="stat-desc">A little momentum goes far</div></div><div className="stat rounded-box bg-base-100 shadow-sm"><div className="stat-title">Applications</div><div className="stat-value">0</div><div className="stat-desc">Track them as you go</div></div></section>

            <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]"><div className="card border border-base-300 bg-base-100 shadow-sm"><div className="card-body"><div className="flex items-center justify-between"><div><h2 className="card-title">Recent resumes</h2><p className="text-sm text-base-content/60">Your drafts will show up here.</p></div><span className="badge badge-ghost">Placeholder</span></div><div className="my-6 flex flex-col items-center justify-center rounded-box border border-dashed border-base-300 px-6 py-10 text-center"><div className="mb-4 grid size-12 place-items-center rounded-full bg-primary/10 text-xl text-primary">✦</div><h3 className="font-semibold">Your first resume starts here</h3><p className="mt-1 max-w-sm text-sm text-base-content/60">Pick a template, add your details, and we&apos;ll keep everything organized in one place.</p><a href="#templates" className="btn btn-primary btn-sm mt-5">Choose a template</a></div></div></div><div className="card border border-base-300 bg-base-100 shadow-sm"><div className="card-body"><h2 className="card-title">Build checklist</h2><p className="text-sm text-base-content/60">A simple path to a stronger resume.</p><ul className="mt-3 space-y-4">{resumeSections.map((section) => <li key={section.label} className="flex items-start gap-3"><span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs ${section.complete ? "bg-success text-success-content" : "border border-base-300 text-base-content/30"}`}>{section.complete ? "✓" : ""}</span><div><p className="font-medium">{section.label}</p><p className="text-sm text-base-content/60">{section.detail}</p></div></li>)}</ul></div></div></section>

            <section id="templates"><div className="mb-4"><h2 className="text-xl font-bold">Start with a template</h2><p className="text-sm text-base-content/60">Clean layouts to help your experience stand out.</p></div><div className="grid gap-4 sm:grid-cols-3">{templates.map((template) => <a href="#new-resume" key={template.name} className="card border border-base-300 bg-base-100 shadow-sm transition hover:-translate-y-1 hover:shadow-md"><div className={`m-4 flex h-36 items-end rounded-box p-4 ${template.tone}`}><div className="w-full space-y-2 rounded bg-base-100 p-3 shadow-sm"><div className={`h-2 w-1/3 rounded ${template.accent}`} /><div className="h-1.5 w-full rounded bg-base-300" /><div className="h-1.5 w-4/5 rounded bg-base-300" /></div></div><div className="card-body p-4 pt-0"><h3 className="font-semibold">{template.name}</h3><p className="text-sm text-base-content/60">Use this layout</p></div></a>)}</div></section>
          </main>
        </div>

        <div className="drawer-side z-20"><label htmlFor="app-drawer" aria-label="Close navigation" className="drawer-overlay" /><aside className="flex min-h-full w-72 flex-col border-r border-base-300 bg-base-100 p-5"><Link href="/" className="mb-10 flex items-center gap-2 px-3 text-xl font-bold tracking-tight"><span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-content">R</span>Resumex</Link><p className="px-3 text-xs font-semibold uppercase tracking-[0.2em] text-base-content/40">Workspace</p><ul className="menu mt-2 gap-1 p-0"><li><a className="active"><span>▦</span>Overview</a></li><li><a href="#templates"><span>＋</span>New resume</a></li><li><a href="#checklist"><span>✓</span>Checklist</a></li></ul><div className="mt-auto rounded-box bg-base-200 p-4"><p className="font-semibold">Make it yours</p><p className="mt-1 text-sm text-base-content/60">Your workspace is ready for its first draft.</p><a href="#templates" className="btn btn-primary btn-sm mt-4 w-full">Get started</a></div></aside></div>
      </div>
    </div>
  );
}
