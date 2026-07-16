import React, { useState } from "react";
import { toast } from "react-toastify";
import { createCourse } from "../../services/instructorApi";
import CourseForm from "../../components/instructor/CourseForm";
import CourseEditor from "../../components/instructor/CourseEditor";
import Breadcrumb from "../../ui/Breadcrumb";
import PageHeader from "../../ui/PageHeader";
import FormCard from "../../ui/FormCard";

export const CourseCreator = () => {
  const [createdCourse, setCreatedCourse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);

  const handleCreateCourseSubmit = async (formData) => {
    setLoading(true);
    setUploadProgress(0);
    try {
      const response = await createCourse(formData, (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        setUploadProgress(percentCompleted);
      });

      if (response.success) {
        toast.success("Course created successfully! Now building curriculum...");
        setCreatedCourse(response.course);
      } else {
        toast.error(response.message || "Failed to create course");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Error creating course");
    } finally {
      setLoading(false);
      setUploadProgress(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb
        items={[
          { label: "Course Creator", to: createdCourse ? null : "/instructor/course-creator" },
          createdCourse && { label: createdCourse.title },
        ].filter(Boolean)}
      />

      <PageHeader
        title={createdCourse ? "Edit Curriculum" : "Create New Course"}
        description={
          createdCourse
            ? "Manage modules and upload lesson content for this course."
            : "Fill in the metadata details below to publish your course draft."
        }
      />

      {createdCourse ? (
        <CourseEditor initialCourse={createdCourse} />
      ) : (
        <FormCard
          title="Course Meta Information"
          description="Provide a title, description, pricing, and thumbnail for your course."
        >
          <CourseForm
            onSubmit={handleCreateCourseSubmit}
            loading={loading}
            uploadProgress={uploadProgress}
            submitLabel="Create Course"
          />
        </FormCard>
      )}
    </div>
  );
};
export default CourseCreator;
