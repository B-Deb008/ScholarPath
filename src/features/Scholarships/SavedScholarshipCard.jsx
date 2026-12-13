
import { useState } from 'react'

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

function formatDate(value) {
  if (!value) return 'Not confirmed'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Not confirmed'
  }

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function displayValue(value, fallback = 'Not confirmed') {
  if (Array.isArray(value)) {
    return value.length > 0
      ? value.join(', ')
      : fallback
  }

  if (typeof value !== 'string' || !value.trim()) {
    return fallback
  }

  return value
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

function InformationItem({ label, value }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        minWidth: 0,
      }}
    >
      <span
        style={{
          color: '#64748B',
          fontSize: '12px',
          fontWeight: 500,
        }}
      >
        {label}
      </span>

      <strong
        style={{
          color: '#19283D',
          fontSize: '14px',
          fontWeight: 600,
          lineHeight: 1.6,
          overflowWrap: 'anywhere',
        }}
      >
        {displayValue(value)}
      </strong>
    </div>
  )
}

function StatusBadge({ children, type = 'neutral' }) {
  const styles = {
    neutral: {
      background: '#F1EDE8',
      color: '#19283D',
      border: '1px solid #E5DED5',
    },
    success: {
      background: '#EDF7F1',
      color: '#276749',
      border: '1px solid #C3DFCE',
    },
    warning: {
      background: '#FAF4E9',
      color: '#8A6836',
      border: '1px solid #E7D9C1',
    },
  }

  return (
    <span
      style={{
        ...styles[type],
        display: 'inline-flex',
        alignItems: 'center',
        fontSize: '11px',
        fontWeight: 600,
        borderRadius: '5px',
        padding: '5px 9px',
        lineHeight: 1.5,
      }}
    >
      {children}
    </span>
  )
}

function ApplicationStatus({
  value,
  disabled,
  onChange,
}) {
  return (
    <label>
      My application status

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

function FundingOverview({ scholarship }) {
  const information = [
    {
      label: 'Listed funding type',
      value: scholarship.funding_type,
    },
    {
      label: 'Tuition coverage',
      value: scholarship.tuition_coverage,
    },
    {
      label: 'Living allowance',
      value: scholarship.living_allowance,
    },
    {
      label: 'Application deadline',
      value: formatDate(
        scholarship.application_deadline
      ),
    },
  ]

  return (
    <section
      style={{
        background: '#FAF8F5',
        border: '1px solid #E5DED5',
        borderRadius: '10px',
        padding: '18px',
        margin: '18px 0',
      }}
    >
      <h4
        style={{
          color: '#19283D',
          fontSize: '14px',
          fontWeight: 700,
          margin: '0 0 16px',
        }}
      >
        Funding & Application Overview
      </h4>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(min(100%, 150px), 1fr))',
          gap: '18px',
        }}
      >
        {information.map((item) => (
          <InformationItem
            key={item.label}
            label={item.label}
            value={item.value}
          />
        ))}
      </div>

      <div
        style={{
          borderTop: '1px solid #E5DED5',
          paddingTop: '14px',
          marginTop: '16px',
        }}
      >
        <InformationItem
          label="Scholarship application availability"
          value={scholarship.application_status}
        />
      </div>
    </section>
  )
}

function AdditionalInformation({ scholarship }) {
  const [expanded, setExpanded] = useState(false)

  const information = [
    {
      label: 'Application cycle',
      value: scholarship.application_cycle,
    },
    {
      label: 'Application opening date',
      value: formatDate(
        scholarship.application_open_date
      ),
    },
    {
      label: 'Academic fields',
      value: scholarship.academic_fields,
    },
    {
      label: 'Eligible nationalities',
      value: scholarship.eligible_nationalities,
    },
    {
      label: 'Eligibility requirements',
      value: scholarship.eligibility_requirements,
    },
    {
      label: 'Additional benefits',
      value: scholarship.other_benefits,
    },
  ]

  const documents = Array.isArray(
    scholarship.required_documents
  )
    ? scholarship.required_documents.filter(
        (item) =>
          typeof item === 'string' && item.trim()
      )
    : []

  return (
    <section
      style={{
        marginBottom: '20px',
        border: '1px solid #E5DED5',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() =>
          setExpanded((previous) => !previous)
        }
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          width: '100%',
          padding: '14px 16px',
          background: '#FFFFFF',
          border: 'none',
          color: '#702D40',
          fontSize: '13px',
          fontWeight: 600,
          textAlign: 'left',
          cursor: 'pointer',
        }}
      >
        Eligibility & Application Details

        <span aria-hidden="true">
          {expanded ? '−' : '+'}
        </span>
      </button>

      {expanded && (
        <div
          style={{
            padding: '18px',
            borderTop: '1px solid #E5DED5',
            background: '#FFFFFF',
          }}
        >
          <div
            style={{
              display: 'grid',
              gap: '18px',
            }}
          >
            {information.map((item) => (
              <InformationItem
                key={item.label}
                label={item.label}
                value={item.value}
              />
            ))}

            <div>
              <h4
                style={{
                  fontSize: '13px',
                  color: '#19283D',
                  marginBottom: '8px',
                }}
              >
                Required Documents
              </h4>

              {documents.length > 0 ? (
                <ul
                  style={{
                    paddingLeft: '20px',
                    color: '#475569',
                    fontSize: '13px',
                    lineHeight: 1.8,
                    margin: 0,
                  }}
                >
                  {documents.map((document, index) => (
                    <li key={`${document}-${index}`}>
                      {document}
                    </li>
                  ))}
                </ul>
              ) : (
                <p
                  style={{
                    fontSize: '13px',
                    color: '#64748B',
                    lineHeight: 1.7,
                    margin: 0,
                  }}
                >
                  Document requirements have not yet
                  been confirmed. Check the provider's
                  official application instructions.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

function VerificationInformation({
  scholarship,
  isCatalog,
  isVerified,
}) {
  return (
    <div
      style={{
        marginTop: '18px',
        padding: '14px 16px',
        background: isVerified
          ? '#F1F8F3'
          : '#FAF4E9',
        border: isVerified
          ? '1px solid #D3E3D8'
          : '1px solid #E7D9C1',
        borderRadius: '8px',
        color: isVerified
          ? '#326044'
          : '#8A6836',
      }}
    >
      <strong
        style={{
          display: 'block',
          fontSize: '13px',
          marginBottom: '6px',
        }}
      >
        {isVerified
          ? 'Catalog information verified'
          : isCatalog
            ? 'Catalog information needs review'
            : 'Source information requires verification'}
      </strong>

      <p
        style={{
          fontSize: '12px',
          lineHeight: 1.7,
          margin: 0,
        }}
      >
        {isVerified
          ? 'This information has a verified status in the ScholarPath catalog. Confirm current requirements and deadlines before applying.'
          : isCatalog
            ? 'Some catalog details remain unconfirmed. The listed funding type does not guarantee eligibility or an award.'
            : 'This resource was discovered through web search. Funding, eligibility and deadlines must be confirmed directly with the provider.'}
      </p>

      {isCatalog &&
        scholarship.last_verified_date && (
          <p
            style={{
              fontSize: '12px',
              lineHeight: 1.6,
              margin: '8px 0 0',
            }}
          >
            Catalog review date:{' '}
            {formatDate(
              scholarship.last_verified_date
            )}
          </p>
        )}
    </div>
  )
}

export default function SavedScholarshipCard({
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

  const isCatalog =
    scholarship.discovery_type === 'catalog'

  const isVerified =
    isCatalog &&
    scholarship.catalog_available !== false &&
    String(
      scholarship.verification_status || ''
    ).trim().toLowerCase() === 'verified'

  const description = String(
    scholarship.description || ''
  )
    .replace(/#{1,6}\s*/g, '')
    .replace(/\*\*/g, '')
    .trim()

  const providerAndCountry = [
    scholarship.provider,
    scholarship.country,
  ]
    .filter(
      (value) =>
        typeof value === 'string' && value.trim()
    )
    .join(' · ')

  const studyLevels = displayValue(
    scholarship.study_levels,
    'Study level not confirmed'
  )

  const verificationLabel = isVerified
    ? 'Verified'
    : isCatalog
      ? 'Needs review'
      : 'Requires verification'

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

        {scholarship.country && (
          <span
            style={{
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 500,
            }}
          >
            {scholarship.country}
          </span>
        )}
      </div>

      <div
        className="sp-planner-card-content"
        style={{ minWidth: 0 }}
      >
        <span className="sp-university-location">
          {providerAndCountry ||
            scholarship.source ||
            'Scholarship resource'}
        </span>

        <h3
          style={{
            overflowWrap: 'anywhere',
          }}
        >
          {scholarship.title}
        </h3>

        {isCatalog && (
          <p
            style={{
              color: '#64748B',
              fontSize: '13px',
              margin: '8px 0',
            }}
          >
            {studyLevels}
          </p>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            margin: '12px 0 16px',
          }}
        >
          <StatusBadge>
            {isCatalog
              ? scholarship.catalog_available === false
                ? 'Saved catalog snapshot'
                : 'Catalog scholarship'
              : 'Live discovery resource'}
          </StatusBadge>

          <StatusBadge
            type={isVerified ? 'success' : 'warning'}
          >
            {verificationLabel}
          </StatusBadge>
        </div>

        {description && (
          <div style={{ marginBottom: '18px' }}>
            <p
              style={{
                color: '#64748B',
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

        {isCatalog ? (
          <>
            <FundingOverview
              scholarship={scholarship}
            />

            <AdditionalInformation
              scholarship={scholarship}
            />
          </>
        ) : (
          <div
            style={{
              background: '#FAF8F5',
              border: '1px solid #E5DED5',
              borderRadius: '8px',
              padding: '16px',
              margin: '18px 0',
            }}
          >
            <InformationItem
              label="Funding coverage"
              value="Not independently confirmed"
            />

            <p
              style={{
                color: '#64748B',
                fontSize: '12px',
                lineHeight: 1.7,
                margin: '10px 0 0',
              }}
            >
              Visit the original scholarship source
              for funding information, eligibility
              requirements and application deadlines.
            </p>
          </div>
        )}

        <div
          style={{
            borderTop: '1px solid #E5DED5',
            paddingTop: '18px',
            marginTop: '20px',
          }}
        >
          <h4
            style={{
              color: '#19283D',
              fontSize: '15px',
              fontWeight: 600,
              margin: '0 0 16px',
            }}
          >
            My Application Progress
          </h4>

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
        </div>

        <div
          className="sp-planner-card-actions"
          style={{
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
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

          {isCatalog &&
            isSafeUrl(
              scholarship.additional_source_url
            ) &&
            scholarship.additional_source_url !==
              scholarship.url && (
              <a
                href={
                  scholarship.additional_source_url
                }
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: '#702D40',
                  fontSize: '13px',
                  fontWeight: 500,
                  textDecoration: 'none',
                }}
              >
                Additional Information ↗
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

        <VerificationInformation
          scholarship={scholarship}
          isCatalog={isCatalog}
          isVerified={isVerified}
        />

        {scholarship.source && (
          <p
            style={{
              color: '#64748B',
              fontSize: '12px',
              marginTop: '12px',
              overflowWrap: 'anywhere',
            }}
          >
            Source: {scholarship.source}
          </p>
        )}
      </div>
    </article>
  )
}
