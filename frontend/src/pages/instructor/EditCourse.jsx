import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { getSingleCourse } from "../../services/instructorApi";
import CourseEditor from "../../components/instructor/CourseEditor";
import Breadcrumb from "../../ui/Breadcrumb";
import PageHeader from "../../ui/PageHeader";
import Spinner from "../../ui/Spinner";
import Button from "../../ui/Button";

export const EditCourse = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCourseDetails = async () => {
    setLoading(true);
    try {
      const response = await getSingleCourse(courseId);
      if (response.success) {
        setCourse(response.course);
      } else {
        toast.error(response.message || "Failed to load course details");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Error fetching course details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (courseId) {
      fetchCourseDetails();
    }
  }, [courseId]);

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb
        items={[
          { label: "My Courses", to: "/instructor/my-courses" },
          { label: course ? course.title : "Edit Course" },
        ]}
      />

      <PageHeader
        title="Course Editor"
        description="Update course details, create sections, and upload lectures."
      />

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Spinner size="lg" />
        </div>
      ) : course ? (
        <CourseEditor initialCourse={course} />
      ) : (
        <div className="text-center py-20 glass-panel border border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">
            Course not found
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-6">
            The course you are attempting to edit does not exist or you do not have permission to modify it.
          </p>
          <Link to="/instructor/my-courses">
            <Button>Back to My Courses</Button>
          </Link>
        </div>
      )}
    </div>
  );
};
export default EditCourse;
