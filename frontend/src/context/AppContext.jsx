import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AppContext = createContext();

// Preloaded mock database objects
const INITIAL_COURSES = [
  {
    id: 'course-1',
    title: 'Full Stack MERN Web Development',
    description: 'Master MongoDB, Express, React, and Node.js with hands-on projects, advanced architecture design, and deployment pipelines.',
    price: 99,
    thumbnailUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80',
    teacherId: 'teacher-1',
    teacherName: 'Sarah Jenkins',
    category: 'Development',
    difficulty: 'Intermediate',
    isApproved: true,
    modules: [
      {
        id: 'mod-1',
        title: 'Section 1: Architecture & Node.js Core API',
        videos: [
          {
            id: 'vid-1-1',
            title: '1.1 System Architecture & Event Loop Deep Dive',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            duration: 596,
            resources: ['Architecture_Diagram.pdf', 'Core_APIs.zip'],
            milestones: [
              {
                id: 'ms-1-1-1',
                timestamp: 15, // Test at 15 seconds
                question: 'Which of the following executes asynchronous I/O operations in Node.js?',
                options: ['V8 Engine', 'Libuv Thread Pool', 'Call Stack', 'Event Queue'],
                correctAnswer: 'Libuv Thread Pool'
              }
            ]
          },
          {
            id: 'vid-1-2',
            title: '1.2 Restful Routing & Advanced Express Middleware',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
            duration: 653,
            resources: ['Express_Middleware_CheatSheet.md'],
            milestones: []
          }
        ]
      },
      {
        id: 'mod-2',
        title: 'Section 2: MongoDB aggregation Framework',
        videos: [
          {
            id: 'vid-2-1',
            title: '2.1 Pipeline Stages & Optimizing Indexes',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            duration: 150,
            resources: ['Aggregation_CheatSheet.pdf'],
            milestones: []
          }
        ]
      }
    ]
  },
  {
    id: 'course-2',
    title: 'Advanced AI and Large Language Model Integrations',
    description: 'Learn how to build context-aware systems, customize retrieval-augmented generation (RAG) pipelines, and integrate Gemini/OpenAI API.',
    price: 149,
    thumbnailUrl: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=80',
    teacherId: 'teacher-2',
    teacherName: 'Alex Mercer',
    category: 'Artificial Intelligence',
    difficulty: 'Advanced',
    isApproved: true,
    modules: [
      {
        id: 'mod-2-1',
        title: 'Section 1: RAG & Vector Embeddings',
        videos: [
          {
            id: 'vid-2-1-1',
            title: '1.1 Embeddings Generation and Storage in Pinecone',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
            duration: 140,
            resources: ['Embeddings_Math.pdf'],
            milestones: [
              {
                id: 'ms-2-1-1',
                timestamp: 10,
                question: 'What is the main purpose of vector embeddings in RAG systems?',
                options: ['To compress text size', 'To represent semantic meaning as high-dimensional coordinates', 'To increase database read speeds', 'To perform simple keyword matching'],
                correctAnswer: 'To represent semantic meaning as high-dimensional coordinates'
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'course-3',
    title: 'Cybersecurity Mastery: From Zero to Certified PenTester',
    description: 'Explore active network mapping, secure authentication protocols, cryptographic schemes, and security compliance systems.',
    price: 120,
    thumbnailUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
    teacherId: 'teacher-1',
    teacherName: 'Sarah Jenkins',
    category: 'Cybersecurity',
    difficulty: 'Advanced',
    isApproved: false, // Moderation simulation queue
    modules: [
      {
        id: 'mod-3-1',
        title: 'Section 1: Penetration Testing Fundamentals',
        videos: [
          {
            id: 'vid-3-1-1',
            title: '1.1 Network Infiltration Strategies',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
            duration: 200,
            resources: [],
            milestones: []
          }
        ]
      }
    ]
  }
];

const INITIAL_USERS = [
  { id: 'student-1', name: 'Argha Dey', email: 'student@lms.com', role: 'student', password: 'password', xp: 240, streak: 5, purchasedCourses: ['course-1'], isBanned: false, level: 3, badges: ['First Steps', 'Active Scholar'] },
  { id: 'teacher-1', name: 'Sarah Jenkins', email: 'teacher@lms.com', role: 'teacher', password: 'password', payoutDetails: { stripeAccountId: 'acct_198aSFb3', bankDetails: { bankName: 'Global Tech Bank', accNo: '****4829' } } },
  { id: 'admin-1', name: 'System Root', email: 'admin@lms.com', role: 'admin', password: 'password' }
];

const INITIAL_PRACTICE_SETS = [
  {
    id: 'ps-1',
    studentId: 'student-1',
    courseId: 'course-1',
    type: 'MCQ',
    difficulty: 'Intermediate',
    isCompleted: true,
    overallScore: 80,
    questions: [
      {
        questionText: 'What is the role of the V8 Engine in Node.js?',
        options: ['Compiles JavaScript code to native machine code', 'Handles disk read operations', 'Manages SSL/TLS encryption certificates', 'Listens for web requests'],
        correctOptionIndex: 0,
        studentResponse: '0',
        isCorrect: true
      },
      {
        questionText: 'Which command starts a development server in Vite?',
        options: ['npm run build', 'npm run start', 'npm run dev', 'npm run serve'],
        correctOptionIndex: 2,
        studentResponse: '1',
        isCorrect: false
      }
    ],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  }
];

const INITIAL_INTERACTIONS = [
  {
    id: 'int-1',
    studentId: 'student-1',
    studentName: 'Argha Dey',
    courseId: 'course-1',
    videoId: 'vid-1-1',
    timestamp: 12,
    question: 'How do we scale the Libuv thread pool if our file transfers are blocking other async I/O requests?',
    isResolved: false,
    replies: [
      { userId: 'teacher-1', name: 'Sarah Jenkins (Instructor)', text: 'Excellent question! You can scale it by setting the environment variable UV_THREADPOOL_SIZE. For example, process.env.UV_THREADPOOL_SIZE = 8; inside your entry server file before Libuv boots.', createdAt: new Date().toISOString() }
    ],
    createdAt: new Date().toISOString()
  }
];

export const AppProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [users, setUsers] = useState(() => JSON.parse(localStorage.getItem('lms_users')) || INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem('lms_current_user')) || null);
  const [courses, setCourses] = useState(() => JSON.parse(localStorage.getItem('lms_courses')) || INITIAL_COURSES);
  const [practiceSets, setPracticeSets] = useState(() => JSON.parse(localStorage.getItem('lms_practice_sets')) || INITIAL_PRACTICE_SETS);
  const [interactions, setInteractions] = useState(() => JSON.parse(localStorage.getItem('lms_interactions')) || INITIAL_INTERACTIONS);
  const [progress, setProgress] = useState(() => JSON.parse(localStorage.getItem('lms_progress')) || {
    'student-1': {
      'course-1': {
        completedVideos: ['vid-1-1'],
        playbackTimestamps: { 'vid-1-1': 120, 'vid-1-2': 45 },
        overallProgressPercentage: 50,
        certificateIssued: false
      }
    }
  });

  const [notification, setNotification] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('lms_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('lms_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('lms_courses', JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem('lms_practice_sets', JSON.stringify(practiceSets));
  }, [practiceSets]);

  useEffect(() => {
    localStorage.setItem('lms_interactions', JSON.stringify(interactions));
  }, [interactions]);

  useEffect(() => {
    localStorage.setItem('lms_progress', JSON.stringify(progress));
  }, [progress]);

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
      const res = await axios.post('http://localhost:5000/user/login', { email, password }, { withCredentials: true });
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
      console.warn("Backend login failed. Falling back to local database.", e);
    }

    const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (foundUser) {
      if (foundUser.isBanned) {
        showNotification('This account has been temporarily banned by administration.', 'danger');
        return false;
      }
      setCurrentUser(foundUser);
      showNotification(`Welcome back, ${foundUser.name}! (Local Sandbox Mode)`, 'success');
      return foundUser;
    }
    showNotification('Invalid email or password.', 'danger');
    return false;
  };

  const register = async (name, email, password, role) => {
    try {
      const res = await axios.post('http://localhost:5000/user/register', {
        fullName: name,
        email,
        password,
        role: role === 'teacher' ? 'instructor' : role
      }, { withCredentials: true });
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
      console.warn("Backend registration failed. Falling back to local database.", e);
    }

    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      showNotification('Account with this email already exists.', 'danger');
      return false;
    }
    const newUser = {
      id: `${role}-${Date.now()}`,
      name,
      email,
      password,
      role,
      xp: 0,
      streak: 1,
      purchasedCourses: [],
      isBanned: false,
      level: 1,
      badges: []
    };
    if (role === 'teacher') {
      newUser.payoutDetails = { stripeAccountId: '', bankDetails: null };
    }
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    showNotification('Account created successfully! (Local Sandbox Mode)', 'success');
    return newUser;
  };

  const logout = async () => {
    try {
      await axios.post('http://localhost:5000/user/logout', {}, { withCredentials: true });
    } catch (e) {
      console.warn("Backend logout failed", e);
    }
    setCurrentUser(null);
    localStorage.removeItem('lms_current_user');
    showNotification('Logged out successfully.', 'info');
  };

  const updateProfile = (profileData) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...profileData };
    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
    showNotification('Profile updated successfully!', 'success');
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
    
    // Play mini audio effect if audio is available (optional / console logs)
    console.log(`+${amount} XP Gained! Total: ${newXP} XP`);
  };

  const buyCourse = (courseId) => {
    if (!currentUser) {
      showNotification('Please log in to purchase courses.', 'warning');
      return false;
    }
    if (currentUser.purchasedCourses?.includes(courseId)) {
      showNotification('You already own this course.', 'warning');
      return true;
    }

    const updatedUser = {
      ...currentUser,
      purchasedCourses: [...(currentUser.purchasedCourses || []), courseId]
    };
    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));

    // Initialize course progress
    setProgress(prev => ({
      ...prev,
      [currentUser.id]: {
        ...prev[currentUser.id],
        [courseId]: {
          completedVideos: [],
          playbackTimestamps: {},
          overallProgressPercentage: 0,
          certificateIssued: false
        }
      }
    }));

    addXP(50); // XP for learning journey start
    showNotification('Course purchased successfully! Course added to your Dashboard.', 'success');
    return true;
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

  const completeVideo = (courseId, videoId) => {
    if (!currentUser) return;
    
    setProgress(prev => {
      const studentProg = prev[currentUser.id] || {};
      const courseProg = studentProg[courseId] || { completedVideos: [], playbackTimestamps: {} };
      
      if (courseProg.completedVideos.includes(videoId)) return prev; // Already completed

      const newCompleted = [...courseProg.completedVideos, videoId];
      const selectedCourse = courses.find(c => c.id === courseId);
      
      let totalVideosCount = 0;
      selectedCourse?.modules.forEach(mod => {
        totalVideosCount += mod.videos.length;
      });

      const percentage = totalVideosCount > 0 ? Math.round((newCompleted.length / totalVideosCount) * 100) : 0;
      
      setTimeout(() => {
        addXP(25); // XP for completing a video lesson
        showNotification('Lesson Completed! +25 XP', 'success');
      }, 100);

      let certIssued = courseProg.certificateIssued;
      let certUrl = courseProg.certificateUrl;

      if (percentage === 100 && !certIssued) {
        certIssued = true;
        certUrl = `https://aetherlms-certificates.s3.amazonaws.com/cert-${currentUser.id}-${courseId}.pdf`;
        setTimeout(() => {
          addXP(100);
          showNotification('🎓 Congratulations! You completed the course and earned a certificate!', 'success');
        }, 800);
      }

      return {
        ...prev,
        [currentUser.id]: {
          ...studentProg,
          [courseId]: {
            ...courseProg,
            completedVideos: newCompleted,
            overallProgressPercentage: percentage,
            certificateIssued: certIssued,
            certificateUrl: certUrl
          }
        }
      };
    });
  };

  const addInteraction = (courseId, videoId, timestamp, questionText) => {
    if (!currentUser) return;
    const newInteraction = {
      id: `int-${Date.now()}`,
      studentId: currentUser.id,
      studentName: currentUser.name,
      courseId,
      videoId,
      timestamp: Math.round(timestamp),
      question: questionText,
      isResolved: false,
      replies: [],
      createdAt: new Date().toISOString()
    };
    setInteractions(prev => [newInteraction, ...prev]);
    showNotification('Your question has been posted to the timestamp.', 'success');
    addXP(5); // XP for participating
  };

  const addReplyToInteraction = (interactionId, replyText) => {
    if (!currentUser) return;
    setInteractions(prev => prev.map(item => {
      if (item.id === interactionId) {
        return {
          ...item,
          replies: [
            ...item.replies,
            {
              userId: currentUser.id,
              name: currentUser.role === 'teacher' ? `${currentUser.name} (Instructor)` : currentUser.name,
              text: replyText,
              createdAt: new Date().toISOString()
            }
          ]
        };
      }
      return item;
    }));
    showNotification('Reply added.', 'success');
  };

  const generatePracticeSet = (courseId, type, difficulty) => {
    if (!currentUser) return;
    
    // Build a mock list of questions matching difficulty/type from database
    const course = courses.find(c => c.id === courseId);
    
    let mockQuestions = [];
    if (type === 'MCQ') {
      mockQuestions = [
        {
          questionText: `Under ${difficulty} level guidelines, how should we handle scaling of concurrent database transactions in Node.js Express controllers?`,
          options: [
            'Rely on memory caches and local variable stores',
            'Utilize database session locks, connection pooling, and optimistic concurrency checks',
            'Queue everything in a single global JavaScript array structure',
            'Launch multi-core thread blocks for each incoming payload'
          ],
          correctOptionIndex: 1
        },
        {
          questionText: `Which of the following describes the most secure way to transmit validation tokens?`,
          options: [
            'Save JWT strictly inside LocalStorage files',
            'Transmit keys via URL query keys',
            'Inject keys within HttpOnly cookies with Secure & SameSite properties',
            'Store them inside global window references'
          ],
          correctOptionIndex: 2
        },
        {
          questionText: `Identify the main security risk in storing video files raw inside S3 without CloudFront controls.`,
          options: [
            'Bandwidth billing will surge from raw downloads',
            'Videos will only stream to Safari devices',
            'Files cannot be transcoded to lower frame rates',
            'Anyone with the raw URL can view and steal intellectual property'
          ],
          correctOptionIndex: 3
        }
      ];
    } else if (type === 'Theory') {
      mockQuestions = [
        {
          questionText: `Describe the main architectural difference between standard raw MP4 video loading and HLS (HTTP Live Streaming) adaptive bitrate playback. How does this protect content?`,
          idealKeywords: ['manifest', 'chunks', 'adaptive', 'bandwidth', 'signed cookies'],
          studentResponse: '',
          aiGrade: null,
          aiFeedback: ''
        }
      ];
    } else {
      mockQuestions = [
        {
          questionText: `Write a Javascript middleware function for Express that logs incoming request method, path, and checks if user is logged in.`,
          studentResponse: '/* Write your code here */',
          isCorrect: null
        }
      ];
    }

    const newPracticeSet = {
      id: `ps-${Date.now()}`,
      studentId: currentUser.id,
      courseId,
      courseTitle: course?.title || 'Course Set',
      type,
      difficulty,
      questions: mockQuestions,
      isCompleted: false,
      overallScore: null,
      createdAt: new Date().toISOString()
    };

    setPracticeSets(prev => [newPracticeSet, ...prev]);
    showNotification('New customized practice set generated successfully!', 'success');
    return newPracticeSet;
  };

  const submitPracticeSet = (practiceSetId, answers) => {
    setPracticeSets(prev => prev.map(ps => {
      if (ps.id === practiceSetId) {
        let score = 0;
        let evaluatedQuestions = [];

        if (ps.type === 'MCQ') {
          let correctCount = 0;
          evaluatedQuestions = ps.questions.map((q, idx) => {
            const isCorrect = parseInt(answers[idx]) === q.correctOptionIndex;
            if (isCorrect) correctCount++;
            return {
              ...q,
              studentResponse: answers[idx],
              isCorrect
            };
          });
          score = Math.round((correctCount / ps.questions.length) * 100);
          
          setTimeout(() => {
            addXP(40);
            showNotification(`Quiz complete! You scored ${score}%. +40 XP`, 'success');
          }, 100);
        } else if (ps.type === 'Theory') {
          // Simulated LLM grading logic using keyword checking
          evaluatedQuestions = ps.questions.map((q, idx) => {
            const answer = answers[idx] || '';
            let matchedKeywords = [];
            q.idealKeywords.forEach(kw => {
              if (answer.toLowerCase().includes(kw.toLowerCase())) {
                matchedKeywords.push(kw);
              }
            });
            const ratio = matchedKeywords.length / q.idealKeywords.length;
            const itemScore = Math.round(ratio * 100);
            
            let feedback = '';
            if (itemScore >= 80) {
              feedback = `Fantastic! Excellent answer covering key points: ${matchedKeywords.join(', ')}. Keep it up.`;
            } else if (itemScore >= 40) {
              feedback = `Good attempt. You highlighted ${matchedKeywords.join(', ')}. To improve, discuss missing details like: ${q.idealKeywords.filter(k => !matchedKeywords.includes(k)).join(', ')}.`;
            } else {
              feedback = `Review recommended. Try to outline technical aspects using terms: ${q.idealKeywords.join(', ')}.`;
            }

            return {
              ...q,
              studentResponse: answer,
              aiGrade: itemScore,
              aiFeedback: feedback
            };
          });
          score = Math.round(evaluatedQuestions.reduce((acc, curr) => acc + (curr.aiGrade || 0), 0) / ps.questions.length);
          
          setTimeout(() => {
            addXP(50);
            showNotification(`Theory set graded by AI! Overall Score: ${score}%. +50 XP`, 'success');
          }, 100);
        } else {
          // Coding evaluation simulation
          evaluatedQuestions = ps.questions.map((q, idx) => {
            const code = answers[idx] || '';
            const hasNext = code.includes('next()') || code.includes('next');
            const hasReqRes = code.includes('req') && code.includes('res');
            const isCorrect = hasNext && hasReqRes;
            
            return {
              ...q,
              studentResponse: code,
              isCorrect
            };
          });
          const correctCount = evaluatedQuestions.filter(q => q.isCorrect).length;
          score = Math.round((correctCount / ps.questions.length) * 100);
          
          setTimeout(() => {
            addXP(60);
            showNotification(`Code runner feedback loaded! Score: ${score}%. +60 XP`, 'success');
          }, 100);
        }

        return {
          ...ps,
          questions: evaluatedQuestions,
          isCompleted: true,
          overallScore: score
        };
      }
      return ps;
    }));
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

  // Resilient backend API integration helpers
  const fetchAllCourses = async () => {
    try {
      const res = await fetch('/api/courses');
      if (res.ok) {
        const data = await res.json();
        setCourses(data);
        return data;
      }
    } catch (e) {
      console.warn('API: fetchAllCourses failed, using mock data.', e);
    }
    return courses;
  };

  const fetchCourseById = async (courseId) => {
    try {
      const res = await fetch(`/api/courses/${courseId}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn(`API: fetchCourseById for ${courseId} failed, using mock data.`, e);
    }
    return courses.find(c => c.id === courseId);
  };

  const fetchMyCourses = async () => {
    try {
      const res = await fetch('/api/courses/my-courses');
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('API: fetchMyCourses failed, using mock data.', e);
    }
    return courses.filter(c => currentUser?.purchasedCourses?.includes(c.id));
  };

  const fetchMyCourseDetails = async (courseId) => {
    try {
      const res = await fetch(`/api/courses/my-courses/${courseId}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn(`API: fetchMyCourseDetails for ${courseId} failed, using mock data.`, e);
    }
    return courses.find(c => c.id === courseId);
  };

  const fetchModuleLessons = async (moduleId) => {
    try {
      const res = await fetch(`/api/courses/modules/${moduleId}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn(`API: fetchModuleLessons for ${moduleId} failed, filtering mock data.`, e);
    }
    for (const course of courses) {
      const mod = course.modules?.find(m => m.id === moduleId);
      if (mod) return mod.videos || [];
    }
    return [];
  };

  const fetchLessonDetails = async (lessonId) => {
    try {
      const res = await fetch(`/api/courses/lesson/${lessonId}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn(`API: fetchLessonDetails for ${lessonId} failed, using mock data.`, e);
    }
    for (const course of courses) {
      for (const mod of (course.modules || [])) {
        const video = mod.videos?.find(v => v.id === lessonId);
        if (video) return video;
      }
    }
    return null;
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
        interactions,
        progress,
        notification,
        login,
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
        fetchLessonDetails
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
