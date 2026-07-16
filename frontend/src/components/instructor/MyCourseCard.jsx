import React, { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Edit, Trash2, Eye, EyeOff } from "lucide-react";
import { toast } from "react-toastify";
import Button from "../../ui/Button";
import { toggleCoursePublished } from "../../services/instructorApi";

export const MyCourseCard = ({ course, onDelete }) => {
  const { _id, title, amount, thumbnail, modules = [], isPublished } = course;
  const [published, setPublished] = useState(!!isPublished);
  const [toggling, setToggling] = useState(false);

  const handleTogglePublish = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setToggling(true);
    try {
      const result = await toggleCoursePublished(_id);
      if (result.success) {
        setPublished(result.isPublished);
        toast.success(result.message);
      }
    } catch (err) {
      toast.error("Failed to toggle publish status");
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="glass-panel overflow-hidden flex flex-col justify-between text-left h-full group" style={{ border: '1px solid var(--border-color)' }}>
      {/* Course Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
        {thumbnail?.url ? (
          <img
            src={thumbnail.url}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>
            No Thumbnail
          </div>
        )}
        <div style={{ position: 'absolute', top: '8px', right: '8px', background: 'var(--primary)', color: '#fff', fontSize: '0.75rem', fontWeight: 700, padding: '4px 8px', borderRadius: '6px' }}>
          ${amount}
        </div>
        <button
          onClick={handleTogglePublish}
          disabled={toggling}
          title={published ? "Unpublish" : "Publish"}
          style={{
            position: 'absolute',
            top: '8px',
            left: '8px',
            background: published ? 'rgba(16,185,129,0.9)' : 'rgba(100,116,139,0.9)',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.7rem',
            fontWeight: 700
          }}
        >
          {published ? <Eye size={12} /> : <EyeOff size={12} />}
          {published ? 'Live' : 'Draft'}
        </button>
      </div>

      {/* Card Info */}
      <div className="p-4 flex-1 flex flex-col gap-2">
        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {title}
        </h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {course.description}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 'auto' }}>
          <BookOpen size={14} style={{ color: 'var(--primary)' }} />
          <span>{modules.length} {modules.length === 1 ? "Module" : "Modules"}</span>
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-4 pt-0 flex gap-2">
        <Link to={`/instructor/my-courses/${_id}`} className="flex-1">
          <button className="btn btn-secondary" style={{ width: '100%', padding: '6px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
            <Edit size={14} />
            Edit Course
          </button>
        </Link>
        {onDelete && (
          <button
            className="btn btn-secondary"
            onClick={() => onDelete(_id)}
            style={{ padding: '6px 10px', fontSize: '0.8rem', color: 'var(--danger)', flexShrink: 0 }}
            title="Delete Course"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
};
export default MyCourseCard;
