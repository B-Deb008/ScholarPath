
import { useMemo } from 'react'
import DashboardJourneyMap from '../components/DashboardJourneyMap'
import '../styles/dashboard.css'

const Icon = ({ name, size = 22 }) => {
  const paths = {
    book: (
      <>
        <path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Z" />
        <path d="M12 6v14" />
      </>
    ),

    cap: (
      <>
        <path d="m2 9 10-5 10 5-10 5L2 9Z" />
        <path d="M6 11v5c3 3 9 3 12 0v-5M22 9v7" />
      </>
    ),

    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),

    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4M17 3v4M3 10h18" />
      </>
    ),

    arrow: <path d="M4 12h16m-7-7 7 7-7 7" />,

    sparkles: (
      <path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3Z" />
    ),

    compass: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15 9-2 5-4 1 2-5 4-1Z" />
      </>
    ),

    target: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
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

function Dashboard({
  studentName = 'Student',
  savedPapers = [],
  completedTasks = [],
  tasks = [],
  onNavigate = () => {},
}) {
  const firstName = studentName.split(' ')[0] || 'Student'

  const completedCount = useMemo(() => {
    return tasks.filter((task, index) => {
      return (
        completedTasks.includes(index) ||
        completedTasks.includes(task)
      )
    }).length
  }, [completedTasks, tasks])

  const roadmapProgress = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0

  const nextTask = tasks.find((task, index) => {
    return (
      !completedTasks.includes(index) &&
      !completedTasks.includes(task)
    )
  })

  const nextAction = nextTask
    ? {
        title:
          typeof nextTask === 'string'
            ? nextTask
            : nextTask.title ||
              'Continue your academic roadmap',
        description:
          'You have an unfinished roadmap milestone. Continue making progress toward your goals.',
        button: 'Explore Your Roadmap',
        page: 'roadmap',
      }
    : savedPapers.length === 0
      ? {
          title: 'Discover your next academic opportunity',
          description:
            'Explore research topics or discover universities and scholarships that match your interests.',
          button: 'Explore Opportunities',
          page: 'scholarships',
        }
      : {
          title: 'Keep building your academic future',
          description:
            'Continue exploring research and discover scholarship opportunities for your next academic step.',
          button: 'Discover Scholarships',
          page: 'scholarships',
        }

  const overviewCards = [
    {
      id: 'saved-papers',
      icon: 'book',
      label: 'Saved Research Papers',
      value: savedPapers.length,
      description: 'Your growing research library',
      destination: 'library',
      action: 'Open My Library',
    },
    {
      id: 'completed-tasks',
      icon: 'check',
      label: 'Completed Roadmap Tasks',
      value: completedCount,
      description: `Out of ${tasks.length} planned milestones`,
      destination: 'roadmap',
      action: 'View Roadmap Tasks',
    },
    {
      id: 'roadmap-progress',
      icon: 'target',
      label: 'Roadmap Progress',
      value: `${roadmapProgress}%`,
      description: 'Based on completed tasks',
      destination: 'roadmap',
      action: 'View Roadmap Progress',
    },
  ]

  return (
    <div className="scholar-dashboard">
      <div className="sd-page-heading">
        <div>
          <span className="sd-eyebrow">
            YOUR ACADEMIC WORKSPACE
          </span>

          <h1>
            Welcome back, <em>{firstName}!</em>
          </h1>

          <p>
            Your ambitions are taking shape. Let's make your next
            academic move count.
          </p>
        </div>

        <span className="sd-heading-decoration">
          <Icon name="sparkles" size={29} />
        </span>
      </div>

      <section className="sd-hero">
        <div className="sd-hero-content">
          <span className="sd-hero-label">
            RESEARCH • SCHOLARSHIPS • STUDY ABROAD
          </span>

          <h2>
            Every great journey begins with a direction.
          </h2>

          <p>
            Explore your interests, discover opportunities,
            and turn your academic ambitions into a clear plan.
          </p>

          <div className="sd-hero-actions">
            <button
              type="button"
              className="sd-button-light"
              onClick={() => onNavigate('research')}
            >
              <Icon name="book" size={19} />
              Explore Research
              <Icon name="arrow" size={18} />
            </button>

            <button
              type="button"
              className="sd-button-light"
              onClick={() => onNavigate('scholarships')}
            >
              <Icon name="cap" size={20} />
              Find Scholarships
              <Icon name="arrow" size={18} />
            </button>
          </div>
        </div>
      </section>

      <section className="sd-overview">
        <div className="sd-section-heading">
          <div>
            <span className="sd-eyebrow">
              YOUR OVERVIEW
            </span>

            <h2>
              Your academic journey at a glance
            </h2>
          </div>
        </div>

        <div className="sd-stat-grid">
          {overviewCards.map((card) => (
            <button
              key={card.id}
              type="button"
              className="sd-stat-card sd-stat-card-interactive"
              onClick={() => onNavigate(card.destination)}
              title={card.action}
              aria-label={`${card.label}: ${card.value}. ${card.action}`}
            >
              <span className="sd-stat-icon">
                <Icon name={card.icon} size={26} />
              </span>

              <span className="sd-stat-content">
                <span className="sd-stat-label">
                  {card.label}
                </span>

                <strong>{card.value}</strong>

                <small>{card.description}</small>
              </span>

              <span
                className="sd-stat-arrow"
                aria-hidden="true"
              >
                <Icon name="arrow" size={19} />
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="sd-journey-section">
        <div className="sd-section-heading">
          <div>
            <span className="sd-eyebrow">
              YOUR PATH FORWARD
            </span>

            <h2>
              Your Academic Journey Map
            </h2>

            <p>
              From discovering your interests to preparing for
              opportunities around the world.
            </p>
          </div>
        </div>

        <DashboardJourneyMap
          savedPapers={savedPapers}
          completedTasks={completedTasks}
          tasks={tasks}
          onNavigate={onNavigate}
        />
      </section>

      <section className="sd-pathways-section">
        <div className="sd-section-heading">
          <div>
            <span className="sd-eyebrow">
              EXPLORE YOUR POSSIBILITIES
            </span>

            <h2>
              Two pathways. One bigger future.
            </h2>
          </div>
        </div>

        <div className="sd-pathway-grid">
          <article className="sd-pathway-card sd-research-path">
            <span className="sd-pathway-icon">
              <Icon name="book" size={28} />
            </span>

            <div className="sd-pathway-content">
              <span className="sd-pathway-kicker">
                RESEARCH & DISCOVERY
              </span>

              <h3>Research Journey</h3>

              <p>
                Explore disciplines, discover research papers,
                and develop your own research direction.
              </p>

              <button
                type="button"
                onClick={() => onNavigate('research')}
              >
                Explore Research
                <Icon name="arrow" size={19} />
              </button>
            </div>
          </article>

          <article className="sd-pathway-card sd-scholarship-path">
            <span className="sd-pathway-icon">
              <Icon name="cap" size={28} />
            </span>

            <div className="sd-pathway-content">
              <span className="sd-pathway-kicker">
                SCHOLARSHIPS & STUDY ABROAD
              </span>

              <h3>
                Discover Global Opportunities
              </h3>

              <p>
                Explore universities, discover funding
                opportunities, compare eligibility requirements,
                and plan your study abroad journey.
              </p>

              <button
                type="button"
                onClick={() => onNavigate('scholarships')}
              >
                Explore Scholarships
                <Icon name="arrow" size={19} />
              </button>
            </div>
          </article>
        </div>
      </section>

      <section className="sd-bottom-grid">
        <article className="sd-panel sd-next-action">
          <div className="sd-panel-heading">
            <span className="sd-panel-icon">
              <Icon name="sparkles" size={23} />
            </span>

            <div>
              <span className="sd-eyebrow">
                PERSONALIZED GUIDANCE
              </span>

              <h3>Your Next Best Action</h3>
            </div>
          </div>

          <h4>{nextAction.title}</h4>

          <p>{nextAction.description}</p>

          <button
            type="button"
            className="sd-text-button"
            onClick={() => onNavigate(nextAction.page)}
          >
            {nextAction.button}
            <Icon name="arrow" size={18} />
          </button>
        </article>

        <article className="sd-panel sd-progress-panel">
          <div className="sd-panel-heading">
            <span className="sd-panel-icon">
              <Icon name="compass" size={23} />
            </span>

            <div>
              <span className="sd-eyebrow">
                KEEP MOVING FORWARD
              </span>

              <h3>Your Roadmap Progress</h3>
            </div>
          </div>

          <div className="sd-progress-numbers">
            <strong>{roadmapProgress}%</strong>

            <span>
              {completedCount} of {tasks.length} tasks completed
            </span>
          </div>

          <div className="sd-progress-track">
            <div
              className="sd-progress-fill"
              style={{ width: `${roadmapProgress}%` }}
            />
          </div>

          <p>
            {tasks.length === 0
              ? 'Your academic roadmap will appear here when tasks are added.'
              : completedCount === tasks.length
                ? 'Excellent! You have completed all your current roadmap tasks.'
                : 'Small steps today can lead to remarkable opportunities tomorrow.'}
          </p>
        </article>
      </section>

      <div className="sd-footer-note">
        <Icon name="sparkles" size={16} />
        Your journey. Your possibilities.
      </div>
    </div>
  )
}

export default Dashboard
