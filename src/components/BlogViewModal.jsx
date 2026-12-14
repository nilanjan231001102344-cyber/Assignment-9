import { X, Calendar, User, Tag } from 'lucide-react';
import { countWords, getYouTubeEmbedUrl } from '../utils/mediaHelpers';

export default function BlogViewModal({ blog, onClose, onEdit }) {
  if (!blog) return null;
  const ytEmbed = getYouTubeEmbedUrl(blog.videoUrl);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card modal-wide">
        <div className="modal-header">
          <div>
            <span className="badge">{blog.category || 'General'}</span>
            <h2 style={{ marginTop: 6 }}>{blog.title}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="meta-bar">
            <span>
              <User size={15} /> {blog.author}
            </span>
            <span>
              <Calendar size={15} /> {new Date(blog.updatedAt || blog.createdAt).toLocaleDateString()}
            </span>
            <span>
              <Tag size={15} /> {countWords(blog.content)} words
            </span>
          </div>

          {blog.imageUrl && (
            <div className="media-block">
              <img src={blog.imageUrl} alt={blog.title} className="view-image" />
            </div>
          )}

          <div className="blog-full-content">
            {blog.content.split('\n').map((para, index) =>
              para.trim() ? <p key={index}>{para}</p> : <br key={index} />
            )}
          </div>

          {blog.videoUrl && (
            <div className="media-block">
              {ytEmbed ? (
                <iframe
                  className="video-embed"
                  src={ytEmbed}
                  title={blog.title}
                  allowFullScreen
                />
              ) : (
                <video className="video-player" controls src={blog.videoUrl}>
                  Your browser does not support embedded video playback.
                </video>
              )}
            </div>
          )}

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClose();
                onEdit(blog);
              }}
            >
              Edit Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
