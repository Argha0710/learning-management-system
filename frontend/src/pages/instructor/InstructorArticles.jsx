import React, { useContext, useState, useEffect } from "react";
import { AppContext } from "../../context/AppContext";
import { FileText, Plus, Trash2, Send } from "lucide-react";

const CATEGORIES = ["Backend", "Frontend", "Database", "DevOps", "Security", "AI/ML", "Career", "Architecture"];

export const InstructorArticles = () => {
  const { articles, fetchArticles, createArticle, deleteArticle, showNotification } = useContext(AppContext);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", excerpt: "", category: "Backend", tags: "", readTime: 5 });

  useEffect(() => { fetchArticles(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      showNotification("Title and content are required", "warning");
      return;
    }
    setLoading(true);
    const article = await createArticle({
      ...form,
      tags: form.tags ? form.tags.split(",").map(t => t.trim()).filter(Boolean) : []
    });
    setLoading(false);
    if (article) {
      setForm({ title: "", content: "", excerpt: "", category: "Backend", tags: "", readTime: 5 });
      setShowForm(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this article permanently?")) {
      await deleteArticle(id);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ fontSize: "2rem", fontFamily: "var(--font-title)" }}>My Articles</h2>
          <p style={{ color: "var(--text-muted)" }}>Create and manage technical articles for students.</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
          <Plus size={14} /> {showForm ? "Cancel" : "New Article"}
        </button>
      </div>

      {showForm && (
        <div className="glass-panel" style={{ padding: "2rem" }}>
          <h3 style={{ fontSize: "1.2rem", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "8px" }}>
            <FileText size={18} /> Create New Article
          </h3>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input type="text" className="form-control" placeholder="e.g. Understanding React Server Components" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Content</label>
              <textarea className="form-control" rows={10} placeholder="Write your article content here..." value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} required style={{ resize: "vertical" }} />
            </div>
            <div className="form-group">
              <label className="form-label">Excerpt (optional, shown in card preview)</label>
              <textarea className="form-control" rows={2} placeholder="Brief summary..." value={form.excerpt} onChange={e => setForm({ ...form, excerpt: e.target.value })} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-control" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tags (comma separated)</label>
                <input type="text" className="form-control" placeholder="react, hooks, frontend" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Read Time (min)</label>
                <input type="number" className="form-control" min={1} value={form.readTime} onChange={e => setForm({ ...form, readTime: parseInt(e.target.value) || 5 })} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-end" }} disabled={loading}>
              <Send size={14} /> {loading ? "Publishing..." : "Publish Article"}
            </button>
          </form>
        </div>
      )}

      {articles.length === 0 && !showForm ? (
        <div className="glass-panel" style={{ padding: "4rem", textAlign: "center", display: "flex", flexDirection: "column", gap: "1.5rem", alignItems: "center" }}>
          <FileText size={48} style={{ color: "var(--primary)" }} />
          <h3>No Articles Yet</h3>
          <p style={{ color: "var(--text-muted)", maxWidth: "400px" }}>Start writing articles to share knowledge with your students.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {articles.map(article => (
            <div key={article._id} className="glass-panel" style={{ padding: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "6px" }}>
                  <span style={{ fontSize: "0.7rem", color: "var(--primary)", fontWeight: 700, textTransform: "uppercase", background: "var(--primary-light)", padding: "2px 8px", borderRadius: "10px" }}>{article.category}</span>
                  <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{article.readTime} min read</span>
                  <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{article.views} views</span>
                </div>
                <h3 style={{ fontSize: "1.05rem", fontFamily: "var(--font-title)", margin: 0 }}>{article.title}</h3>
                <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", margin: "4px 0 0" }}>{article.excerpt || article.content.substring(0, 120)}...</p>
              </div>
              <button className="btn btn-sm" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)", marginLeft: "1rem" }} onClick={() => handleDelete(article._id)} title="Delete article">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default InstructorArticles;
