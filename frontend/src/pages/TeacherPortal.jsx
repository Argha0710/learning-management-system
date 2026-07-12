import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, Legend 
} from 'recharts';
import { Plus, Trash2, CheckCircle2, AlertCircle, FileText, Send, MessageCircle, BarChart3, HelpCircle, DollarSign, Users, Award, Play, ChevronRight } from 'lucide-react';

export default function TeacherPortal() {
  const { currentUser, courses, createCourse, updateCourse, interactions, addReplyToInteraction } = useContext(AppContext);
  const [activeTab, setActiveTab] = useState('analytics');

  // Form states for creator studio
  const [creatorStep, setCreatorStep] = useState(1);
  const [activeCourseId, setActiveCourseId] = useState(null);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDesc, setCourseDesc] = useState('');
  const [coursePrice, setCoursePrice] = useState('');
  const [courseCategory, setCourseCategory] = useState('Development');
  const [courseDiff, setCourseDiff] = useState('Intermediate');
  const [courseThumb, setCourseThumb] = useState('');
  const [courseTags, setCourseTags] = useState('');
  
  const [modules, setModules] = useState([
    {
      id: 'mod-new-1',
      title: 'Module 1: Introduction',
      videos: [
        {
          id: 'vid-new-1-1',
          type: 'video',
          title: 'Lesson 1.1 Overview',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          duration: 300,
          resources: [],
          milestones: []
        }
      ]
    }
  ]);

  // Analytics mock data
  const revenueData = [
    { name: 'Jan', earnings: 1200, enrollments: 12 },
    { name: 'Feb', earnings: 1900, enrollments: 19 },
    { name: 'Mar', earnings: 3400, enrollments: 34 },
    { name: 'Apr', earnings: 2800, enrollments: 28 },
    { name: 'May', earnings: 5100, enrollments: 51 },
    { name: 'Jun', earnings: 6200, enrollments: 62 }
  ];

  const watchTimeData = [
    { lesson: '1.1 Event Loop', avgTime: 12 },
    { lesson: '1.2 Aggregations', avgTime: 18 },
    { lesson: '2.1 Transcoding', avgTime: 8 },
    { lesson: '2.2 Signings', avgTime: 14 }
  ];

  // Doubt reply state
  const [activeDoubtId, setActiveDoubtId] = useState('');
  const [replyText, setReplyText] = useState('');

  const handleAddModule = () => {
    setModules(prev => [
      ...prev,
      {
        id: `mod-new-${Date.now()}`,
        title: `Module ${prev.length + 1}: New Topic`,
        videos: []
      }
    ]);
  };

  const handleRemoveModule = (modId) => {
    setModules(prev => prev.filter(m => m.id !== modId));
  };

  const handleAddLesson = (modId, type) => {
    setModules(prev => prev.map(m => {
      if (m.id === modId) {
        let newLesson = {
          id: `les-new-${Date.now()}`,
          type,
          title: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Item`
        };

        if (type === 'video') {
          newLesson.videoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
          newLesson.duration = 300;
          newLesson.resources = [];
          newLesson.milestones = [];
        } else if (type === 'document') {
          newLesson.content = 'Write note documentation text content here... Supports markdown layout.';
          newLesson.fileUrl = '';
        } else if (type === 'quiz') {
          newLesson.questions = [
            {
              questionText: 'What is your primary question here?',
              options: ['Option A', 'Option B', 'Option C', 'Option D'],
              correctAnswer: 'Option A'
            }
          ];
        }

        return {
          ...m,
          videos: [...m.videos, newLesson]
        };
      }
      return m;
    }));
  };

  const handleLessonChange = (modId, lessonId, field, value) => {
    setModules(prev => prev.map(m => {
      if (m.id === modId) {
        return {
          ...m,
          videos: m.videos.map(v => v.id === lessonId ? { ...v, [field]: value } : v)
        };
      }
      return m;
    }));
  };

  const handleRemoveLesson = (modId, lessonId) => {
    setModules(prev => prev.map(m => {
      if (m.id === modId) {
        return {
          ...m,
          videos: m.videos.filter(v => v.id !== lessonId)
        };
      }
      return m;
    }));
  };

  const handleAddMilestone = (modId, vidId) => {
    setModules(prev => prev.map(m => {
      if (m.id === modId) {
        return {
          ...m,
          videos: m.videos.map(v => {
            if (v.id === vidId) {
              return {
                ...v,
                milestones: [
                  ...(v.milestones || []),
                  {
                    id: `ms-new-${Date.now()}`,
                    timestamp: 10,
                    question: 'Write your milestone question here.',
                    options: ['Opt 1', 'Opt 2', 'Opt 3', 'Opt 4'],
                    correctAnswer: 'Opt 1'
                  }
                ]
              };
            }
            return v;
          })
        };
      }
      return m;
    }));
  };

  const handleMilestoneChange = (modId, vidId, msId, field, value, index = null) => {
    setModules(prev => prev.map(m => {
      if (m.id === modId) {
        return {
          ...m,
          videos: m.videos.map(v => {
            if (v.id === vidId) {
              return {
                ...v,
                milestones: (v.milestones || []).map(ms => {
                  if (ms.id === msId) {
                    if (index !== null) {
                      const updatedOpts = [...ms.options];
                      updatedOpts[index] = value;
                      return { ...ms, options: updatedOpts };
                    }
                    return { ...ms, [field]: value };
                  }
                  return ms;
                })
              };
            }
            return v;
          })
        };
      }
      return m;
    }));
  };

  const handleRemoveMilestone = (modId, vidId, msId) => {
    setModules(prev => prev.map(m => {
      if (m.id === modId) {
        return {
          ...m,
          videos: m.videos.map(v => {
            if (v.id === vidId) {
              return {
                ...v,
                milestones: (v.milestones || []).filter(ms => ms.id !== msId)
              };
            }
            return v;
          })
        };
      }
      return m;
    }));
  };

  const handleAddQuizQuestion = (modId, quizId) => {
    setModules(prev => prev.map(m => {
      if (m.id === modId) {
        return {
          ...m,
          videos: m.videos.map(v => {
            if (v.id === quizId) {
              return {
                ...v,
                questions: [
                  ...(v.questions || []),
                  {
                    questionText: 'New Multiple Choice Question',
                    options: ['Opt A', 'Opt B', 'Opt C', 'Opt D'],
                    correctAnswer: 'Opt A'
                  }
                ]
              };
            }
            return v;
          })
        };
      }
      return m;
    }));
  };

  const handleQuizQuestionChange = (modId, quizId, qIdx, field, value) => {
    setModules(prev => prev.map(m => {
      if (m.id === modId) {
        return {
          ...m,
          videos: m.videos.map(v => {
            if (v.id === quizId) {
              const updatedQuestions = [...(v.questions || [])];
              updatedQuestions[qIdx] = {
                ...updatedQuestions[qIdx],
                [field]: value
              };
              return { ...v, questions: updatedQuestions };
            }
            return v;
          })
        };
      }
      return m;
    }));
  };

  const handleQuizOptionChange = (modId, quizId, qIdx, optIdx, value) => {
    setModules(prev => prev.map(m => {
      if (m.id === modId) {
        return {
          ...m,
          videos: m.videos.map(v => {
            if (v.id === quizId) {
              const updatedQuestions = [...(v.questions || [])];
              const updatedOptions = [...updatedQuestions[qIdx].options];
              updatedOptions[optIdx] = value;
              updatedQuestions[qIdx] = {
                ...updatedQuestions[qIdx],
                options: updatedOptions
              };
              return { ...v, questions: updatedQuestions };
            }
            return v;
          })
        };
      }
      return m;
    }));
  };

  const handleRemoveQuizQuestion = (modId, quizId, qIdx) => {
    setModules(prev => prev.map(m => {
      if (m.id === modId) {
        return {
          ...m,
          videos: m.videos.map(v => {
            if (v.id === quizId) {
              return {
                ...v,
                questions: (v.questions || []).filter((_, idx) => idx !== qIdx)
              };
            }
            return v;
          })
        };
      }
      return m;
    }));
  };

  const handleModuleTitleChange = (modId, val) => {
    setModules(prev => prev.map(m => m.id === modId ? { ...m, title: val } : m));
  };

  const handleCreateSubmit = (e) => {
    if (e) e.preventDefault();
    if (activeCourseId) {
      updateCourse(activeCourseId, { modules });
    }
    
    // reset form
    setCourseTitle('');
    setCourseDesc('');
    setCoursePrice('');
    setCourseTags('');
    setCourseThumb('');
    setActiveCourseId(null);
    setCreatorStep(1);
    setModules([
      {
        id: 'mod-new-1',
        title: 'Module 1: Introduction',
        videos: [
          {
            id: 'vid-new-1-1',
            type: 'video',
            title: 'Lesson 1.1 Overview',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            duration: 300,
            resources: [],
            milestones: []
          }
        ]
      }
    ]);
  };

  const handleDoubtReply = (doubtId) => {
    if (!replyText.trim()) return;
    addReplyToInteraction(doubtId, replyText);
    setReplyText('');
    setActiveDoubtId('');
  };

  // Find instructor owned courses
  const instructorCourses = courses.filter(c => c.teacherId === currentUser.id);

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <div className="sidebar glass-panel">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="logo-container" style={{ display: 'flex', gap: '8px' }}>
            <BarChart3 style={{ color: 'var(--secondary)' }} />
            <span className="logo-text" style={{ fontWeight: 800 }}>Teacher Studio</span>
          </div>
          <div className="sidebar-links">
            <div className={`sidebar-link ${activeTab === 'analytics' ? 'active' : ''}`} onClick={() => setActiveTab('analytics')}>
              <BarChart3 size={20} />
              <span className="nav-label">Analytics Hub</span>
            </div>
            <div className={`sidebar-link ${activeTab === 'creator' ? 'active' : ''}`} onClick={() => setActiveTab('creator')}>
              <Plus size={20} />
              <span className="nav-label">Course Creator</span>
            </div>
            <div className={`sidebar-link ${activeTab === 'doubts' ? 'active' : ''}`} onClick={() => setActiveTab('doubts')}>
              <MessageCircle size={20} />
              <span className="nav-label">Doubt Room</span>
            </div>
          </div>
        </div>
        <div className="user-info" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Logged in as Instructor</span>
          <h4 style={{ fontSize: '0.9rem' }}>{currentUser.name}</h4>
        </div>
      </div>

      <div className="main-content">
        
        {/* VIEW 1: ANALYTICS HUB */}
        {activeTab === 'analytics' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div>
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Analytics & Metrics Room</h2>
              <p style={{ color: 'var(--text-muted)' }}>Track course sales statistics, student counts, and audience watch retention.</p>
            </div>

            {/* Top Cards grid */}
            <div className="stats-grid">
              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'var(--primary-light)', padding: '12px', borderRadius: '12px' }}>
                  <DollarSign size={24} style={{ color: 'var(--primary)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Revenue</span>
                  <h3 style={{ fontSize: '1.5rem', marginTop: '2px' }}>$20,600</h3>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'rgba(16,185,129,0.1)', padding: '12px', borderRadius: '12px' }}>
                  <Users size={24} style={{ color: 'var(--secondary)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Students</span>
                  <h3 style={{ fontSize: '1.5rem', marginTop: '2px' }}>240</h3>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'rgba(245,158,11,0.1)', padding: '12px', borderRadius: '12px' }}>
                  <Play size={24} style={{ color: 'var(--accent-gold)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Average Watch Time</span>
                  <h3 style={{ fontSize: '1.5rem', marginTop: '2px' }}>14.2 min</h3>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', minHeight: '380px' }}>
              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Earnings & Enrollment Progress</h3>
                <div style={{ width: '100%', height: '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueData}>
                      <defs>
                        <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} />
                      <YAxis stroke="var(--text-muted)" fontSize={11} />
                      <Tooltip contentStyle={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-main)' }} />
                      <Area type="monotone" dataKey="earnings" stroke="var(--primary)" fillOpacity={1} fill="url(#colorEarnings)" name="Earnings ($)" />
                      <Area type="monotone" dataKey="enrollments" stroke="var(--secondary)" fill="transparent" name="Enrollments" />
                      <Legend />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Watch Time (per lesson)</h3>
                <div style={{ width: '100%', height: '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={watchTimeData}>
                      <XAxis dataKey="lesson" stroke="var(--text-muted)" fontSize={10} />
                      <YAxis stroke="var(--text-muted)" fontSize={11} />
                      <Tooltip contentStyle={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
                      <Bar dataKey="avgTime" fill="var(--secondary)" radius={[4, 4, 0, 0]} name="Average Minutes" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Existing Courses List */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem' }}>Your Published Course Studio</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {instructorCourses.map(course => (
                  <div key={course.id} className="glass-panel" style={{ padding: '1rem', display: 'flex', justifySelf: 'stretch', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                      <img src={course.thumbnailUrl} alt={course.title} style={{ width: '80px', height: '50px', objectFit: 'cover', borderRadius: '4px' }} />
                      <div>
                        <h4 style={{ fontSize: '1rem', fontFamily: 'var(--font-title)' }}>{course.title}</h4>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{course.category} • {course.difficulty}</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div>
                        {course.isApproved ? (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: 'var(--secondary)', fontWeight: 600 }}>
                            <CheckCircle2 size={16} /> Live
                          </span>
                        ) : (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: 'var(--warning)', fontWeight: 600 }}>
                            <AlertCircle size={16} /> Moderation Pending
                          </span>
                        )}
                      </div>
                      <button 
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setCourseTitle(course.title);
                          setCourseDesc(course.description);
                          setCoursePrice(course.price.toString());
                          setCourseCategory(course.category);
                          setCourseDiff(course.difficulty);
                          setCourseThumb(course.thumbnailUrl);
                          setCourseTags((course.tags || []).join(', '));
                          setModules(course.modules || []);
                          setActiveCourseId(course.id);
                          setCreatorStep(2);
                          setActiveTab('creator');
                        }}
                      >
                        Add/Edit Syllabus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: COURSE CREATOR STUDIO */}
        {activeTab === 'creator' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Course Creator Studio</h2>
                <p style={{ color: 'var(--text-muted)' }}>Build modules, upload lessons, and configure adaptive milestones.</p>
              </div>
              <div className="glass-panel" style={{ display: 'flex', gap: '8px', padding: '6px 12px', fontSize: '0.85rem' }}>
                <span style={{ fontWeight: creatorStep === 1 ? 800 : 400, color: creatorStep === 1 ? 'var(--primary)' : 'var(--text-muted)' }}>1. Course Details</span>
                <ChevronRight size={16} />
                <span style={{ fontWeight: creatorStep === 2 ? 800 : 400, color: creatorStep === 2 ? 'var(--primary)' : 'var(--text-muted)' }}>2. Syllabus & Modules</span>
              </div>
            </div>

            {creatorStep === 1 ? (
              /* PAGE 1: COURSE META INFO */
              <div className="glass-panel" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '700px', margin: '0 auto', width: '100%' }}>
                <h3>Course Information (Page 1)</h3>
                
                <div className="form-group">
                  <label className="form-label">Course Title</label>
                  <input type="text" className="form-control" placeholder="e.g. Next.js Architecture" required value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows={4} placeholder="Summarize syllabus coverage..." required value={courseDesc} onChange={(e) => setCourseDesc(e.target.value)} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Price ($)</label>
                    <input type="number" className="form-control" placeholder="99" required value={coursePrice} onChange={(e) => setCoursePrice(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-control" value={courseCategory} onChange={(e) => setCourseCategory(e.target.value)}>
                      <option value="Development">Development</option>
                      <option value="Artificial Intelligence">AI / ML</option>
                      <option value="Cybersecurity">Cybersecurity</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Difficulty Level</label>
                    <select className="form-control" value={courseDiff} onChange={(e) => setCourseDiff(e.target.value)}>
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Tags (comma separated)</label>
                    <input type="text" className="form-control" placeholder="nextjs, react, frontend" value={courseTags} onChange={(e) => setCourseTags(e.target.value)} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Thumbnail URL</label>
                  <input type="text" className="form-control" placeholder="https://images.unsplash.com..." value={courseThumb} onChange={(e) => setCourseThumb(e.target.value)} />
                </div>

                <button 
                  type="button" 
                  className="btn btn-primary" 
                  style={{ width: '100%', marginTop: '1rem' }} 
                  onClick={() => {
                    if (!courseTitle || !courseDesc || !coursePrice) {
                      alert('Please fill out Course Title, Description and Price.');
                      return;
                    }
                    if (!activeCourseId) {
                      const newC = createCourse({
                        title: courseTitle,
                        description: courseDesc,
                        price: coursePrice,
                        category: courseCategory,
                        difficulty: courseDiff,
                        thumbnailUrl: courseThumb,
                        tags: courseTags.split(',').map(t => t.trim()).filter(Boolean),
                        modules: []
                      });
                      if (newC) {
                        setActiveCourseId(newC.id);
                        setModules([]);
                      }
                    } else {
                      updateCourse(activeCourseId, {
                        title: courseTitle,
                        description: courseDesc,
                        price: parseFloat(coursePrice) || 0,
                        category: courseCategory,
                        difficulty: courseDiff,
                        thumbnailUrl: courseThumb,
                        tags: courseTags.split(',').map(t => t.trim()).filter(Boolean)
                      });
                    }
                    setCreatorStep(2);
                  }}
                >
                  Next: Build Syllabus & Modules
                </button>
              </div>
            ) : (
              /* PAGE 2: MODULES & CONTENT UPLOADS */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setCreatorStep(1)}>
                    Back to Course Details
                  </button>
                  <button type="button" className="btn btn-primary btn-xp" onClick={handleCreateSubmit}>
                    Submit Course for Moderation <CheckCircle2 size={16} />
                  </button>
                </div>

                <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3>Syllabus: Sections & Lessons</h3>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddModule}>
                      <Plus size={16} /> Add Module Section
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {modules.map((mod, modIdx) => (
                      <div key={mod.id} className="glass-panel" style={{ padding: '1.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
                          <input 
                            type="text" 
                            className="form-control" 
                            style={{ fontWeight: 600, fontSize: '1.1rem', flex: 1 }} 
                            value={mod.title}
                            onChange={(e) => handleModuleTitleChange(mod.id, e.target.value)}
                          />
                          <button type="button" className="btn btn-secondary" style={{ padding: '8px 12px', border: '1px solid var(--danger)', color: 'var(--danger)' }} onClick={() => handleRemoveModule(mod.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>

                        {/* Lesson Items list */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.5rem' }}>
                          {mod.videos.map((vid, vidIdx) => (
                            <div key={vid.id} className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', background: 'var(--bg-card)', borderLeft: vid.type === 'video' ? '4px solid var(--primary)' : vid.type === 'document' ? '4px solid var(--secondary)' : '4px solid var(--accent-purple)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: vid.type === 'video' ? 'var(--primary)' : vid.type === 'document' ? 'var(--secondary)' : 'var(--accent-purple)' }}>
                                  {vid.type || 'video'}
                                </span>
                                <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '4px', border: 'none', color: 'var(--danger)' }} onClick={() => handleRemoveLesson(mod.id, vid.id)}>
                                  <Trash2 size={14} />
                                </button>
                              </div>

                              <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label" style={{ fontSize: '0.8rem' }}>Item Title</label>
                                <input 
                                  type="text" 
                                  className="form-control" 
                                  style={{ fontSize: '0.9rem' }} 
                                  placeholder="Enter lesson title..."
                                  value={vid.title}
                                  onChange={(e) => handleLessonChange(mod.id, vid.id, 'title', e.target.value)}
                                />
                              </div>

                              {/* Rendering fields based on Type */}
                              {vid.type === 'video' && (
                                <>
                                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                                    <div className="form-group" style={{ marginBottom: 0 }}>
                                      <label className="form-label" style={{ fontSize: '0.8rem' }}>Video URL (MP4/HLS)</label>
                                      <input 
                                        type="text" 
                                        className="form-control" 
                                        style={{ fontSize: '0.9rem' }} 
                                        placeholder="e.g., https://.../video.mp4"
                                        value={vid.videoUrl}
                                        onChange={(e) => handleLessonChange(mod.id, vid.id, 'videoUrl', e.target.value)}
                                      />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: 0 }}>
                                      <label className="form-label" style={{ fontSize: '0.8rem' }}>Duration (sec)</label>
                                      <input 
                                        type="number" 
                                        className="form-control" 
                                        style={{ fontSize: '0.9rem' }} 
                                        placeholder="300"
                                        value={vid.duration}
                                        onChange={(e) => handleLessonChange(mod.id, vid.id, 'duration', parseInt(e.target.value) || 0)}
                                      />
                                    </div>
                                  </div>

                                  {/* Milestones for Video */}
                                  <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '0.75rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary)' }}>Video Milestones (Auto-Quiz Overlay)</span>
                                      <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '2px 8px', fontSize: '0.75rem' }} onClick={() => handleAddMilestone(mod.id, vid.id)}>
                                        + Add Milestone
                                      </button>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                      {vid.milestones?.map((ms) => (
                                        <div key={ms.id} className="glass-panel" style={{ padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'var(--bg-primary)' }}>
                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Milestone settings</span>
                                            <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '2px', border: 'none', color: 'var(--danger)' }} onClick={() => handleRemoveMilestone(mod.id, vid.id, ms.id)}>
                                              <Trash2 size={12} />
                                            </button>
                                          </div>
                                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '1rem' }}>
                                            <input 
                                              type="number" 
                                              className="form-control" 
                                              style={{ fontSize: '0.85rem' }}
                                              placeholder="Time (sec)" 
                                              value={ms.timestamp}
                                              onChange={(e) => handleMilestoneChange(mod.id, vid.id, ms.id, 'timestamp', parseInt(e.target.value) || 0)}
                                            />
                                            <input 
                                              type="text" 
                                              className="form-control" 
                                              style={{ fontSize: '0.85rem' }}
                                              placeholder="Milestone Question Text" 
                                              value={ms.question}
                                              onChange={(e) => handleMilestoneChange(mod.id, vid.id, ms.id, 'question', e.target.value)}
                                            />
                                          </div>
                                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '6px' }}>
                                            {ms.options.map((opt, oIdx) => (
                                              <input 
                                                key={oIdx}
                                                type="text" 
                                                className="form-control" 
                                                style={{ fontSize: '0.8rem', padding: '4px 8px' }}
                                                placeholder={`Opt ${oIdx + 1}`} 
                                                value={opt}
                                                onChange={(e) => handleMilestoneChange(mod.id, vid.id, ms.id, '', e.target.value, oIdx)}
                                              />
                                            ))}
                                          </div>
                                          <input 
                                            type="text" 
                                            className="form-control" 
                                            style={{ fontSize: '0.85rem' }}
                                            placeholder="Correct Answer Option" 
                                            value={ms.correctAnswer}
                                            onChange={(e) => handleMilestoneChange(mod.id, vid.id, ms.id, 'correctAnswer', e.target.value)}
                                          />
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </>
                              )}

                              {vid.type === 'document' && (
                                <>
                                  <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label" style={{ fontSize: '0.8rem' }}>Documentation Content (Text / Notes / Markdown)</label>
                                    <textarea 
                                      className="form-control" 
                                      rows={5} 
                                      placeholder="Write out technical notes, guides, or markdown-style descriptions..."
                                      value={vid.content || ''}
                                      onChange={(e) => handleLessonChange(mod.id, vid.id, 'content', e.target.value)}
                                    />
                                  </div>
                                  <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label" style={{ fontSize: '0.8rem' }}>Downloadable File / PDF URL (Optional)</label>
                                    <input 
                                      type="text" 
                                      className="form-control" 
                                      placeholder="e.g. https://.../handout.pdf"
                                      value={vid.fileUrl || ''}
                                      onChange={(e) => handleLessonChange(mod.id, vid.id, 'fileUrl', e.target.value)}
                                    />
                                  </div>
                                </>
                              )}

                              {vid.type === 'quiz' && (
                                <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '0.75rem' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-purple)' }}>Quiz Questions (Multiple Choice)</span>
                                    <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '2px 8px', fontSize: '0.75rem' }} onClick={() => handleAddQuizQuestion(mod.id, vid.id)}>
                                      + Add Question
                                    </button>
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {(vid.questions || []).map((q, qIdx) => (
                                      <div key={qIdx} className="glass-panel" style={{ padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'var(--bg-primary)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                          <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Question {qIdx + 1}</span>
                                          <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '2px', border: 'none', color: 'var(--danger)' }} onClick={() => handleRemoveQuizQuestion(mod.id, vid.id, qIdx)}>
                                            <Trash2 size={12} />
                                          </button>
                                        </div>
                                        <input 
                                          type="text" 
                                          className="form-control" 
                                          style={{ fontSize: '0.85rem' }}
                                          placeholder="Question text..."
                                          value={q.questionText}
                                          onChange={(e) => handleQuizQuestionChange(mod.id, vid.id, qIdx, 'questionText', e.target.value)}
                                        />
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                                          {q.options.map((opt, oIdx) => (
                                            <input 
                                              key={oIdx}
                                              type="text" 
                                              className="form-control" 
                                              style={{ fontSize: '0.8rem', padding: '4px 8px' }}
                                              placeholder={`Option ${oIdx + 1}`}
                                              value={opt}
                                              onChange={(e) => handleQuizOptionChange(mod.id, vid.id, qIdx, oIdx, e.target.value)}
                                            />
                                          ))}
                                        </div>
                                        <input 
                                          type="text" 
                                          className="form-control" 
                                          style={{ fontSize: '0.85rem' }}
                                          placeholder="Correct Answer Text (Must match one option exactly)"
                                          value={q.correctAnswer}
                                          onChange={(e) => handleQuizQuestionChange(mod.id, vid.id, qIdx, 'correctAnswer', e.target.value)}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                            </div>
                          ))}
                        </div>

                        {/* Add item dropdown button options */}
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>+ Add Content:</span>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleAddLesson(mod.id, 'video')}>
                            <Play size={12} /> Video Lecture
                          </button>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleAddLesson(mod.id, 'document')}>
                            <FileText size={12} /> Document Guide
                          </button>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleAddLesson(mod.id, 'quiz')}>
                            <HelpCircle size={12} /> MC Quiz
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: DOUBT RESOLUTION BOARD */}
        {activeTab === 'doubts' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div>
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Doubt Resolution Center</h2>
              <p style={{ color: 'var(--text-muted)' }}>Access questions posted by students inside specific lecture video timestamps.</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {interactions.length === 0 ? (
                <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
                  No active doubt discussions loaded.
                </div>
              ) : (
                interactions.map(item => {
                  const relativeCourse = courses.find(c => c.id === item.courseId);
                  const isReplying = activeDoubtId === item.id;

                  return (
                    <div key={item.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ fontSize: '0.75rem', background: 'var(--primary-light)', color: 'var(--primary)', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                            {relativeCourse?.title}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '10px' }}>
                            Video Mark: {Math.floor(item.timestamp / 60)}:{(item.timestamp % 60).toString().padStart(2, '0')}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Student: {item.studentName}</span>
                      </div>

                      <p style={{ fontSize: '0.95rem', fontWeight: 550 }}>"{item.question}"</p>

                      {/* Replies timeline */}
                      {item.replies.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderLeft: '3px solid var(--primary)', paddingLeft: '1rem', margin: '0.5rem 0' }}>
                          {item.replies.map((rep, rIdx) => (
                            <div key={rIdx} style={{ fontSize: '0.85rem' }}>
                              <span style={{ fontWeight: 600, display: 'block' }}>{rep.name}</span>
                              <span style={{ color: 'var(--text-muted)' }}>{rep.text}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Reply field */}
                      {isReplying ? (
                        <div style={{ display: 'flex', gap: '10px', marginTop: '0.5rem' }}>
                          <input 
                            type="text" 
                            className="form-control" 
                            placeholder="Type resolution reply..." 
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                          />
                          <button className="btn btn-primary" onClick={() => handleDoubtReply(item.id)}><Send size={16} /></button>
                          <button className="btn btn-secondary" onClick={() => setActiveDoubtId('')}>Cancel</button>
                        </div>
                      ) : (
                        <button className="btn btn-secondary btn-sm" style={{ width: 'fit-content', alignSelf: 'flex-start' }} onClick={() => setActiveDoubtId(item.id)}>
                          Reply to student
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
