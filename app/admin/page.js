"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const blankProject = {
  id: null,
  legacy_id: "",
  title: "",
  category: "project",
  img: "",
  description: "",
  livelink: "",
  repolink: "",
};

const errText = (e) => e?.message || "Something went wrong.";

export default function AdminPage() {
  const supabase = useMemo(() => createClient(), []);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [busy, setBusy] = useState(false);
  const [section, setSection] = useState("projects");

  const [projects, setProjects] = useState([]);
  const [info, setInfo] = useState(null);
  const [tabs, setTabs] = useState([]);
  const [resume, setResume] = useState(null);
  const [dataError, setDataError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const [form, setForm] = useState(blankProject);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const [viewing, setViewing] = useState(null);

  const [resumeLink, setResumeLink] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [categoryMode, setCategoryMode] = useState("existing");
  const [newCategory, setNewCategory] = useState("");
  const [draggedId, setDraggedId] = useState(null);

  const categories = useMemo(() => {
    const values = [...projects.map((p) => p.category), "project", "research", "designs"];
    return [...new Set(values.filter(Boolean))];
  }, [projects]);

  const load = async () => {
    setRefreshing(true);
    setDataError("");

    const [p, i, t, r] = await Promise.all([
      supabase
        .from("projects")
        .select("id,legacy_id,title,category,img,description,livelink,repolink,repo_link")
        .order("legacy_id")
        .order("created_at"),
      supabase.from("ashibullah_info").select("id,mongo_id").order("created_at").limit(1),
      supabase
        .from("ashibullah_info_tabs")
        .select("id,info_id,name,slug,content,sort_order")
        .order("sort_order")
        .order("id"),
      supabase.from("resume").select("id,mongo_id,download_link").order("created_at").limit(1),
    ]);

    const e = p.error || i.error || t.error || r.error;

    if (e) {
      setDataError(errText(e));
    } else {
      const ni = i.data?.[0] || null;
      const nr = r.data?.[0] || null;
      setProjects(p.data || []);
      setInfo(ni);
      setTabs((t.data || []).filter((x) => !ni || x.info_id === ni.id));
      setResume(nr);
      setResumeLink(nr?.download_link || "");
    }

    setRefreshing(false);
  };

  useEffect(() => {
    let alive = true;

    const init = async () => {
      const { data } = await supabase.auth.getUser();

      if (!alive) return;

      if (data.user?.app_metadata?.role === "admin") {
        setUser(data.user);
        await load();
      }

      setLoading(false);
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;

      if (u?.app_metadata?.role === "admin") {
        setUser(u);
        load();
      } else if (!u) {
        setUser(null);
      }
    });

    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const login = async (e) => {
    e.preventDefault();
    setBusy(true);
    setLoginError("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setLoginError(errText(error));
    } else if (data.user?.app_metadata?.role !== "admin") {
      await supabase.auth.signOut();
      setLoginError("This account is not authorized for the admin portal.");
    }

    setBusy(false);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const edit = (p) => {
    const category = p.category || "project";
    setEditing(p.id);
    setCategoryMode(categories.includes(category) ? "existing" : "new");
    setNewCategory(categories.includes(category) ? "" : category);
    setForm({
      ...blankProject,
      id: p.id,
      legacy_id: p.legacy_id ?? "",
      title: p.title || "",
      category,
      img: p.img || "",
      description: p.description || "",
      livelink: p.livelink || "",
      repolink: p.repolink || p.repo_link || "",
    });
  };

  const clear = () => {
    setEditing(null);
    setCategoryMode("existing");
    setNewCategory("");
    setForm(blankProject);
  };

  const saveProject = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    const selectedCategory =
      categoryMode === "new" ? newCategory.trim() : form.category;

    if (!selectedCategory) {
      setMessage("Please choose or enter a category.");
      setBusy(false);
      return;
    }

    const legacy =
      Number(form.legacy_id) ||
      Math.max(0, ...projects.map((x) => Number(x.legacy_id) || 0)) + 1;

    const payload = {
      legacy_id: legacy,
      title: form.title.trim(),
      category: selectedCategory,
      img: form.img.trim() || null,
      description: form.description.trim() || null,
      livelink: form.livelink.trim() || null,
      repolink: form.repolink.trim() || null,
      repo_link: form.repolink.trim() || null,
      updated_at: new Date().toISOString(),
    };

    const q = editing
      ? supabase.from("projects").update(payload).eq("id", editing)
      : supabase.from("projects").insert(payload);

    const { error } = await q;

    if (error) {
      setMessage(errText(error));
    } else {
      setMessage(editing ? "Project updated." : "Project created.");
      clear();
      await load();
    }

    setBusy(false);
  };

  const delProject = async (id) => {
    if (!confirm("Delete this project permanently?")) return;

    const { error } = await supabase.from("projects").delete().eq("id", id);
    setMessage(error ? errText(error) : "Project deleted.");

    if (!error) await load();
  };

  const reorderProjects = async (fromId, toId) => {
    if (!fromId || fromId === toId) return;

    const next = [...projects];
    const fromIndex = next.findIndex((p) => p.id === fromId);
    const toIndex = next.findIndex((p) => p.id === toId);

    if (fromIndex < 0 || toIndex < 0) return;

    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);

    const normalized = next.map((p, index) => ({
      ...p,
      legacy_id: index + 1,
    }));

    setProjects(normalized);
    setMessage("Saving your custom order...");

    const results = await Promise.all(
      normalized.map((p) =>
        supabase
          .from("projects")
          .update({ legacy_id: p.legacy_id, updated_at: new Date().toISOString() })
          .eq("id", p.id)
      )
    );

    const error = results.find((r) => r.error)?.error;

    if (error) {
      setMessage(errText(error));
      await load();
    } else {
      setMessage("Custom project order saved.");
    }

    setDraggedId(null);
  };

  const saveTab = async (tab) => {
    const { error } = await supabase
      .from("ashibullah_info_tabs")
      .update({
        name: tab.name.trim(),
        slug: tab.slug.trim(),
        content: tab.content || "",
        sort_order: Number(tab.sort_order) || 0,
      })
      .eq("id", tab.id);

    setInfoMessage(error ? errText(error) : "Tab saved.");
    if (!error) await load();
  };

  const addTab = async () => {
    let current = info;

    if (!current) {
      const r = await supabase.from("ashibullah_info").insert({}).select().single();
      if (r.error) {
        setInfoMessage(errText(r.error));
        return;
      }
      current = r.data;
    }

    const order = Math.max(-1, ...tabs.map((x) => Number(x.sort_order) || 0)) + 1;

    const { error } = await supabase.from("ashibullah_info_tabs").insert({
      info_id: current.id,
      name: "New Tab",
      slug: "new-tab",
      content: "",
      sort_order: order,
    });

    setInfoMessage(error ? errText(error) : "Tab added.");
    if (!error) await load();
  };

  const delTab = async (id) => {
    if (!confirm("Delete this tab permanently?")) return;

    const { error } = await supabase
      .from("ashibullah_info_tabs")
      .delete()
      .eq("id", id);

    setInfoMessage(error ? errText(error) : "Tab deleted.");
    if (!error) await load();
  };

  const saveResume = async (e) => {
    e.preventDefault();
    setBusy(true);

    const q = resume
      ? supabase
          .from("resume")
          .update({
            download_link: resumeLink.trim(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", resume.id)
      : supabase.from("resume").insert({ download_link: resumeLink.trim() });

    const { error } = await q;

    setInfoMessage(error ? errText(error) : "Resume link saved.");
    if (!error) await load();
    setBusy(false);
  };

  const delResume = async () => {
    if (!resume || !confirm("Delete the resume record permanently?")) return;

    const { error } = await supabase.from("resume").delete().eq("id", resume.id);
    setInfoMessage(error ? errText(error) : "Resume deleted.");

    if (!error) await load();
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-[100] grid place-items-center bg-black text-white">
        <div className="admin-loading">
          <div className="mb-3 h-8 w-8 rounded-full border-2 border-white/20 border-t-white animate-spin" />
          <span>Loading admin...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="fixed inset-0 z-[100] grid place-items-center bg-black px-4 text-white">
        <form
          onSubmit={login}
          className="admin-login-card w-full max-w-md rounded-2xl border border-white/10 bg-zinc-950 p-8"
        >
          <p className="text-xs uppercase tracking-[.25em] text-zinc-500">
            Ashib Ullah
          </p>
          <h1 className="mt-2 text-3xl font-semibold">Admin Portal</h1>
          <p className="mb-8 mt-2 text-sm text-zinc-500">
            Email and password only.
          </p>

          <label className="text-sm">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="admin-input mb-4 mt-2"
          />

          <label className="text-sm">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="admin-input mb-4 mt-2"
          />

          {loginError && (
            <p className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {loginError}
            </p>
          )}

          <button
            disabled={busy}
            className="admin-login-button w-full rounded-lg bg-white px-4 py-3 font-medium text-black disabled:opacity-50"
          >
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-black text-white">
      <main className="mx-auto min-h-screen max-w-7xl px-4 py-6 sm:px-6 lg:px-8 admin-page-enter">
        <header className="mb-7 flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[.25em] text-zinc-500">
              Portfolio Site
            </p>
            <h1 className="mt-1 text-3xl font-semibold">Admin Portal</h1>
            <p className="text-sm text-zinc-500">{user.email}</p>
          </div>

          <div className="flex gap-2">
            <button onClick={load} className="admin-btn">
              Refresh
            </button>
            <button onClick={logout} className="admin-btn">
              Sign out
            </button>
          </div>
        </header>

        <nav className="mb-6 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
          {[
            ["projects", "Projects"],
            ["info", "About / Info"],
            ["resume", "Resume"],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setSection(key)}
              className={section === key ? "admin-tab active" : "admin-tab"}
            >
              {label}
            </button>
          ))}
        </nav>

        {dataError && (
          <p className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {dataError}
          </p>
        )}

        {refreshing && (
          <p className="mb-5 text-sm text-zinc-500 animate-pulse">Refreshing...</p>
        )}

        {section === "projects" && (
          <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
            <div className="space-y-3">
              <div className="mb-3 rounded-xl border border-dashed border-white/10 p-3 text-xs text-zinc-500">
                Drag a project up or down to change its order. The order is saved as
                the Legacy ID automatically.
              </div>

              {projects.map((p, index) => (
                <article
                  key={p.id}
                  draggable
                  onDragStart={() => setDraggedId(p.id)}
                  onDragEnd={() => setDraggedId(null)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => reorderProjects(draggedId, p.id)}
                  className={`admin-card rounded-xl border border-white/10 bg-zinc-950 p-4 ${draggedId === p.id ? "admin-dragging" : ""}`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 gap-3">
                      <div className="mt-1 select-none text-zinc-600 cursor-grab active:cursor-grabbing">
                        ⋮⋮
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-zinc-500">
                          #{index + 1} · {p.category}
                        </p>
                        <h2 className="mt-1 font-medium">{p.title}</h2>
                        <p className="mt-1 line-clamp-2 text-sm text-zinc-500">
                          {p.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button onClick={() => setViewing(p)} className="admin-btn">
                        View
                      </button>
                      <button onClick={() => edit(p)} className="admin-btn">
                        Edit
                      </button>
                      <button onClick={() => delProject(p.id)} className="admin-btn danger">
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <form
              onSubmit={saveProject}
              className="admin-card h-fit rounded-xl border border-white/10 bg-zinc-950 p-5"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <h2 className="text-lg font-semibold">
                  {editing ? "Edit project" : "New project"}
                </h2>

                {editing && (
                  <button
                    type="button"
                    onClick={clear}
                    className="text-xs text-zinc-500"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <input
                  required
                  placeholder="Title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="admin-input"
                />

                <div>
                  <p className="mb-2 text-xs uppercase tracking-wider text-zinc-500">
                    Category
                  </p>

                  <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 p-3 text-sm">
                      <input
                        type="radio"
                        name="categoryMode"
                        checked={categoryMode === "existing"}
                        onChange={() => setCategoryMode("existing")}
                      />
                      Existing category
                    </label>

                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 p-3 text-sm">
                      <input
                        type="radio"
                        name="categoryMode"
                        checked={categoryMode === "new"}
                        onChange={() => setCategoryMode("new")}
                      />
                      Add new category
                    </label>
                  </div>

                  {categoryMode === "existing" ? (
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="admin-input"
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      required
                      placeholder="e.g. Work Experience"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="admin-input"
                    />
                  )}
                </div>

                <input
                  placeholder="Legacy ID (optional — drag order is preferred)"
                  type="number"
                  value={form.legacy_id}
                  onChange={(e) => setForm({ ...form, legacy_id: e.target.value })}
                  className="admin-input"
                />

                <input
                  placeholder="Image URL"
                  value={form.img}
                  onChange={(e) => setForm({ ...form, img: e.target.value })}
                  className="admin-input"
                />

                <textarea
                  placeholder="Description"
                  rows="5"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="admin-input resize-y"
                />

                <input
                  placeholder="Live URL"
                  value={form.livelink}
                  onChange={(e) => setForm({ ...form, livelink: e.target.value })}
                  className="admin-input"
                />

                <input
                  placeholder="Repository URL"
                  value={form.repolink}
                  onChange={(e) => setForm({ ...form, repolink: e.target.value })}
                  className="admin-input"
                />

                {message && <p className="text-sm text-zinc-400">{message}</p>}

                <button
                  disabled={busy}
                  className="w-full rounded-lg bg-white px-4 py-3 font-medium text-black disabled:opacity-50"
                >
                  {busy ? "Saving..." : editing ? "Update project" : "Create project"}
                </button>
              </div>
            </form>
          </section>
        )}

        {section === "info" && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">About / Info tabs</h2>
                <p className="text-sm text-zinc-500">
                  Edit skills, education, certification and other tabs.
                </p>
              </div>

              <button onClick={addTab} className="admin-btn">
                Add tab
              </button>
            </div>

            {infoMessage && (
              <p className="mb-4 text-sm text-zinc-400">{infoMessage}</p>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {tabs.map((tab) => (
                <article
                  key={tab.id}
                  className="admin-card rounded-xl border border-white/10 bg-zinc-950 p-5"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      value={tab.name}
                      onChange={(e) =>
                        setTabs(
                          tabs.map((x) =>
                            x.id === tab.id ? { ...x, name: e.target.value } : x
                          )
                        )
                      }
                      className="admin-input"
                    />
                    <input
                      value={tab.slug}
                      onChange={(e) =>
                        setTabs(
                          tabs.map((x) =>
                            x.id === tab.id ? { ...x, slug: e.target.value } : x
                          )
                        )
                      }
                      className="admin-input"
                    />
                  </div>

                  <textarea
                    rows="6"
                    value={tab.content || ""}
                    onChange={(e) =>
                      setTabs(
                        tabs.map((x) =>
                          x.id === tab.id ? { ...x, content: e.target.value } : x
                        )
                      )
                    }
                    className="admin-input mt-3 resize-y"
                  />

                  <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <input
                      type="number"
                      value={tab.sort_order ?? 0}
                      onChange={(e) =>
                        setTabs(
                          tabs.map((x) =>
                            x.id === tab.id
                              ? { ...x, sort_order: e.target.value }
                              : x
                          )
                        )
                      }
                      className="admin-input w-24"
                    />

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => delTab(tab.id)}
                        className="admin-btn danger"
                      >
                        Delete
                      </button>
                      <button onClick={() => saveTab(tab)} className="admin-btn">
                        Save
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {section === "resume" && (
          <section className="admin-card max-w-2xl rounded-xl border border-white/10 bg-zinc-950 p-6">
            <h2 className="text-xl font-semibold">Resume</h2>
            <p className="mb-5 mt-1 text-sm text-zinc-500">
              Manage the public resume download link.
            </p>

            <form onSubmit={saveResume} className="space-y-3">
              <input
                type="url"
                required
                value={resumeLink}
                onChange={(e) => setResumeLink(e.target.value)}
                placeholder="https://..."
                className="admin-input"
              />

              {infoMessage && (
                <p className="text-sm text-zinc-400">{infoMessage}</p>
              )}

              <div className="flex gap-2">
                <button
                  disabled={busy}
                  className="rounded-lg bg-white px-4 py-3 font-medium text-black"
                >
                  {busy ? "Saving..." : "Save link"}
                </button>

                {resume && (
                  <button
                    type="button"
                    onClick={delResume}
                    className="admin-btn danger"
                  >
                    Delete
                  </button>
                )}
              </div>
            </form>
          </section>
        )}

        {viewing && (
          <div
            className="fixed inset-0 z-[120] grid place-items-center bg-black/80 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setViewing(null);
            }}
          >
            <div className="admin-modal max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-zinc-950 p-5 sm:p-7">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-zinc-500">
                    {viewing.category}
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold">{viewing.title}</h2>
                </div>
                <button onClick={() => setViewing(null)} className="admin-btn">
                  Close
                </button>
              </div>

              {viewing.img && (
                <img
                  src={viewing.img}
                  alt={viewing.title}
                  className="mb-5 max-h-80 w-full rounded-xl object-cover"
                />
              )}

              <p className="whitespace-pre-wrap text-sm leading-7 text-zinc-300">
                {viewing.description || "No description added."}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {viewing.livelink && (
                  <a
                    href={viewing.livelink}
                    target="_blank"
                    rel="noreferrer"
                    className="admin-btn"
                  >
                    Open live site ↗
                  </a>
                )}

                {(viewing.repolink || viewing.repo_link) && (
                  <a
                    href={viewing.repolink || viewing.repo_link}
                    target="_blank"
                    rel="noreferrer"
                    className="admin-btn"
                  >
                    Open repository ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
