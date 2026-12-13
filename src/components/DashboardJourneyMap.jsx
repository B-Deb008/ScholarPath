import { useState } from 'react'

const researchStages = [
  {
    id: 'interests',
    taskIndex: 0,
    title: 'Identify Research Interests',
    description:
      'Identify your academic and research interests in your student profile.',
    icon: 'compass',
  },
  {
    id: 'papers',
    taskIndex: 1,
    title: 'Build Research Library',
    description:
      'Discover relevant research papers and save them to your personal library.',
    icon: 'book',
  },
  {
    id: 'review',
    taskIndex: 2,
    title: 'Review Research Papers',
    description:
      'Read a saved research paper and update its reading status to Completed.',
    icon: 'file',
  },
  {
    id: 'skills',
    taskIndex: 3,
    title: 'Organize Research Collection',
    description:
      'Organize your saved research papers using named collections in your library.',
    icon: 'book',
  },
  {
    id: 'topic',
    taskIndex: 4,
    title: 'Record Research Insights',
    description:
      'Record your observations and research insights using personal notes on saved papers.',
    icon: 'lightbulb',
  },
]

const scholarshipStages = [
  {
    id: 'destinations',
    taskIndex: 5,
    title: 'Choose Study Destinations',
    description:
      'Select your preferred study destinations in your student profile.',
    icon: 'globe',
  },
  {
    id: 'universities',
    taskIndex: 6,
    title: 'Shortlist Universities',
    description:
      'Explore universities and save a suitable university to My Applications.',
    icon: 'cap',
  },
  {
    id: 'scholarships',
    taskIndex: 7,
    title: 'Discover Scholarships',
    description:
      'Explore scholarship opportunities and save relevant scholarships to your shortlist.',
    icon: 'compass',
  },
  {
    id: 'applications',
    taskIndex: 8,
    title: 'Begin Application Preparation',
    description:
      'Record your application progress by updating the status of a shortlisted opportunity.',
    icon: 'file',
  },
  {
    id: 'study-abroad',
    taskIndex: 9,
    title: 'Record Application Plans',
    description:
      'Save personal notes about your application plans, requirements or next steps.',
    icon: 'flag',
  },
]

function JourneyIcon({ name, size = 22 }) {
  const paths = {
    compass: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15 9-2 5-4 1 2-5 4-1Z" />
      </>
    ),

    book: (
      <>
        <path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Z" />
        <path d="M12 6v14" />
      </>
    ),

    lightbulb: (
      <>
        <path d="M9 18h6m-5 3h4M9 15c-2-1-3-3-3-5a6 6 0 1 1 12 0c0 2-1 4-3 5l-1 3h-4l-1-3Z" />
      </>
    ),

    file: (
      <>
        <path d="M6 2h8l5 5v15H6V2Z" />
        <path d="M14 2v5h5M9 12h7M9 16h7" />
      </>
    ),

    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c-6 6-6 12 0 18M12 3c6 6 6 12 0 18" />
      </>
    ),

    cap: (
      <>
        <path d="m2 9 10-5 10 5-10 5L2 9Z" />
        <path d="M6 11v5c3 3 9 3 12 0v-5" />
      </>
    ),

    flag: (
      <>
        <path d="M5 22V3M5 4c6-3 8 3 15 0v11c-7 3-9-3-15 0" />
      </>
    ),

    check: <path d="m5 12 4 4L19 6" />,

    arrow: <path d="M4 12h16m-7-7 7 7-7 7" />,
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

function DashboardJourneyMap({
  completedTasks = [],
  tasks = [],
  onNavigate = () => {},
}) {
  const [activeTrack, setActiveTrack] =
    useState('research')

  const [selectedStage, setSelectedStage] =
    useState(null)

  const stages =
    activeTrack === 'research'
      ? researchStages
      : scholarshipStages

  const isCompleted = (stage) => {
    const task = tasks[stage.taskIndex]

    if (task === undefined) {
      return false
    }

    return (
      completedTasks.includes(stage.taskIndex) ||
      completedTasks.includes(task)
    )
  }

  const completedCount = stages.filter(
    (stage) => isCompleted(stage)
  ).length

  const allCompleted =
    completedCount === stages.length

  const firstIncompleteStage = stages.find(
    (stage) => !isCompleted(stage)
  )

  const getStageStatus = (stage) => {
    if (tasks[stage.taskIndex] === undefined) {
      return 'future'
    }

    if (isCompleted(stage)) {
      return 'completed'
    }

    if (firstIncompleteStage?.id === stage.id) {
      return 'current'
    }

    return 'upcoming'
  }

  const selected = stages.find(
    (stage) => stage.id === selectedStage
  )

  const selectTrack = (track) => {
    setActiveTrack(track)
    setSelectedStage(null)
  }

  return (
    <div className="sd-journey-map">
      <div className="sd-map-top">
        <div>
          <span className="sd-map-kicker">
            YOUR ACADEMIC PATHWAY
          </span>

          <h3>Every milestone brings you closer.</h3>

          <p>
            {allCompleted
              ? 'All five milestones in this pathway are completed based on your recorded activity.'
              : 'Explore the stages of your academic journey and see where to focus next.'}
          </p>
        </div>

        <div
          className="sd-map-tabs"
          role="group"
          aria-label="Choose academic pathway"
        >
          <button
            type="button"
            className={
              activeTrack === 'research' ? 'active' : ''
            }
            onClick={() => selectTrack('research')}
            aria-pressed={activeTrack === 'research'}
          >
            Research
          </button>

          <button
            type="button"
            className={
              activeTrack === 'scholarships'
                ? 'active'
                : ''
            }
            onClick={() => selectTrack('scholarships')}
            aria-pressed={
              activeTrack === 'scholarships'
            }
          >
            Study Abroad
          </button>
        </div>
      </div>

      <div className="sd-map-landscape">
        <div className="sd-map-mountains" />

        <div className="sd-map-stages">
          {stages.map((stage, index) => {
            const status = getStageStatus(stage)

            return (
              <button
                key={stage.id}
                type="button"
                className={`sd-map-stage sd-stage-${status} ${
                  selectedStage === stage.id
                    ? 'sd-stage-selected'
                    : ''
                }`}
                onClick={() =>
                  setSelectedStage(stage.id)
                }
                aria-pressed={
                  selectedStage === stage.id
                }
              >
                <span className="sd-stage-number">
                  STEP{' '}
                  {String(index + 1).padStart(2, '0')}
                </span>

                <span className="sd-stage-circle">
                  <JourneyIcon
                    name={
                      status === 'completed'
                        ? 'check'
                        : stage.icon
                    }
                    size={25}
                  />
                </span>

                <strong>{stage.title}</strong>

                <span className="sd-stage-status">
                  {status === 'completed'
                    ? 'Completed'
                    : status === 'current'
                      ? 'Next step'
                      : status === 'future'
                        ? 'Status unavailable'
                        : 'Upcoming'}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {selected ? (
        <div className="sd-map-detail">
          <div>
            <span className="sd-map-detail-label">
              SELECTED MILESTONE
            </span>

            <h4>{selected.title}</h4>

            <p>{selected.description}</p>

            <p>
              {tasks[selected.taskIndex] === undefined
                ? 'Milestone status is currently unavailable.'
                : isCompleted(selected)
                  ? 'Completed based on your recorded activity.'
                  : 'Complete the related activity to update your academic roadmap.'}
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
            }}
          >
            <button
              type="button"
              onClick={() =>
                onNavigate(
                  activeTrack === 'research'
                    ? 'research'
                    : 'scholarships'
                )
              }
              className="sd-map-action"
            >
              {activeTrack === 'research'
                ? 'Open Research Journey'
                : 'Explore Study Abroad'}

              <JourneyIcon name="arrow" size={17} />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="sd-map-action"
            >
              View Roadmap
              <JourneyIcon name="arrow" size={17} />
            </button>
          </div>
        </div>
      ) : (
        <div className="sd-map-bottom">
          <span>
            <JourneyIcon
              name={allCompleted ? 'check' : 'compass'}
              size={18}
            />

            {allCompleted
              ? 'All 5 of 5 milestones completed.'
              : 'Select a milestone to explore its purpose.'}
          </span>

          <span className="sd-map-legend">
            <i className="sd-legend-completed" />
            Completed

            <i className="sd-legend-current" />
            Current

            <i className="sd-legend-upcoming" />
            Upcoming
          </span>
        </div>
      )}
    </div>
  )
}

export default DashboardJourneyMap