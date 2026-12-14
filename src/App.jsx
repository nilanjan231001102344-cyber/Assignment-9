import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  RefreshCw,
  AlertTriangle,
  FileText,
  Film,
  Image as ImageIcon,
} from 'lucide-react';
import { fetchBlogs, createBlog, updateBlog, deleteBlog } from './api/blogApi';
import { countWords } from './utils/mediaHelpers';
import BlogFormModal from './components/BlogFormModal';
import BlogViewModal from './components/BlogViewModal';

export default function App() {
  const [blogs, setBlogs] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [viewingBlog, setViewingBlog] = useState(null);

  const loadBlogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchBlogs();
      setBlogs(data);
    } catch (err) {
      const detail = err?.response?.status
        ? `Server responded with status ${err.response.status}.`
        : 'Could not connect to JSON Server (http://localhost:3001/blogs). Start it with "npm run server".';
      setError(detail);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBlogs();
  }, [loadBlogs]);

  const filteredBlogs = useMemo(() => {
    const q = searchKeyword.trim().toLowerCase();
    const list = q
      ? blogs.filter(
          (b) =>
            b.title.toLowerCase().includes(q) ||
            b.content.toLowerCase().includes(q) ||
            b.author.toLowerCase().includes(q) ||
            (b.category || '').toLowerCase().includes(q)
        )
      : blogs;
    return [...list].sort(
      (a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
    );
  }, [blogs, searchKeyword]);

  const handleSaveBlog = async (payload) => {
    setSaving(true);
    setError('');
    try {
      if (editingBlog) {
        const updated = await updateBlog(editingBlog.id, payload);
        setBlogs((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      } else {
        const created = await createBlog(payload);
        setBlogs((prev) => [created, ...prev]);
      }
      setShowForm(false);
      setEditingBlog(null);
    } catch (err) {
      setError(err?.message || 'Failed to save blog post.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBlog = async (id) => {
    setError('');
    try {
      await deleteBlog(id);
      setBlogs((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setError(err?.message || 'Failed to delete blog post.');
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>Blog Studio (CRUD)</h1>
          <p>Create, read, update, and delete rich blog posts powered by Axios &amp; JSON Server</p>
        </div>
        <div className="topbar-actions">
          <button type="button" className="btn btn-outline" onClick={loadBlogs} disabled={loading}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
            Refresh
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditingBlog(null);
              setShowForm(true);
            }}
          >
            <Plus size={16} />
            Add Blog
          </button>
        </div>
      </header>

      <div className="search-bar card">
        <Search size={18} className="search-icon" />
        <input
          type="search"
          className="search-input"
          placeholder="Search blogs by keyword (title, content, author, category)..."
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
        />
        {searchKeyword && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setSearchKeyword('')}
          >
            Clear
          </button>
        )}
      </div>

      {error && (
        <div className="alert-error" role="alert">
          <AlertTriangle size={20} />
          <div style={{ flex: 1 }}>
            <strong>API Request Failed</strong>
            <p>{error}</p>
          </div>
          <button type="button" className="btn btn-outline" onClick={loadBlogs}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="state-box card">
          <div className="spinner" />
          <p>Loading blog posts from REST API...</p>
        </div>
      ) : filteredBlogs.length === 0 ? (
        <div className="state-box card">
          <FileText size={38} color="#94a3b8" />
          <h3>No blogs available</h3>
          <p>
            {searchKeyword
              ? `No blog posts matched "${searchKeyword}".`
              : 'There are no blog posts yet. Click "Add Blog" to publish your first article.'}
          </p>
        </div>
      ) : (
        <div className="blog-grid">
          {filteredBlogs.map((blog) => (
            <article key={blog.id} className="card blog-card">
              {blog.imageUrl && (
                <img src={blog.imageUrl} alt={blog.title} className="blog-thumb" />
              )}
              <div className="blog-card-body">
                <div className="blog-card-top">
                  <span className="badge">{blog.category || 'General'}</span>
                  <div className="media-flags">
                    {blog.imageUrl && (
                      <span title="Includes image">
                        <ImageIcon size={14} />
                      </span>
                    )}
                    {blog.videoUrl && (
                      <span title="Includes video">
                        <Film size={14} />
                      </span>
                    )}
                  </div>
                </div>

                <h2 className="blog-title">{blog.title}</h2>
                <p className="blog-excerpt">
                  {blog.content.length > 160
                    ? `${blog.content.slice(0, 160)}...`
                    : blog.content}
                </p>

                <div className="blog-meta">
                  <span>By {blog.author}</span>
                  <span>{countWords(blog.content)} / 1000 words</span>
                </div>

                <div className="blog-actions">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setViewingBlog(blog)}
                  >
                    <Eye size={15} />
                    View
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setEditingBlog(blog);
                      setShowForm(true);
                    }}
                  >
                    <Edit3 size={15} />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-ghost"
                    onClick={() => handleDeleteBlog(blog.id)}
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {showForm && (
        <BlogFormModal
          initialBlog={editingBlog}
          onSave={handleSaveBlog}
          onClose={() => {
            setShowForm(false);
            setEditingBlog(null);
          }}
          saving={saving}
        />
      )}

      {viewingBlog && (
        <BlogViewModal
          blog={viewingBlog}
          onClose={() => setViewingBlog(null)}
          onEdit={(blog) => {
            setEditingBlog(blog);
            setShowForm(true);
          }}
        />
      )}
    </div>
  );
}
