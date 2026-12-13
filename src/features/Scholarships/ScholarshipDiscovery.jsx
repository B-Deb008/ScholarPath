import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { searchHybridScholarships } from '../../services/api'
import ScholarshipRecommendations from './ScholarshipRecommendations'
import {
  getMatchingPreferences,
  assessScholarship,
  rankScholarships,
} from './scholarshipMatching'

const countries = [
  'All Countries',
  'Australia',
  'Canada',
  'China',
  'Finland',
  'France',
  'Germany',
  'Hungary',
  'Italy',
  'Japan',
  'Netherlands',
  'New Zealand',
  'Romania',
  'Singapore',
  'South Korea',
  'Sweden',
  'Switzerland',
  'Turkey',
  'United Kingdom',
  'United States',
  'Europe',
  'Other Destination',
]

const degrees = [
  'All Degrees',
  "Bachelor's",
  "Master's",
  'PhD',
]

const fields = [
  'All Fields',
  'Computer Science and Technology',
  'Engineering',
  'Business and Management',
  'Economics and Finance',
  'Arts and Design',
  'Humanities',
  'Social Sciences',
  'Natural Sciences',
  'Medicine and Health Sciences',
  'Education',
  'Law',
  'Agriculture and Environmental Sciences',
  'Other Academic Field',
]

const fundingTypes = [
  'All Funding Types',
  'Fully Funded',
  'Partially Funded',
  'Tuition Only',
]

const initialFilters = {
  country: 'All Countries',
  degree: 'All Degrees',
  field: 'All Fields',
  funding: 'All Funding Types',
  search: '',
}

function SearchIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  )
}

function ExternalIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M13 5h6v6" />
      <path d="m19 5-9 9" />
      <path d="M19 13v6H5V5h6" />
    </svg>
  )
}

function ScholarshipIcon() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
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

function BookmarkIcon({ saved = false }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill={saved ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 4h12a1 1 0 0 1 1 1v16l-7-5-7 5V5a1 1 0 0 1 1-1Z" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  )
}

function cleanDescription(value) {
  return String(value || '')
    .replace(/#{1,6}\s*/g, '')
    .replace(/\*\*/g, '')
    .replace(/\r\n/g, '\n')
    .trim()
}

function createPreview(value, limit = 280) {
  const text = cleanDescription(value)
    .replace(/\s+/g, ' ')
    .trim()

  if (text.length <= limit) {
    return text
  }

  const shortened = text.slice(0, limit)
  const lastSpace = shortened.lastIndexOf(' ')

  return (
    shortened.slice(
      0,
      lastSpace > 0 ? lastSpace : limit
    ) + '...'
  )
}

function isSafeUrl(value) {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

function formatDate(value) {
  if (!value) return 'Not available'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Not available'
  }

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function displayValue(value, fallback = 'Requires verification') {
  if (Array.isArray(value)) {
    const items = value.filter(
      (item) =>
        typeof item === 'string' && item.trim()
    )

    return items.length
      ? items.join(', ')
      : fallback
  }

  if (
    typeof value === 'string' &&
    value.trim()
  ) {
    return value
  }

  return fallback
}

function isCatalogScholarship(scholarship) {
  return scholarship.discovery_type === 'catalog'
}

function getVerificationLabel(scholarship) {
  if (!isCatalogScholarship(scholarship)) {
    return 'Requires verification'
  }

  if (scholarship.verification_status === 'Verified') {
    return 'Catalog reviewed'
  }

  return 'Needs review'
}

function getFundingLabel(scholarship) {
  if (!isCatalogScholarship(scholarship)) {
    return 'Funding unconfirmed'
  }

  const funding = scholarship.funding_type

  if (
    !funding ||
    funding === 'Unknown'
  ) {
    return 'Funding unconfirmed'
  }

  return funding
}

function getFundingStyle(scholarship) {
  const funding = getFundingLabel(scholarship)

  if (funding === 'Fully Funded') {
    return {
      color: '#276749',
      background: '#edf7f1',
      border: '1px solid #c3dfce',
    }
  }

  if (
    funding === 'Tuition Only' ||
    funding === 'Partially Funded'
  ) {
    return {
      color: '#87652f',
      background: '#faf5e9',
      border: '1px solid #e7d8b9',
    }
  }

  return {
    color: '#64748b',
    background: '#f5f5f5',
    border: '1px solid #e5e7eb',
  }
}

function getApplicationLabel(scholarship) {
  if (!isCatalogScholarship(scholarship)) {
    return 'Application dates unconfirmed'
  }

  return (
    scholarship.application_status ||
    'Requires verification'
  )
}

function InformationItem({
  label,
  value,
  fallback,
}) {
  return (
    <div className="sp-funding-verification-item">
      <h4>{label}</h4>

      <p
        style={{
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere',
        }}
      >
        {displayValue(value, fallback)}
      </p>
    </div>
  )
}

function FundingBadge({ scholarship }) {
  return (
    <span
      className="sp-funding-source-badge"
      style={getFundingStyle(scholarship)}
    >
      {getFundingLabel(scholarship)}
    </span>
  )
}

function SaveScholarshipButton({
  scholarship,
  saved = false,
  ready = false,
  loading = false,
  updating = false,
  pending = false,
  onToggle,
}) {
  const disabled =
    !ready ||
    loading ||
    updating ||
    pending ||
    typeof onToggle !== 'function'

  return (
    <button
      type="button"
      className={`sp-funding-secondary-button ${
        saved ? 'is-saved' : ''
      }`}
      onClick={() => onToggle?.(scholarship)}
      disabled={disabled}
      aria-pressed={saved}
      aria-busy={pending}
      title={
        saved
          ? 'Remove from My Applications'
          : 'Save to My Applications'
      }
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '7px',
        whiteSpace: 'nowrap',
        border: saved
          ? '1px solid #b8d8c7'
          : '1px solid #702D40',
        background: saved
          ? '#edf7f1'
          : '#ffffff',
        color: saved
          ? '#276749'
          : '#702D40',
        opacity: disabled ? 0.65 : 1,
        cursor: disabled
          ? 'not-allowed'
          : 'pointer',
      }}
    >
      {saved && !pending ? (
        <CheckIcon />
      ) : (
        <BookmarkIcon saved={saved} />
      )}

      {pending
        ? saved
          ? 'Removing...'
          : 'Saving...'
        : loading
          ? 'Loading...'
          : saved
            ? 'Saved'
            : 'Save Scholarship'}
    </button>
  )
}

function ScholarshipSaveFeedback({
  error,
  feedback,
  loading,
  ready,
  updating,
  onReload,
  onClearError,
  onDismissFeedback,
}) {
  if (error) {
    return (
      <div
        className="sp-funding-error"
        role="alert"
        style={{ marginBottom: '18px' }}
      >
        <strong>Scholarship saving unavailable</strong>

        <p>{error}</p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            marginTop: '12px',
          }}
        >
          <button
            type="button"
            className="sp-funding-secondary-button"
            onClick={onReload}
            disabled={
              loading ||
              updating ||
              typeof onReload !== 'function'
            }
          >
            {loading
              ? 'Loading...'
              : 'Reload Saved Scholarships'}
          </button>

          {ready && (
            <button
              type="button"
              className="sp-funding-secondary-button"
              onClick={onClearError}
              disabled={
                updating ||
                typeof onClearError !== 'function'
              }
            >
              Dismiss
            </button>
          )}
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <p
        role="status"
        style={{
          color: '#64748b',
          fontSize: '14px',
          margin: '12px 0',
        }}
      >
        Loading your saved scholarships...
      </p>
    )
  }

  if (!feedback) return null

  return (
    <div
      role="status"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        padding: '14px 18px',
        margin: '16px 0',
        background: '#edf7f1',
        border: '1px solid #c3dfce',
        borderRadius: '10px',
        color: '#276749',
        fontSize: '14px',
      }}
    >
      <span
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <CheckIcon />
        {feedback}
      </span>

      <button
        type="button"
        onClick={onDismissFeedback}
        aria-label="Dismiss notification"
        style={{
          border: 'none',
          background: 'transparent',
          color: '#276749',
          cursor: 'pointer',
          fontSize: '20px',
          lineHeight: 1,
        }}
      >
        ×
      </button>
    </div>
  )
}

function ScholarshipCard({
  scholarship,
  assessment = null,
  onView,
  saved,
  scholarshipsReady,
  scholarshipsLoading,
  scholarshipsUpdating,
  pending,
  onToggleSaved,
}) {
  const catalog = isCatalogScholarship(scholarship)

  const description = createPreview(
    scholarship.description
  )

  return (
    <article
      className="sp-funding-card"
      data-scholarship-id={scholarship.id}
      style={{ scrollMarginTop: '24px' }}
    >
      <div className="sp-funding-card-top">
        <div className="sp-funding-card-icon">
          <ScholarshipIcon />
        </div>

        <span
          className={
            catalog ||
            scholarship.recognized_source
              ? 'sp-funding-source-badge recognized'
              : 'sp-funding-source-badge'
          }
        >
          {catalog
            ? 'Scholarship catalog'
            : scholarship.recognized_source
              ? 'Recognized source'
              : 'External source'}
        </span>
      </div>

      <div className="sp-funding-source-name">
        {scholarship.provider ||
          scholarship.source ||
          'Scholarship resource'}
      </div>

      <h3>{scholarship.title}</h3>

      {catalog && (
        <p
          style={{
            color: '#64748b',
            fontSize: '13px',
            margin: '0 0 12px',
            lineHeight: 1.6,
          }}
        >
          {displayValue(
            scholarship.country,
            'Destination unconfirmed'
          )}

          {' · '}

          {displayValue(
            scholarship.study_levels,
            'Study level unconfirmed'
          )}
        </p>
      )}

      <p className="sp-funding-card-description">
        {description ||
          'Visit the source website to learn more about this opportunity.'}
      </p>
{assessment && (
  <div
    style={{
      background: '#faf8f5',
      border: '1px solid #e9e2d8',
      borderRadius: '10px',
      padding: '14px',
      margin: '12px 0',
      fontSize: '13px',
      lineHeight: 1.7,
      color: '#19283D',
    }}
  >
    <strong style={{ color: '#702D40' }}>
      {assessment.label}
    </strong>

    {assessment.matched.length > 0 && (
      <div style={{ marginTop: '10px' }}>
        <strong>Why this matches your profile</strong>

        {assessment.matched.map((reason, index) => (
          <div
            key={index}
            style={{ color: '#356B50', marginTop: '4px' }}
          >
            ✓ {reason}
          </div>
        ))}
      </div>
    )}

    {assessment.mismatched.length > 0 && (
      <div style={{ marginTop: '10px' }}>
        <strong>Differences from your preferences</strong>

        {assessment.mismatched.map((reason, index) => (
          <div
            key={index}
            style={{ color: '#9A593B', marginTop: '4px' }}
          >
            • {reason}
          </div>
        ))}
      </div>
    )}

    {assessment.unconfirmed.length > 0 && (
      <div style={{ marginTop: '10px' }}>
        <strong>Still needs verification</strong>

        {assessment.unconfirmed.map((reason, index) => (
          <div
            key={index}
            style={{ color: '#756B60', marginTop: '4px' }}
          >
            • {reason}
          </div>
        ))}
      </div>
    )}
  </div>
)}
      {catalog && (
        <div
          style={{
            background: '#faf8f5',
            border: '1px solid #e9e2d8',
            borderRadius: '10px',
            padding: '14px',
            margin: '12px 0',
            fontSize: '13px',
            lineHeight: 1.65,
            color: '#19283D',
          }}
        >
          <div
            style={{
              marginBottom: '9px',
            }}
          >
            <FundingBadge scholarship={scholarship} />
          </div>

          <div>
            <strong>Tuition: </strong>

            {displayValue(
              scholarship.tuition_coverage
            )}
          </div>

          <div>
            <strong>Living support: </strong>

            {displayValue(
              scholarship.living_allowance
            )}
          </div>

          <div>
            <strong>Deadline: </strong>

            {scholarship.application_deadline
              ? formatDate(
                  scholarship.application_deadline
                )
              : 'Check provider website'}
          </div>
        </div>
      )}

      <div className="sp-funding-card-meta">
        {catalog ? (
          <>
            <span>
              {getVerificationLabel(scholarship)}
            </span>

            <span>
              {getApplicationLabel(scholarship)}
            </span>

            {scholarship.field_match ===
              'Requires verification' && (
              <span>Field eligibility unconfirmed</span>
            )}
          </>
        ) : (
          <>
            <span>Live discovery</span>
            <span>Funding unconfirmed</span>
            <span>Eligibility unconfirmed</span>
          </>
        )}

        {saved && (
          <span
            style={{
              color: '#276749',
              fontWeight: 600,
            }}
          >
            Saved to My Applications
          </span>
        )}
      </div>

      <div
        className="sp-funding-card-actions"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <button
          type="button"
          className="sp-funding-primary-button"
          onClick={() => onView(scholarship)}
        >
          View Details
        </button>

        <SaveScholarshipButton
          scholarship={scholarship}
          saved={saved}
          ready={scholarshipsReady}
          loading={scholarshipsLoading}
          updating={scholarshipsUpdating}
          pending={pending}
          onToggle={onToggleSaved}
        />

        {isSafeUrl(scholarship.url) && (
          <a
            className="sp-funding-source-link"
            href={scholarship.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit Source
            <ExternalIcon />
          </a>
        )}
      </div>
    </article>
  )
}

function CatalogScholarshipInformation({
  scholarship,
}) {
  const documents = Array.isArray(
    scholarship.required_documents
  )
    ? scholarship.required_documents.filter(
        (item) =>
          typeof item === 'string' &&
          item.trim()
      )
    : []

  return (
    <>
      <div className="sp-funding-details-section">
        <h3>Programme Information</h3>

        <div className="sp-funding-verification-grid">
          <InformationItem
            label="Scholarship Provider"
            value={scholarship.provider}
          />

          <InformationItem
            label="Study Destination"
            value={scholarship.country}
          />

          <InformationItem
            label="Supported Study Levels"
            value={scholarship.study_levels}
          />

          <InformationItem
            label="Academic Fields"
            value={scholarship.academic_fields}
            fallback="Programme-specific eligibility must be checked."
          />
        </div>
      </div>

      <div className="sp-funding-details-section">
        <h3>Funding and Benefits</h3>

        <div className="sp-funding-verification-grid">
          <InformationItem
            label="Funding Classification"
            value={getFundingLabel(scholarship)}
          />

          <InformationItem
            label="Tuition Coverage"
            value={scholarship.tuition_coverage}
          />

          <InformationItem
            label="Living Allowance"
            value={scholarship.living_allowance}
          />

          <InformationItem
            label="Additional Benefits"
            value={scholarship.other_benefits}
          />
        </div>

        <div
          className="sp-funding-information-notice"
          style={{ marginTop: '18px' }}
        >
          <strong>Understanding your funding</strong>

          <p>
            Full tuition coverage does not necessarily
            include accommodation, living expenses,
            travel or other personal costs. Confirm
            the actual award conditions before making
            financial commitments.
          </p>
        </div>
      </div>

      <div className="sp-funding-details-section">
        <h3>Eligibility Requirements</h3>

        <div className="sp-funding-verification-grid">
          <InformationItem
            label="General Requirements"
            value={scholarship.eligibility_requirements}
          />

          <InformationItem
            label="Eligible Nationalities"
            value={scholarship.eligible_nationalities}
            fallback="Check the current eligible country list."
          />

          <InformationItem
            label="Academic Field Assessment"
            value={scholarship.field_match}
          />

          <InformationItem
            label="Nationality Assessment"
            value={scholarship.nationality_match}
          />
        </div>

        <p
          style={{
            fontSize: '13px',
            color: '#64748b',
            marginTop: '14px',
            lineHeight: 1.7,
          }}
        >
          This assessment is based on available
          catalog information. It does not confirm
          your individual eligibility or admission.
        </p>
      </div>

      <div className="sp-funding-details-section">
        <h3>Application Timeline</h3>

        <div className="sp-funding-verification-grid">
          <InformationItem
            label="Application Cycle"
            value={scholarship.application_cycle}
          />

          <InformationItem
            label="Opening Date"
            value={
              scholarship.application_open_date
                ? formatDate(
                    scholarship.application_open_date
                  )
                : null
            }
          />

          <InformationItem
            label="Application Deadline"
            value={
              scholarship.application_deadline
                ? formatDate(
                    scholarship.application_deadline
                  )
                : null
            }
          />

          <InformationItem
            label="Application Status"
            value={getApplicationLabel(scholarship)}
          />
        </div>

        <p
          style={{
            color: '#64748b',
            fontSize: '13px',
            marginTop: '14px',
            lineHeight: 1.7,
          }}
        >
          Dates may vary by programme, university,
          application route and local time zone.
          Always check the current provider notice.
        </p>
      </div>

      <div className="sp-funding-details-section">
        <h3>Required Documents</h3>

        {documents.length > 0 ? (
          <>
            <ul
              style={{
                paddingLeft: '22px',
                lineHeight: 1.9,
                color: '#475569',
              }}
            >
              {documents.map((document, index) => (
                <li key={`${document}-${index}`}>
                  {document}
                </li>
              ))}
            </ul>

            <p
              style={{
                color: '#64748b',
                fontSize: '13px',
              }}
            >
              This list may be incomplete. Check
              the official application instructions.
            </p>
          </>
        ) : (
          <div className="sp-funding-information-notice">
            <p>
              A confirmed document checklist is not
              available in the catalog. Visit the
              scholarship provider for the current
              application requirements.
            </p>
          </div>
        )}
      </div>
    </>
  )
}

function LiveScholarshipInformation() {
  const items = [
    {
      title: 'Academic Eligibility',
      description:
        'Required qualifications, academic results and eligible disciplines.',
    },
    {
      title: 'Funding Coverage',
      description:
        'Tuition fees, living allowance, travel expenses and insurance.',
    },
    {
      title: 'Application Deadline',
      description:
        'Current application cycle and submission dates.',
    },
    {
      title: 'Required Documents',
      description:
        'Transcripts, certificates, language qualifications and supporting documents.',
    },
  ]

  return (
    <div className="sp-funding-details-section">
      <h3>What You Should Verify</h3>

      <div className="sp-funding-verification-grid">
        {items.map((item) => (
          <div
            className="sp-funding-verification-item"
            key={item.title}
          >
            <h4>{item.title}</h4>

            <p>{item.description}</p>

            <span>Check provider website</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ScholarshipDetails({
  scholarship,
  assessment = null,
  onBack,
  detailsRef,
  saved,
  scholarshipsReady,
  scholarshipsLoading,
  scholarshipsUpdating,
  pending,
  onToggleSaved,
  saveFeedback,
  scholarshipsError,
  onReloadSavedScholarships,
  onClearScholarshipsError,
  onDismissFeedback,
}) {
  const catalog = isCatalogScholarship(scholarship)

  const description = cleanDescription(
    scholarship.description
  )

  return (
    <section
      ref={detailsRef}
      className="sp-funding-details"
      style={{ scrollMarginTop: '24px' }}
    >
      <button
        type="button"
        className="sp-funding-back-button"
        onClick={onBack}
      >
        ← Back to scholarship results
      </button>

      <div className="sp-funding-details-header">
        <div className="sp-funding-card-icon">
          <ScholarshipIcon />
        </div>

        <div className="sp-funding-details-heading">
          <span className="sp-funding-eyebrow">
            {catalog
              ? 'SCHOLARSHIP OPPORTUNITY'
              : 'LIVE SCHOLARSHIP RESOURCE'}
          </span>

          <h2>{scholarship.title}</h2>

          <p>
            {scholarship.provider ||
              scholarship.source ||
              'Scholarship resource'}
          </p>
        </div>
      </div>

      <div className="sp-funding-details-badges">
        <span className="sp-funding-source-badge">
          {catalog
            ? 'Scholarship catalog'
            : scholarship.recognized_source
              ? 'Recognized scholarship source'
              : 'External web source'}
        </span>

        <FundingBadge scholarship={scholarship} />

        <span className="sp-funding-source-badge">
          {getVerificationLabel(scholarship)}
        </span>

        {saved && (
          <span
            className="sp-funding-source-badge"
            style={{
              color: '#276749',
              background: '#edf7f1',
              border: '1px solid #c3dfce',
            }}
          >
            Saved to My Applications
          </span>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '12px',
          margin: '18px 0',
        }}
      >
        <SaveScholarshipButton
          scholarship={scholarship}
          saved={saved}
          ready={scholarshipsReady}
          loading={scholarshipsLoading}
          updating={scholarshipsUpdating}
          pending={pending}
          onToggle={onToggleSaved}
        />

        <span
          style={{
            color: '#64748b',
            fontSize: '13px',
          }}
        >
          {saved
            ? 'Manage this opportunity in My Applications.'
            : 'Keep this opportunity in your personal application tracker.'}
        </span>
      </div>

      <ScholarshipSaveFeedback
        error={scholarshipsError}
        feedback={saveFeedback}
        loading={scholarshipsLoading}
        ready={scholarshipsReady}
        updating={scholarshipsUpdating}
        onReload={onReloadSavedScholarships}
        onClearError={onClearScholarshipsError}
        onDismissFeedback={onDismissFeedback}
      />
      {assessment && (
  <section
    style={{
      background: '#faf8f5',
      border: '1px solid #e9e2d8',
      borderRadius: '14px',
      padding: '24px',
      margin: '24px 0',
      color: '#19283D',
      lineHeight: 1.8,
    }}
  >
    <span
      style={{
        color: '#702D40',
        fontSize: '11px',
        fontWeight: 700,
        letterSpacing: '2px',
      }}
    >
      PERSONALIZED ASSESSMENT
    </span>

    <h3 style={{ margin: '8px 0 12px' }}>
      Your Profile Compatibility
    </h3>

    <p style={{ color: '#702D40', fontWeight: 600 }}>
      {assessment.label}
    </p>

    {[
      {
        title: 'Matched preferences',
        items: assessment.matched,
        color: '#356B50',
        symbol: '✓',
      },
      {
        title: 'Differences from your preferences',
        items: assessment.mismatched,
        color: '#9A593B',
        symbol: '•',
      },
      {
        title: 'Eligibility requirements to verify',
        items: assessment.unconfirmed,
        color: '#756B60',
        symbol: '•',
      },
      {
        title: 'Your application preparation',
        items: assessment.preparation,
        color: '#19283D',
        symbol: '•',
      },
    ].map(
      (group) =>
        group.items?.length > 0 && (
          <div
            key={group.title}
            style={{
              borderTop: '1px solid #e9e2d8',
              paddingTop: '14px',
              marginTop: '16px',
            }}
          >
            <strong>{group.title}</strong>

            {group.items.map((item, index) => (
              <div
                key={index}
                style={{
                  color: group.color,
                  marginTop: '6px',
                  fontSize: '14px',
                }}
              >
                {group.symbol} {item}
              </div>
            ))}
          </div>
        )
    )}

    <p
      style={{
        fontSize: '13px',
        color: '#756B60',
        marginTop: '20px',
      }}
    >
      This assessment is based on your academic profile
      and available scholarship information. It does not
      guarantee eligibility or scholarship selection.
      Always verify the current requirements with the
      official scholarship provider.
    </p>
  </section>
)}

      <div className="sp-funding-information-notice">
        <strong>Before you apply</strong>

        <p>
          {catalog
            ? 'This opportunity is listed in the ScholarPath scholarship catalog. Information is based on available provider details and may require further review. Confirm the current application cycle, funding and eligibility before applying.'
            : 'This resource was discovered through a live web search. Its funding, eligibility and application dates have not been independently confirmed. Visit the provider website before applying.'}
        </p>
      </div>

      <div className="sp-funding-details-section">
        <h3>Scholarship Overview</h3>

        <div
          className="sp-funding-full-description"
          style={{
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
          }}
        >
          {description ||
            'A detailed description is not available. Please visit the source website.'}
        </div>
      </div>

      {catalog ? (
        <CatalogScholarshipInformation
          scholarship={scholarship}
        />
      ) : (
        <LiveScholarshipInformation />
      )}

      <div className="sp-funding-details-section">
        <h3>Source Information</h3>

        <p>
          Website: {scholarship.source || 'Unknown'}
        </p>

        <p>
          Information source:{' '}
          {catalog
            ? 'ScholarPath scholarship catalog'
            : 'Live web discovery'}
        </p>

        {catalog && (
          <p>
            Last recorded review:{' '}
            {formatDate(
              scholarship.last_verified_date
            )}
          </p>
        )}

        <p>
          Retrieved:{' '}
          {formatDate(scholarship.retrieved_at)}
        </p>

        <p>
          Verification status:{' '}
          {getVerificationLabel(scholarship)}
        </p>
      </div>

      <div
        className="sp-funding-details-actions"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        {isSafeUrl(scholarship.url) && (
          <a
            href={scholarship.url}
            target="_blank"
            rel="noopener noreferrer"
            className="sp-funding-primary-button"
          >
            Visit Scholarship Source
            <ExternalIcon />
          </a>
        )}

        {isSafeUrl(
          scholarship.additional_source_url
        ) && (
          <a
            href={scholarship.additional_source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="sp-funding-secondary-button"
          >
            Additional Source
            <ExternalIcon />
          </a>
        )}

        <SaveScholarshipButton
          scholarship={scholarship}
          saved={saved}
          ready={scholarshipsReady}
          loading={scholarshipsLoading}
          updating={scholarshipsUpdating}
          pending={pending}
          onToggle={onToggleSaved}
        />
      </div>
    </section>
  )
}

function ResultSummary({
  catalogCount,
  liveCount,
  catalogAvailable,
  liveAvailable,
  liveSearchAttempted,
}) {
  const items = [
    {
      label: 'Catalog opportunities',
      value: catalogAvailable
        ? catalogCount
        : 'Unavailable',
      description: 'Structured scholarship information',
    },
    {
      label: 'Additional live resources',
      value: !liveSearchAttempted
        ? 'Not searched'
        : liveAvailable
          ? liveCount
          : 'Unavailable',
      description: 'Funding and eligibility unconfirmed',
    },
  ]

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns:
          'repeat(auto-fit, minmax(190px, 1fr))',
        gap: '14px',
        margin: '20px 0',
      }}
    >
      {items.map((item) => (
        <div
          key={item.label}
          style={{
            padding: '20px',
            border: '1px solid #e6dfd6',
            borderRadius: '12px',
            background: '#ffffff',
          }}
        >
          <div
            style={{
              fontSize: '13px',
              color: '#64748b',
              marginBottom: '8px',
            }}
          >
            {item.label}
          </div>

          <div
            style={{
              fontSize:
                typeof item.value === 'number'
                  ? '30px'
                  : '18px',
              fontWeight: 700,
              color: '#702D40',
              marginBottom: '7px',
            }}
          >
            {item.value}
          </div>

          <div
            style={{
              fontSize: '12px',
              color: '#64748b',
              lineHeight: 1.6,
            }}
          >
            {item.description}
          </div>
        </div>
      ))}
    </div>
  )
}

function ResultSection({
  title,
  description,
  scholarships,
  renderCard,
}) {
  if (scholarships.length === 0) {
    return null
  }

  return (
    <section
      style={{
        marginTop: '30px',
        marginBottom: '30px',
      }}
    >
      <div
        className="sp-funding-results-heading"
        style={{ marginBottom: '18px' }}
      >
        <div>
          <h3>{title}</h3>

          <p>{description}</p>
        </div>

        <span className="sp-funding-result-status">
          {scholarships.length}{' '}
          {scholarships.length === 1
            ? 'result'
            : 'results'}
        </span>
      </div>

      <div className="sp-funding-card-grid">
        {scholarships.map((scholarship) => renderCard(scholarship))}
      </div>
    </section>
  )
}

export default function ScholarshipDiscovery({
  studentProfile = null,
  onEditProfile,
  savedScholarshipIds = [],
  scholarshipsLoading = false,
  scholarshipsError = '',
  scholarshipsReady = false,
  scholarshipsUpdating = false,
  isScholarshipSaved,
  onToggleSavedScholarship,
  onReloadSavedScholarships,
  onClearScholarshipsError,
}) {
  const [discoveryMode, setDiscoveryMode] =
  useState('recommended')

  const [filters, setFilters] = useState({
    ...initialFilters,
  })

  const [customCountry, setCustomCountry] =
    useState('')

  const [customField, setCustomField] =
    useState('')

  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasSearched, setHasSearched] = useState(false)
  const [cached, setCached] = useState(false)
  const [lastQuery, setLastQuery] = useState('')
  const [searchMetadata, setSearchMetadata] =
    useState(null)

  const [
    selectedScholarship,
    setSelectedScholarship,
  ] = useState(null)

  const [saveFeedback, setSaveFeedback] =
    useState('')

  const [
    pendingScholarshipId,
    setPendingScholarshipId,
  ] = useState(null)

  const requestRef = useRef(null)
  const busyRef = useRef(false)
  const resultsRef = useRef(null)
  const detailsRef = useRef(null)
  const previousCardRef = useRef(null)
  const saveBusyRef = useRef(false)
  const mountedRef = useRef(false)

  const catalogResults = results.filter(
    (scholarship) =>
      scholarship.discovery_type === 'catalog'
  )

  const liveResults = results.filter(
    (scholarship) =>
      scholarship.discovery_type !== 'catalog'
  )

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
      requestRef.current?.abort()
    }
  }, [])

  useLayoutEffect(() => {
    if (selectedScholarship) {
      detailsRef.current?.scrollIntoView({
        behavior: 'instant',
        block: 'start',
        inline: 'nearest',
      })

      return
    }

    if (previousCardRef.current !== null) {
      const cards =
        resultsRef.current?.querySelectorAll(
          '[data-scholarship-id]'
        )

      const previousCard = Array.from(
        cards || []
      ).find(
        (card) =>
          card.dataset.scholarshipId ===
          previousCardRef.current
      )

      const target =
        previousCard || resultsRef.current

      target?.scrollIntoView({
        behavior: 'instant',
        block: 'start',
        inline: 'nearest',
      })

      previousCardRef.current = null
    }
  }, [selectedScholarship])

  function checkSavedScholarship(scholarshipId) {
    if (!scholarshipsReady) {
      return false
    }

    if (typeof isScholarshipSaved === 'function') {
      return isScholarshipSaved(scholarshipId)
    }

    return savedScholarshipIds.some(
      (id) =>
        String(id) === String(scholarshipId)
    )
  }

  async function handleToggleSavedScholarship(
    scholarship
  ) {
    if (
      !scholarshipsReady ||
      scholarshipsLoading ||
      scholarshipsUpdating ||
      saveBusyRef.current ||
      typeof onToggleSavedScholarship !== 'function'
    ) {
      return
    }

    if (!scholarship?.id) {
      return
    }

    const scholarshipId = String(scholarship.id)

    const alreadySaved = checkSavedScholarship(
      scholarshipId
    )

    if (alreadySaved) {
      const confirmed = window.confirm(
        `Remove "${scholarship.title}" from My Applications?\n\nYour saved application status and personal notes for this scholarship will also be removed.`
      )

      if (!confirmed) {
        return
      }
    }

    saveBusyRef.current = true

    setPendingScholarshipId(scholarshipId)
    setSaveFeedback('')

    onClearScholarshipsError?.()

    try {
      const success =
        await onToggleSavedScholarship(
          scholarship
        )

      if (!mountedRef.current) {
        return
      }

      if (success) {
        setSaveFeedback(
          alreadySaved
            ? 'Scholarship removed from My Applications.'
            : 'Scholarship successfully saved to My Applications.'
        )
      }
    } catch (saveError) {
      if (mountedRef.current) {
        window.alert(
          saveError.message ||
            'Unable to update this scholarship. Please try again.'
        )
      }
    } finally {
      saveBusyRef.current = false

      if (mountedRef.current) {
        setPendingScholarshipId(null)
      }
    }
  }

  function updateFilter(name, value) {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSearch(event) {
    event?.preventDefault()

    if (busyRef.current) return

    if (
      filters.country === 'Other Destination' &&
      !customCountry.trim()
    ) {
      setError(
        'Please enter your preferred destination.'
      )

      return
    }

    if (
      filters.field === 'Other Academic Field' &&
      !customField.trim()
    ) {
      setError(
        'Please enter your academic field.'
      )

      return
    }

    const searchFilters = {
      ...filters,

      country:
        filters.country === 'Other Destination'
          ? customCountry.trim()
          : filters.country,

      field:
        filters.field === 'Other Academic Field'
          ? customField.trim()
          : filters.field,
    }

    const controller = new AbortController()

    requestRef.current = controller
    busyRef.current = true
    previousCardRef.current = null

    setLoading(true)
    setError('')
    setResults([])
    setCached(false)
    setLastQuery('')
    setSearchMetadata(null)
    setHasSearched(true)
    setSelectedScholarship(null)
    setSaveFeedback('')

    try {
      const response =
        await searchHybridScholarships(
          searchFilters,
          controller.signal
        )

      if (
        controller.signal.aborted ||
        !mountedRef.current
      ) {
        return
      }

      const scholarshipResults = Array.isArray(
        response.results
      )
        ? response.results
        : []

      setResults(scholarshipResults)
      setCached(Boolean(response.cached))
      setLastQuery(response.query || '')

      setSearchMetadata({
        sourceMode:
          response.source_mode || 'hybrid',

        catalogAvailable:
          Boolean(response.catalog_available),

        liveAvailable:
          Boolean(response.live_available),

        liveSearchAttempted:
          Boolean(response.live_search_attempted),

        partial:
          Boolean(response.partial),

        warnings: Array.isArray(response.warnings)
          ? response.warnings
          : [],

        fundingPreference:
          searchFilters.funding,
      })
    } catch (requestError) {
      if (
        requestError.name !== 'AbortError' &&
        !controller.signal.aborted &&
        mountedRef.current
      ) {
        setError(
          requestError.message ||
            'Unable to discover scholarships. Please try again.'
        )
      }
    } finally {
      if (requestRef.current === controller) {
        busyRef.current = false

        if (
          !controller.signal.aborted &&
          mountedRef.current
        ) {
          setLoading(false)
        }
      }
    }
  }

  function clearFilters() {
    if (busyRef.current) return

    previousCardRef.current = null

    setFilters({ ...initialFilters })
    setCustomCountry('')
    setCustomField('')
    setResults([])
    setError('')
    setHasSearched(false)
    setCached(false)
    setLastQuery('')
    setSearchMetadata(null)
    setSelectedScholarship(null)
    setSaveFeedback('')
  }

  function openScholarship(scholarship) {
    previousCardRef.current = String(
      scholarship.id
    )

    setSaveFeedback('')
    setSelectedScholarship(scholarship)
  }

  function closeScholarship() {
    setSelectedScholarship(null)
  }

 function renderScholarshipCard(
  scholarship,
  assessment = null
) {
    return (
      <ScholarshipCard
        key={scholarship.id}
        scholarship={scholarship}
        assessment={assessment}
        onView={openScholarship}
        saved={checkSavedScholarship(
          scholarship.id
        )}
        scholarshipsReady={scholarshipsReady}
        scholarshipsLoading={scholarshipsLoading}
        scholarshipsUpdating={scholarshipsUpdating}
        pending={
          pendingScholarshipId ===
          String(scholarship.id)
        }
        onToggleSaved={
          handleToggleSavedScholarship
        }
      />
    )
  }

  if (selectedScholarship) {
    return (
      <ScholarshipDetails
        scholarship={selectedScholarship}
        assessment={
  isCatalogScholarship(selectedScholarship) &&
  getMatchingPreferences(studentProfile).hasPreferences
    ? assessScholarship(selectedScholarship, studentProfile)
    : null
}
        onBack={closeScholarship}
        detailsRef={detailsRef}
        saved={checkSavedScholarship(
          selectedScholarship.id
        )}
        scholarshipsReady={scholarshipsReady}
        scholarshipsLoading={scholarshipsLoading}
        scholarshipsUpdating={scholarshipsUpdating}
        pending={
          pendingScholarshipId ===
          String(selectedScholarship.id)
        }
        onToggleSaved={
          handleToggleSavedScholarship
        }
        saveFeedback={saveFeedback}
        scholarshipsError={scholarshipsError}
        onReloadSavedScholarships={
          onReloadSavedScholarships
        }
        onClearScholarshipsError={
          onClearScholarshipsError
        }
        onDismissFeedback={() =>
          setSaveFeedback('')
        }
      />
    )
  }

  return (
    <section className="sp-funding-discovery">
      <div className="sp-funding-intro">
        <div className="sp-funding-eyebrow">
          SCHOLARSHIPS & FUNDING
        </div>

        <h2>
          Find funding for your academic journey.
        </h2>

        <p>
          Explore international scholarships through
          our structured scholarship catalog and
          live discovery, based on your academic
          interests, preferred destination and
          study goals.
        </p>
      </div>
<div
  style={{
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px',
    margin: '24px 0',
  }}
>
  <button
    type="button"
    className={
      discoveryMode === 'recommended'
        ? 'sp-funding-primary-button'
        : 'sp-funding-secondary-button'
    }
    aria-pressed={discoveryMode === 'recommended'}
    onClick={() => setDiscoveryMode('recommended')}
  >
    Recommended for You
  </button>

  <button
    type="button"
    className={
      discoveryMode === 'explore'
        ? 'sp-funding-primary-button'
        : 'sp-funding-secondary-button'
    }
    aria-pressed={discoveryMode === 'explore'}
    onClick={() => setDiscoveryMode('explore')}
  >
    Explore Scholarships
  </button>
</div>
{discoveryMode === 'recommended' && (
  <ScholarshipRecommendations
    studentProfile={studentProfile}
    onEditProfile={onEditProfile}
    onExplore={() => setDiscoveryMode('explore')}
    renderCard={renderScholarshipCard}
  />
)}
{discoveryMode === 'explore' && (
      <form
        className="sp-funding-search-panel"
        onSubmit={handleSearch}
      >
        <div className="sp-funding-search-heading">
          <h3>Discover Scholarships</h3>

          <span className="sp-funding-live-indicator">
            Catalog + live discovery
          </span>
        </div>

        <label className="sp-funding-search-label">
          Scholarship name or keyword

          <div className="sp-funding-search-input">
            <SearchIcon />

            <input
              type="text"
              value={filters.search}
              onChange={(event) =>
                updateFilter(
                  'search',
                  event.target.value
                )
              }
              placeholder="e.g. DAAD, Erasmus Mundus, Chevening"
              maxLength={150}
              disabled={loading}
            />
          </div>
        </label>

        <div className="sp-funding-filter-grid">
          <label>
            Destination

            <select
              value={filters.country}
              onChange={(event) =>
                updateFilter(
                  'country',
                  event.target.value
                )
              }
              disabled={loading}
            >
              {countries.map((country) => (
                <option
                  key={country}
                  value={country}
                >
                  {country}
                </option>
              ))}
            </select>

            {filters.country ===
              'Other Destination' && (
              <input
                type="text"
                value={customCountry}
                onChange={(event) =>
                  setCustomCountry(
                    event.target.value
                  )
                }
                placeholder="Enter destination country"
                maxLength={80}
                disabled={loading}
                required
              />
            )}
          </label>

          <label>
            Study Level

            <select
              value={filters.degree}
              onChange={(event) =>
                updateFilter(
                  'degree',
                  event.target.value
                )
              }
              disabled={loading}
            >
              {degrees.map((degree) => (
                <option
                  key={degree}
                  value={degree}
                >
                  {degree}
                </option>
              ))}
            </select>
          </label>

          <label>
            Academic Field

            <select
              value={filters.field}
              onChange={(event) =>
                updateFilter(
                  'field',
                  event.target.value
                )
              }
              disabled={loading}
            >
              {fields.map((field) => (
                <option
                  key={field}
                  value={field}
                >
                  {field}
                </option>
              ))}
            </select>

            {filters.field ===
              'Other Academic Field' && (
              <input
                type="text"
                value={customField}
                onChange={(event) =>
                  setCustomField(
                    event.target.value
                  )
                }
                placeholder="Enter your academic field"
                maxLength={100}
                disabled={loading}
                required
              />
            )}
          </label>

          <label>
            Funding Preference

            <select
              value={filters.funding}
              onChange={(event) =>
                updateFilter(
                  'funding',
                  event.target.value
                )
              }
              disabled={loading}
            >
              {fundingTypes.map((funding) => (
                <option
                  key={funding}
                  value={funding}
                >
                  {funding}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="sp-funding-search-actions">
          <button
            type="submit"
            className="sp-funding-primary-button"
            disabled={loading}
          >
            <SearchIcon />

            {loading
              ? 'Discovering Scholarships...'
              : 'Find Scholarships'}
          </button>

          <button
            type="button"
            className="sp-funding-secondary-button"
            onClick={clearFilters}
            disabled={loading}
          >
            Reset Filters
          </button>
        </div>

        <p className="sp-funding-search-note">
          Catalog results use recorded scholarship
          information. Live resources are displayed
          separately and do not guarantee funding
          or eligibility.
        </p>
      </form>
      )}

      {error && (
        <div
          className="sp-funding-error"
          role="alert"
        >
          <strong>Unable to complete search</strong>

          <p>{error}</p>
        </div>
      )}

      <ScholarshipSaveFeedback
        error={scholarshipsError}
        feedback={saveFeedback}
        loading={scholarshipsLoading}
        ready={scholarshipsReady}
        updating={scholarshipsUpdating}
        onReload={onReloadSavedScholarships}
        onClearError={onClearScholarshipsError}
        onDismissFeedback={() =>
          setSaveFeedback('')
        }
      />

      <div
        ref={resultsRef}
        className="sp-funding-results"
        aria-busy={loading}
        style={{
  scrollMarginTop: '24px',
  display: discoveryMode === 'explore' ? undefined : 'none',
}}
      >
        {loading && (
          <div
            className="sp-funding-loading"
            role="status"
          >
            <div className="sp-funding-spinner" />

            <h3>
              Exploring scholarship opportunities
            </h3>

            <p>
              Searching our scholarship catalog
              and additional academic funding
              resources.
            </p>
          </div>
        )}

        {!loading && !hasSearched && !error && (
          <div className="sp-funding-welcome">
            <div className="sp-funding-welcome-icon">
              <ScholarshipIcon />
            </div>

            <h3>
              Your next opportunity starts here.
            </h3>

            <p>
              Choose your preferred destination,
              study level and academic field to
              discover relevant scholarship
              opportunities.
            </p>

            <div className="sp-funding-suggestions">
              {[
                'DAAD',
                'Erasmus Mundus',
                'MEXT',
                'Chevening',
                'Global Korea Scholarship',
              ].map((suggestion) => (
                <button
                  type="button"
                  key={suggestion}
                  onClick={() =>
                    updateFilter(
                      'search',
                      suggestion
                    )
                  }
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {!loading &&
          hasSearched &&
          !error &&
          searchMetadata && (
            <>
              <div className="sp-funding-results-heading">
                <div>
                  <h3>
                    Scholarship Opportunities
                  </h3>

                  <p aria-live="polite">
                    {results.length}{' '}
                    {results.length === 1
                      ? 'resource'
                      : 'resources'}{' '}
                    discovered
                  </p>
                </div>

                <span className="sp-funding-result-status">
                  {searchMetadata.partial
                    ? 'Partial search results'
                    : searchMetadata.sourceMode ===
                        'catalog'
                      ? 'Catalog results'
                      : searchMetadata.sourceMode ===
                          'live'
                        ? 'Live discovery'
                        : 'Combined search results'}
                </span>
              </div>

              <ResultSummary
                catalogCount={catalogResults.length}
                liveCount={liveResults.length}
                catalogAvailable={
                  searchMetadata.catalogAvailable
                }
                liveAvailable={
                  searchMetadata.liveAvailable
                }
                liveSearchAttempted={
                  searchMetadata.liveSearchAttempted
                }
              />

              {searchMetadata.warnings.length > 0 && (
                <div
                  className="sp-funding-results-notice"
                  role="status"
                >
                  {searchMetadata.warnings.map(
                    (warning, index) => (
                      <p
                        key={`${warning}-${index}`}
                        style={{
                          margin: '5px 0',
                        }}
                      >
                        {warning}
                      </p>
                    )
                  )}
                </div>
              )}

              {searchMetadata.catalogAvailable &&
                catalogResults.length === 0 && (
                  <div
                    className="sp-funding-information-notice"
                    style={{ marginTop: '18px' }}
                  >
                    <strong>
                      No matching catalog opportunities
                    </strong>

                    <p>
                      Our current catalog does not
                      contain an opportunity matching
                      the recorded search criteria.
                      This does not mean that no such
                      scholarship exists.
                    </p>
                  </div>
                )}

              {results.length === 0 && (
                <div className="sp-funding-empty">
                  <ScholarshipIcon />

                  <h3>
                    No scholarship resources found
                  </h3>

                  <p>
                    {searchMetadata.partial
                      ? 'One of our discovery sources is unavailable. Try again later or broaden your search.'
                      : 'Try another destination, academic field or broader search preferences.'}
                  </p>

                  <button
                    type="button"
                    className="sp-funding-secondary-button"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </button>
                </div>
              )}

              <ResultSection
                title="Scholarship Catalog"
                description="Opportunities matching recorded search criteria. Individual eligibility and current availability may require verification."
                scholarships={catalogResults}
                renderCard={renderScholarshipCard}
              />

              {liveResults.length > 0 && (
                <div
                  className="sp-funding-information-notice"
                  style={{ marginTop: '30px' }}
                >
                  <strong>
                    Explore additional opportunities
                  </strong>

                  <p>
                    These resources were discovered
                    through live web search. They
                    may include scholarship programmes,
                    funding directories and application
                    guidance. They are not confirmed
                    matches for your selected funding
                    or eligibility preferences.
                  </p>
                </div>
              )}

              <ResultSection
                title="Additional Live Discoveries"
                description="Explore further scholarship resources and verify details directly with their providers."
                scholarships={liveResults}
                renderCard={renderScholarshipCard}
              />

              {lastQuery && (
                <details
                  style={{
                    marginTop: '24px',
                    padding: '14px',
                    border: '1px solid #e6dfd6',
                    borderRadius: '10px',
                    color: '#64748b',
                    fontSize: '13px',
                  }}
                >
                  <summary
                    style={{
                      cursor: 'pointer',
                      fontWeight: 600,
                    }}
                  >
                    Live search information
                  </summary>

                  <p
                    className="sp-funding-query"
                    style={{ marginTop: '12px' }}
                  >
                    Search: {lastQuery}
                  </p>

                  <p>
                    {cached
                      ? 'Live resources retrieved from recent cached search results.'
                      : 'Live resources retrieved through Tavily discovery.'}
                  </p>
                </details>
              )}

              <div className="sp-funding-results-footer">
                Scholarship information is provided
                through the ScholarPath catalog and
                Tavily live discovery. Always confirm
                current details with the respective
                scholarship providers.
              </div>
            </>
          )}
      </div>
    </section>
  )
}