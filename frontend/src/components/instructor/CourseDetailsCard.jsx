import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Edit, Trash2, DollarSign, BookOpen } from "lucide-react";
import { useCourseEditor } from "../../context/CourseEditorContext";
import { updateCourse, deleteCourse } from "../../services/instructorApi";
import { UPDATE_COURSE } from "../../reducers/courseActions";
import CourseForm from "./CourseForm";
import Button from "../../ui/Button";

export const CourseDetailsCard = () => {
  const { course, dispatch } = useCourseEditor();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const navigate = useNavigate();

  if (!course) return null;

  const handleUpdate = async (formData) => {
    setLoading(true);
    setUploadProgress(0);
    try {
      const response = await updateCourse(
        course._id,
        formData,
        (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        }
      );

      if (response.success) {
        dispatch({
          type: UPDATE_COURSE,
          payload: response.course,
        });
        toast.success("Course details updated successfully!");
        setIsEditing(false);
      } else {
        toast.error(response.message || "Failed to update course details");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Error updating course");
    } finally {
      setLoading(false);
      setUploadProgress(null);
    }
  };

  const handleDelete = async () => {
    if (
      window.confirm(
        "Are you absolutely sure you want to delete this course and all its modules/lessons? This cannot be undone."
      )
    ) {
      setLoading(true);
      try {
        const response = await deleteCourse(course._id);
        if (response.success) {
          toast.success("Course deleted successfully!");
          navigate("/instructor/my-courses");
        } else {
          toast.error(response.message || "Failed to delete course");
        }
      } catch (error) {
        console.error(error);
        toast.error(error.response?.data?.message || "Error deleting course");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="glass-panel p-6 text-left border border-slate-200 dark:border-slate-800">
      {isEditing ? (
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
            Edit Course Details
          </h3>
          <CourseForm
            initialData={course}
            onSubmit={handleUpdate}
            loading={loading}
            uploadProgress={uploadProgress}
            submitLabel="Save Changes"
            onCancel={() => setIsEditing(false)}
          />
        </div>
      ) : (
        <div className="flex flex-col md:flex-row gap-6">
          {/* Course Thumbnail */}
          <div className="w-full md:w-80 shrink-0 aspect-video rounded-xl bg-slate-100 dark:bg-slate-900 overflow-hidden relative border border-slate-200 dark:border-slate-800/80">
            {course.thumbnail?.url ? (
              <img
                src={course.thumbnail.url}
                alt={course.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 font-semibold text-sm">
                No Thumbnail Uploaded
              </div>
            )}
            <div className="absolute top-3 right-3 bg-orange-600 text-white font-extrabold px-3 py-1 rounded-lg shadow-md flex items-center text-sm">
              <DollarSign className="w-4 h-4" />
              <span>{course.amount}</span>
            </div>
          </div>

          {/* Details Content */}
          <div className="flex-1 flex flex-col justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {course.title}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 whitespace-pre-wrap leading-relaxed">
                {course.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 items-center mt-4">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 mr-auto">
                <BookOpen className="w-4 h-4 text-orange-600" />
                <span>
                  {course.modules?.length || 0}{" "}
                  {course.modules?.length === 1 ? "Module" : "Modules"}
                </span>
              </div>

              <Button
                variant="outline"
                onClick={() => setIsEditing(true)}
                disabled={loading}
                className="py-1.5 px-3 text-xs"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Edit Details</span>
              </Button>

              <Button
                variant="danger"
                onClick={handleDelete}
                disabled={loading}
                className="py-1.5 px-3 text-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Course</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default CourseDetailsCard;
