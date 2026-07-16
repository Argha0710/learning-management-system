import React, { useState } from "react";
import { toast } from "react-toastify";
import { Edit2, Trash2, Plus, Minus, Layers } from "lucide-react";
import { useCourseEditor } from "../../context/CourseEditorContext";
import { updateModule, deleteModule } from "../../services/instructorApi";
import { UPDATE_MODULE, DELETE_MODULE } from "../../reducers/courseActions";
import LessonCard from "./LessonCard";
import LessonForm from "./LessonForm";
import ModuleForm from "./ModuleForm";
import Button from "../../ui/Button";

export const ModuleCard = ({ module }) => {
  const { dispatch } = useCourseEditor();
  const [isEditing, setIsEditing] = useState(false);
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleEdit = async (newTitle) => {
    setLoading(true);
    try {
      const response = await updateModule(module._id, newTitle);
      if (response.success) {
        dispatch({
          type: UPDATE_MODULE,
          payload: response.module,
        });
        toast.success("Module updated successfully!");
        setIsEditing(false);
      } else {
        toast.error(response.message || "Failed to update module");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Error updating module");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (
      window.confirm(
        `Are you sure you want to delete module "${module.title}" and all its lessons?`
      )
    ) {
      setLoading(true);
      try {
        const response = await deleteModule(module._id);
        if (response.success) {
          dispatch({
            type: DELETE_MODULE,
            payload: module._id,
          });
          toast.success("Module deleted successfully!");
        } else {
          toast.error(response.message || "Failed to delete module");
        }
      } catch (error) {
        console.error(error);
        toast.error(error.response?.data?.message || "Error deleting module");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="glass-panel p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left">
      {isEditing ? (
        <div className="mb-2">
          <ModuleForm
            initialValue={module.title}
            onSubmit={handleEdit}
            onCancel={() => setIsEditing(false)}
            loading={loading}
            submitLabel="Update Title"
          />
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2 overflow-hidden">
            <Layers className="w-5 h-5 text-orange-600 shrink-0" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
              {module.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              onClick={() => setIsEditing(true)}
              disabled={loading}
              className="p-1.5 text-xs border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400 hover:text-orange-600"
              title="Edit Module Title"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              disabled={loading}
              className="p-1.5 text-xs"
              title="Delete Module"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}

      {/* Lessons List */}
      <div className="flex flex-col gap-2 pl-2">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
          Lessons ({module.lessons?.length || 0})
        </h4>

        {module.lessons && module.lessons.length > 0 ? (
          <div className="flex flex-col gap-2">
            {module.lessons.map((lesson) => (
              <LessonCard
                key={lesson._id}
                lesson={lesson}
                moduleId={module._id}
              />
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">
            No lessons added to this module yet.
          </p>
        )}

        {/* Add Lesson Section */}
        {showAddLesson ? (
          <LessonForm
            moduleId={module._id}
            onClose={() => setShowAddLesson(false)}
          />
        ) : (
          <button
            onClick={() => setShowAddLesson(true)}
            className="flex items-center gap-1.5 text-xs font-semibold text-orange-600 hover:text-orange-700 transition-colors w-fit mt-3"
          >
            <Plus className="w-4 h-4" />
            <span>Create Lesson</span>
          </button>
        )}
      </div>
    </div>
  );
};
export default ModuleCard;
