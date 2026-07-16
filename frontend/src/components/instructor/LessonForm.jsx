import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useCourseEditor } from "../../context/CourseEditorContext";
import { createLesson } from "../../services/instructorApi";
import { ADD_LESSON } from "../../reducers/courseActions";
import Input from "../../ui/Input";
import FileUpload from "../../ui/FileUpload";
import Button from "../../ui/Button";

export const LessonForm = ({ moduleId, onClose }) => {
  const { dispatch } = useCourseEditor();
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [fileError, setFileError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: "",
      type: "video",
    },
  });

  const selectedType = watch("type");
  const [videoFile, setVideoFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);

  const handleFormSubmit = async (data) => {
    setFileError("");
    const file = selectedType === "video" ? videoFile : pdfFile;

    if (!file) {
      setFileError(`Please upload a ${selectedType.toUpperCase()} file.`);
      return;
    }

    setLoading(true);
    setUploadProgress(0);

    try {
      const lessonData = {
        title: data.title,
        type: data.type,
        video: data.type === "video" ? videoFile : null,
        pdf: data.type === "pdf" ? pdfFile : null,
      };

      const response = await createLesson(
        moduleId,
        lessonData,
        (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        }
      );

      if (response.success) {
        dispatch({
          type: ADD_LESSON,
          payload: {
            moduleId,
            lesson: response.lesson,
          },
        });
        toast.success("Lesson uploaded successfully!");
        reset();
        setVideoFile(null);
        setPdfFile(null);
        onClose();
      } else {
        toast.error(response.message || "Failed to upload lesson");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Error uploading lesson");
    } finally {
      setLoading(false);
      setUploadProgress(null);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-4 text-left border-t border-slate-200 dark:border-slate-800 pt-4 mt-3">
      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
        New Lesson Details
      </h4>

      <Input
        label="Lesson Title"
        placeholder="e.g. 1.1 Getting Started with React"
        error={errors.title}
        {...register("title", { required: "Lesson title is required" })}
      />

      <div className="flex flex-col gap-1 w-full text-left">
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Lesson Type
        </label>
        <select
          {...register("type")}
          className="px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 outline-none focus:border-orange-500"
        >
          <option value="video">Video Lecture</option>
          <option value="pdf">PDF Resource</option>
        </select>
      </div>

      {selectedType === "video" ? (
        <FileUpload
          label="Upload Video"
          accept="video/*"
          value={videoFile}
          onChange={(file) => {
            setVideoFile(file);
            setFileError("");
          }}
          onClear={() => setVideoFile(null)}
          progress={uploadProgress}
          error={fileError}
        />
      ) : (
        <FileUpload
          label="Upload PDF"
          accept=".pdf"
          value={pdfFile}
          onChange={(file) => {
            setPdfFile(file);
            setFileError("");
          }}
          onClear={() => setPdfFile(null)}
          progress={uploadProgress}
          error={fileError}
        />
      )}

      <div className="flex gap-2 justify-end mt-2">
        <Button variant="secondary" onClick={onClose} disabled={loading} className="py-1.5 text-xs">
          Cancel
        </Button>
        <Button type="submit" loading={loading} className="py-1.5 text-xs">
          Upload Lesson
        </Button>
      </div>
    </form>
  );
};
export default LessonForm;
