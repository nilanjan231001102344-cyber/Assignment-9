import { useState } from 'react';
import { X } from 'lucide-react';
import { countWords, MAX_WORD_COUNT } from '../utils/mediaHelpers';

export default function BlogFormModal({ initialBlog, onSave, onClose, saving }) {
  const [title, setTitle] = useState(initialBlog?.title || '');
  const [author, setAuthor] = useState(initialBlog?.author || '');
  const [category, setCategory] = useState(initialBlog?.category || 'General');
  const [content, setContent] = useState(initialBlog?.content || '');
  const [imageUrl, setImageUrl] = useState(initialBlog?.imageUrl || '');
  const [videoUrl, setVideoUrl] = useState(initialBlog?.videoUrl || '');
  const [error, setError] = useState('');

  const words = countWords(content);
  const overLimit = words > MAX_WORD_COUNT;

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Blog title is required.');
      return;
    }
    if (!author.trim()) {
      setError('Author name is required.');
      return;
    }
    if (!content.trim()) {
      setError('Blog content cannot be empty.');
      return;
    }
    if (overLimit) {
      setError(`Content exceeds the maximum limit of ${MAX_WORD_COUNT} words.`);
      return;
    }

    setError('');
    const now = new Date().toISOString();
    await onSave({
      ...initialBlog,
      title: title.trim(),
      author: author.trim(),
      category: category.trim() || 'General',
      content: content.trim(),
      imageUrl: imageUrl.trim(),
      videoUrl: videoUrl.trim(),
      createdAt: initialBlog?.createdAt || now,
      updatedAt: now,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <h2>{initialBlog ? 'Edit Blog Post' : 'Create New Blog Post'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="blog-title">Title *</label>
              <input
                id="blog-title"
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a clear, descriptive title"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="blog-author">Author *</label>
                <input
                  id="blog-author"
                  className="input"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Author name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="blog-category">Category</label>
                <input
                  id="blog-category"
                  className="input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g., React, Tutorial"
                />
              </div>
            </div>

            <div className="form-group">
              <div className="label-row">
                <label htmlFor="blog-content">Content (Text, max {MAX_WORD_COUNT} words) *</label>
                <span className={`word-counter ${overLimit ? 'over' : ''}`}>
                  {words} / {MAX_WORD_COUNT} words
                </span>
              </div>
              <textarea
                id="blog-content"
                className={`textarea ${overLimit ? 'input-error' : ''}`}
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your blog article here (up to 1000 words)..."
              />
            </div>

            <div className="form-group">
              <label htmlFor="blog-image">Image URL (or upload image file)</label>
              <div className="media-input-row">
                <input
                  id="blog-image"
                  className="input"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                />
                <label className="btn btn-outline file-upload-btn">
                  Upload
                  <input type="file" accept="image/*" hidden onChange={handleImageFile} />
                </label>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="blog-video">Video URL (YouTube link or direct .mp4/.webm)</label>
              <input
                id="blog-video"
                className="input"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or https://.../video.mp4"
              />
            </div>
          </div>

          {error && <p className="error-text">{error}</p>}

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving || overLimit}
            >
              {saving ? 'Saving...' : initialBlog ? 'Update Blog' : 'Publish Blog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
