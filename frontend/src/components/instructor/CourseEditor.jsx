import React from "react";
import { CourseEditorProvider } from "../../context/CourseEditorContext";
import CourseDetailsCard from "./CourseDetailsCard";
import ModulesSection from "./ModulesSection";

export const CourseEditor = ({ initialCourse }) => {
  if (!initialCourse) return null;

  return (
    <CourseEditorProvider initialCourse={initialCourse}>
      <div className="flex flex-col gap-6">
        {/* Displays thumbnail, title, description, and action buttons */}
        <CourseDetailsCard />

        {/* Modules creation form and nested module cards */}
        <ModulesSection />
      </div>
    </CourseEditorProvider>
  );
};
export default CourseEditor;
