import React, { useState } from "react";
import { useForm } from "react-hook-form";
import Input from "../../ui/Input";
import TextArea from "../../ui/TextArea";
import FileUpload from "../../ui/FileUpload";
import Button from "../../ui/Button";

export const CourseForm = ({
  initialData = null,
  onSubmit,
  loading = false,
  uploadProgress = null,
  submitLabel = "Save Course",
  onCancel,
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: initialData?.title || "",
      description: initialData?.description || "",
      amount: initialData?.amount || "",
    },
  });

  const [thumbnailFile, setThumbnailFile] = useState(null);
  const currentThumbnail = initialData?.thumbnail?.url || null;

  const handleFormSubmit = (data) => {
    onSubmit({
      ...data,
      thumbnail: thumbnailFile,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-4 text-left">
      <Input
        label="Course Title"
        placeholder="e.g. Master React Hooks and Context"
        error={errors.title}
        {...register("title", { required: "Course title is required" })}
      />

      <TextArea
        label="Course Description"
        placeholder="Summarize course content and learning goals..."
        error={errors.description}
        {...register("description", { required: "Description is required" })}
      />

      <Input
        label="Price / Amount ($)"
        type="number"
        step="0.01"
        placeholder="e.g. 49.99"
        error={errors.amount}
        {...register("amount", {
          required: "Price is required",
          min: { value: 0, message: "Price must be positive" },
        })}
      />

      {/* Thumbnail Upload */}
      <div>
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1">
          Course Thumbnail
        </span>
        {currentThumbnail && !thumbnailFile && (
          <div className="relative w-40 aspect-video rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 mb-2">
            <img src={currentThumbnail} alt="Thumbnail preview" className="w-full h-full object-cover" />
          </div>
        )}
        <FileUpload
          accept="image/*"
          value={thumbnailFile}
          onChange={(file) => setThumbnailFile(file)}
          onClear={() => setThumbnailFile(null)}
          progress={uploadProgress}
        />
      </div>

      <div className="flex gap-3 justify-end mt-4">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={loading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
};
export default CourseForm;
