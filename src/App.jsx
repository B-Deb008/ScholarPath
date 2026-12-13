import { useEffect, useState } from 'react'

import './App.css'
import './styles/variables.css'

import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import ResearchJourney from './features/Research/ResearchJourney'
import ResearchLibrary from './features/Research/ResearchLibrary'
import ScholarshipJourney from './features/Scholarships/ScholarshipJourney'
import Roadmap from './features/roadmap/Roadmap'
import StudentOnboarding from './features/Profile/StudentOnboarding'
import StudentProfile from './features/Profile/StudentProfile'

import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  getStudentProfile,
  saveStudentProfile,
  getRoadmap,
} from './services/api'

import { useResearchLibrary } from './services/useResearchLibrary'
import { useUniversityApplications } from './services/useUniversityApplications'
import useSavedScholarships from './services/useSavedScholarships'

function ScholarPathMark({ className = '' }) {
  return (
    <img
      className={className}
      src="/scholarpath-logo.svg"
      alt="ScholarPath logo"
      draggable="false"
      style={{
        display: 'block',
        objectFit: 'contain',
      }}
    />
  )
}

function SidebarIcon({ name, size = 21 }) {
  const paths = {
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),

    research: (
      <>
        <path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Z" />
        <path d="M12 6v14" />
      </>
    ),

    library: (
      <>
        <rect x="3" y="4" width="4" height="16" rx="1" />
        <rect x="9" y="4" width="4" height="16" rx="1" />
        <path d="m15 5 4-1 4 15-4 1z" />
      </>
    ),

    scholarships: (
      <>
        <path d="m2 9 10-5 10 5-10 5L2 9Z" />
        <path d="M6 11v5c3 3 9 3 12 0v-5M22 9v7" />
      </>
    ),

    roadmap: (
      <>
        <circle cx="6" cy="6" r="2" />
        <circle cx="18" cy="18" r="2" />
        <path d="M8 6h7a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h7" />
      </>
    ),

    profile: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
      </>
    ),

    logout: (
      <>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <path d="M16 17l5-5-5-5M21 12H9" />
      </>
    ),

    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),

    collapse: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 3v18M16 9l-3 3 3 3" />
      </>
    ),

    expand: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 3v18M13 9l3 3-3 3" />
      </>
    ),
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [authMode, setAuthMode] = useState('')
  const [studentName, setStudentName] = useState('Student')
  const [studentId, setStudentId] = useState(null)

  const [activePage, setActivePage] = useState('dashboard')

  const [researchInitialTab, setResearchInitialTab] =
    useState('discover')

  const [authError, setAuthError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)

  const [showOnboarding, setShowOnboarding] = useState(false)
  const [studentProfile, setStudentProfile] = useState(null)

  const [onboardingCompleted, setOnboardingCompleted] =
    useState(false)

  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [profileError, setProfileError] = useState('')

  const [showSplash, setShowSplash] = useState(
    () => !sessionStorage.getItem('scholarPathIntroShown')
  )

  const {
    savedPapers,
    savedPaperDetails,
    libraryDetails,
    libraryLoading,
    libraryError,
    libraryReady,
    toggleSavedPaper,
    updateLibraryPaper,
    reloadLibrary,
  } = useResearchLibrary(isLoggedIn)

  const {
    savedUniversities,
    applications,
    applicationsLoading,
    applicationsError,
    applicationsReady,
    applicationsUpdating,
    toggleSavedUniversity,
    updateUniversityApplication,
    reloadApplications,
  } = useUniversityApplications(isLoggedIn)

  const {
    savedScholarships,
    savedScholarshipIds,
    scholarshipsLoading,
    scholarshipsError,
    scholarshipsReady,
    scholarshipsUpdating,
    isScholarshipSaved,
    toggleSavedScholarship,
    updateScholarshipApplication,
    removeSavedScholarship,
    reloadSavedScholarships,
    clearScholarshipsError,
  } = useSavedScholarships(
    isLoggedIn ? studentId : null
  )

  const [roadmapData, setRoadmapData] = useState([])
  const [roadmapError, setRoadmapError] = useState('')
  const [roadmapLoading, setRoadmapLoading] = useState(false)
  const [roadmapReload, setRoadmapReload] = useState(0)

  const tasks = roadmapData.map((task) => task.title)

  const completedTasks = roadmapData.flatMap(
    (task, index) => task.is_completed ? [index] : []
  )

  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () =>
      localStorage.getItem('scholarPathSidebarCollapsed') ===
      'true'
  )

  const [mobileSidebarOpen, setMobileSidebarOpen] =
    useState(false)

  useEffect(() => {
    let isMounted = true

    async function restoreSession() {
      try {
        const result = await getCurrentUser()

        if (!isMounted || !result.success || !result.user) {
          return
        }

        setStudentId(result.user.id)
        setStudentName(result.user.full_name)
        setIsLoggedIn(true)

        try {
          const profileResult = await getStudentProfile()

          if (!isMounted) return

          setStudentProfile(profileResult.profile || null)

          setOnboardingCompleted(
            Boolean(profileResult.onboardingCompleted)
          )
        } catch (error) {
          console.error(
            'Unable to load student profile:',
            error
          )
        }
      } catch (error) {
        // No active login session.
      } finally {
        if (isMounted) {
          setIsCheckingAuth(false)
        }
      }
    }

    restoreSession()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (!isLoggedIn || studentId === null) {
      setRoadmapData([])
      setRoadmapError('')
      setRoadmapLoading(false)
      return
    }

    if (activePage !== 'dashboard') return

    const controller = new AbortController()

    async function loadRoadmapProgress() {
      setRoadmapLoading(true)
      setRoadmapError('')

      try {
        const data = await getRoadmap(controller.signal)

        if (!controller.signal.aborted) {
          setRoadmapData(
            Array.isArray(data.tasks) ? data.tasks : []
          )
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setRoadmapError(
            error.message ||
              'Unable to load roadmap progress.'
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setRoadmapLoading(false)
        }
      }
    }

    loadRoadmapProgress()

    return () => controller.abort()
  }, [
    isLoggedIn,
    studentId,
    activePage,
    roadmapReload,
  ])

  useEffect(() => {
    localStorage.setItem(
      'scholarPathSidebarCollapsed',
      String(sidebarCollapsed)
    )
  }, [sidebarCollapsed])

  useEffect(() => {
    if (!showSplash) return

    sessionStorage.setItem(
      'scholarPathIntroShown',
      'true'
    )

    const timer = setTimeout(() => {
      setShowSplash(false)
    }, 2500)

    return () => clearTimeout(timer)
  }, [showSplash])

  useEffect(() => {
    if (!mobileSidebarOpen) return

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMobileSidebarOpen(false)
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      window.removeEventListener(
        'keydown',
        handleEscape
      )
    }
  }, [mobileSidebarOpen])

  const toggleSidebar = () => {
    setSidebarCollapsed((previous) => !previous)
  }

  const logout = async () => {
    try {
      await logoutUser()

      setIsLoggedIn(false)
      setStudentId(null)
      setStudentName('Student')
      setAuthMode('')
      setAuthError('')
      setActivePage('dashboard')
      setResearchInitialTab('discover')

      setRoadmapData([])
      setRoadmapError('')
      setRoadmapLoading(false)

      setShowOnboarding(false)
      setStudentProfile(null)
      setOnboardingCompleted(false)
      setProfileError('')
      setMobileSidebarOpen(false)

      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    } catch (error) {
      window.alert(
        error.message ||
          'Unable to log out. Please try again.'
      )
    }
  }

  const startLogin = (mode) => {
    setAuthError('')
    setAuthMode(mode)
  }

  const enterApp = async (event) => {
    event.preventDefault()

    setAuthError('')
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)

    const email = formData
      .get('email')
      ?.toString()
      .trim()

    const password = formData
      .get('password')
      ?.toString()

    const isRegistering = authMode === 'register'

    try {
      let result

      if (isRegistering) {
        const fullName = formData
          .get('name')
          ?.toString()
          .trim()

        await registerUser({
          full_name: fullName,
          email,
          password,
        })

        result = await loginUser({
          email,
          password,
        })
      } else {
        result = await loginUser({
          email,
          password,
        })
      }

      setStudentId(result.user.id)
      setStudentName(result.user.full_name)
      setActivePage('dashboard')
      setResearchInitialTab('discover')

      setRoadmapData([])
      setRoadmapError('')

      setStudentProfile(null)
      setOnboardingCompleted(false)
      setProfileError('')

      try {
        const profileResult = await getStudentProfile()

        setStudentProfile(profileResult.profile || null)

        setOnboardingCompleted(
          Boolean(profileResult.onboardingCompleted)
        )
      } catch (error) {
        console.error(
          'Unable to load student profile:',
          error
        )
      }

      setShowOnboarding(isRegistering)
      setIsLoggedIn(true)
      setAuthMode('')
      setAuthError('')

      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    } catch (error) {
      setAuthError(
        error.message ||
          'Something went wrong. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const saveOnboarding = async (
    profile,
    completed = true
  ) => {
    if (isSavingProfile) return

    setProfileError('')
    setIsSavingProfile(true)

    try {
      await saveStudentProfile({
        ...profile,
        onboardingCompleted: completed,
      })

      setStudentProfile(profile)
      setOnboardingCompleted(completed)
      setShowOnboarding(false)
      setActivePage('profile')

      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    } catch (error) {
      setProfileError(
        error.message ||
          'Unable to save your profile. Please try again.'
      )
    } finally {
      setIsSavingProfile(false)
    }
  }

  const skipOnboarding = async (profile) => {
    await saveOnboarding(profile, false)
  }

  const cancelProfileEditing = () => {
    setShowOnboarding(false)
    setProfileError('')
    setActivePage('profile')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const navigateTo = (page, researchTab = 'discover') => {
    setMobileSidebarOpen(false)

    const allowedPages = [
      'dashboard',
      'research',
      'library',
      'scholarships',
      'roadmap',
      'profile',
    ]

    if (!allowedPages.includes(page)) {
      return
    }

    if (page === 'research') {
      setResearchInitialTab(researchTab)
    }

    setActivePage(page)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  if (showSplash || isCheckingAuth) {
    return (
      <div className="splash-screen">
        <div className="splash-content">
          <ScholarPathMark className="splash-logo" />

          <h1>
            Scholar<span>Path</span>
          </h1>

          <p>
            {showSplash
              ? 'Your journey. Your possibilities.'
              : 'Preparing your workspace...'}
          </p>

          <div className="splash-loader" />
        </div>
      </div>
    )
  }

  if (!isLoggedIn) {
    return (
      <div className="app-shell">
        <LandingPage
          onLogin={() => startLogin('login')}
          onRegister={() => startLogin('register')}
        />

        {authMode && (
          <div
            className="modal-backdrop"
            onClick={(event) => {
              if (
                event.target === event.currentTarget
              ) {
                setAuthMode('')
                setAuthError('')
              }
            }}
          >
            <section
              className="auth-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="auth-title"
            >
              <button
                type="button"
                className="modal-close"
                onClick={() => {
                  setAuthMode('')
                  setAuthError('')
                }}
                aria-label="Close dialog"
              >
                ×
              </button>

              <span className="brand-mark modal-brand-mark">
                <ScholarPathMark
                  className="scholarpath-brand-icon"
                />
              </span>

              <span className="section-kicker">
                WELCOME TO SCHOLARPATH
              </span>

              <h2 id="auth-title">
                {authMode === 'login'
                  ? 'Welcome back.'
                  : 'Start your journey.'}
              </h2>

              <p className="modal-description">
                {authMode === 'login'
                  ? 'Enter your details to access your student workspace.'
                  : 'Create your profile and explore your academic possibilities.'}
              </p>

              <form onSubmit={enterApp}>
                {authMode === 'register' && (
                  <label>
                    Full name

                    <input
                      name="name"
                      type="text"
                      placeholder="Enter your name"
                      maxLength={100}
                      required
                    />
                  </label>
                )}

                <label>
                  Email address

                  <input
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                  />
                </label>

                <label>
                  Password

                  <input
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    minLength={8}
                    required
                  />
                </label>

                {authError && (
                  <p
                    role="alert"
                    style={{
                      color: '#b42318',
                      fontSize: '14px',
                      margin: '8px 0',
                    }}
                  >
                    {authError}
                  </p>
                )}

                <button
                  className="primary-button auth-submit"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? 'Please wait...'
                    : authMode === 'login'
                      ? 'Log in to dashboard'
                      : 'Create account'}

                  {!isSubmitting && <span>→</span>}
                </button>
              </form>

              <p className="auth-switch">
                {authMode === 'login'
                  ? "Don't have an account?"
                  : 'Already have an account?'}

                {' '}

                <button
                  type="button"
                  onClick={() => {
                    setAuthError('')

                    setAuthMode(
                      authMode === 'login'
                        ? 'register'
                        : 'login'
                    )
                  }}
                  disabled={isSubmitting}
                >
                  {authMode === 'login'
                    ? 'Create account'
                    : 'Log in'}
                </button>
              </p>

              <p className="prototype-note">
                Your account is connected to the
                ScholarPath database.
              </p>
            </section>
          </div>
        )}
      </div>
    )
  }

  if (showOnboarding) {
    const isEditingProfile = studentProfile !== null

    return (
      <div>
        {profileError && (
          <p
            role="alert"
            style={{
              color: '#b42318',
              textAlign: 'center',
              padding: '14px 20px',
              margin: 0,
              background: '#fff1f0',
            }}
          >
            {profileError}
          </p>
        )}

        {isSavingProfile && (
          <p
            style={{
              textAlign: 'center',
              padding: '12px',
              margin: 0,
            }}
          >
            Saving your academic profile...
          </p>
        )}

        <StudentOnboarding
          initialData={studentProfile}
          isEditing={isEditingProfile}
          onComplete={(profile) =>
            saveOnboarding(profile, true)
          }
          onSkip={(profile) => {
            if (isEditingProfile) {
              cancelProfileEditing()
            } else {
              skipOnboarding(profile)
            }
          }}
        />
      </div>
    )
  }

  const navigationItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
    },
    {
      id: 'research',
      label: 'Research Journey',
      icon: 'research',
    },
    {
      id: 'library',
      label: 'My Library',
      icon: 'library',
    },
    {
      id: 'scholarships',
      label: 'Scholarships',
      icon: 'scholarships',
    },
    {
      id: 'roadmap',
      label: 'Roadmap Progress',
      icon: 'roadmap',
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: 'profile',
    },
  ]

  return (
    <div
      className={`workspace ${
        sidebarCollapsed ? 'sidebar-collapsed' : ''
      } ${
        mobileSidebarOpen ? 'mobile-sidebar-open' : ''
      }`}
    >
      {mobileSidebarOpen && (
        <button
          type="button"
          className="sidebar-mobile-overlay"
          aria-label="Close navigation menu"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      <aside className="sidebar">
        <div className="sidebar-brand">
          <button
            type="button"
            className="brand"
            onClick={() => navigateTo('dashboard')}
            title="ScholarPath Dashboard"
            style={{
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <span className="brand-mark">
              <ScholarPathMark
                className="scholarpath-brand-icon"
              />
            </span>

            <span className="sidebar-brand-text">
              Scholar
              <span className="brand-light">
                Path
              </span>
            </span>
          </button>
        </div>

        <div className="sidebar-heading">
          WORKSPACE
        </div>

        <nav
          className="sidebar-nav"
          aria-label="Workspace navigation"
        >
          {navigationItems.map((item) => (
            <button
              key={item.id}
              type="button"
              title={item.label}
              aria-label={item.label}
              aria-current={
                activePage === item.id ? 'page' : undefined
              }
              className={
                activePage === item.id ? 'active' : ''
              }
              onClick={() => navigateTo(item.id)}
            >
              <span className="sidebar-nav-icon">
                <SidebarIcon
                  name={item.icon}
                  size={21}
                />
              </span>

              <span className="sidebar-label">
                {item.label}
              </span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <p>
            Your academic journey,
            one step at a time.
          </p>

          <button
            type="button"
            className="sidebar-link"
            onClick={logout}
            title="Log out"
            aria-label="Log out"
          >
            <span className="sidebar-nav-icon">
              <SidebarIcon
                name="logout"
                size={21}
              />
            </span>

            <span className="sidebar-label">
              Log out
            </span>
          </button>
        </div>
      </aside>

      <main className="workspace-main">
        <header className="workspace-topbar">
          <div className="workspace-topbar-left">
            <button
              type="button"
              className="workspace-desktop-toggle"
              onClick={toggleSidebar}
              title={
                sidebarCollapsed
                  ? 'Expand sidebar'
                  : 'Collapse sidebar'
              }
              aria-label={
                sidebarCollapsed
                  ? 'Expand sidebar'
                  : 'Collapse sidebar'
              }
              aria-expanded={!sidebarCollapsed}
            >
              <SidebarIcon
                name={
                  sidebarCollapsed
                    ? 'expand'
                    : 'collapse'
                }
                size={21}
              />
            </button>

            <button
              type="button"
              className="workspace-mobile-menu"
              onClick={() =>
                setMobileSidebarOpen(
                  (previous) => !previous
                )
              }
              aria-label={
                mobileSidebarOpen
                  ? 'Close navigation'
                  : 'Open navigation'
              }
              aria-expanded={mobileSidebarOpen}
            >
              <SidebarIcon
                name="menu"
                size={23}
              />
            </button>

            <p>
              My workspace /{' '}
              <strong>
                {activePage === 'research'
                  ? 'Research Journey'
                  : activePage === 'library'
                    ? 'My Research Library'
                    : activePage === 'scholarships'
                      ? 'Scholarships & Study Abroad'
                      : activePage === 'roadmap'
                        ? 'Roadmap Progress'
                        : activePage === 'profile'
                          ? 'Academic Profile'
                          : 'Dashboard'}
              </strong>
            </p>
          </div>

          <div className="topbar-student">
            <span className="student-avatar">
              {studentName
                .charAt(0)
                .toUpperCase()}
            </span>

            <strong>{studentName}</strong>
          </div>
        </header>

        <div className="workspace-content">
          {activePage === 'dashboard' && roadmapLoading && (
            <p
              role="status"
              style={{
                color: '#702D40',
                fontSize: '14px',
                marginBottom: '16px',
              }}
            >
              Updating your roadmap progress...
            </p>
          )}

          {activePage === 'dashboard' && roadmapError && (
            <div
              role="alert"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                padding: '14px 18px',
                marginBottom: '20px',
                border: '1px solid #e7c9c9',
                borderRadius: '10px',
                background: '#fff5f5',
                color: '#702D40',
                fontSize: '14px',
              }}
            >
              <span>{roadmapError}</span>

              <button
                type="button"
                onClick={() =>
                  setRoadmapReload((previous) => previous + 1)
                }
                disabled={roadmapLoading}
                style={{
                  background: '#702D40',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 14px',
                  cursor: 'pointer',
                  font: 'inherit',
                }}
              >
                Retry roadmap
              </button>
            </div>
          )}

          {libraryError && (
            <div
              role="alert"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                padding: '14px 18px',
                marginBottom: '20px',
                border: '1px solid #e7c9c9',
                borderRadius: '10px',
                background: '#fff5f5',
                color: '#702D40',
                fontSize: '14px',
              }}
            >
              <span>{libraryError}</span>

              <button
                type="button"
                onClick={reloadLibrary}
                disabled={libraryLoading}
                style={{
                  background: '#702D40',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 14px',
                  cursor: 'pointer',
                  font: 'inherit',
                }}
              >
                {libraryLoading
                  ? 'Loading...'
                  : 'Retry library'}
              </button>
            </div>
          )}

          {activePage === 'research' ? (
            <ResearchJourney
              studentProfile={studentProfile}
              onEditProfile={() => setShowOnboarding(true)}
              key={researchInitialTab}
              initialTab={researchInitialTab}
              savedPapers={savedPapers}
              savedPaperDetails={savedPaperDetails}
              libraryDetails={libraryDetails}
              libraryLoading={libraryLoading}
              libraryError={libraryError}
              libraryReady={libraryReady}
              onToggleSavedPaper={toggleSavedPaper}
              onUpdateLibraryPaper={updateLibraryPaper}
              onReloadLibrary={reloadLibrary}
            />
          ) : activePage === 'library' ? (
            <ResearchLibrary
              savedPapers={savedPapers}
              savedPaperDetails={savedPaperDetails}
              libraryDetails={libraryDetails}
              libraryLoading={libraryLoading}
              libraryError={libraryError}
              libraryReady={libraryReady}
              onToggleSavedPaper={toggleSavedPaper}
              onUpdateLibraryPaper={updateLibraryPaper}
              onReloadLibrary={reloadLibrary}
              onExplorePapers={() =>
                navigateTo('research', 'papers')
              }
            />
          ) : activePage === 'scholarships' ? (
            <ScholarshipJourney
              studentProfile={studentProfile}
              onEditProfile={() => navigateTo('profile')}
              savedUniversities={savedUniversities}
              applications={applications}
              applicationsLoading={applicationsLoading}
              applicationsError={applicationsError}
              applicationsReady={applicationsReady}
              applicationsUpdating={applicationsUpdating}
              onToggleSavedUniversity={toggleSavedUniversity}
              onUpdateUniversityApplication={updateUniversityApplication}
              onReloadApplications={reloadApplications}
              savedScholarships={savedScholarships}
              savedScholarshipIds={savedScholarshipIds}
              scholarshipsLoading={scholarshipsLoading}
              scholarshipsError={scholarshipsError}
              scholarshipsReady={scholarshipsReady}
              scholarshipsUpdating={scholarshipsUpdating}
              isScholarshipSaved={isScholarshipSaved}
              onToggleSavedScholarship={toggleSavedScholarship}
              onUpdateScholarshipApplication={updateScholarshipApplication}
              onRemoveSavedScholarship={removeSavedScholarship}
              onReloadSavedScholarships={reloadSavedScholarships}
              onClearScholarshipsError={clearScholarshipsError}
            />
          ) : activePage === 'roadmap' ? (
            <Roadmap
              onNavigate={navigateTo}
            />
          ) : activePage === 'profile' ? (
            <StudentProfile
              studentName={studentName}
              profile={studentProfile}
              onboardingCompleted={
                onboardingCompleted
              }
              onEdit={() => {
                setProfileError('')
                setShowOnboarding(true)
              }}
            />
          ) : (
            <Dashboard
              studentName={studentName}
              savedPapers={savedPapers}
              completedTasks={completedTasks}
              tasks={tasks}
              onNavigate={navigateTo}
            />
          )}
        </div>
      </main>
    </div>
  )
}

export default App