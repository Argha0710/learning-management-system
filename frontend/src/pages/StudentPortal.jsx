import React, { useContext, useState, useRef, useEffect } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { Search, Play, BookOpen, AlertCircle, HelpCircle, Send, CheckCircle2, ChevronRight, Award, Compass, Dribbble, Trophy, Sparkles, Code, MessageCircle, FileText, Brain } from 'lucide-react';
import { sendChatMessage, generateQuiz, checkQuiz, getQuiz } from '../services/quizApi.js';

export default function StudentPortal() {
  const { 
    currentUser, 
    courses, 
    purchasedCourses, 
    progress, 
    completeVideo, 
    updatePlaybackTimestamp, 
    interactions, 
    addInteraction, 
    addReplyToInteraction, 
    fetchDoubts,
    practiceSets, 
    generatePracticeSet, 
    submitPracticeSet,
    fetchMyPracticeSets,
    addXP,
    updateProfile,
    fetchAllCourses,
    fetchMyCourses,
    fetchCourseById,
    buyCourse,
    articles,
    fetchArticles,
    deleteAccount,
    showNotification
  } = useContext(AppContext);

  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'browse', 'practice', 'classroom', 'articles', 'tasks', 'profile'
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [previewCourse, setPreviewCourse] = useState(null);
  const [previewCourseData, setPreviewCourseData] = useState(null);
  
  // Browsing filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');

  // Video classroom variables
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [videoTime, setVideoTime] = useState(0);
  const [activeMilestone, setActiveMilestone] = useState(null);
  const [milestoneAnswer, setMilestoneAnswer] = useState('');
  const [milestoneFeedback, setMilestoneFeedback] = useState(null); // { isCorrect: boolean, msg: string }
  const videoRef = useRef(null);

  const [enrolledCourses, setEnrolledCourses] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      await fetchAllCourses();
      const myCourses = await fetchMyCourses();
      if (myCourses) {
        setEnrolledCourses(myCourses);
      }
      await fetchMyPracticeSets();
      await fetchArticles();
    };
    loadData();
  }, [currentUser]);

  // Lesson Quiz states
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizScore, setQuizScore] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);

  const handleGenerateQuiz = async () => {
    if (!selectedVideo || !selectedCourse) return;
    setQuizLoading(true);
    try {
      const moduleId = selectedCourse.modules?.find(m => 
        (m.videos || []).some(v => v.id === selectedVideo.id)
      )?.id;
      if (!moduleId) {
        showNotification('Could not find module for this lesson.', 'danger');
        setQuizLoading(false);
        return;
      }
      const res = await generateQuiz(moduleId, `${selectedVideo.title}: ${selectedCourse.title}`);
      if (res.success) {
        showNotification('Quiz generated successfully!', 'success');
        // Reload quiz data
        const quizRes = await checkQuiz(moduleId);
        if (quizRes.success && quizRes.quiz) {
          const quizDetail = await getQuiz(quizRes.quiz._id);
          if (quizDetail.success && quizDetail.quiz?.questions) {
            const mappedQuestions = quizDetail.quiz.questions.map(q => ({
              questionText: q.content,
              options: q.options || [],
              correctAnswer: q.correctOption
            }));
            setSelectedVideo(prev => ({ ...prev, questions: mappedQuestions }));
          }
        }
      }
    } catch (err) {
      showNotification('Failed to generate quiz. Please try again.', 'danger');
    }
    setQuizLoading(false);
  };

  // Accordion state
  const [expandedModuleId, setExpandedModuleId] = useState(null);

  // Chatbot state
  const [chatMessages, setChatMessages] = useState([
    { role: 'system', text: 'Hi! I am your Aether AI Assistant. Ask me anything about this video or course content.' }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [activeChatTab, setActiveChatTab] = useState('ai'); // 'ai' or 'notes'

  // Comments / timestamp state
  const [commentText, setCommentText] = useState('');

  // Practice Set states
  const [practiceCourseId, setPracticeCourseId] = useState('');
  const [practiceType, setPracticeType] = useState('MCQ');
  const [practiceDiff, setPracticeDiff] = useState('Intermediate');
  const [currentPracticeSet, setCurrentPracticeSet] = useState(null);
  const [practiceAnswers, setPracticeAnswers] = useState({});

  // Tasks (Todo list backed by local storage)
  const [tasks, setTasks] = useState(() => {
    return JSON.parse(localStorage.getItem('lms_todo_tasks')) || [
      { id: 't1', text: 'Watch system architecture deep dive lecture', completed: true },
      { id: 't2', text: 'Complete MongoDB pipeline aggregates practice set', completed: false }
    ];
  });
  const [newTaskText, setNewTaskText] = useState('');

  useEffect(() => {
    localStorage.setItem('lms_todo_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    const newTask = {
      id: `task-${Date.now()}`,
      text: newTaskText,
      completed: false
    };
    setTasks(prev => [...prev, newTask]);
    setNewTaskText('');
    addXP(5);
  };

  const handleToggleTask = (taskId) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const nextStatus = !t.completed;
        if (nextStatus) {
          addXP(10);
        }
        return { ...t, completed: nextStatus };
      }
      return t;
    }));
  };

  const handleRemoveTask = (taskId) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const handleClearCompleted = () => {
    // FIX: was `!prev.completed` which evaluates !array = false — deleted ALL tasks
    setTasks(prev => prev.filter(t => !t.completed));
  };


  // Profile forms state
  const [profileName, setProfileName] = useState(currentUser?.name || '');
  const [profileEmail, setProfileEmail] = useState(currentUser?.email || '');
  const [profilePassword, setProfilePassword] = useState('');

  // Fetch student purchases
  const studentOwnedCourses = enrolledCourses.length > 0 ? enrolledCourses : courses.filter(c => currentUser?.purchasedCourses?.includes(c.id));

  // Sync video time
  useEffect(() => {
    let interval;
    if (selectedVideo && videoRef.current) {
      interval = setInterval(() => {
        const currentTime = videoRef.current.currentTime;
        setVideoTime(currentTime);
        
        // Save timestamp in context (simulate auto-save every 5 seconds)
        if (Math.round(currentTime) % 5 === 0) {
          updatePlaybackTimestamp(selectedCourse.id, selectedVideo.id, currentTime);
        }

        // Check milestones
        const milestone = selectedVideo.milestones?.find(ms => 
          Math.abs(Math.round(currentTime) - ms.timestamp) <= 1
        );
        if (milestone && !progress[currentUser.id]?.[selectedCourse.id]?.completedVideos.includes(selectedVideo.id) && !activeMilestone) {
          videoRef.current.pause();
          setActiveMilestone(milestone);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [selectedVideo, selectedCourse, activeMilestone]);

  // Load last watched timestamp
  const startVideo = (course, video) => {
    setSelectedCourse(course);
    setSelectedVideo(video);
    setActiveTab('classroom');
    setActiveMilestone(null);
    setMilestoneFeedback(null);
    setMilestoneAnswer('');
    
    // Reset lesson quiz state
    setQuizAnswers({});
    setQuizScore(null);

    // Auto expand active module accordion
    if (course.modules) {
      const activeModule = course.modules.find(m => 
        (m.videos || []).some(v => v.id === video.id)
      );
      if (activeModule) {
        setExpandedModuleId(activeModule.id);
      }
    }
    
    // Fetch last timestamp
    const lastTime = progress[currentUser.id]?.[course.id]?.playbackTimestamps?.[video.id] || 0;
    setTimeout(() => {
      if (videoRef.current && video.type !== 'document' && video.type !== 'quiz') {
        videoRef.current.currentTime = lastTime;
        videoRef.current.play().catch(() => {});
      }
    }, 200);

    setChatMessages([
      { role: 'system', text: `Hi! I am your Aether AI Assistant. Ask me anything about "${video.title}" or course content.` }
    ]);

    // Fetch doubts for this lesson
    fetchDoubts(course.id, video.id);
  };

  // Milestone check
  const handleMilestoneSubmit = (e) => {
    e.preventDefault();
    if (milestoneAnswer === activeMilestone.correctAnswer) {
      setMilestoneFeedback({ isCorrect: true, msg: 'Correct! +15 XP earned. Video unlocked.' });
      addXP(15);
      setTimeout(() => {
        setActiveMilestone(null);
        setMilestoneFeedback(null);
        setMilestoneAnswer('');
        if (videoRef.current) videoRef.current.play();
      }, 2000);
    } else {
      setMilestoneFeedback({ isCorrect: false, msg: 'Incorrect. Please try again to unlock the video.' });
    }
  };

  // AI Chat via OpenRouter
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;
    
    const userMsg = { role: 'user', text: userInput };
    setChatMessages(prev => [...prev, userMsg]);
    setUserInput('');
    setIsChatLoading(true);

    try {
      const context = selectedVideo ? `${selectedVideo.title} - ${selectedCourse?.title || ''}` : '';
      const res = await sendChatMessage(userInput, context);
      if (res.success) {
        setChatMessages(prev => [...prev, { role: 'ai', text: res.reply }]);
      } else {
        setChatMessages(prev => [...prev, { role: 'ai', text: "I couldn't process that. Please try again." }]);
      }
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'ai', text: "AI service is temporarily unavailable. Please try again later." }]);
    }
    setIsChatLoading(false);
  };

  // Add discussion comment
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await addInteraction(selectedCourse.id, selectedVideo.id, videoTime, commentText);
    setCommentText('');
    await fetchDoubts(selectedCourse.id, selectedVideo.id);
  };

  // Generate Practice set
  const handleGeneratePractice = async (e) => {
    e.preventDefault();
    if (!practiceCourseId) return;
    const ps = await generatePracticeSet(practiceCourseId, practiceType, practiceDiff);
    setCurrentPracticeSet(ps);
    setPracticeAnswers({});
  };

  // Submit Practice
  const handlePracticeSubmit = async () => {
    if (!currentPracticeSet) return;
    const result = await submitPracticeSet(currentPracticeSet._id || currentPracticeSet.id, practiceAnswers);
    setCurrentPracticeSet(null);
  };

  // Filter courses
  const filteredCourses = courses.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) || c.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === 'All' || c.category === categoryFilter;
    const matchesDiff = difficultyFilter === 'All' || c.difficulty === difficultyFilter;
    return matchesSearch && matchesCat && matchesDiff && c.isApproved;
  });

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <div className="sidebar glass-panel">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="logo-container" style={{ display: 'flex', gap: '8px' }}>
            <Trophy style={{ color: 'var(--primary)' }} />
            <span className="logo-text" style={{ fontWeight: 800 }}>Student Portal</span>
          </div>
          <div className="sidebar-links">
            <div className={`sidebar-link ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
              <BookOpen size={20} />
              <span className="nav-label">Dashboard</span>
            </div>
            <div className={`sidebar-link ${activeTab === 'browse' ? 'active' : ''}`} onClick={() => setActiveTab('browse')}>
              <Compass size={20} />
              <span className="nav-label">Browse Courses</span>
            </div>
            <div className={`sidebar-link ${activeTab === 'articles' ? 'active' : ''}`} onClick={() => setActiveTab('articles')}>
              <FileText size={20} />
              <span className="nav-label">Articles</span>
            </div>
            <div className={`sidebar-link ${activeTab === 'tasks' ? 'active' : ''}`} onClick={() => setActiveTab('tasks')}>
              <CheckCircle2 size={20} />
              <span className="nav-label">My Task</span>
            </div>
            <div className={`sidebar-link ${activeTab === 'practice' ? 'active' : ''}`} onClick={() => setActiveTab('practice')}>
              <Brain size={20} />
              <span className="nav-label">Practice Arena</span>
            </div>
            <div className={`sidebar-link ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
              <Award size={20} />
              <span className="nav-label">My Profile</span>
            </div>
          </div>
        </div>
        <div className="user-info" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Logged in as Student</span>
          <h4 style={{ fontSize: '0.9rem' }}>{currentUser.name}</h4>
        </div>
      </div>

      <div className="main-content">
        
        {/* VIEW 1: MY LEARNING DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div>
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Student Learning Dashboard</h2>
              <p style={{ color: 'var(--text-muted)' }}>Resume lessons, check daily streak calendar, and track your achievements.</p>
            </div>

            {/* Stats row - clean and compact */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', maxWidth: '600px' }}>
              <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--bg-card)', borderRadius: '10px' }}>
                <div style={{ background: 'var(--primary-light)', padding: '10px', borderRadius: '8px', display: 'flex' }}>
                  <BookOpen size={20} style={{ color: 'var(--primary)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Enrolled Courses</span>
                  <h3 style={{ fontSize: '1.5rem', marginTop: '2px', fontWeight: 800 }}>{studentOwnedCourses.length}</h3>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--bg-card)', borderRadius: '10px' }}>
                <div style={{ background: 'rgba(255, 69, 0, 0.1)', padding: '10px', borderRadius: '8px', display: 'flex' }}>
                  <Sparkles size={20} style={{ color: 'var(--streak-color)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Current Streak</span>
                  <h3 style={{ fontSize: '1.5rem', marginTop: '2px', fontWeight: 800 }}>{currentUser.streak || 0} Days</h3>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-title)' }}>My Enrolled Courses</h3>
              
              {studentOwnedCourses.length === 0 ? (
                <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
                  <AlertCircle size={48} style={{ color: 'var(--primary)' }} />
                  <h3>No enrolled courses found</h3>
                  <p style={{ color: 'var(--text-muted)', maxWidth: '400px' }}>Head over to the Course Browser to find your first study track and earn XP badges.</p>
                  <button className="btn btn-primary" onClick={() => setActiveTab('browse')}>Explore Catalog</button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {studentOwnedCourses.map(course => {
                    const courseProg = progress[currentUser.id]?.[course.id] || { completedVideos: [], overallProgressPercentage: 0 };
                    const nextVideo = (course.modules || [])[0]?.videos?.[0]; // Default start video

                    return (
                      <div key={course.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '2rem', background: 'var(--bg-card)' }}>
                        <img src={course.thumbnailUrl} alt={course.title} style={{ width: '120px', height: '80px', objectFit: 'cover', borderRadius: '8px' }} />
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          <h3 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-title)' }}>{course.title}</h3>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            <span>Instructor: {course.teacherName}</span>
                            <span>Lessons Completed: {courseProg.completedVideos?.length} / {course.modules?.reduce((acc, m) => acc + (m.videos?.length || 0), 0) || 0}</span>
                          </div>
                          {/* Progress Bar */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
                            <div style={{ flex: 1, height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                              <div style={{ width: `${courseProg.overallProgressPercentage}%`, height: '100%', background: 'var(--primary)' }} />
                            </div>
                            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{courseProg.overallProgressPercentage}%</span>
                          </div>
                        </div>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          {nextVideo && (
                            <button className="btn btn-primary" onClick={() => startVideo(course, nextVideo)}>
                              <Play size={16} /> Resume Learning
                            </button>
                          )}
                          {courseProg.certificateIssued && (
                            <a href={courseProg.certificateUrl} target="_blank" rel="noreferrer" className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
                              🎓 View Certificate
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: BROWSE COURSES */}
        {activeTab === 'browse' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Explore Course Index</h2>
                <p style={{ color: 'var(--text-muted)' }}>Discover high-fidelity classes and unlock credentials.</p>
              </div>
              
              {/* Filters */}
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <div style={{ position: 'relative' }}>
                  <Search size={18} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
                  <input 
                    type="text" 
                    placeholder="Search courses..." 
                    className="form-control" 
                    style={{ paddingLeft: '36px', width: '220px' }} 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <select className="form-control" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                  <option value="All">All Categories</option>
                  <option value="Development">Development</option>
                  <option value="Artificial Intelligence">AI / ML</option>
                  <option value="Cybersecurity">Cybersecurity</option>
                </select>
                <select className="form-control" value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)}>
                  <option value="All">All Levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            {/* Courses grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
              {filteredCourses.map(course => (
                <div key={course.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', borderRadius: '12px', overflow: 'hidden' }}>
                  <img src={course.thumbnailUrl} alt={course.title} style={{ height: '180px', width: '100%', objectFit: 'cover' }} />
                  <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase' }}>{course.category}</span>
                    <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-title)' }}>{course.title}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', flex: 1 }}>{course.description.substring(0, 100)}...</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                      <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--primary)' }}>${course.price}</span>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn btn-secondary btn-sm" onClick={async () => {
                          const detailed = await fetchCourseById(course.id);
                          setPreviewCourseData(detailed);
                          setPreviewCourse(course);
                        }}>Preview</button>
                        {(enrolledCourses.some(c => c.id === course.id) || currentUser.purchasedCourses?.includes(course.id)) ? (
                          <button className="btn btn-secondary btn-sm" onClick={() => setActiveTab('dashboard')}>Owned</button>
                        ) : (
                          <button className="btn btn-primary btn-sm" onClick={() => buyCourse(course.id)}>Enroll</button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Course Preview Modal */}
            {previewCourse && (
              <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={() => { setPreviewCourse(null); setPreviewCourseData(null); }}>
                <div className="glass-panel" style={{ maxWidth: '700px', width: '100%', maxHeight: '85vh', overflowY: 'auto', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }} onClick={e => e.stopPropagation()}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-title)' }}>Course Preview</h2>
                    <button className="btn btn-secondary btn-sm" onClick={() => { setPreviewCourse(null); setPreviewCourseData(null); }}>Close</button>
                  </div>
                  <img src={previewCourse.thumbnailUrl} alt={previewCourse.title} style={{ width: '100%', height: '220px', objectFit: 'cover', borderRadius: '8px' }} />
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.75rem', background: 'var(--primary-light)', color: 'var(--primary)', padding: '3px 10px', borderRadius: '10px', fontWeight: 700 }}>{previewCourse.category}</span>
                    <span style={{ fontSize: '0.75rem', background: 'var(--bg-secondary)', padding: '3px 10px', borderRadius: '10px', color: 'var(--text-muted)' }}>{previewCourse.difficulty}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>By {previewCourse.teacherName}</span>
                  </div>
                  <p style={{ fontSize: '0.9rem', lineHeight: 1.7, color: 'var(--text-main)' }}>{previewCourse.description}</p>
                  {previewCourseData?.modules?.length > 0 && (
                    <div>
                      <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Course Curriculum ({previewCourseData.modules.length} modules)</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {previewCourseData.modules.map((m, idx) => (
                          <div key={m.id || idx} style={{ padding: '0.75rem 1rem', background: 'var(--bg-secondary)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Module {idx + 1}: {m.title}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.videos?.length || 0} lessons</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                    <span style={{ fontWeight: 800, fontSize: '1.5rem', color: 'var(--primary)' }}>${previewCourse.price}</span>
                    {(enrolledCourses.some(c => c.id === previewCourse.id) || currentUser.purchasedCourses?.includes(previewCourse.id)) ? (
                      <button className="btn btn-secondary" onClick={() => { setPreviewCourse(null); setPreviewCourseData(null); setActiveTab('dashboard'); }}>Go to Dashboard</button>
                    ) : (
                      <button className="btn btn-primary" onClick={() => { const id = previewCourse.id; setPreviewCourse(null); setPreviewCourseData(null); buyCourse(id); }}>Enroll Now</button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: PRACTICE ARENA */}
        {activeTab === 'practice' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div>
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Interactive Practice Arena</h2>
              <p style={{ color: 'var(--text-muted)' }}>Generate personalized quizzes with instant self-grading. Test your knowledge and track your weak areas.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '2rem' }}>
              {/* Creator Form */}
              <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h3>Generate Practice Quiz</h3>
                <form onSubmit={handleGeneratePractice} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div className="form-group">
                    <label className="form-label">Select Course Scope</label>
                    <select className="form-control" required value={practiceCourseId} onChange={(e) => setPracticeCourseId(e.target.value)}>
                      <option value="">-- Choose Course --</option>
                      {studentOwnedCourses.map(c => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Question Mode</label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="button" className={`btn ${practiceType === 'MCQ' ? 'btn-primary' : 'btn-secondary'}`} style={{ flex: 1, padding: '8px' }} onClick={() => setPracticeType('MCQ')}>MCQ</button>
                      <button type="button" className={`btn ${practiceType === 'Theory' ? 'btn-primary' : 'btn-secondary'}`} style={{ flex: 1, padding: '8px' }} onClick={() => setPracticeType('Theory')}>Theory</button>
                      <button type="button" className={`btn ${practiceType === 'Coding' ? 'btn-primary' : 'btn-secondary'}`} style={{ flex: 1, padding: '8px' }} onClick={() => setPracticeType('Coding')}>Code</button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Difficulty Tier</label>
                    <select className="form-control" value={practiceDiff} onChange={(e) => setPracticeDiff(e.target.value)}>
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>

                  <button type="submit" className="btn btn-xp" style={{ width: '100%' }}>
                    Build Practice Set <Sparkles size={16} />
                  </button>
                </form>
              </div>

              {/* Active Quiz Sheet */}
              <div className="glass-panel" style={{ padding: '2rem' }}>
                {currentPracticeSet ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--primary)', fontWeight: 700 }}>{currentPracticeSet.difficulty} Level</span>
                        <h3 style={{ fontSize: '1.25rem' }}>Active Practice: {currentPracticeSet.type}</h3>
                      </div>
                      <button className="btn btn-secondary btn-sm" onClick={() => setCurrentPracticeSet(null)}>Cancel</button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                      {currentPracticeSet.questions.map((q, qIdx) => (
                        <div key={qIdx} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                          <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Q{qIdx + 1}: {q.questionText || q.content || q.question}</h4>
                          
                          {currentPracticeSet.type === 'MCQ' && (q.options || []).length > 0 && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                              {q.options.map((opt, oIdx) => (
                                <label key={oIdx} className="glass-panel" style={{ 
                                  display: 'flex', 
                                  alignItems: 'center', 
                                  gap: '10px', 
                                  padding: '10px 15px', 
                                  cursor: 'pointer',
                                  borderColor: practiceAnswers[qIdx] === String(oIdx) ? 'var(--primary)' : 'var(--border-color)',
                                  background: practiceAnswers[qIdx] === String(oIdx) ? 'var(--primary-light)' : 'transparent'
                                }}>
                                  <input 
                                    type="radio" 
                                    name={`q-${qIdx}`} 
                                    value={oIdx} 
                                    checked={practiceAnswers[qIdx] === String(oIdx)}
                                    onChange={(e) => setPracticeAnswers(prev => ({ ...prev, [qIdx]: e.target.value }))}
                                    style={{ accentColor: 'var(--primary)' }}
                                  />
                                  <span style={{ fontSize: '0.85rem' }}>{opt}</span>
                                </label>
                              ))}
                            </div>
                          )}

                          {currentPracticeSet.type === 'Theory' && (
                            <textarea 
                              className="form-control" 
                              rows={4} 
                              placeholder="Type out your detailed response here. Use relevant architectural terms for AI feedback grading."
                              value={practiceAnswers[qIdx] || ''}
                              onChange={(e) => setPracticeAnswers(prev => ({ ...prev, [qIdx]: e.target.value }))}
                            />
                          )}

                          {currentPracticeSet.type === 'Coding' && (
                            <div style={{ fontFamily: 'var(--font-mono)' }}>
                              <textarea 
                                className="form-control" 
                                rows={6} 
                                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', background: '#090d16', color: '#68efad' }}
                                value={practiceAnswers[qIdx] || ''}
                                onChange={(e) => setPracticeAnswers(prev => ({ ...prev, [qIdx]: e.target.value }))}
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    <button className="btn btn-primary" onClick={handlePracticeSubmit} style={{ marginTop: '1rem' }}>
                      Submit Answers for AI Evaluation
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <h3>Recent Practice Sets History</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {practiceSets.map(ps => (
                        <div key={ps._id || ps.id} className="glass-panel" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(ps.createdAt).toLocaleDateString()}</span>
                            <h4 style={{ fontSize: '0.95rem', fontFamily: 'var(--font-title)', marginTop: '2px' }}>{ps.courseTitle} ({ps.type})</h4>
                            <span style={{ fontSize: '0.75rem', background: 'var(--bg-secondary)', padding: '2px 8px', borderRadius: '10px' }}>{ps.difficulty}</span>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            {ps.isCompleted ? (
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--success)' }}>{ps.overallScore}%</span>
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Auto-Graded</span>
                              </div>
                            ) : (
                              <span style={{ color: 'var(--warning)', fontSize: '0.85rem' }}>Pending</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* VIEW: TECHNICAL ARTICLES */}
        {activeTab === 'articles' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {selectedArticle ? (
              <div style={{ maxWidth: '800px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <button className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setSelectedArticle(null)}>Back to Articles</button>
                <div className="glass-panel" style={{ padding: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', background: 'var(--primary-light)', padding: '3px 10px', borderRadius: '10px' }}>{selectedArticle.category}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{selectedArticle.readTime} min read · {new Date(selectedArticle.createdAt).toLocaleDateString()} · {selectedArticle.views} views</span>
                  </div>
                  <h1 style={{ fontSize: '1.8rem', fontFamily: 'var(--font-title)', marginBottom: '0.75rem' }}>{selectedArticle.title}</h1>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>By {selectedArticle.author?.fullName || 'Instructor'}</p>
                  {selectedArticle.coverImage && (
                    <img src={selectedArticle.coverImage} alt={selectedArticle.title} style={{ width: '100%', maxHeight: '400px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1.5rem' }} />
                  )}
                  <div style={{ fontSize: '0.95rem', lineHeight: 1.8, color: 'var(--text-main)', whiteSpace: 'pre-wrap' }}>{selectedArticle.content}</div>
                  {selectedArticle.tags && selectedArticle.tags.length > 0 && (
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                      {selectedArticle.tags.map((tag, idx) => (
                        <span key={idx} style={{ fontSize: '0.7rem', background: 'var(--bg-secondary)', padding: '3px 8px', borderRadius: '8px', color: 'var(--text-muted)' }}>#{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div>
                  <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Articles & Deep Dives</h2>
                  <p style={{ color: 'var(--text-muted)' }}>Read specialized walkthroughs written by senior instructors to gain deeper insights.</p>
                </div>
                {articles.length === 0 ? (
                  <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
                    <FileText size={48} style={{ color: 'var(--primary)' }} />
                    <h3>No Articles Yet</h3>
                    <p style={{ color: 'var(--text-muted)', maxWidth: '400px' }}>Our instructors are preparing in-depth technical articles. Check back soon for expert content.</p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                    {articles.map(article => (
                      <div key={article._id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', borderRadius: '12px', overflow: 'hidden', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }} onClick={() => setSelectedArticle(article)} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)'; }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
                        {article.coverImage && <img src={article.coverImage} alt={article.title} style={{ height: '160px', width: '100%', objectFit: 'cover' }} />}
                        <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', background: 'var(--primary-light)', padding: '2px 8px', borderRadius: '10px' }}>{article.category}</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{article.readTime} min read</span>
                          </div>
                          <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-title)', margin: 0 }}>{article.title}</h3>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', flex: 1, margin: 0 }}>{article.excerpt || article.content.substring(0, 150)}...</p>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: 'auto' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>By {article.author?.fullName || 'Instructor'}</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(article.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* VIEW: STUDENT TODO TASKS */}
        {activeTab === 'tasks' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '600px', margin: '0 auto', width: '100%' }}>
            <div>
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>My Study Task Board</h2>
              <p style={{ color: 'var(--text-muted)' }}>Keep track of your learning objectives locally. Complete tasks to get bonus XP checkins.</p>
            </div>

            {/* Progress metrics */}
            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'var(--bg-card)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 600 }}>
                <span>Completion Status</span>
                <span>{tasks.filter(t => t.completed).length} / {tasks.length} Done</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${tasks.length > 0 ? (tasks.filter(t => t.completed).length / tasks.length) * 100 : 0}%`, height: '100%', background: 'var(--secondary)', transition: 'width 0.3s ease' }} />
              </div>
            </div>

            {/* Todo Input form */}
            <form onSubmit={handleAddTask} className="glass-panel" style={{ padding: '1.25rem', display: 'flex', gap: '8px', background: 'var(--bg-card)' }}>
              <input 
                type="text" 
                className="form-control" 
                placeholder="What is your next study milestone?" 
                value={newTaskText} 
                onChange={(e) => setNewTaskText(e.target.value)} 
              />
              <button type="submit" className="btn btn-primary">Add Task</button>
            </form>

            {/* Todo Items lists */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {tasks.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No task items scheduled. Type above to add a new task.</div>
              ) : (
                tasks.map(t => (
                  <div key={t.id} className="glass-panel" style={{ padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-card)', borderColor: t.completed ? 'var(--secondary)' : 'var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => handleToggleTask(t.id)}>
                      <input 
                        type="checkbox" 
                        checked={t.completed} 
                        onChange={() => {}} 
                        style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--secondary)' }} 
                      />
                      <span style={{ fontSize: '0.95rem', textDecoration: t.completed ? 'line-through' : 'none', color: t.completed ? 'var(--text-muted)' : 'var(--text-main)' }}>{t.text}</span>
                    </div>
                    <button className="btn btn-secondary btn-sm" style={{ padding: '4px 8px', border: 'none', color: 'var(--danger)' }} onClick={() => handleRemoveTask(t.id)}>
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>

            {tasks.some(t => t.completed) && (
              <button className="btn btn-secondary" style={{ color: 'var(--danger)', width: '100%' }} onClick={handleClearCompleted}>
                Clear Completed Tasks
              </button>
            )}
          </div>
        )}

        {/* VIEW: MY STUDENT PROFILE */}
        {activeTab === 'profile' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
            <div>
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>My Account & Profile</h2>
              <p style={{ color: 'var(--text-muted)' }}>Manage account credentials and review credentials.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1.5fr', gap: '2rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* Profile summary card */}
                <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', background: 'var(--bg-card)', textAlign: 'center' }}>
                  <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 800 }}>
                    {currentUser.name[0].toUpperCase()}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-title)' }}>{currentUser.name}</h3>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{currentUser.email}</span>
                  </div>
                  <div style={{ background: 'var(--primary-light)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)' }}>
                    LEVEL {currentUser.level || 1} SCHOLAR
                  </div>
                </div>

                {/* Achievements / Badges list */}
                <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', background: 'var(--bg-card)' }}>
                  <h4 style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '1rem' }}><Award size={18} style={{ color: 'var(--accent-gold)' }} /> Badges Unlocked</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {(currentUser.badges || []).map((badge, idx) => (
                      <div key={idx} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
                        <div style={{ fontSize: '1.25rem' }}>🏆</div>
                        <h5 style={{ fontSize: '0.75rem', fontWeight: 700, marginTop: '4px' }}>{badge}</h5>
                      </div>
                    ))}
                    {(currentUser.badges || []).length === 0 && (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No badges unlocked yet. Attend video milestones to earn badges!</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Profile details form */}
              <div className="glass-panel" style={{ padding: '2rem', background: 'var(--bg-card)' }}>
                <h4 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Account Details Settings</h4>
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    const profileData = { name: profileName, email: profileEmail };
                    if (profilePassword) {
                      profileData.password = profilePassword;
                    }
                    updateProfile(profileData);
                    setProfilePassword('');
                  }} 
                  style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
                >
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input type="text" className="form-control" value={profileName} onChange={(e) => setProfileName(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input type="email" className="form-control" value={profileEmail} onChange={(e) => setProfileEmail(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Update Password (leave empty to keep current)</label>
                    <input type="password" className="form-control" placeholder="••••••••" value={profilePassword} onChange={(e) => setProfilePassword(e.target.value)} />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Details Settings</button>
                </form>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid rgba(239,68,68,0.3)' }}>
              <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: 'var(--danger, #ef4444)' }}>Danger Zone</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Permanently delete your account and all associated data. This action cannot be undone.</p>
              <button
                className="btn btn-sm"
                style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}
                onClick={async () => {
                  if (window.confirm('Are you sure you want to delete your account? This cannot be undone.')) {
                    const success = await deleteAccount();
                    if (success) window.location.href = '/';
                  }
                }}
              >Delete My Account</button>
            </div>
          </div>
        )}

        {/* VIEW 4: ACTIVE CLASSROOM WORKSPACE */}
        {activeTab === 'classroom' && selectedCourse && selectedVideo && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Header - separate dashboard button not required */}
            <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase' }}>Active Classroom: {selectedCourse.title}</span>
              <h2 style={{ fontSize: '1.6rem', marginTop: '4px', fontFamily: 'var(--font-title)' }}>{selectedVideo.title}</h2>
            </div>

            {/* Core Classroom layout: Left Player, Right Modules Accordion */}
            <div style={{ display: 'grid', gridTemplateColumns: '2.5fr 1fr', gap: '2rem', alignItems: 'start' }}>
              
              {/* Left Column: Polymorphic content viewer */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="glass-panel" style={{ padding: '1rem', background: '#090d16', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
                  
                  {/* VIDEO RENDERER */}
                  {(!selectedVideo.type || selectedVideo.type === 'video') && (
                    <div className="video-player-container" style={{ position: 'relative', width: '100%', background: '#000', borderRadius: '8px', overflow: 'hidden', aspectRatio: '16/9' }}>
                      <video 
                        ref={videoRef}
                        className="custom-video" 
                        controls 
                        src={selectedVideo.videoUrl} 
                        onEnded={() => completeVideo(selectedCourse.id, selectedVideo.id)}
                      />

                      {/* Interactive Milestone Popup Overlay */}
                      {activeMilestone && (
                        <div className="milestone-overlay">
                          <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2rem', background: 'var(--bg-secondary)', border: '2px solid var(--primary)' }}>
                            <div style={{ display: 'flex', gap: '8px', color: 'var(--primary)', marginBottom: '0.75rem' }}>
                              <AlertCircle size={20} />
                              <span style={{ fontWeight: 700 }}>Interactive Milestone Question</span>
                            </div>
                            <h4 style={{ fontSize: '0.95rem', marginBottom: '1.25rem' }}>{activeMilestone.question}</h4>
                            <form onSubmit={handleMilestoneSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                              {activeMilestone.options.map((opt, idx) => (
                                <label key={idx} style={{ display: 'flex', gap: '10px', fontSize: '0.85rem', cursor: 'pointer', background: 'var(--bg-card)', padding: '10px', borderRadius: '6px' }}>
                                  <input 
                                    type="radio" 
                                    name="milestone-options" 
                                    value={opt} 
                                    checked={milestoneAnswer === opt}
                                    onChange={(e) => setMilestoneAnswer(e.target.value)}
                                  />
                                  <span>{opt}</span>
                                </label>
                              ))}
                              <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>Submit and Unlock</button>
                            </form>
                            {milestoneFeedback && (
                              <div style={{ 
                                marginTop: '1rem', 
                                padding: '8px', 
                                borderRadius: '4px', 
                                fontSize: '0.85rem', 
                                background: milestoneFeedback.isCorrect ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                                color: milestoneFeedback.isCorrect ? 'var(--secondary)' : 'var(--danger)'
                              }}>
                                {milestoneFeedback.msg}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* DOCUMENT RENDERER */}
                  {selectedVideo.type === 'document' && (
                    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', background: 'var(--bg-card)', borderRadius: '8px', minHeight: '380px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '8px', color: 'var(--secondary)' }}>
                          <FileText size={22} />
                          <span style={{ fontWeight: 700 }}>Reading Handout / Guide</span>
                        </div>
                        {selectedVideo.fileUrl && (
                          <a href={selectedVideo.fileUrl} download className="btn btn-secondary btn-sm" target="_blank" rel="noreferrer">
                            Download Attached File
                          </a>
                        )}
                      </div>
                      <div className="document-notes-body" style={{ fontSize: '0.95rem', color: 'var(--text-main)', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', whiteSpace: 'pre-wrap', lineHeight: '1.6', flex: 1 }}>
                        {selectedVideo.content || 'No text content available.'}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                        {progress[currentUser.id]?.[selectedCourse.id]?.completedVideos.includes(selectedVideo.id) ? (
                          <span style={{ color: 'var(--secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <CheckCircle2 size={18} /> Lesson Completed (+25 XP)
                          </span>
                        ) : (
                          <button className="btn btn-primary" onClick={() => completeVideo(selectedCourse.id, selectedVideo.id)}>
                            Mark Lesson as Read & Completed
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* QUIZ RENDERER */}
                  {selectedVideo.type === 'quiz' && (
                    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', background: 'var(--bg-card)', borderRadius: '8px', minHeight: '380px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '8px', color: 'var(--accent-purple)' }}>
                          <HelpCircle size={22} />
                          <span style={{ fontWeight: 700 }}>Lesson Quiz: Conceptual Review</span>
                        </div>
                        {(!selectedVideo.questions || selectedVideo.questions.length === 0) && (
                          <button className="btn btn-primary btn-sm" onClick={handleGenerateQuiz} disabled={quizLoading}>
                            {quizLoading ? 'Generating...' : 'Generate AI Quiz'} <Sparkles size={14} />
                          </button>
                        )}
                      </div>
                      
                      {quizScore !== null ? (
                        /* QUIZ RESULT PANEL */
                        <div style={{ textAlign: 'center', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
                          <div style={{ fontSize: '3rem' }}>🏆</div>
                          <h3>Quiz Submitted Successfully!</h3>
                          <p style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>
                            Your Score: {quizScore}%
                          </p>
                          <p style={{ color: 'var(--text-muted)', maxWidth: '400px' }}>
                            {quizScore >= 80 ? 'Excellent work! You have mastered this concept and unlocked the completion reward.' : 'Review the documentation/videos and try again to improve your score.'}
                          </p>
                          <button className="btn btn-secondary" onClick={() => { setQuizScore(null); setQuizAnswers({}); }}>
                            Retake Quiz
                          </button>
                        </div>
                      ) : (
                        /* QUIZ SHEET PANEL */
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
                          {(selectedVideo.questions || []).map((q, qIdx) => (
                            <div key={qIdx} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                              <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Q{qIdx + 1}: {q.questionText}</h4>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {q.options?.map((opt, oIdx) => (
                                  <label key={oIdx} className="glass-panel" style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '10px', 
                                    padding: '8px 12px', 
                                    cursor: 'pointer',
                                    borderColor: quizAnswers[qIdx] === opt ? 'var(--primary)' : 'var(--border-color)',
                                    background: quizAnswers[qIdx] === opt ? 'var(--primary-light)' : 'transparent'
                                  }}>
                                    <input 
                                      type="radio" 
                                      name={`les-quiz-${qIdx}`} 
                                      value={opt} 
                                      checked={quizAnswers[qIdx] === opt}
                                      onChange={(e) => setQuizAnswers(prev => ({ ...prev, [qIdx]: e.target.value }))}
                                      style={{ accentColor: 'var(--primary)' }}
                                    />
                                    <span style={{ fontSize: '0.85rem' }}>{opt}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          ))}
                          <button 
                            className="btn btn-primary" 
                            style={{ marginTop: '1rem' }}
                            onClick={() => {
                              const questions = selectedVideo.questions || [];
                              let correct = 0;
                              questions.forEach((q, qIdx) => {
                                if (quizAnswers[qIdx] === q.correctAnswer) {
                                  correct++;
                                }
                              });
                              const score = Math.round((correct / questions.length) * 100);
                              setQuizScore(score);
                              if (score >= 80) {
                                completeVideo(selectedCourse.id, selectedVideo.id);
                              }
                            }}
                          >
                            Submit Answers
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                </div>
              </div>

              {/* Right Column: Syllabus outline (Accordion style) */}
              <div className="glass-panel" style={{ padding: '1.5rem', background: 'var(--bg-card)', maxHeight: '600px', overflowY: 'auto' }}>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', fontFamily: 'var(--font-title)' }}>Syllabus & Lessons</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {selectedCourse.modules?.map(mod => {
                    const isExpanded = expandedModuleId === mod.id;
                    const lessons = mod.videos || []; // Videos list acts as lessons lists
                    
                    return (
                      <div key={mod.id} style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                        <div 
                          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', padding: '6px 0' }}
                          onClick={() => setExpandedModuleId(expandedModuleId === mod.id ? null : mod.id)}
                        >
                          <h4 style={{ fontSize: '0.9rem', color: 'var(--text-main)', margin: 0, fontWeight: 600 }}>{mod.title}</h4>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{isExpanded ? '▲' : '▼'}</span>
                        </div>
                        
                        {isExpanded && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingLeft: '8px', marginTop: '4px' }}>
                            {lessons.map(vid => {
                              const isCompleted = progress[currentUser.id]?.[selectedCourse.id]?.completedVideos.includes(vid.id);
                              const isActive = selectedVideo.id === vid.id;
                              
                              return (
                                <div 
                                  key={vid.id} 
                                  className="glass-panel" 
                                  style={{ 
                                    padding: '8px 12px', 
                                    display: 'flex', 
                                    justifyContent: 'space-between', 
                                    alignItems: 'center',
                                    cursor: 'pointer',
                                    borderColor: isActive ? 'var(--primary)' : 'var(--border-color)',
                                    background: isActive ? 'var(--primary-light)' : 'transparent'
                                  }}
                                  onClick={() => startVideo(selectedCourse, vid)}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                                    {vid.type === 'document' ? (
                                      <FileText size={14} style={{ color: 'var(--secondary)', flexShrink: 0 }} />
                                    ) : vid.type === 'quiz' ? (
                                      <HelpCircle size={14} style={{ color: 'var(--accent-purple)', flexShrink: 0 }} />
                                    ) : (
                                      <Play size={14} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                                    )}
                                    <span style={{ fontSize: '0.8rem', fontWeight: isActive ? 600 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{vid.title}</span>
                                  </div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                                    {vid.duration && (
                                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{Math.floor(vid.duration / 60)} min</span>
                                    )}
                                    {isCompleted && <CheckCircle2 size={14} style={{ color: 'var(--success)' }} />}
                                  </div>
                                </div>
                              );
                            })}
                            {lessons.length === 0 && (
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', padding: '4px' }}>No items in this section.</span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Bottom Row: AI Chat & Doubt Board side-by-side */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
              
              {/* Bottom Left: Aether AI Chat */}
              <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '450px', background: 'var(--bg-card)' }}>
                <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Brain size={18} style={{ color: 'var(--primary)' }} />
                  <h3 style={{ fontSize: '1rem', margin: 0 }}>Aether AI Chat</h3>
                </div>
                
                <div style={{ flex: 1, padding: '1.25rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {chatMessages.map((msg, idx) => (
                    <div key={idx} style={{ 
                      alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                      background: msg.role === 'user' ? 'var(--primary)' : msg.role === 'system' ? 'var(--bg-secondary)' : 'var(--primary-light)',
                      color: msg.role === 'user' ? '#fff' : 'var(--text-main)',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      maxWidth: '85%',
                      fontSize: '0.85rem'
                    }}>
                      {msg.text}
                    </div>
                  ))}
                  {isChatLoading && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>AI is checking video transcripts...</div>
                  )}
                </div>
                
                <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '8px', padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
                  <input 
                    type="text" 
                    placeholder="Ask about thread scaling..." 
                    className="form-control" 
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary" style={{ padding: '0 12px' }}><Send size={16} /></button>
                </form>
              </div>

              {/* Bottom Right: Doubt Board */}
              <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '450px', background: 'var(--bg-card)' }}>
                <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <MessageCircle size={18} style={{ color: 'var(--secondary)' }} />
                  <h3 style={{ fontSize: '1rem', margin: 0 }}>Doubt Board</h3>
                </div>

                <div style={{ flex: 1, padding: '1.25rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {interactions.filter(item => item.course === selectedCourse.id && item.lesson === selectedVideo.id).map(item => (
                    <div key={item._id || item.id} className="glass-panel" style={{ padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'var(--bg-primary)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        <span style={{ fontWeight: 600 }}>{item.student?.fullName || item.studentName || 'Student'}</span>
                        {item.timestamp && (
                          <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '1px 6px', borderRadius: '4px' }}>
                            Time: {Math.floor(item.timestamp / 60)}:{(item.timestamp % 60).toString().padStart(2, '0')}
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: '0.85rem' }}>{item.question}</p>
                      {(item.replies || []).map((rep, rIdx) => (
                        <div key={rIdx} style={{ marginLeft: '1rem', borderLeft: '2px solid var(--border-color)', paddingLeft: '8px', marginTop: '4px' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 600, display: 'block' }}>{rep.name || rep.user?.fullName || 'Reply'}</span>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{rep.text}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                  {interactions.filter(item => item.course === selectedCourse.id && item.lesson === selectedVideo.id).length === 0 && (
                    <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No doubts posted for this lesson.</div>
                  )}
                </div>

                <form onSubmit={handleCommentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>Post question at:</span>
                    <span>{Math.floor(videoTime / 60)}:{(Math.round(videoTime) % 60).toString().padStart(2, '0')}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input 
                      type="text" 
                      placeholder="Why does this happen?" 
                      className="form-control" 
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary" style={{ padding: '0 12px' }}><Send size={16} /></button>
                  </div>
                </form>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
