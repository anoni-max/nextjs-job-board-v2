"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { markdownToHtml } from "@/lib/markdown";


const statusOptions = ["Draft", "In Review", "Scheduled", "Published", "Archived"];

export default function BlogEditor({ id, initialAi = false }: { id?: string; initialAi?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [categories, setCategories] = useState<any[]>([]);
  const [preview, setPreview] = useState(false);

  const [form, setForm] = useState<any>({
    title: "", slug: "", excerpt: "", content: "", categoryId: "", tags: "",
    author: "KaziSpot Editorial", metaTitle: "", metaDescription: "",
    featuredImageAlt: "", featuredImageCaption: "",
  });
  const [featuredFile, setFeaturedFile] = useState<File | null>(null);
  const [featuredUrl, setFeaturedUrl] = useState<string | null>(null);

  // AI generator state
  const [aiOpen, setAiOpen] = useState(false);
  const [ai, setAi] = useState({ topic: "", audience: "", category: "", location: "Worldwide", length: "medium", keywords: "", tone: "professional", extra: "" });
  const [generating, setGenerating] = useState(false);

    useEffect(() => {
    if (initialAi) setAiOpen(true);
  }, [initialAi]);


  async function loadCategories() {
    const r = await fetch("/api/blog/categories");
    if (r.ok) setCategories((await r.json()).categories);
  }

  useEffect(() => {
    loadCategories();
    if (id) {
      fetch(`/api/blog/posts/${id}`).then(async (r) => {
        if (!r.ok) return;
        const { post } = await r.json();
        setForm({
          title: post.title, slug: post.slug, excerpt: post.excerpt || "",
          content: post.content || "", categoryId: post.categoryId || "",
          tags: post.tags.map((t: any) => t.name).join(", "),
          author: post.author, metaTitle: post.metaTitle || "", metaDescription: post.metaDescription || "",
          featuredImageAlt: post.featuredImageAlt || "", featuredImageCaption: post.featuredImageCaption || "",
        });
        if (post.featuredImageData && post.featuredImageMime) {
          setFeaturedUrl(`data:${post.featuredImageMime};base64,${post.featuredImageData}`);
        }
        setLoading(false);
      });
    }
  }, [id]);

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  async function save(extra?: { status?: string; scheduledAt?: string }) {
    setSaving(true); setError(""); setMsg("");
    const tags = form.tags.split(",").map((t: string) => t.trim()).filter(Boolean);
    const payload: any = {
      ...form, tags,
      status: extra?.status || (id ? undefined : "Draft"),
      scheduledAt: extra?.scheduledAt || undefined,
    };
    if (featuredFile) {
      const data = await fileToDataUrl(featuredFile);
      const parts = data.split(",");
      payload.featuredImageData = parts[1];
      payload.featuredImageMime = featuredFile.type;
    }

    const url = id ? `/api/blog/posts/${id}` : "/api/blog/posts";
    const res = await fetch(url, {
      method: id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const j = await res.json();
    setSaving(false);
    if (!res.ok) { setError(j.error || "Save failed"); return; }
    setMsg("Saved ✓");
    setTimeout(() => setMsg(""), 2000);
    if (!id) router.push(`/admin/blog/${j.post.id}`);
  }

  async function publish() {
    if (!id) { await save({ status: "Draft" }); return; }
    await fetch("/api/blog/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "publish" }),
    });
    setMsg("Published ✓");
    setTimeout(() => setMsg(""), 2000);
  }

  async function schedule() {
    const when = prompt("Schedule date/time (YYYY-MM-DDTHH:MM):");
    if (!when) return;
    if (!id) { await save({ status: "Scheduled", scheduledAt: when }); return; }
    await fetch("/api/blog/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "schedule", scheduledAt: when }),
    });
    setMsg("Scheduled ✓"); setTimeout(() => setMsg(""), 2000);
  }

  async function archive() {
    if (!id) return;
    await fetch("/api/blog/publish", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "archive" }),
    });
    setMsg("Archived ✓"); setTimeout(() => setMsg(""), 2000);
  }

  async function generate() {
    setGenerating(true); setError("");
    try {
      const r = await fetch("/api/blog/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ai),
      });
      const j = await r.json();
      if (!r.ok) { setError(j.error || "Generation failed"); return; }
      const d = j.draft;
      const cat = categories.find((c) => c.slug === ai.category?.toLowerCase().replace(/\s+/g, "-") || c.name === ai.category);
      setForm((f: any) => ({
        ...f,
        title: d.title, slug: d.slug, content: d.content, excerpt: d.excerpt,
        metaTitle: d.metaTitle, metaDescription: d.metaDescription,
        tags: (d.tags || []).join(", "),
        categoryId: cat?.id || f.categoryId,
      }));
      setAiOpen(false);
      setMsg("AI draft loaded — edit before publishing.");
      setTimeout(() => setMsg(""), 3000);
    } finally { setGenerating(false); }
  }

  if (loading) return <div className="p-8">Loading…</div>;

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
        <Link href="/admin/blog" className="text-sm text-gray-500 hover:underline">← All articles</Link>
        <div className="flex gap-2">
          <button onClick={() => setAiOpen(true)} className="rounded-lg bg-violet-600 px-3 py-2 text-white text-sm font-medium">✨ AI Generate</button>
          <button onClick={() => setPreview(!preview)} className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium">{preview ? "Edit" : "Preview"}</button>
          <button onClick={save} disabled={saving} className="rounded-lg bg-emerald-600 px-4 py-2 text-white text-sm font-medium disabled:opacity-50">
            {saving ? "Saving…" : "Save Draft"}
          </button>
          {id && <button onClick={publish} className="rounded-lg bg-blue-600 px-4 py-2 text-white text-sm font-medium">Publish</button>}
          {id && <button onClick={schedule} className="rounded-lg bg-blue-100 px-4 py-2 text-blue-700 text-sm font-medium">Schedule</button>}
          {id && <button onClick={archive} className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium">Archive</button>}
        </div>
      </div>

      {msg && <p className="mb-3 text-emerald-600 text-sm">{msg}</p>}
      {error && <p className="mb-3 text-red-600 text-sm">{error}</p>}

      <div className="grid lg:grid-cols-[1fr_300px] gap-6">
        {/* Main */}
        <div className="space-y-4">
          <input className="w-full text-2xl font-bold border-0 border-b border-gray-200 px-2 py-2 outline-none" placeholder="Article title"
            value={form.title} onChange={(e) => set("title", e.target.value)} onBlur={() => { if (!form.slug) set("slug", form.title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-")); }} />

          {preview ? (
            <div className="prose-none rounded-xl border border-gray-200 p-6 min-h-[400px]"
              dangerouslySetInnerHTML={{ __html: markdownToHtml(form.content || "") }} />
          ) : (
            <div>
              <Toolbar onInsert={(md) => set("content", ((form.content || "") + md))} />
              <textarea className="w-full mt-2 rounded-lg border border-gray-200 p-4 font-mono text-sm min-h-[420px] outline-none"
                placeholder={"# Write with Markdown…\n\nUse ## headings, - lists, *italics*, **bold**, [links](https://…) and ![alt](image-url)."}
                value={form.content} onChange={(e) => set("content", e.target.value)} />
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-500">Slug</label>
            <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" value={form.slug} onChange={(e) => set("slug", e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500">Category</label>
            <select className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
              <option value="">— None —</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500">Tags (comma separated)</label>
            <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="cv, interview, remote" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500">Author</label>
            <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" value={form.author} onChange={(e) => set("author", e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500">Excerpt</label>
            <textarea className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" rows={3} value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
          </div>

          <div className="pt-2 border-t">
            <p className="text-xs font-bold text-gray-500 mb-2">Featured image</p>
            {featuredUrl && <img src={featuredUrl} alt="" className="rounded-lg mb-2 max-h-40 mx-auto" />}
            <input type="file" accept="image/*" onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (f.size > 2 * 1024 * 1024) { setError("Image too large (max 2 MB)"); return; }
              setFeaturedFile(f);
              const reader = new FileReader();
              reader.onload = () => setFeaturedUrl(String(reader.result as string));
              reader.readAsDataURL(f);
            }} className="w-full text-xs" />
            <input className="w-full mt-2 rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Alt text" value={form.featuredImageAlt} onChange={(e) => set("featuredImageAlt", e.target.value)} />
            <input className="w-full mt-2 rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Caption" value={form.featuredImageCaption} onChange={(e) => set("featuredImageCaption", e.target.value)} />
          </div>

          <div className="pt-2 border-t">
            <p className="text-xs font-bold text-gray-500 mb-2">SEO</p>
            <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Meta title" value={form.metaTitle} onChange={(e) => set("metaTitle", e.target.value)} />
            <textarea className="w-full mt-2 rounded-lg border border-gray-300 px-3 py-2 text-sm" rows={3} placeholder="Meta description (max ~155 chars)" value={form.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} />
          </div>
        </div>
      </div>

      {aiOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-3 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold">AI Article Generator</h2>
            <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Topic *" value={ai.topic} onChange={(e) => setAi({ ...ai, topic: e.target.value })} />
            <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Target audience" value={ai.audience} onChange={(e) => setAi({ ...ai, audience: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm" value={ai.category} onChange={(e) => setAi({ ...ai, category: e.target.value })}>
                <option value="">Category</option>
                {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm" value={ai.length} onChange={(e) => setAi({ ...ai, length: e.target.value })}>
                <option value="short">Short</option>
                <option value="medium">Medium</option>
                <option value="long">Long</option>
              </select>
            </div>
            <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Target location (e.g. Kenya, Worldwide)" value={ai.location} onChange={(e) => setAi({ ...ai, location: e.target.value })} />
            <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Target keywords" value={ai.keywords} onChange={(e) => setAi({ ...ai, keywords: e.target.value })} />
            <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Tone (e.g. professional, friendly)" value={ai.tone} onChange={(e) => setAi({ ...ai, tone: e.target.value })} />
            <textarea className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" rows={3} placeholder="Additional instructions" value={ai.extra} onChange={(e) => setAi({ ...ai, extra: e.target.value })} />
            <div className="flex gap-2 pt-2">
              <button onClick={generate} disabled={generating || !ai.topic} className="flex-1 rounded-lg bg-violet-600 px-4 py-2.5 text-white font-medium disabled:opacity-50">
                {generating ? "Generating…" : "Generate draft"}
              </button>
              <button onClick={() => setAiOpen(false)} className="rounded-lg bg-gray-100 px-4 py-2.5 font-medium">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function Toolbar({ onInsert }: { onInsert: (s: string) => void }) {
  const items: [string, string][] = [
    ["H2", "\n## Heading\n"],
    ["H3", "\n### Subheading\n"],
    ["B", "**bold**"],
    ["I", "*italic*"],
    ["•", "\n- Item"],
    ["1.", "\n1. Item"],
    ["Link", "[text](https://…)"],
    ["Img", "![alt](https://…)"],
    ["Quote", "\n> Quote\n"],
    ["---", "\n---\n"],
  ];
  return (
    <div className="flex flex-wrap gap-1">
      {items.map(([label, s]) => (
        <button key={label} onClick={() => onInsert(s)} className="rounded border border-gray-200 px-2 py-1 text-xs font-medium hover:bg-gray-50">{label}</button>
      ))}
    </div>
  );
}

async function fileToDataUrl(f: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(f);
  });
}
