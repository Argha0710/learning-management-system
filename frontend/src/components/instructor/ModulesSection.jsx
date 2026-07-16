import React, { useState } from "react";
import { toast } from "react-toastify";
import { Plus, FolderPlus } from "lucide-react";
import { useCourseEditor } from "../../context/CourseEditorContext";
import { createModule } from "../../services/instructorApi";
import { ADD_MODULE } from "../../reducers/courseActions";
import ModuleCard from "./ModuleCard";
import ModuleForm from "./ModuleForm";
import Button from "../../ui/Button";

export const ModulesSection = () => {
  const { course, dispatch } = useCourseEditor();
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!course) return null;

  const handleCreateModule = async (title) => {
    setLoading(true);
    try {
      const response = await createModule(course._id, title);
      if (response.success) {
        dispatch({
          type: ADD_MODULE,
          payload: response.module,
        });
        toast.success("Module created successfully!");
        setShowAddForm(false);
      } else {
        toast.error(response.message || "Failed to create module");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Error creating module");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 text-left">
      <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
          Course Curriculum
        </h2>

        {!showAddForm && (
          <Button
            onClick={() => setShowAddForm(true)}
            className="py-1.5 px-3 text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Module</span>
          </Button>
        )}
      </div>

      {showAddForm && (
        <div className="p-4 border border-orange-100 dark:border-orange-950/20 bg-orange-50/10 dark:bg-orange-950/5 rounded-xl">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-1.5">
            <FolderPlus className="w-4 h-4 text-orange-600" />
            <span>Create New Module Section</span>
          </h3>
          <ModuleForm
            onSubmit={handleCreateModule}
            onCancel={() => setShowAddForm(false)}
            loading={loading}
            submitLabel="Create Module"
          />
        </div>
      )}

      {course.modules && course.modules.length > 0 ? (
        <div className="flex flex-col gap-4">
          {course.modules.map((module) => (
            <ModuleCard key={module._id} module={module} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-900/10">
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            No modules created for this course yet.
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Click "Add Module" to start structuring your course syllabus.
          </p>
        </div>
      )}
    </div>
  );
};
export default ModulesSection;
