"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownAZ,
  Check,
  ChevronDown,
  X,
  CirclePause,
  Copy,
  FolderPlus,
  Grid2X2,
  List,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  Server,
} from "lucide-react";

type Endpoint = { _id: string; name: string; url: string; enabled: boolean };
type Project = {
  _id?: string;
  id?: string;
  name: string;
  description?: string | null;
  apiKeyPrefix: string;
  endpoints: Endpoint[];
  createdAt: string;
  updatedAt?: string;
};

type StatusFilter = "all" | "configured" | "unconfigured";
type SortMode = "name" | "newest" | "oldest";

export default function ProjectWorkspace() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [keyCopied, setKeyCopied] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortMode>("name");
  const [view, setView] = useState<"grid" | "list">("grid");

  useEffect(() => {
    const openCreateProject = () => setShowCreate(true);
    window.addEventListener("signaldesk:open-create-project", openCreateProject);
    return () => window.removeEventListener("signaldesk:open-create-project", openCreateProject);
  }, []);

  async function loadProjects() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/projects", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || payload.error || "Unable to load projects.");
      setProjects(payload.projects ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load projects.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadProjects(); }, []);

  async function createProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creating || name.trim().length < 2) return;
    setCreating(true);
    setError(null);
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), description: description.trim() || undefined }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || payload.error || "Unable to create project.");
      setProjects((current) => [payload.project, ...current]);
      setNewKey(payload.apiKey);
      setName("");
      setDescription("");
      setShowCreate(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create project.");
    } finally {
      setCreating(false);
    }
  }

  async function copyKey() {
    if (!newKey) return;
    try {
      await navigator.clipboard.writeText(newKey);
      setKeyCopied(true);
      window.setTimeout(() => setKeyCopied(false), 1800);
    } catch {
      setError("Unable to copy the API key. Select and copy it manually.");
    }
  }

  const visibleProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return projects
      .filter((project) => project.name.toLowerCase().includes(query) || project.description?.toLowerCase().includes(query))
      .filter((project) => status === "all" || (status === "configured" ? project.endpoints?.length > 0 : !project.endpoints?.length))
      .sort((a, b) => sort === "name"
        ? a.name.localeCompare(b.name)
        : sort === "newest"
          ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [projects, search, status, sort]);

  return (
    <section>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <label className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search for a project" className="h-10 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary" />
        </label>
        <label className="relative">
          <select value={status} onChange={(event) => setStatus(event.target.value as StatusFilter)} className="h-10 appearance-none rounded-lg border border-border bg-card py-0 pl-3 pr-8 text-sm text-foreground outline-none focus:border-primary">
            <option value="all">All statuses</option>
            <option value="configured">Configured</option>
            <option value="unconfigured">Needs setup</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        </label>
        <label className="relative">
          <select value={sort} onChange={(event) => setSort(event.target.value as SortMode)} className="h-10 appearance-none rounded-lg border border-border bg-card py-0 pl-3 pr-8 text-sm text-foreground outline-none focus:border-primary">
            <option value="name">Sorted by name</option>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
          <ArrowDownAZ className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        </label>
        <div className="ml-auto flex items-center rounded-lg border border-border bg-card p-1">
          <button type="button" onClick={() => setView("grid")} aria-label="Grid view" aria-pressed={view === "grid"} className={`flex size-8 items-center justify-center rounded-md ${view === "grid" ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}><Grid2X2 className="size-4" /></button>
          <button type="button" onClick={() => setView("list")} aria-label="List view" aria-pressed={view === "list"} className={`flex size-8 items-center justify-center rounded-md ${view === "list" ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}><List className="size-4" /></button>
        </div>
        <button type="button" onClick={() => void loadProjects()} aria-label="Refresh projects" className="flex size-10 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground"><RefreshCw className="size-4" /></button>
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}

      {newKey && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/55 p-4 backdrop-blur-md"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setNewKey(null);
              setKeyCopied(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="api-key-title"
            className="w-full max-w-2xl animate-in fade-in zoom-in-95 slide-in-from-bottom-2 duration-200 rounded-2xl border border-primary/25 bg-card p-5 shadow-2xl shadow-black/25 sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="api-key-title" className="text-base font-semibold text-foreground">Your project API key is ready</h2>
                <p className="mt-1 text-sm text-muted-foreground">Copy and store this key securely. It will not be shown again.</p>
              </div>
              <button type="button" aria-label="Dismiss API key" onClick={() => { setNewKey(null); setKeyCopied(false); }} className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-5 flex min-w-0 items-center gap-2 rounded-xl border border-border bg-background p-2">
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap px-2 text-xs text-foreground sm:text-sm">{newKey}</code>
              <button type="button" onClick={() => void copyKey()} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
                {keyCopied ? <Check className="size-4" /> : <Copy className="size-4" />}
                {keyCopied ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Keep this secret. Anyone with this key may be able to send monitoring data for your project.</p>
          </section>
        </div>
      )}

      {loading ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="h-28 animate-pulse rounded-xl border border-border bg-card" />)}</div>
      ) : visibleProjects.length === 0 ? (
        <div className="mt-6 flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/40 px-6 text-center">
          <Server className="size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium text-foreground">{projects.length ? "No matching projects" : "No projects yet"}</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{projects.length ? "Try another search or status filter." : "Create your first project to get an API key and start monitoring an application."}</p>
          {!projects.length && <button type="button" onClick={() => setShowCreate(true)} className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"><Plus className="size-4" /> Create project</button>}
        </div>
      ) : (
        <div className={`mt-5 grid gap-3 ${view === "grid" ? "sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"}`}>
          {visibleProjects.map((project) => {
            const id = project.id ?? project._id ?? "";
            const configured = Boolean(project.endpoints?.length);
            return (
              <Link key={id} href={`/dashboard/${encodeURIComponent(id)}`} className="group relative flex min-h-32 flex-col justify-between rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><h2 className="truncate text-sm font-semibold text-foreground">{project.name}</h2><p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{project.description || "Application monitoring project"}</p></div>
                  <MoreVertical className="size-4 shrink-0 text-muted-foreground" />
                </div>
                <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
                  {configured ? <><Check className="size-3.5 text-emerald-500" /><span>{project.endpoints.length} endpoint{project.endpoints.length === 1 ? "" : "s"} configured</span></> : <><CirclePause className="size-3.5" /><span>Setup required</span></>}
                  <span className="ml-auto">{new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowCreate(false); }}>
          <form onSubmit={createProject} className="w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="text-base font-semibold text-foreground">Create a project</h2><button type="button" onClick={() => setShowCreate(false)} className="text-sm text-muted-foreground hover:text-foreground">Close</button></div>
            <label className="mt-5 block text-sm font-medium text-foreground">Project name<input autoFocus value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required placeholder="e.g. Production API" className="mt-2 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary" /></label>
            <label className="mt-4 block text-sm font-medium text-foreground">Description <span className="font-normal text-muted-foreground">(optional)</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={500} rows={3} placeholder="What does this project monitor?" className="mt-2 w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary" /></label>
            {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
            <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setShowCreate(false)} className="h-10 rounded-lg border border-border px-4 text-sm text-foreground hover:bg-accent">Cancel</button><button disabled={creating} type="submit" className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60"><FolderPlus className="size-4" />{creating ? "Creating..." : "Create project"}</button></div>
          </form>
        </div>
      )}
    </section>
  );
}
