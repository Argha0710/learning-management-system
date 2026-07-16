import React, { createContext, useContext, useReducer } from "react";
import { courseEditorReducer, initialState } from "../reducers/courseEditorReducer";

export const CourseEditorContext = createContext(null);

export const CourseEditorProvider = ({ children, initialCourse = null }) => {
  const [course, dispatch] = useReducer(courseEditorReducer, initialCourse);

  return (
    <CourseEditorContext.Provider value={{ course, dispatch }}>
      {children}
    </CourseEditorContext.Provider>
  );
};

export const useCourseEditor = () => {
  const context = useContext(CourseEditorContext);
  if (!context) {
    throw new Error("useCourseEditor must be used within a CourseEditorProvider");
  }
  return context;
};
