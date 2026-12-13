import { useEffect, useRef, useState } from 'react'
import '../../styles/scholarship.css'
import ScholarshipDiscovery from './ScholarshipDiscovery'
import FundingCalculator from './FundingCalculator'
import StructuredSavedScholarshipCard from './SavedScholarshipCard';

import {
  universities,
  universityCountries,
  universityDegrees,
  universityFields,
} from './universityData'

const applicationStatuses = [
  'Interested',
  'Preparing',
  'Applied',
  'Accepted',
  'Rejected',
]

function isSafeUrl(value) {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

function ScholarshipIcon() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m2 10 10-5 10 5-10 5-10-5Z" />
      <path d="M6 12v6c4 3 8 3 12 0v-6" />
      <path d="M22 10v7" />
    </svg>
  )
}

function UniversityImage({ university, className = '' }) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <div className={className}>
      {!imageFailed ? (
        <img
          src={university.image}
          alt={`${university.name} campus`}
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="sp-university-photo-fallback">
          <span className="sp-university-photo-icon">▧</span>
          <span>Campus photo unavailable</span>
        </div>
      )}

      {className === 'sp-university-image' && (
        <span>{university.country}</span>
      )}
    </div>
  )
}

function UniversityCard({
  university,
  onView,
  isSaved,
  onToggleSave,
  savingDisabled,
}) {
  return (
    <article className="sp-university-card">
      <UniversityImage
        key={university.id}
        university={university}
        className="sp-university-image"
      />

      <div className="sp-university-card-body">
        <span className="sp-university-location">
          {university.city}, {university.country}
        </span>

        <h3>{university.name}</h3>

        <p>{university.description}</p>

        <div className="sp-university-degree-tags">
          {university.degrees.map((degree) => (
            <span key={degree}>{degree}</span>
          ))}
        </div>

        <div className="sp-card-actions">
          <button
            type="button"
            onClick={() => onView(university)}
          >
            View University →
          </button>

          <button
            type="button"
            className={`sp-save-button ${
              isSaved ? 'is-saved' : ''
            }`}
            onClick={() => onToggleSave(university.id)}
            aria-pressed={isSaved}
            disabled={savingDisabled}
          >
            {isSaved ? '♥ Saved' : '♡ Save'}
          </button>
        </div>
      </div>
    </article>
  )
}

function UniversityDetails({
  university,
  isSaved,
  onToggleSave,
  onBack,
  onOpenApplications,
  savingDisabled,
}) {
  return (
    <div className="sp-university-details">
      <button
        type="button"
        className="sp-university-back"
        onClick={onBack}
      >
        ← Back to universities
      </button>

      <UniversityImage
        key={university.id}
        university={university}
        className="sp-university-details-image"
      />

      <div className="sp-details-heading">
        <div>
          <span className="sp-university-details-eyebrow">
            {university.city}, {university.country}
          </span>

          <h2>{university.name}</h2>

          <p>{university.description}</p>
        </div>

        <button
          type="button"
          className={`sp-details-save ${
            isSaved ? 'is-saved' : ''
          }`}
          onClick={() => onToggleSave(university.id)}
          aria-pressed={isSaved}
          disabled={savingDisabled}
        >
          {isSaved
            ? '♥ Saved to My Applications'
            : '♡ Save University'}
        </button>
      </div>

      <div className="sp-university-info-grid">
        <div>
          <span>University type</span>
          <strong>{university.type}</strong>
        </div>

        <div>
          <span>Location</span>
          <strong>
            {university.city}, {university.country}
          </strong>
        </div>

        <div>
          <span>Degree levels</span>
          <strong>{university.degrees.join(', ')}</strong>
        </div>
      </div>

      <div className="sp-university-details-section">
        <span className="sp-details-kicker">
          ACADEMIC EXPLORATION
        </span>

        <h3>Explore academic fields</h3>

        <p>
          These are broad academic areas in the directory.
          Availability of individual programs and degree
          levels must be confirmed with the university.
        </p>

        <div className="sp-university-field-tags">
          {university.fields.map((field) => (
            <span key={field}>{field}</span>
          ))}
        </div>
      </div>

      <div className="sp-details-information-grid">
        <section className="sp-details-info-card">
          <span className="sp-details-kicker">
            01 / PROGRAMS
          </span>

          <h3>Programs & Degrees</h3>

          <p>
            Explore available undergraduate, postgraduate,
            and research programs. Check the official
            catalog for program names, language of
            instruction, and duration.
          </p>

          <a
            href={university.website}
            target="_blank"
            rel="noopener noreferrer"
          >
            Explore official programs ↗
          </a>
        </section>

        <section className="sp-details-info-card">
          <span className="sp-details-kicker">
            02 / ADMISSIONS
          </span>

          <h3>Admission Requirements</h3>

          <p>
            Academic qualifications, language tests,
            supporting documents, and deadlines differ
            between programs and applicant categories.
          </p>

          <a
            href={
              university.admissionWebsite ||
              university.website
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            Check admission information ↗
          </a>
        </section>

        <section className="sp-details-info-card">
          <span className="sp-details-kicker">
            03 / COSTS
          </span>

          <h3>Tuition & Living Costs</h3>

          <p>
            Verified program-specific tuition and living
            cost estimates are not yet available in
            ScholarPath. Review the university's official
            information before making a budget.
          </p>

          <a
            href={university.website}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit university website ↗
          </a>
        </section>

        <section className="sp-details-info-card">
          <span className="sp-details-kicker">
            04 / FUNDING
          </span>

          <h3>Scholarships & Funding</h3>

          <p>
            Funding availability depends on the program,
            degree level, nationality, and application
            period. ScholarPath has not yet verified
            individual awards for this university.
          </p>

          <a
            href={university.website}
            target="_blank"
            rel="noopener noreferrer"
          >
            Explore official funding information ↗
          </a>
        </section>
      </div>

      <div className="sp-details-bottom">
        <div>
          <span className="sp-details-kicker">
            PLAN YOUR NEXT STEP
          </span>

          <h3>Interested in this university?</h3>

          <p>
            Save it to your shortlist and track your
            application preparation.
          </p>
        </div>

        <div className="sp-details-bottom-actions">
          <button
            type="button"
            disabled={savingDisabled}
            onClick={async () => {
              if (!isSaved) {
                const success = await onToggleSave(
                  university.id
                )

                if (!success) return
              }

              onOpenApplications()
            }}
          >
            {isSaved
              ? 'View My Applications →'
              : 'Save & Plan Application →'}
          </button>

          <a
            href={university.website}
            target="_blank"
            rel="noopener noreferrer"
          >
            Official Website ↗
          </a>
        </div>
      </div>
    </div>
  )
}

function PlannerFeedback({ message }) {
  if (!message) return null

  return (
    <div
      role="status"
      style={{
        padding: '12px 16px',
        marginBottom: '20px',
        border: '1px solid #D3E3D8',
        borderRadius: '8px',
        background: '#F1F8F3',
        color: '#326044',
        fontSize: '14px',
      }}
    >
      ✓ {message}
    </div>
  )
}

function PlannerError({
  error,
  onRetry,
  onDismiss,
  loading,
  updating,
  ready,
}) {
  if (!error) return null

  return (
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
        background: '#FFF5F5',
        border: '1px solid #E7C9C9',
        borderRadius: '10px',
        color: '#702D40',
        fontSize: '14px',
      }}
    >
      <span>{error}</span>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <button
          type="button"
          onClick={onRetry}
          disabled={
            loading ||
            updating ||
            typeof onRetry !== 'function'
          }
          className="sp-funding-secondary-button"
        >
          Retry
        </button>

        {ready && typeof onDismiss === 'function' && (
          <button
            type="button"
            onClick={onDismiss}
            disabled={updating}
            className="sp-funding-secondary-button"
          >
            Dismiss
          </button>
        )}
      </div>
    </div>
  )
}

function ApplicationNotes({
  value,
  savedValue,
  disabled,
  onChange,
  onSave,
}) {
  const hasUnsavedNotes = value !== savedValue

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      <label>
        Personal notes

        <textarea
          rows={3}
          placeholder="Documents to prepare, questions to research, next steps..."
          value={value}
          disabled={disabled}
          maxLength={10000}
          onChange={(event) =>
            onChange(event.target.value)
          }
        />
      </label>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <span
          style={{
            fontSize: '12px',
            color: hasUnsavedNotes
              ? '#9A702E'
              : '#69756E',
          }}
        >
          {hasUnsavedNotes
            ? 'Unsaved changes'
            : 'Notes up to date'}
        </span>

        <button
          type="button"
          disabled={disabled || !hasUnsavedNotes}
          onClick={onSave}
          style={{
            background: '#702D40',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '6px',
            padding: '9px 14px',
            fontSize: '13px',
            fontWeight: 600,
            cursor:
              disabled || !hasUnsavedNotes
                ? 'not-allowed'
                : 'pointer',
            opacity:
              disabled || !hasUnsavedNotes
                ? 0.5
                : 1,
          }}
        >
          Save Notes
        </button>
      </div>
    </div>
  )
}

function ApplicationStatus({
  value,
  disabled,
  onChange,
}) {
  return (
    <label>
      Application status

      <select
        value={value || 'Interested'}
        disabled={disabled}
        onChange={(event) =>
          onChange(event.target.value)
        }
      >
        {applicationStatuses.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
    </label>
  )
}

function ApplicationSummary({
  label,
  total,
  preparing,
  applied,
}) {
  return (
    <div className="sp-planner-summary">
      <div>
        <span>{label}</span>
        <strong>{total}</strong>
      </div>

      <div>
        <span>Preparing</span>
        <strong>{preparing}</strong>
      </div>

      <div>
        <span>Applied</span>
        <strong>{applied}</strong>
      </div>
    </div>
  )
}

function SavedScholarshipCard({
  scholarship,
  currentNotes,
  disabled,
  onStatusChange,
  onNotesChange,
  onSaveNotes,
  onRemove,
}) {
  const [showDescription, setShowDescription] =
    useState(false)

  const description = String(
    scholarship.description || ''
  )
    .replace(/#{1,6}\s*/g, '')
    .replace(/\*\*/g, '')
    .trim()

  return (
    <article className="sp-planner-card">
      <div
        className="sp-planner-card-image"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          padding: '24px',
          background:
            'linear-gradient(145deg, #19283D, #34445A)',
          color: '#E7CDA7',
          minHeight: '180px',
          textAlign: 'center',
        }}
      >
        <ScholarshipIcon />

        <span
          style={{
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '1.5px',
          }}
        >
          SCHOLARSHIP
        </span>
      </div>

      <div className="sp-planner-card-content">
        <span className="sp-university-location">
          {scholarship.source || 'Scholarship resource'}
        </span>

        <h3
          style={{
            overflowWrap: 'anywhere',
          }}
        >
          {scholarship.title}
        </h3>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            margin: '10px 0 16px',
          }}
        >
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              background: '#EDF7F1',
              color: '#276749',
              border: '1px solid #C3DFCE',
              borderRadius: '5px',
              padding: '5px 9px',
            }}
          >
            Saved scholarship
          </span>

          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              background: '#FAF4E9',
              color: '#8A6836',
              border: '1px solid #E7D9C1',
              borderRadius: '5px',
              padding: '5px 9px',
            }}
          >
            Requires verification
          </span>
        </div>

        {description && (
          <div style={{ marginBottom: '18px' }}>
            <p
              style={{
                color: '#64748b',
                fontSize: '14px',
                lineHeight: 1.7,
                whiteSpace: showDescription
                  ? 'pre-wrap'
                  : 'normal',
                overflowWrap: 'anywhere',
              }}
            >
              {showDescription ||
              description.length <= 240
                ? description
                : `${description.slice(0, 240)}...`}
            </p>

            {description.length > 240 && (
              <button
                type="button"
                onClick={() =>
                  setShowDescription(
                    (previous) => !previous
                  )
                }
                aria-expanded={showDescription}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#702D40',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '6px 0',
                }}
              >
                {showDescription
                  ? 'Show less ↑'
                  : 'Read more ↓'}
              </button>
            )}
          </div>
        )}

        <div className="sp-planner-controls">
          <ApplicationStatus
            value={scholarship.applicationStatus}
            disabled={disabled}
            onChange={onStatusChange}
          />

          <ApplicationNotes
            value={currentNotes}
            savedValue={scholarship.notes || ''}
            disabled={disabled}
            onChange={onNotesChange}
            onSave={onSaveNotes}
          />
        </div>

        <div className="sp-planner-card-actions">
          {isSafeUrl(scholarship.url) && (
            <a
              href={scholarship.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                color: '#702D40',
                fontSize: '14px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Visit Scholarship Source ↗
            </a>
          )}

          <button
            type="button"
            className="sp-remove-button"
            disabled={disabled}
            onClick={onRemove}
          >
            Remove from shortlist
          </button>
        </div>

        <p
          style={{
            color: '#64748b',
            fontSize: '12px',
            lineHeight: 1.6,
            marginTop: '16px',
          }}
        >
          Confirm eligibility, deadlines and funding
          availability directly with the scholarship
          provider before applying.
        </p>
      </div>
    </article>
  )
}

function ScholarshipJourney({
   studentProfile = null,
  onEditProfile,
  savedUniversities: savedUniversityIds = [],
  applications: applicationData = {},
  applicationsLoading = false,
  applicationsError = '',
  applicationsReady = false,
  applicationsUpdating = false,
  onToggleSavedUniversity,
  onUpdateUniversityApplication,
  onReloadApplications,

  savedScholarships = [],
  savedScholarshipIds = [],
  scholarshipsLoading = false,
  scholarshipsError = '',
  scholarshipsReady = false,
  scholarshipsUpdating = false,
  isScholarshipSaved,
  onToggleSavedScholarship,
  onUpdateScholarshipApplication,
  onRemoveSavedScholarship,
  onReloadSavedScholarships,
  onClearScholarshipsError,
}) {
  const [activeTab, setActiveTab] = useState('discover')

  const [plannerTab, setPlannerTab] =
    useState('universities')

  const [search, setSearch] = useState('')

  const [selectedCountry, setSelectedCountry] =
    useState('All Countries')

  const [selectedDegree, setSelectedDegree] =
    useState('All Degrees')

  const [selectedField, setSelectedField] =
    useState('All Fields')

  const [selectedUniversity, setSelectedUniversity] =
    useState(null)

  const [noteDrafts, setNoteDrafts] = useState({})

  const [scholarshipNoteDrafts, setScholarshipNoteDrafts] =
    useState({})

  const [feedback, setFeedback] = useState('')

  const [scholarshipFeedback, setScholarshipFeedback] =
    useState('')

  const scholarshipBusyRef = useRef(false)

  const savingDisabled =
    !applicationsReady ||
    applicationsLoading ||
    applicationsUpdating

  const scholarshipSavingDisabled =
    !scholarshipsReady ||
    scholarshipsLoading ||
    scholarshipsUpdating

  const tabs = [
    { id: 'discover', label: 'Discover' },
    { id: 'universities', label: 'Universities' },
    { id: 'funding', label: 'Scholarships & Funding' },
    { id: 'calculator', label: 'Funding Calculator' },
    { id: 'planner', label: 'My Applications' },
  ]

  useEffect(() => {
    if (!applicationsReady) {
      setNoteDrafts({})
      setFeedback('')
    }
  }, [applicationsReady])

  useEffect(() => {
    if (!scholarshipsReady) {
      setScholarshipNoteDrafts({})
      setScholarshipFeedback('')
    }
  }, [scholarshipsReady])

  useEffect(() => {
    if (!feedback) return

    const timer = setTimeout(() => {
      setFeedback('')
    }, 3500)

    return () => clearTimeout(timer)
  }, [feedback])

  useEffect(() => {
    if (!scholarshipFeedback) return

    const timer = setTimeout(() => {
      setScholarshipFeedback('')
    }, 3500)

    return () => clearTimeout(timer)
  }, [scholarshipFeedback])

  const filteredUniversities = universities.filter(
    (university) => {
      const searchText = search.toLowerCase().trim()

      const matchesSearch =
        university.name.toLowerCase().includes(searchText) ||
        university.city.toLowerCase().includes(searchText) ||
        university.country.toLowerCase().includes(searchText) ||
        university.fields.some((field) =>
          field.toLowerCase().includes(searchText)
        )

      const matchesCountry =
        selectedCountry === 'All Countries' ||
        university.country === selectedCountry

      const matchesDegree =
        selectedDegree === 'All Degrees' ||
        university.degrees.includes(selectedDegree)

      const matchesField =
        selectedField === 'All Fields' ||
        university.fields.includes(selectedField)

      return (
        matchesSearch &&
        matchesCountry &&
        matchesDegree &&
        matchesField
      )
    }
  )

  const savedUniversities = savedUniversityIds
    .map((id) =>
      universities.find(
        (university) => university.id === id
      )
    )
    .filter(Boolean)

  const totalSavedApplications =
    savedUniversities.length +
    savedScholarships.length

  const openUniversities = () => {
    setActiveTab('universities')
    setSelectedUniversity(null)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const openScholarships = () => {
    setActiveTab('funding')
    setSelectedUniversity(null)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const viewUniversity = (university) => {
    setSelectedUniversity(university)
    setActiveTab('universities')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const openApplications = () => {
    setSelectedUniversity(null)
    setPlannerTab('universities')
    setActiveTab('planner')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const toggleSaveUniversity = async (id) => {
    if (
      savingDisabled ||
      typeof onToggleSavedUniversity !== 'function'
    ) {
      return false
    }

    const isCurrentlySaved =
      savedUniversityIds.includes(id)

    if (isCurrentlySaved) {
      const confirmed = window.confirm(
        'Remove this university from your shortlist? Its application status and personal notes will also be removed.'
      )

      if (!confirmed) return false
    }

    setFeedback('')

    const success = await onToggleSavedUniversity(id)

    if (!success) return false

    if (isCurrentlySaved) {
      setNoteDrafts((previous) => {
        const updated = { ...previous }

        delete updated[id]

        return updated
      })

      setFeedback('University removed from your shortlist.')
    } else {
      setFeedback('University saved to My Applications.')
    }

    return true
  }

  const updateApplicationStatus = async (id, status) => {
    if (
      savingDisabled ||
      typeof onUpdateUniversityApplication !== 'function'
    ) {
      return false
    }

    if (!applicationStatuses.includes(status)) {
      return false
    }

    setFeedback('')

    const success = await onUpdateUniversityApplication(
      id,
      { status }
    )

    if (success) {
      setFeedback('Application status updated.')
    }

    return success
  }

  const updateApplicationNotes = (id, notes) => {
    setNoteDrafts((previous) => ({
      ...previous,
      [id]: notes,
    }))
  }

  const saveApplicationNotes = async (id) => {
    if (
      savingDisabled ||
      typeof onUpdateUniversityApplication !== 'function'
    ) {
      return false
    }

    const notes =
      noteDrafts[id] ??
      applicationData[id]?.notes ??
      ''

    if (notes === (applicationData[id]?.notes || '')) {
      return false
    }

    setFeedback('')

    const success = await onUpdateUniversityApplication(
      id,
      { notes }
    )

    if (success) {
      setNoteDrafts((previous) => {
        const updated = { ...previous }

        delete updated[id]

        return updated
      })

      setFeedback('Personal notes saved successfully.')
    }

    return success
  }

  const updateScholarshipStatus = async (id, status) => {
    if (
      scholarshipSavingDisabled ||
      scholarshipBusyRef.current ||
      typeof onUpdateScholarshipApplication !== 'function'
    ) {
      return false
    }

    if (!applicationStatuses.includes(status)) {
      return false
    }

    scholarshipBusyRef.current = true

    setScholarshipFeedback('')

    onClearScholarshipsError?.()

    try {
      const success =
        await onUpdateScholarshipApplication(
          id,
          { status }
        )

      if (success) {
        setScholarshipFeedback(
          'Scholarship application status updated.'
        )
      }

      return success
    } catch (error) {
      window.alert(
        error.message ||
          'Unable to update scholarship status.'
      )

      return false
    } finally {
      scholarshipBusyRef.current = false
    }
  }

  const updateScholarshipNotes = (id, notes) => {
    setScholarshipNoteDrafts((previous) => ({
      ...previous,
      [id]: notes,
    }))
  }

  const saveScholarshipNotes = async (id) => {
    if (
      scholarshipSavingDisabled ||
      scholarshipBusyRef.current ||
      typeof onUpdateScholarshipApplication !== 'function'
    ) {
      return false
    }

    const scholarship = savedScholarships.find(
      (item) => item.id === id
    )

    if (!scholarship) return false

    const savedNotes = scholarship.notes || ''

    const notes =
      scholarshipNoteDrafts[id] ?? savedNotes

    if (notes === savedNotes) {
      return false
    }

    scholarshipBusyRef.current = true

    setScholarshipFeedback('')

    onClearScholarshipsError?.()

    try {
      const success =
        await onUpdateScholarshipApplication(
          id,
          { notes }
        )

      if (success) {
        setScholarshipNoteDrafts((previous) => {
          const updated = { ...previous }

          delete updated[id]

          return updated
        })

        setScholarshipFeedback(
          'Scholarship notes saved successfully.'
        )
      }

      return success
    } catch (error) {
      window.alert(
        error.message ||
          'Unable to save scholarship notes.'
      )

      return false
    } finally {
      scholarshipBusyRef.current = false
    }
  }

  const removeScholarship = async (scholarship) => {
    if (
      scholarshipSavingDisabled ||
      scholarshipBusyRef.current ||
      typeof onRemoveSavedScholarship !== 'function'
    ) {
      return false
    }

    const confirmed = window.confirm(
      `Remove "${scholarship.title}" from My Applications?\n\nIts application status and personal notes will also be removed.`
    )

    if (!confirmed) return false

    scholarshipBusyRef.current = true

    setScholarshipFeedback('')

    onClearScholarshipsError?.()

    try {
      const success =
        await onRemoveSavedScholarship(
          scholarship.id
        )

      if (success) {
        setScholarshipNoteDrafts((previous) => {
          const updated = { ...previous }

          delete updated[scholarship.id]

          return updated
        })

        setScholarshipFeedback(
          'Scholarship removed from your shortlist.'
        )
      }

      return success
    } catch (error) {
      window.alert(
        error.message ||
          'Unable to remove this scholarship.'
      )

      return false
    } finally {
      scholarshipBusyRef.current = false
    }
  }

  const clearFilters = () => {
    setSearch('')
    setSelectedCountry('All Countries')
    setSelectedDegree('All Degrees')
    setSelectedField('All Fields')
  }

  const changeTab = (tab) => {
    setActiveTab(tab)
    setSelectedUniversity(null)
  }

  const renderUniversityCard = (university) => (
    <UniversityCard
      key={university.id}
      university={university}
      onView={viewUniversity}
      isSaved={savedUniversityIds.includes(university.id)}
      onToggleSave={toggleSaveUniversity}
      savingDisabled={savingDisabled}
    />
  )

  return (
    <main className="sp-scholarship-hub">
      <section className="sp-scholarship-hero">
        <span className="sp-scholarship-eyebrow">
          SCHOLARPATH / GLOBAL OPPORTUNITIES
        </span>

        <h1>
          Your future has
          <br />
          no borders.
        </h1>

        <p>
          Discover universities, explore scholarships,
          understand your funding options, and plan
          your journey toward studying abroad.
        </p>

        <button
          type="button"
          onClick={openUniversities}
        >
          Explore Universities →
        </button>
      </section>

      <nav
        className="sp-scholarship-tabs"
        aria-label="Scholarship navigation"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={
              activeTab === tab.id ? 'is-active' : ''
            }
            onClick={() => changeTab(tab.id)}
          >
            {tab.label}

            {tab.id === 'planner' &&
              totalSavedApplications > 0 && (
                <span className="sp-tab-count">
                  {totalSavedApplications}
                </span>
              )}
          </button>
        ))}
      </nav>

      <section className="sp-scholarship-content">
        {applicationsLoading && (
          <div
            role="status"
            style={{
              padding: '14px 18px',
              marginBottom: '20px',
              background: '#FAF8F5',
              border: '1px solid #E5DED5',
              borderRadius: '10px',
              color: '#19283D',
              fontSize: '14px',
            }}
          >
            Loading your university shortlist...
          </div>
        )}

        {applicationsError && (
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
              background: '#FFF5F5',
              border: '1px solid #E7C9C9',
              borderRadius: '10px',
              color: '#702D40',
              fontSize: '14px',
            }}
          >
            <span>{applicationsError}</span>

            {!applicationsReady && (
              <button
                type="button"
                onClick={onReloadApplications}
                disabled={
                  applicationsLoading ||
                  applicationsUpdating
                }
                style={{
                  background: '#702D40',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 14px',
                  cursor: 'pointer',
                  font: 'inherit',
                }}
              >
                Retry
              </button>
            )}
          </div>
        )}

        {feedback && !applicationsError && (
          <PlannerFeedback message={feedback} />
        )}

        {applicationsUpdating && (
          <p
            role="status"
            style={{
              color: '#702D40',
              fontSize: '13px',
              marginBottom: '16px',
            }}
          >
            Saving your changes...
          </p>
        )}

        {activeTab === 'discover' && (
          <div>
            <h2>Discover your next opportunity.</h2>

            <p>
              Find universities and scholarships that match
              your academic goals.
            </p>

            <div className="sp-discover-intro">
              <span>EXPLORE THE WORLD</span>

              <h3>
                Find a university that fits your future.
              </h3>

              <p>
                Browse universities across different countries
                and academic disciplines. Discover programs,
                explore university information, and begin
                planning your study abroad journey.
              </p>

              <button
                type="button"
                onClick={openUniversities}
              >
                Browse Universities →
              </button>
            </div>

            <div className="sp-university-section-heading">
              <div>
                <span>FEATURED UNIVERSITIES</span>
                <h3>Start exploring</h3>
              </div>

              <button
                type="button"
                onClick={openUniversities}
              >
                View all →
              </button>
            </div>

            <div className="sp-university-grid">
              {universities
                .slice(0, 3)
                .map(renderUniversityCard)}
            </div>
          </div>
        )}

        {activeTab === 'universities' && (
          <div>
            {selectedUniversity ? (
              <UniversityDetails
                key={selectedUniversity.id}
                university={selectedUniversity}
                isSaved={savedUniversityIds.includes(
                  selectedUniversity.id
                )}
                onToggleSave={toggleSaveUniversity}
                onBack={() =>
                  setSelectedUniversity(null)
                }
                onOpenApplications={openApplications}
                savingDisabled={savingDisabled}
              />
            ) : (
              <>
                <div className="sp-university-page-heading">
                  <span>UNIVERSITY DISCOVERY</span>

                  <h2>
                    Explore universities worldwide.
                  </h2>

                  <p>
                    Search by university name, country,
                    or academic field and explore your options.
                  </p>
                </div>

                <div className="sp-university-filters">
                  <label className="sp-university-search">
                    <span>Search universities</span>

                    <input
                      type="search"
                      placeholder="Search university, city, country, or field..."
                      value={search}
                      onChange={(event) =>
                        setSearch(event.target.value)
                      }
                    />
                  </label>

                  <div className="sp-university-filter-row">
                    <label>
                      <span>Country</span>

                      <select
                        value={selectedCountry}
                        onChange={(event) =>
                          setSelectedCountry(
                            event.target.value
                          )
                        }
                      >
                        {universityCountries.map(
                          (country) => (
                            <option
                              key={country}
                              value={country}
                            >
                              {country}
                            </option>
                          )
                        )}
                      </select>
                    </label>

                    <label>
                      <span>Degree</span>

                      <select
                        value={selectedDegree}
                        onChange={(event) =>
                          setSelectedDegree(
                            event.target.value
                          )
                        }
                      >
                        {universityDegrees.map(
                          (degree) => (
                            <option
                              key={degree}
                              value={degree}
                            >
                              {degree}
                            </option>
                          )
                        )}
                      </select>
                    </label>

                    <label>
                      <span>Academic field</span>

                      <select
                        value={selectedField}
                        onChange={(event) =>
                          setSelectedField(
                            event.target.value
                          )
                        }
                      >
                        {universityFields.map(
                          (field) => (
                            <option
                              key={field}
                              value={field}
                            >
                              {field}
                            </option>
                          )
                        )}
                      </select>
                    </label>
                  </div>
                </div>

                <div className="sp-university-results-heading">
                  <h3>Universities</h3>

                  <span>
                    {filteredUniversities.length}{' '}
                    {filteredUniversities.length === 1
                      ? 'university'
                      : 'universities'}{' '}
                    found
                  </span>
                </div>

                {filteredUniversities.length > 0 ? (
                  <div className="sp-university-grid">
                    {filteredUniversities.map(
                      renderUniversityCard
                    )}
                  </div>
                ) : (
                  <div className="sp-university-empty">
                    <h3>No universities found</h3>

                    <p>
                      Try changing your search or filters.
                      Our university directory is still growing.
                    </p>

                    <button
                      type="button"
                      onClick={clearFilters}
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === 'funding' && (
          <ScholarshipDiscovery
            studentProfile={studentProfile}
  onEditProfile={onEditProfile}
            savedScholarshipIds={savedScholarshipIds}
            scholarshipsLoading={scholarshipsLoading}
            scholarshipsError={scholarshipsError}
            scholarshipsReady={scholarshipsReady}
            scholarshipsUpdating={scholarshipsUpdating}
            isScholarshipSaved={isScholarshipSaved}
            onToggleSavedScholarship={
              onToggleSavedScholarship
            }
            onReloadSavedScholarships={
              onReloadSavedScholarships
            }
            onClearScholarshipsError={
              onClearScholarshipsError
            }
          />
        )}

        {activeTab === 'calculator' && (
          <FundingCalculator
            studentProfile={studentProfile}
            onEditProfile={onEditProfile}
          />
        )}

        {activeTab === 'planner' && (
          <div className="sp-planner">
            <div className="sp-planner-heading">
              <div>
                <span className="sp-details-kicker">
                  YOUR STUDY ABROAD SHORTLIST
                </span>

                <h2>My Applications</h2>

                <p>
                  Manage your saved universities and
                  scholarships, track your application
                  progress, and organize your next steps.
                </p>
              </div>

              <button
                type="button"
                onClick={
                  plannerTab === 'universities'
                    ? openUniversities
                    : openScholarships
                }
              >
                {plannerTab === 'universities'
                  ? '+ Explore Universities'
                  : '+ Find Scholarships'}
              </button>
            </div>

            <div
              role="group"
              aria-label="Application categories"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '8px',
                padding: '6px',
                background: '#F1EDE8',
                border: '1px solid #E5DED5',
                borderRadius: '10px',
                marginBottom: '26px',
                width: 'fit-content',
                maxWidth: '100%',
              }}
            >
              {[
                {
                  id: 'universities',
                  label: 'Universities',
                  count: savedUniversities.length,
                },
                {
                  id: 'scholarships',
                  label: 'Scholarships',
                  count: savedScholarships.length,
                },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setPlannerTab(item.id)
                  }
                  aria-pressed={
                    plannerTab === item.id
                  }
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    padding: '12px 18px',
                    border: 'none',
                    borderRadius: '7px',
                    background:
                      plannerTab === item.id
                        ? '#702D40'
                        : 'transparent',
                    color:
                      plannerTab === item.id
                        ? '#FFFFFF'
                        : '#19283D',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition:
                      'background 0.2s ease, color 0.2s ease',
                  }}
                >
                  {item.label}

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minWidth: '23px',
                      height: '23px',
                      padding: '0 5px',
                      borderRadius: '5px',
                      background:
                        plannerTab === item.id
                          ? 'rgba(255,255,255,0.18)'
                          : '#E5DED5',
                      fontSize: '12px',
                    }}
                  >
                    {item.count}
                  </span>
                </button>
              ))}
            </div>

            {plannerTab === 'universities' && (
              <>
                {applicationsLoading ? (
                  <div className="sp-planner-empty">
                    <h3>Loading your applications...</h3>

                    <p>
                      Retrieving your saved universities
                      from your ScholarPath account.
                    </p>
                  </div>
                ) : !applicationsReady ? (
                  <div className="sp-planner-empty">
                    <h3>
                      Your applications are unavailable.
                    </h3>

                    <p>
                      We could not retrieve your shortlist.
                      Please try again.
                    </p>

                    <button
                      type="button"
                      onClick={onReloadApplications}
                      disabled={applicationsUpdating}
                    >
                      Reload Applications
                    </button>
                  </div>
                ) : (
                  <>
                    <ApplicationSummary
                      label="Saved universities"
                      total={savedUniversities.length}
                      preparing={
                        savedUniversities.filter(
                          (university) =>
                            applicationData[
                              university.id
                            ]?.status === 'Preparing'
                        ).length
                      }
                      applied={
                        savedUniversities.filter(
                          (university) =>
                            applicationData[
                              university.id
                            ]?.status === 'Applied'
                        ).length
                      }
                    />

                    {savedUniversities.length === 0 ? (
                      <div className="sp-planner-empty">
                        <div className="sp-planner-empty-icon">
                          ♡
                        </div>

                        <h3>
                          Your university shortlist is empty.
                        </h3>

                        <p>
                          Explore universities and save the ones
                          that interest you. They will appear here
                          so you can track your applications.
                        </p>

                        <button
                          type="button"
                          onClick={openUniversities}
                        >
                          Explore Universities →
                        </button>
                      </div>
                    ) : (
                      <div className="sp-planner-list">
                        {savedUniversities.map(
                          (university) => {
                            const savedNotes =
                              applicationData[
                                university.id
                              ]?.notes || ''

                            const currentNotes =
                              noteDrafts[university.id] ??
                              savedNotes

                            return (
                              <article
                                className="sp-planner-card"
                                key={university.id}
                              >
                                <UniversityImage
                                  university={university}
                                  className="sp-planner-card-image"
                                />

                                <div className="sp-planner-card-content">
                                  <span className="sp-university-location">
                                    {university.city},{' '}
                                    {university.country}
                                  </span>

                                  <h3>{university.name}</h3>

                                  <div className="sp-planner-controls">
                                    <ApplicationStatus
                                      value={
                                        applicationData[
                                          university.id
                                        ]?.status ||
                                        'Interested'
                                      }
                                      disabled={
                                        savingDisabled
                                      }
                                      onChange={(status) =>
                                        updateApplicationStatus(
                                          university.id,
                                          status
                                        )
                                      }
                                    />

                                    <ApplicationNotes
                                      value={currentNotes}
                                      savedValue={savedNotes}
                                      disabled={
                                        savingDisabled
                                      }
                                      onChange={(notes) =>
                                        updateApplicationNotes(
                                          university.id,
                                          notes
                                        )
                                      }
                                      onSave={() =>
                                        saveApplicationNotes(
                                          university.id
                                        )
                                      }
                                    />
                                  </div>

                                  <div className="sp-planner-card-actions">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        viewUniversity(
                                          university
                                        )
                                      }
                                    >
                                      View Details →
                                    </button>

                                    <button
                                      type="button"
                                      className="sp-remove-button"
                                      disabled={
                                        savingDisabled
                                      }
                                      onClick={() =>
                                        toggleSaveUniversity(
                                          university.id
                                        )
                                      }
                                    >
                                      Remove from shortlist
                                    </button>
                                  </div>
                                </div>
                              </article>
                            )
                          }
                        )}
                      </div>
                    )}

                    <p className="sp-planner-storage-note">
                      Your shortlist, saved notes, and
                      application statuses are stored in
                      your ScholarPath account. Remember
                      to save your notes before leaving
                      the page.
                    </p>
                  </>
                )}
              </>
            )}

            {plannerTab === 'scholarships' && (
              <>
                <PlannerError
                  error={scholarshipsError}
                  onRetry={onReloadSavedScholarships}
                  onDismiss={onClearScholarshipsError}
                  loading={scholarshipsLoading}
                  updating={scholarshipsUpdating}
                  ready={scholarshipsReady}
                />

                {!scholarshipsError && (
                  <PlannerFeedback
                    message={scholarshipFeedback}
                  />
                )}

                {scholarshipsUpdating && (
                  <p
                    role="status"
                    style={{
                      color: '#702D40',
                      fontSize: '13px',
                      marginBottom: '16px',
                    }}
                  >
                    Saving your scholarship changes...
                  </p>
                )}

                {scholarshipsLoading ? (
                  <div className="sp-planner-empty">
                    <h3>
                      Loading your saved scholarships...
                    </h3>

                    <p>
                      Retrieving your funding opportunities
                      from your ScholarPath account.
                    </p>
                  </div>
                ) : !scholarshipsReady ? (
                  <div className="sp-planner-empty">
                    <h3>
                      Your saved scholarships are unavailable.
                    </h3>

                    <p>
                      We could not retrieve your scholarship
                      shortlist. Please try again.
                    </p>

                    <button
                      type="button"
                      onClick={onReloadSavedScholarships}
                      disabled={
                        scholarshipsUpdating ||
                        typeof onReloadSavedScholarships !==
                          'function'
                      }
                    >
                      Reload Saved Scholarships
                    </button>
                  </div>
                ) : (
                  <>
                    <ApplicationSummary
                      label="Saved scholarships"
                      total={savedScholarships.length}
                      preparing={
                        savedScholarships.filter(
                          (scholarship) =>
                            scholarship.applicationStatus ===
                            'Preparing'
                        ).length
                      }
                      applied={
                        savedScholarships.filter(
                          (scholarship) =>
                            scholarship.applicationStatus ===
                            'Applied'
                        ).length
                      }
                    />

                    {savedScholarships.length === 0 ? (
                      <div className="sp-planner-empty">
                        <div className="sp-planner-empty-icon">
                          <ScholarshipIcon />
                        </div>

                        <h3>
                          Your scholarship shortlist is empty.
                        </h3>

                        <p>
                          Discover scholarships and funding
                          opportunities that match your
                          academic goals. Save the resources
                          that interest you and manage your
                          application preparation here.
                        </p>

                        <button
                          type="button"
                          onClick={openScholarships}
                        >
                          Find Scholarships →
                        </button>
                      </div>
                    ) : (
                      <div className="sp-planner-list">
                        {savedScholarships.map(
                          (scholarship) => (
                            <StructuredSavedScholarshipCard
                              key={scholarship.id}
                              scholarship={scholarship}
                              currentNotes={
                                scholarshipNoteDrafts[
                                  scholarship.id
                                ] ??
                                scholarship.notes ??
                                ''
                              }
                              disabled={
                                scholarshipSavingDisabled
                              }
                              onStatusChange={(status) =>
                                updateScholarshipStatus(
                                  scholarship.id,
                                  status
                                )
                              }
                              onNotesChange={(notes) =>
                                updateScholarshipNotes(
                                  scholarship.id,
                                  notes
                                )
                              }
                              onSaveNotes={() =>
                                saveScholarshipNotes(
                                  scholarship.id
                                )
                              }
                              onRemove={() =>
                                removeScholarship(
                                  scholarship
                                )
                              }
                            />
                          )
                        )}
                      </div>
                    )}

                    <p className="sp-planner-storage-note">
                      Your saved scholarships, application
                      statuses and personal notes are stored
                      in your ScholarPath account. Remember
                      to save your notes before leaving
                      the page.
                    </p>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </section>
    </main>
  )
}

export default ScholarshipJourney