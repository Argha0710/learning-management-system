import React from "react";
import { Link } from "react-router-dom";
import { BookOpen, Edit, Trash2 } from "lucide-react";
import Button from "../../ui/Button";

export const MyCourseCard = ({ course, onDelete }) => {
  const { _id, title, amount, thumbnail, modules = [] } = course;

  return (
    <div className="glass-panel overflow-hidden flex flex-col justify-between text-left h-full group border border-slate-200 dark:border-slate-800 hover:border-orange-500 transition-all duration-300">
      {/* Course Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        {thumbnail?.url ? (
          <img
            src={thumbnail.url}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm font-semibold">
            No Thumbnail
          </div>
        )}
        <div className="absolute top-2 right-2 bg-orange-600 text-white text-xs font-bold px-2 py-1 rounded shadow-md">
          ${amount}
        </div>
      </div>

      {/* Card Info */}
      <div className="p-4 flex-1 flex flex-col gap-2">
        <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug">
          {title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
          {course.description}
        </p>

        <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-auto">
          <BookOpen className="w-4 h-4 text-orange-600" />
          <span>{modules.length} {modules.length === 1 ? "Module" : "Modules"}</span>
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-4 pt-0 flex gap-2">
        <Link to={`/instructor/my-courses/${_id}`} className="flex-1">
          <Button variant="outline" className="w-full py-1.5 text-xs">
            <Edit className="w-3.5 h-3.5" />
            <span>Edit Course</span>
          </Button>
        </Link>
        {onDelete && (
          <Button
            variant="danger"
            onClick={() => onDelete(_id)}
            className="py-1.5 text-xs shrink-0"
            title="Delete Course"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        )}
      </div>
    </div>
  );
};
export default MyCourseCard;
