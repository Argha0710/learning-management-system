import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import InstructorLayout from "../layouts/InstructorLayout";
import Dashboard from "../pages/instructor/Dashboard";
import CourseCreator from "../pages/instructor/CourseCreator";
import MyCourses from "../pages/instructor/MyCourses";
import EditCourse from "../pages/instructor/EditCourse";

export const InstructorRoutes = () => {
  return (
    <Routes>
      <Route path="/instructor" element={<InstructorLayout />}>
        {/* Redirect /instructor to /instructor/dashboard */}
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="course-creator" element={<CourseCreator />} />
        <Route path="my-courses" element={<MyCourses />} />
        <Route path="my-courses/:courseId" element={<EditCourse />} />
      </Route>
    </Routes>
  );
};
export default InstructorRoutes;
