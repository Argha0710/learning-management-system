import React, { useContext, useState, useRef, useEffect } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { Search, Play, BookOpen, AlertCircle, HelpCircle, Send, CheckCircle2, ChevronRight, Award, Compass, Dribbble, Trophy, Sparkles, Code, MessageCircle, FileText, Brain } from 'lucide-react';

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
    practiceSets, 
    generatePracticeSet, 
    submitPracticeSet,
    addXP 
  } = useContext(AppContext);

  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'browse', 'practice', 'classroom'
  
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

  // Fetch student purchases
  const studentOwnedCourses = courses.filter(c => currentUser.purchasedCourses?.includes(c.id));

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
    
    // Fetch last timestamp
    const lastTime = progress[currentUser.id]?.[course.id]?.playbackTimestamps?.[video.id] || 0;
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = lastTime;
        videoRef.current.play().catch(() => {});
      }
    }, 200);

    setChatMessages([
      { role: 'system', text: `Hi! I am your Aether AI Assistant. Ask me anything about "${video.title}" or course content.` }
    ]);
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

  // AI Chat simulation (RAG)
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;
    
    const userMsg = { role: 'user', text: userInput };
    setChatMessages(prev => [...prev, userMsg]);
    setUserInput('');
    setIsChatLoading(true);

    setTimeout(() => {
      let replyText = "I parsed the course data, but I couldn't find a precise match. Try asking about async thread configurations or vector indexes.";
      if (userInput.toLowerCase().includes('libuv') || userInput.toLowerCase().includes('thread')) {
        replyText = "In Node.js, the Libuv thread pool manages asynchronous heavy operations like file systems (fs), dns lookups, and crypto hashing. By default, it allocates 4 worker threads. You can configure this up to 128 by setting UV_THREADPOOL_SIZE on process boot.";
      } else if (userInput.toLowerCase().includes('rag') || userInput.toLowerCase().includes('vector')) {
        replyText = "Vector embeddings represent text fragments as arrays of mathematical dimensions. When search is queried, we run cosine similarity comparisons inside index catalogs like Pinecone or MongoDB Atlas Vector to yield contextual chunks matching the user inquiry.";
      } else if (userInput.toLowerCase().includes('explain') || userInput.toLowerCase().includes('video')) {
        replyText = `Based on minute ${Math.floor(videoTime / 60)} of this video ("${selectedVideo.title}"), the instructor is detailing the primary runtime stack layers. This ensures our microservices scale seamlessly.`;
      }
      
      setChatMessages(prev => [...prev, { role: 'ai', text: replyText }]);
      setIsChatLoading(false);
      addXP(2); // small XP for AI study interactions
    }, 1200);
  };

  // Add discussion comment
  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addInteraction(selectedCourse.id, selectedVideo.id, videoTime, commentText);
    setCommentText('');
  };

  // Generate Practice set
  const handleGeneratePractice = (e) => {
    e.preventDefault();
    if (!practiceCourseId) return;
    const ps = generatePracticeSet(practiceCourseId, practiceType, practiceDiff);
    setCurrentPracticeSet(ps);
    setPracticeAnswers({});
  };

  // Submit Practice
  const handlePracticeSubmit = () => {
    submitPracticeSet(currentPracticeSet.id, practiceAnswers);
    // Reload practice set details from updated state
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
              <span className="nav-label">My Learning Desk</span>
            </div>
            <div className={`sidebar-link ${activeTab === 'browse' ? 'active' : ''}`} onClick={() => setActiveTab('browse')}>
              <Compass size={20} />
              <span className="nav-label">Browse Courses</span>
            </div>
            <div className={`sidebar-link ${activeTab === 'practice' ? 'active' : ''}`} onClick={() => setActiveTab('practice')}>
              <Brain size={20} />
              <span className="nav-label">Practice Arena</span>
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
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Welcome to Your Learning Desk</h2>
              <p style={{ color: 'var(--text-muted)' }}>Resume lessons and track your module achievements.</p>
            </div>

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
                  const nextVideo = course.modules?.[0]?.videos?.[0]; // Default start video

                  return (
                    <div key={course.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '2rem' }}>
                      <img src={course.thumbnailUrl} alt={course.title} style={{ width: '120px', height: '80px', objectFit: 'cover', borderRadius: '8px' }} />
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <h3 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-title)' }}>{course.title}</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          <span>Instructor: {course.teacherName}</span>
                          <span>Lessons Watched: {courseProg.completedVideos?.length} / {course.modules.reduce((acc, m) => acc + m.videos.length, 0)}</span>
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
                    <div style={{ display: 'flex', justifySelf: 'flex-end', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                      <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--primary)' }}>${course.price}</span>
                      {currentUser.purchasedCourses?.includes(course.id) ? (
                        <button className="btn btn-secondary btn-sm" onClick={() => setActiveTab('dashboard')}>Owned</button>
                      ) : (
                        <button className="btn btn-primary btn-sm" onClick={() => buyCourse(course.id)}>Enroll</button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW 3: PRACTICE ARENA */}
        {activeTab === 'practice' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div>
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Interactive Practice Arena</h2>
              <p style={{ color: 'var(--text-muted)' }}>Generate personalized quizzes with simulated AI-driven conceptual grading.</p>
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
                          <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Q{qIdx + 1}: {q.questionText}</h4>
                          
                          {currentPracticeSet.type === 'MCQ' && (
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
                      {practiceSets.filter(ps => ps.studentId === currentUser.id).map(ps => (
                        <div key={ps.id} className="glass-panel" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(ps.createdAt).toLocaleDateString()}</span>
                            <h4 style={{ fontSize: '0.95rem', fontFamily: 'var(--font-title)', marginTop: '2px' }}>{ps.courseTitle} ({ps.type})</h4>
                            <span style={{ fontSize: '0.75rem', background: 'var(--bg-secondary)', padding: '2px 8px', borderRadius: '10px' }}>{ps.difficulty}</span>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            {ps.isCompleted ? (
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--success)' }}>{ps.overallScore}%</span>
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Graded</span>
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

        {/* VIEW 4: ACTIVE CLASSROOM WORKSPACE */}
        {activeTab === 'classroom' && selectedCourse && selectedVideo && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>Active Classroom: {selectedCourse.title}</span>
                <h2 style={{ fontSize: '1.5rem', marginTop: '2px' }}>{selectedVideo.title}</h2>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setActiveTab('dashboard')}>Back to Desk</button>
            </div>

            {/* Core Classroom layout */}
            <div className="video-grid">
              
              {/* Left Column: Player & modules outline */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="video-player-container">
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

                {/* Course Outline panel */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Modules & Lessons</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {selectedCourse.modules.map(mod => (
                      <div key={mod.id}>
                        <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{mod.title}</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          {mod.videos.map(vid => {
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
                                <span style={{ fontSize: '0.85rem', fontWeight: isActive ? 600 : 400 }}>{vid.title}</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{Math.floor(vid.duration / 60)} min</span>
                                  {isCompleted && <CheckCircle2 size={16} style={{ color: 'var(--success)' }} />}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: AI Chat / Notes tabs */}
              <div className="glass-panel discussion-sidebar">
                <div className="sidebar-tab-header">
                  <div className={`sidebar-tab ${activeChatTab === 'ai' ? 'active' : ''}`} onClick={() => setActiveChatTab('ai')}>
                    Aether AI Chat
                  </div>
                  <div className={`sidebar-tab ${activeChatTab === 'comments' ? 'active' : ''}`} onClick={() => setActiveChatTab('comments')}>
                    Doubt Board
                  </div>
                </div>

                {activeChatTab === 'ai' && (
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
                    <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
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
                )}

                {activeChatTab === 'comments' && (
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
                    <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {interactions.filter(item => item.courseId === selectedCourse.id && item.videoId === selectedVideo.id).map(item => (
                        <div key={item.id} className="glass-panel" style={{ padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            <span style={{ fontWeight: 600 }}>{item.studentName}</span>
                            <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '1px 6px', borderRadius: '4px' }}>
                              Time: {Math.floor(item.timestamp / 60)}:{(item.timestamp % 60).toString().padStart(2, '0')}
                            </span>
                          </div>
                          <p style={{ fontSize: '0.85rem' }}>{item.question}</p>
                          {item.replies.map((rep, rIdx) => (
                            <div key={rIdx} style={{ marginLeft: '1rem', borderLeft: '2px solid var(--border-color)', paddingLeft: '8px', marginTop: '4px' }}>
                              <span style={{ fontSize: '0.75rem', fontWeight: 600, display: 'block' }}>{rep.name}</span>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{rep.text}</span>
                            </div>
                          ))}
                        </div>
                      ))}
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
                )}
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
