import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { PlusCircle, BookOpen } from "lucide-react";
import { getInstructorCourses, deleteCourse } from "../../services/instructorApi";
import MyCourseCard from "../../components/instructor/MyCourseCard";
import Spinner from "../../ui/Spinner";
import PageHeader from "../../ui/PageHeader";
import Button from "../../ui/Button";

export const MyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const response = await getInstructorCourses();
      if (response.success) {
        setCourses(response.courses || []);
      } else {
        toast.error(response.message || "Failed to fetch courses");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Error loading courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleDeleteCourse = async (courseId) => {
    if (
      window.confirm(
        "Are you sure you want to delete this course and all of its modules/lessons? This action is permanent."
      )
    ) {
      try {
        const response = await deleteCourse(courseId);
        if (response.success) {
          toast.success("Course deleted successfully!");
          setCourses((prev) => prev.filter((c) => c._id !== courseId));
        } else {
          toast.error(response.message || "Failed to delete course");
        }
      } catch (error) {
        console.error(error);
        toast.error(error.response?.data?.message || "Error deleting course");
      }
    }
  };

  return (
    <div className="flex flex-col gap-6 text-left">
      <PageHeader
        title="My Courses"
        description="View and manage the curricula of your published and draft courses."
        actions={
          <Link to="/instructor/course-creator">
            <Button className="flex items-center gap-1.5 py-1.5 px-3 text-xs">
              <PlusCircle className="w-4 h-4" />
              <span>Create Course</span>
            </Button>
          </Link>
        }
      />

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Spinner size="lg" />
        </div>
      ) : courses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <MyCourseCard
              key={course._id}
              course={course}
              onDelete={handleDeleteCourse}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 glass-panel border border-slate-200 dark:border-slate-800">
          <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">
            No courses found
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1 mb-6">
            You haven't created any courses yet. Get started by designing your first syllabus!
          </p>
          <Link to="/instructor/course-creator">
            <Button>
              <PlusCircle className="w-4 h-4" />
              <span>Create Your First Course</span>
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
};
export default MyCourses;
