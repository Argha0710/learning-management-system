import React, { useState } from "react";
import { toast } from "react-toastify";
import { PlayCircle, FileText, Trash2 } from "lucide-react";
import { useCourseEditor } from "../../context/CourseEditorContext";
import { deleteLesson } from "../../services/instructorApi";
import { DELETE_LESSON } from "../../reducers/courseActions";
import Button from "../../ui/Button";

export const LessonCard = ({ lesson, moduleId }) => {
  const { dispatch } = useCourseEditor();
  const [loading, setLoading] = useState(false);
  const { _id, title, type, content } = lesson;

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete the lesson "${title}"?`)) {
      setLoading(true);
      try {
        const response = await deleteLesson(_id);
        if (response.success) {
          dispatch({
            type: DELETE_LESSON,
            payload: { moduleId, lessonId: _id },
          });
          toast.success("Lesson deleted successfully!");
        } else {
          toast.error(response.message || "Failed to delete lesson");
        }
      } catch (error) {
        console.error(error);
        toast.error(error.response?.data?.message || "Error deleting lesson");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="flex items-center justify-between p-3 border border-slate-100 dark:border-slate-800/60 rounded-lg bg-slate-50/50 dark:bg-slate-900/40 hover:border-orange-200 transition-colors text-left">
      <div className="flex items-center gap-3 overflow-hidden">
        {type === "video" ? (
          <PlayCircle className="w-5 h-5 text-orange-600 shrink-0" />
        ) : (
          <FileText className="w-5 h-5 text-amber-500 shrink-0" />
        )}
        <div className="overflow-hidden">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
            {title}
          </p>
          <span className="text-[10px] uppercase font-bold text-slate-400">
            {type}
          </span>
        </div>
      </div>

      <Button
        variant="danger"
        onClick={handleDelete}
        disabled={loading}
        className="p-1.5 text-xs shrink-0"
        title="Delete Lesson"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </Button>
    </div>
  );
};
export default LessonCard;
