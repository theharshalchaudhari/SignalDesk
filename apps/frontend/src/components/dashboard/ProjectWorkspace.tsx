"use client";

import { useEffect, useState } from "react";
import { Copy, FolderPlus, KeyRound, Plus, RefreshCw } from "lucide-react";

type Endpoint = {
  _id: string;
  name: string;
  url: string;
  enabled: boolean;
};

type Project = {
  _id?: string;
  id?: string;
  name: string;
  description?: string | null;
  apiKeyPrefix: string;
  endpoints: Endpoint[];
  createdAt: string;
};

export default function ProjectWorkspace() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [endpointDrafts, setEndpointDrafts] = useState<Record<string, { name: string; url: string }>>({});
  const [savingEndpoint, setSavingEndpoint] = useState<string | null>(null);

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
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create project.");
    } finally {
      setCreating(false);
    }
  }

  async function addEndpoint(event: React.FormEvent<HTMLFormElement>, project: Project) {
    event.preventDefault();
    const projectId = project.id ?? project._id;
    if (!projectId || savingEndpoint) return;
    const draft = endpointDrafts[projectId] ?? { name: "", url: "" };
    setSavingEndpoint(projectId);
    setError(null);
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(projectId)}/endpoints`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: draft.name.trim(), url: draft.url.trim() }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || payload.error || "Unable to add endpoint.");
      setProjects((current) => current.map((item) =>
        (item.id ?? item._id) === projectId ? { ...item, endpoints: payload.endpoints ?? [] } : item
      ));
      setEndpointDrafts((current) => ({ ...current, [projectId]: { name: "", url: "" } }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to add endpoint.");
    } finally {
      setSavingEndpoint(null);
    }
  }

  async function copyKey() {
    if (newKey) await navigator.clipboard.writeText(newKey);
  }

  return (
    <section className="mb-5 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-card-foreground">Projects</h2>
          <p className="mt-1 text-sm text-muted-foreground">Create a project and connect your application to SignalDesk.</p>
        </div>
        <button type="button" onClick={() => void loadProjects()} className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-accent" aria-label="Refresh projects">
          <RefreshCw className="size-4" />
        </button>
      </div>

      <form onSubmit={createProject} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1.4fr_auto]">
        <input value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required placeholder="Project name" className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary" />
        <input value={description} onChange={(event) => setDescription(event.target.value)} maxLength={500} placeholder="Description (optional)" className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary" />
        <button disabled={creating} type="submit" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60">
          <FolderPlus className="size-4" /> {creating ? "Creating..." : "Create project"}
        </button>
      </form>

      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}

      {newKey && (
        <div className="mt-4 rounded-lg border border-primary/30 bg-primary/5 p-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground"><KeyRound className="size-4" /> Copy your project API key</div>
          <p className="mt-1 text-xs text-muted-foreground">This key is shown only once. Store it in your backend environment and never expose it in browser code.</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 break-all rounded-md bg-background p-2 text-xs">{newKey}</code>
            <button type="button" onClick={() => void copyKey()} className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-xs font-medium hover:bg-accent"><Copy className="size-3.5" /> Copy</button>
            <button type="button" onClick={() => setNewKey(null)} className="h-9 rounded-md px-3 text-xs text-muted-foreground hover:bg-accent">Dismiss</button>
          </div>
        </div>
      )}

      <div className="mt-4 space-y-3">
        {loading ? <p className="py-4 text-sm text-muted-foreground">Loading projects...</p> :
          projects.length === 0 ? <div className="rounded-lg border border-dashed border-border px-4 py-6 text-center"><Plus className="mx-auto size-5 text-muted-foreground" /><p className="mt-2 text-sm font-medium text-foreground">No projects yet</p><p className="mt-1 text-xs text-muted-foreground">Create your first project to get an API key.</p></div> :
          projects.map((project) => {
            const projectId = project.id ?? project._id ?? "";
            const draft = endpointDrafts[projectId] ?? { name: "", url: "" };
            return <article key={projectId} className="rounded-lg border border-border bg-background p-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0"><p className="truncate text-sm font-medium text-foreground">{project.name}</p><p className="mt-1 text-xs text-muted-foreground">{project.endpoints?.length ?? 0} endpoints · Key {project.apiKeyPrefix}...</p></div>
                <span className="text-xs text-muted-foreground">{new Date(project.createdAt).toLocaleDateString()}</span>
              </div>
              {project.endpoints?.length > 0 && <div className="mt-3 space-y-1.5">{project.endpoints.map((endpoint) => <div key={endpoint._id} className="flex flex-wrap items-center justify-between gap-2 text-xs"><span className="font-medium text-foreground">{endpoint.name}</span><span className="max-w-full truncate text-muted-foreground">{endpoint.url}</span></div>)}</div>}
              <form onSubmit={(event) => void addEndpoint(event, project)} className="mt-3 grid gap-2 sm:grid-cols-[0.8fr_1.5fr_auto]">
                <input value={draft.name} onChange={(event) => setEndpointDrafts((current) => ({ ...current, [projectId]: { ...draft, name: event.target.value } }))} minLength={2} maxLength={80} required placeholder="Endpoint name" className="h-9 rounded-md border border-border bg-card px-2.5 text-xs text-foreground outline-none focus:border-primary" />
                <input value={draft.url} onChange={(event) => setEndpointDrafts((current) => ({ ...current, [projectId]: { ...draft, url: event.target.value } }))} type="url" required placeholder="https://api.example.com/health" className="h-9 rounded-md border border-border bg-card px-2.5 text-xs text-foreground outline-none focus:border-primary" />
                <button type="submit" disabled={savingEndpoint === projectId} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-border px-3 text-xs font-medium text-foreground hover:bg-accent disabled:opacity-60"><Plus className="size-3.5" /> {savingEndpoint === projectId ? "Adding..." : "Add endpoint"}</button>
              </form>
            </article>;
          })
        }
      </div>
    </section>
  );
}
