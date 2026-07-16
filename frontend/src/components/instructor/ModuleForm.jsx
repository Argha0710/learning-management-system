import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import Input from "../../ui/Input";
import Button from "../../ui/Button";

export const ModuleForm = ({
  initialValue = "",
  onSubmit,
  onCancel,
  loading = false,
  submitLabel = "Save Module",
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: initialValue,
    },
  });

  useEffect(() => {
    setValue("title", initialValue);
  }, [initialValue, setValue]);

  const handleFormSubmit = (data) => {
    onSubmit(data.title);
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="flex flex-col sm:flex-row items-end gap-3 text-left w-full"
    >
      <div className="flex-1 w-full">
        <Input
          label="Module Title"
          placeholder="e.g. Introduction & Setup"
          error={errors.title}
          {...register("title", { required: "Module title is required" })}
        />
      </div>
      <div className="flex gap-2 shrink-0">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={loading} className="py-2">
            Cancel
          </Button>
        )}
        <Button type="submit" loading={loading} className="py-2">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
};
export default ModuleForm;
