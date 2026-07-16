import API from "./axios";

export const createCourse = async (courseData, onUploadProgress) => {
  const formData = new FormData();
  formData.append("title", courseData.title);
  formData.append("description", courseData.description);
  formData.append("amount", courseData.amount);
  if (courseData.thumbnail) {
    formData.append("thumbnail", courseData.thumbnail);
  }

  const response = await API.post("/createCourse", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress,
  });
  return response.data;
};

export const getInstructorCourses = async () => {
  const response = await API.get("/my-courses");
  return response.data;
};

export const getSingleCourse = async (courseId) => {
  const response = await API.get(`/my-courses/${courseId}`);
  return response.data;
};

export const updateCourse = async (courseId, courseData, onUploadProgress) => {
  const formData = new FormData();
  if (courseData.title) formData.append("title", courseData.title);
  if (courseData.description) formData.append("description", courseData.description);
  if (courseData.amount) formData.append("amount", courseData.amount);
  if (courseData.thumbnail) {
    formData.append("thumbnail", courseData.thumbnail);
  }

  const response = await API.put(`/courses/${courseId}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress,
  });
  return response.data;
};

export const deleteCourse = async (courseId) => {
  const response = await API.delete(`/courses/${courseId}`);
  return response.data;
};

export const createModule = async (courseId, title) => {
  const response = await API.post(`/courses/${courseId}/createModule`, { title });
  return response.data;
};

export const updateModule = async (moduleId, title) => {
  const response = await API.put(`/modules/${moduleId}`, { title });
  return response.data;
};

export const deleteModule = async (moduleId) => {
  const response = await API.delete(`/modules/${moduleId}`);
  return response.data;
};

export const createLesson = async (moduleId, lessonData, onUploadProgress) => {
  const formData = new FormData();
  formData.append("title", lessonData.title);
  formData.append("type", lessonData.type);
  
  if (lessonData.type === "video" && lessonData.video) {
    formData.append("video", lessonData.video);
  } else if (lessonData.type === "pdf" && lessonData.pdf) {
    formData.append("pdf", lessonData.pdf);
  }

  const response = await API.post(`/modules/${moduleId}/createLesson`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress,
  });
  return response.data;
};

export const deleteLesson = async (lessonId) => {
  const response = await API.delete(`/lessons/${lessonId}`);
  return response.data;
};

export const getInstructorDashboard = async () => {
  const response = await API.get("/dashboard");
  return response.data;
};

export const toggleCoursePublished = async (courseId) => {
  const response = await API.patch(`/courses/${courseId}/toggle-publish`);
  return response.data;
};

export const reorderLessons = async (moduleId, lessonIds) => {
  const response = await API.put(`/modules/${moduleId}/reorder-lessons`, { lessonIds });
  return response.data;
};
