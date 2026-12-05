import React, { createContext, useState, useEffect } from 'react';
import API from '../services/api.js';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem('lms_current_user')) || null);
  const [courses, setCourses] = useState([]);
  const [practiceSets, setPracticeSets] = useState([]);
  const [interactions, setInteractions] = useState([]);
  const [articles, setArticles] = useState([]);
  const [progress, setProgress] = useState({});

  const [notification, setNotification] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('lms_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('lms_current_user');
    }
  }, [currentUser]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const login = async (email, password) => {
    try {
      const res = await API.post('/user/login', { email, password });
      if (res.data && res.data.user) {
        const mappedUser = {
          id: res.data.user._id,
          name: res.data.user.fullName || res.data.user.firstName,
          email: res.data.user.email || res.data.user.emailId,
          role: res.data.user.role === 'instructor' ? 'teacher' : res.data.user.role,
          xp: 100,
          streak: 1,
          purchasedCourses: [],
          level: 1,
          badges: []
        };
        setCurrentUser(mappedUser);
        localStorage.setItem('lms_current_user', JSON.stringify(mappedUser));
        showNotification(`Welcome back, ${mappedUser.name}! (Connected to Server)`, 'success');
        return mappedUser;
      }
    } catch (e) {
      const errMsg = e.response?.data?.message || 'Invalid email or password.';
      showNotification(errMsg, 'danger');
      return false;
    }
  };

  const sendOtp = async (email) => {
    try {
      const res = await API.post('/user/send-otp', { email });
      if (res.data && res.data.success) {
        showNotification(res.data.message || 'Verification code sent to your email successfully!', 'success');
        return { success: true, devOtp: res.data.devOtp };
      }
    } catch (e) {
      const errMsg = e.response?.data?.message || e.message || "Failed to send verification code.";
      showNotification(errMsg, 'danger');
      return { success: false };
    }
  };

  const register = async (name, email, password, role, otp) => {
    try {
      const res = await API.post('/user/register', {
        fullName: name,
        email,
        password,
        role: role === 'teacher' ? 'instructor' : role,
        otp
      });
      if (res.data && res.data.user) {
        const mappedUser = {
          id: res.data.user._id,
          name: res.data.user.fullName,
          email: res.data.user.email,
          role: res.data.user.role === 'instructor' ? 'teacher' : res.data.user.role,
          xp: 0,
          streak: 1,
          purchasedCourses: [],
          level: 1,
          badges: []
        };
        setCurrentUser(mappedUser);
        localStorage.setItem('lms_current_user', JSON.stringify(mappedUser));
        showNotification('Account created successfully on Server!', 'success');
        return mappedUser;
      }
    } catch (e) {
      if (e.response) {
        const errMsg = e.response.data?.message || "Registration failed.";
        showNotification(errMsg, 'danger');
        return false;
      }
      showNotification('Registration failed. Please try again.', 'danger');
      return false;
    }
  };

  const logout = async () => {
    try {
      await API.post('/user/logout');
    } catch (e) {
      // Logout locally even if backend fails
    }
    setCurrentUser(null);
    localStorage.removeItem('lms_current_user');
    showNotification('Logged out successfully.', 'info');
  };

  const updateProfile = async (profileData) => {
    if (!currentUser) return;
    try {
      const formData = new FormData();
      if (profileData.name) {
        formData.append("fullName", profileData.name);
      }
      if (profileData.email) {
        formData.append("email", profileData.email);
      }
      if (profileData.profilePhoto) {
        formData.append("profilePhoto", profileData.profilePhoto);
      }

      const res = await API.patch('/user/updateProfile', formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      if (res.data && res.data.success) {
        const updatedUser = {
          ...currentUser,
          name: res.data.user.fullName,
          email: res.data.user.email,
          profilePhoto: res.data.user.profilePhoto
        };
        setCurrentUser(updatedUser);
        localStorage.setItem('lms_current_user', JSON.stringify(updatedUser));
        showNotification('Profile updated successfully on Server!', 'success');
        return true;
      }
    } catch (e) {
      if (e.response) {
        const errMsg = e.response.data?.message || "Failed to update profile.";
        showNotification(errMsg, 'danger');
        return false;
      }
      showNotification('Profile update failed. Please try again.', 'danger');
      return false;
    }
  };

  const addXP = (amount) => {
    if (!currentUser || currentUser.role !== 'student') return;
    const newXP = (currentUser.xp || 0) + amount;
    const oldLevel = Math.floor((currentUser.xp || 0) / 100) + 1;
    const newLevel = Math.floor(newXP / 100) + 1;
    
    let unlockedBadges = [...(currentUser.badges || [])];
    if (newLevel > oldLevel) {
      showNotification(`🎉 LEVEL UP! You reached Level ${newLevel}!`, 'success');
      unlockedBadges.push(`Level ${newLevel} Mastery`);
    }

    // Badge triggers
    if (newXP >= 50 && !unlockedBadges.includes('Fast Learner')) {
      unlockedBadges.push('Fast Learner');
      showNotification('🏆 Achievement Unlocked: Fast Learner!', 'success');
    }
    if (newXP >= 200 && !unlockedBadges.includes('Scholar')) {
      unlockedBadges.push('Scholar');
      showNotification('🏆 Achievement Unlocked: Scholar!', 'success');
    }

    const updatedUser = {
      ...currentUser,
      xp: newXP,
      level: newLevel,
      badges: unlockedBadges
    };

    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const buyCourse = async (courseId) => {
    if (!currentUser) {
      showNotification('Please log in to purchase courses.', 'warning');
      return false;
    }
    try {
      const res = await API.post('/payment/checkout', { courseId });
      
      if (res.data && res.data.success) {
        if (res.data.directEnroll) {
          showNotification('Successfully enrolled in free course!', 'success');
          const updatedUser = {
            ...currentUser,
            purchasedCourses: [...(currentUser.purchasedCourses || []), courseId]
          };
          setCurrentUser(updatedUser);
          localStorage.setItem('lms_current_user', JSON.stringify(updatedUser));
          return true;
        }

        // Open Razorpay payment modal
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
          showNotification('Failed to load payment gateway. Please try again.', 'danger');
          return false;
        }

        return new Promise((resolve) => {
          const options = {
            key: res.data.keyId,
            amount: res.data.amount,
            currency: res.data.currency,
            name: 'AetherLMS',
            description: res.data.courseTitle || 'Course Purchase',
            order_id: res.data.orderId,
            handler: async function (response) {
              try {
                const verifyRes = await API.post('/payment/verify', {
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature
                });

                if (verifyRes.data && verifyRes.data.success) {
                  showNotification('Payment successful! You are now enrolled.', 'success');
                  const updatedUser = {
                    ...currentUser,
                    purchasedCourses: [...(currentUser.purchasedCourses || []), courseId]
                  };
                  setCurrentUser(updatedUser);
                  localStorage.setItem('lms_current_user', JSON.stringify(updatedUser));
                  resolve(true);
                } else {
                  showNotification('Payment verification failed. Contact support.', 'danger');
                  resolve(false);
                }
              } catch (err) {
                showNotification('Payment verification failed. Contact support.', 'danger');
                resolve(false);
              }
            },
            prefill: {
              name: currentUser.name || '',
              email: currentUser.email || ''
            },
            theme: {
              color: '#6C63FF'
            },
            modal: {
              ondismiss: function () {
                showNotification('Payment cancelled.', 'info');
                resolve(false);
              }
            }
          };

          const rzp = new window.Razorpay(options);
          rzp.open();
        });
      }
    } catch (e) {
      if (e.response) {
        const errMsg = e.response.data?.message || 'Failed to initialize checkout session.';
        showNotification(errMsg, 'danger');
      } else {
        showNotification('Network error. Please check your connection.', 'danger');
      }
    }
    return false;
  };

  const updatePlaybackTimestamp = (courseId, videoId, seconds) => {
    if (!currentUser) return;
    setProgress(prev => {
      const studentProg = prev[currentUser.id] || {};
      const courseProg = studentProg[courseId] || { completedVideos: [], playbackTimestamps: {} };
      return {
        ...prev,
        [currentUser.id]: {
          ...studentProg,
          [courseId]: {
            ...courseProg,
            playbackTimestamps: {
              ...courseProg.playbackTimestamps,
              [videoId]: Math.round(seconds)
            }
          }
        }
      };
    });
  };

  const completeVideo = async (courseId, videoId) => {
    if (!currentUser) return;
    try {
      const res = await API.post(`/courses/${courseId}/lessons/${videoId}/complete`);
      
      if (res.data && res.data.success) {
        const { progress: backendProgress, completedLessons, completed } = res.data;
        
        setProgress(prev => {
          const studentProg = prev[currentUser.id] || {};
          const courseProg = studentProg[courseId] || { completedVideos: [], playbackTimestamps: {} };
          
          let certIssued = courseProg.certificateIssued || completed;
          let certUrl = courseProg.certificateUrl || null;
          
          if (completed && !courseProg.completed) {
            addXP(100);
            showNotification('🎓 Congratulations! You completed the course and earned a certificate!', 'success');
          } else {
            addXP(25);
            showNotification('Lesson Completed! +25 XP', 'success');
          }
          
          return {
            ...prev,
            [currentUser.id]: {
              ...studentProg,
              [courseId]: {
                ...courseProg,
                completedVideos: completedLessons,
                overallProgressPercentage: backendProgress,
                certificateIssued: certIssued,
                certificateUrl: certUrl
              }
            }
          };
        });
        return true;
      }
    } catch (e) {
      showNotification('Failed to update progress. Please try again.', 'danger');
    }
  };

  const addInteraction = async (courseId, videoId, timestamp, questionText) => {
    if (!currentUser) return;
    try {
      const res = await API.post('/doubts', {
        courseId,
        lessonId: videoId,
        timestamp,
        question: questionText
      });
      if (res.data && res.data.success) {
        setInteractions(prev => [res.data.doubt, ...prev]);
        showNotification('Your question has been posted.', 'success');
        addXP(5);
      }
    } catch (e) {
      const errMsg = e.response?.data?.message || 'Failed to post question.';
      showNotification(errMsg, 'danger');
    }
  };

  const addReplyToInteraction = async (interactionId, replyText) => {
    if (!currentUser) return;
    try {
      const res = await API.post(`/doubts/${interactionId}/reply`, { text: replyText });
      if (res.data && res.data.success) {
        setInteractions(prev => prev.map(item =>
          item._id === interactionId ? res.data.doubt : item
        ));
        showNotification('Reply added.', 'success');
      }
    } catch (e) {
      const errMsg = e.response?.data?.message || 'Failed to add reply.';
      showNotification(errMsg, 'danger');
    }
  };

  const fetchDoubts = async (courseId, lessonId) => {
    try {
      const url = lessonId ? `/doubts/${courseId}/${lessonId}` : `/doubts/${courseId}`;
      const res = await API.get(url);
      if (res.data && res.data.success) {
        setInteractions(res.data.doubts || []);
        return res.data.doubts || [];
      }
    } catch (e) {
      // API unavailable
    }
    return [];
  };

  const generatePracticeSet = async (courseId, type, difficulty) => {
    if (!currentUser) return null;
    try {
      const res = await API.post('/practice-sets/generate', { courseId, type, difficulty });
      if (res.data && res.data.success) {
        setPracticeSets(prev => [res.data.practiceSet, ...prev]);
        showNotification('New practice set generated successfully!', 'success');
        return res.data.practiceSet;
      }
    } catch (e) {
      const errMsg = e.response?.data?.message || 'Failed to generate practice set.';
      showNotification(errMsg, 'danger');
    }
    return null;
  };

  const submitPracticeSet = async (practiceSetId, answers) => {
    try {
      const res = await API.post(`/practice-sets/${practiceSetId}/submit`, { answers });
      if (res.data && res.data.success) {
        setPracticeSets(prev => prev.map(ps => ps._id === practiceSetId ? res.data.practiceSet : ps));
        addXP(40);
        showNotification(`Practice set graded! Score: ${res.data.practiceSet.overallScore}%. +40 XP`, 'success');
        return res.data.practiceSet;
      }
    } catch (e) {
      const errMsg = e.response?.data?.message || 'Failed to submit practice set.';
      showNotification(errMsg, 'danger');
    }
    return null;
  };

  const fetchMyPracticeSets = async () => {
    try {
      const res = await API.get('/practice-sets/my');
      if (res.data && res.data.success) {
        setPracticeSets(res.data.practiceSets || []);
        return res.data.practiceSets || [];
      }
    } catch (e) {
      // API unavailable
    }
    return [];
  };

  const fetchArticles = async (category) => {
    try {
      const params = new URLSearchParams();
      if (category && category !== 'All') params.append('category', category);
      const res = await API.get(`/articles?${params.toString()}`);
      if (res.data && res.data.success) {
        setArticles(res.data.articles || []);
        return res.data.articles || [];
      }
    } catch (e) {
      // API unavailable
    }
    return [];
  };

  const createArticle = async (articleData) => {
    try {
      const res = await API.post('/articles', articleData);
      if (res.data && res.data.success) {
        showNotification('Article created successfully!', 'success');
        await fetchArticles();
        return res.data.article;
      }
    } catch (e) {
      const errMsg = e.response?.data?.message || 'Failed to create article.';
      showNotification(errMsg, 'danger');
    }
    return null;
  };

  const deleteArticle = async (articleId) => {
    try {
      const res = await API.delete(`/articles/${articleId}`);
      if (res.data && res.data.success) {
        showNotification('Article deleted successfully!', 'success');
        setArticles(prev => prev.filter(a => a._id !== articleId));
        return true;
      }
    } catch (e) {
      const errMsg = e.response?.data?.message || 'Failed to delete article.';
      showNotification(errMsg, 'danger');
    }
    return false;
  };

  const deleteAccount = async () => {
    try {
      const res = await API.delete('/user/account');
      if (res.data && res.data.success) {
        showNotification('Account deleted successfully.', 'info');
        setCurrentUser(null);
        localStorage.removeItem('lms_current_user');
        localStorage.removeItem('lms_token');
        localStorage.removeItem('token');
        return true;
      }
    } catch (e) {
      const errMsg = e.response?.data?.message || 'Failed to delete account.';
      showNotification(errMsg, 'danger');
    }
    return false;
  };

  const createCourse = (courseData) => {
    if (!currentUser) return null;
    const newCourse = {
      id: courseData.id || `course-${Date.now()}`,
      title: courseData.title,
      description: courseData.description,
      price: parseFloat(courseData.price) || 0,
      thumbnailUrl: courseData.thumbnailUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      category: courseData.category,
      difficulty: courseData.difficulty,
      isApproved: false, // requires admin approval
      modules: courseData.modules || []
    };
    setCourses(prev => [...prev, newCourse]);
    showNotification('Course submitted and sent to Content Moderation Queue.', 'success');
    return newCourse;
  };

  const updateCourse = (courseId, updatedFields) => {
    setCourses(prev => prev.map(c => c.id === courseId ? { ...c, ...updatedFields } : c));
    showNotification('Course modified.', 'success');
  };

  const moderatorApproveCourse = (courseId) => {
    setCourses(prev => prev.map(c => {
      if (c.id === courseId) {
        showNotification(`Approved course: "${c.title}"`, 'success');
        return { ...c, isApproved: true };
      }
      return c;
    }));
  };

  const adminBanUser = (userId, banStatus) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        showNotification(`${u.name} is now ${banStatus ? 'Banned' : 'Active'}`, banStatus ? 'danger' : 'success');
        return { ...u, isBanned: banStatus };
      }
      return u;
    }));
  };

  const mapBackendCourseToFrontend = (c) => {
    if (!c) return null;
    return {
      id: c._id || c.id,
      title: c.title,
      description: c.description,
      price: c.amount !== undefined ? c.amount : (c.price || 0),
      thumbnailUrl: c.thumbnail?.url || c.thumbnailUrl || 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80',
      teacherId: c.instructor?._id || c.instructor || c.teacherId || 'teacher-1',
      teacherName: c.instructor?.fullName || c.teacherName || 'Sarah Jenkins',
      category: c.category || 'Development',
      difficulty: c.difficulty || 'beginner',
      isApproved: c.isPublished !== undefined ? c.isPublished : c.isApproved,
      modules: (c.modules || []).map(m => {
        if (typeof m === 'string') {
          return { id: m, title: 'Module Loading...', videos: [] };
        }
        return {
          id: m._id || m.id,
          title: m.title,
          videos: (m.lessons || []).map(l => {
            if (typeof l === 'string') {
              return { id: l, title: 'Lesson Loading...', videoUrl: '' };
            }
            return {
              id: l._id || l.id,
              title: l.title,
              type: l.type || 'video',
              videoUrl: l.content?.url || l.videoUrl || '',
              duration: l.duration || 0,
              resources: l.resources || [],
              milestones: l.milestones || []
            };
          })
        };
      })
    };
  };

  const fetchAllCourses = async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.category && filters.category !== 'All') params.append('category', filters.category);
      if (filters.difficulty && filters.difficulty !== 'All') params.append('difficulty', filters.difficulty.toLowerCase());
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);

      const res = await API.get(`/courses?${params.toString()}`);
      if (res.data && res.data.success) {
        const mapped = res.data.courses.map(mapBackendCourseToFrontend);
        setCourses(mapped);
        return mapped;
      }
    } catch (e) {
      // API unavailable
    }
    return courses;
  };

  const fetchCourseById = async (courseId) => {
    try {
      const res = await API.get(`/courses/${courseId}`);
      if (res.data && res.data.success) {
        return mapBackendCourseToFrontend(res.data.course);
      }
    } catch (e) {
      // API unavailable
    }
    return courses.find(c => c.id === courseId);
  };

  const fetchMyCourses = async () => {
    try {
      const res = await API.get('/courses/my-courses');
      if (res.data && res.data.success) {
        const enrollments = res.data.enrollments || [];
        const mapped = enrollments.map(enrollment => {
          const mappedCourse = mapBackendCourseToFrontend(enrollment.course);
          
          setProgress(prev => ({
            ...prev,
            [currentUser?.id || 'student-1']: {
              ...prev[currentUser?.id || 'student-1'],
              [enrollment.course._id]: {
                completedVideos: enrollment.completedLessons || [],
                playbackTimestamps: {},
                overallProgressPercentage: enrollment.progress || 0,
                certificateIssued: enrollment.completed || false,
                certificateUrl: enrollment.certificateUrl || null
              }
            }
          }));

          return mappedCourse;
        });
        return mapped;
      }
    } catch (e) {
      // API unavailable
    }
    return [];
  };

  const fetchMyCourseDetails = async (courseId) => {
    try {
      const res = await API.get(`/courses/my-courses/${courseId}`);
      if (res.data && res.data.success) {
        return mapBackendCourseToFrontend(res.data.course);
      }
    } catch (e) {
      // API unavailable
    }
    return courses.find(c => c.id === courseId);
  };

  const fetchModuleLessons = async (moduleId) => {
    try {
      const res = await API.get(`/courses/modules/${moduleId}`);
      if (res.data && res.data.success) {
        const lessons = res.data.module?.lessons || res.data.lessons || [];
        return lessons.map(l => ({
          id: l._id || l.id,
          title: l.title,
          type: l.type || 'video',
          videoUrl: l.content?.url || l.videoUrl || '',
          duration: l.duration || 0,
          resources: l.resources || [],
          milestones: l.milestones || []
        }));
      }
    } catch (e) {
      // API unavailable
    }
    return [];
  };

  const fetchLessonDetails = async (lessonId) => {
    try {
      const res = await API.get(`/courses/lessons/${lessonId}`);
      if (res.data && res.data.success) {
        const l = res.data.lesson;
        return {
          id: l._id || l.id,
          title: l.title,
          type: l.type || 'video',
          videoUrl: l.content?.url || l.videoUrl || '',
          duration: l.duration || 0,
          resources: l.resources || [],
          milestones: l.milestones || []
        };
      }
    } catch (e) {
      // API unavailable
    }
    return null;
  };

  const forgotPassword = async (email) => {
    try {
      const res = await API.post('/user/forgot-password', { email });
      if (res.data && res.data.success) {
        showNotification(res.data.message || 'Password reset link sent!', 'success');
        return true;
      }
    } catch (e) {
      const errMsg = e.response?.data?.message || e.message || "Failed to send reset link.";
      showNotification(errMsg, 'danger');
      return false;
    }
  };

  const resetPassword = async (token, newPassword) => {
    try {
      const res = await API.post('/user/reset-password', { token, newPassword });
      if (res.data && res.data.success) {
        showNotification(res.data.message || 'Password reset successful!', 'success');
        return true;
      }
    } catch (e) {
      const errMsg = e.response?.data?.message || e.message || "Failed to reset password.";
      showNotification(errMsg, 'danger');
      return false;
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const res = await API.post('/user/change-password', { currentPassword, newPassword });
      if (res.data && res.data.success) {
        showNotification(res.data.message || 'Password changed successfully!', 'success');
        return true;
      }
    } catch (e) {
      const errMsg = e.response?.data?.message || e.message || "Failed to change password.";
      showNotification(errMsg, 'danger');
      return false;
    }
  };

  // Run initial API fetch attempt
  useEffect(() => {
    fetchAllCourses();
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        currentUser,
        setCurrentUser,
        users,
        courses,
        practiceSets,
        articles,
        interactions,
        progress,
        notification,
        login,
        sendOtp,
        register,
        logout,
        updateProfile,
        addXP,
        buyCourse,
        updatePlaybackTimestamp,
        completeVideo,
        addInteraction,
        addReplyToInteraction,
        generatePracticeSet,
        submitPracticeSet,
        createCourse,
        updateCourse,
        moderatorApproveCourse,
        adminBanUser,
        showNotification,
        fetchAllCourses,
        fetchCourseById,
        fetchMyCourses,
        fetchMyCourseDetails,
        fetchModuleLessons,
        fetchLessonDetails,
        fetchDoubts,
        fetchMyPracticeSets,
        fetchArticles,
        createArticle,
        deleteArticle,
        deleteAccount,
        forgotPassword,
        resetPassword,
        changePassword
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
