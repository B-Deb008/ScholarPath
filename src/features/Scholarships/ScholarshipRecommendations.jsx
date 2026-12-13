
import { useEffect, useState } from 'react'

import {
  getRecommendationCatalog,
} from '../../services/api'

import {
  getMatchingPreferences,
  rankScholarships,
} from './scholarshipMatching'

export default function ScholarshipRecommendations({
  studentProfile,
  onEditProfile,
  onExplore,
  renderCard,
}) {
  const [catalog, setCatalog] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  const preferences =
    getMatchingPreferences(studentProfile)

  const hasPreferences = preferences.hasPreferences

  useEffect(() => {
    if (!hasPreferences) {
      setLoading(false)
      return
    }

    const controller = new AbortController()

    async function loadCatalog() {
      setLoading(true)
      setError('')

      try {
        const response =
          await getRecommendationCatalog(
            controller.signal
          )

        if (!controller.signal.aborted) {
          setCatalog(response.results)
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(
            requestError.message ||
              'Unable to load scholarship recommendations.'
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadCatalog()

    return () => controller.abort()
  }, [hasPreferences, retry])

  const ranked = rankScholarships(
    catalog,
    studentProfile
  )

  const recommended = ranked.filter(
    (item) => item.assessment.recommended
  )

  const otherOpportunities = ranked.filter(
    (item) => !item.assessment.recommended
  )

  const profileItems = [
    {
      label: 'Target Degree',
      value: preferences.degree,
    },
    {
      label: 'Academic Field',
      value: preferences.academicField,
    },
    {
      label: 'Preferred Destinations',
      value: preferences.openToAnywhere
        ? 'Open to anywhere'
        : preferences.countries.join(', '),
    },
    {
      label: 'Funding Preference',
      value:
        studentProfile?.fundingPreference ===
        'Undecided'
          ? ''
          : studentProfile?.fundingPreference,
    },
  ]

  return (
    <section
      style={{
        marginTop: '24px',
        marginBottom: '30px',
      }}
    >
      <div
        style={{
          background: '#19283D',
          color: '#ffffff',
          padding: '30px',
          borderRadius: '16px',
          marginBottom: '24px',
        }}
      >
        <span
          style={{
            color: '#C5A477',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '2px',
          }}
        >
          YOUR PERSONALIZED JOURNEY
        </span>

        <h2
          style={{
            color: '#ffffff',
            margin: '12px 0',
            fontSize: '28px',
          }}
        >
          Opportunities aligned with your goals.
        </h2>

        <p
          style={{
            color: '#d5dce6',
            lineHeight: 1.8,
            fontSize: '14px',
            maxWidth: '750px',
          }}
        >
          ScholarPath uses your academic profile,
          preferred destinations and funding goals
          to discover relevant opportunities from
          our scholarship catalog.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
            margin: '24px 0',
          }}
        >
          {profileItems.map((item) => (
            <div
              key={item.label}
              style={{
                background:
                  'rgba(255,255,255,0.06)',
                border:
                  '1px solid rgba(255,255,255,0.12)',
                padding: '16px',
                borderRadius: '10px',
              }}
            >
              <div
                style={{
                  color: '#C5A477',
                  fontSize: '11px',
                  marginBottom: '8px',
                }}
              >
                {item.label}
              </div>

              <div
                style={{
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: 600,
                  lineHeight: 1.6,
                }}
              >
                {item.value || 'Not specified'}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onEditProfile}
          disabled={
            typeof onEditProfile !== 'function'
          }
          style={{
            background: '#C5A477',
            color: '#19283D',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 20px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Update Academic Profile →
        </button>
      </div>

      {!hasPreferences ? (
        <div className="sp-funding-welcome">
          <h3>Make your journey personal.</h3>

          <p>
            Complete your academic profile to receive
            scholarship recommendations based on your
            individual study goals.
          </p>

          <button
            type="button"
            className="sp-funding-primary-button"
            onClick={onEditProfile}
          >
            Complete Academic Profile
          </button>
        </div>
      ) : loading ? (
        <div
          className="sp-funding-loading"
          role="status"
        >
          <div className="sp-funding-spinner" />

          <h3>Finding opportunities for you</h3>

          <p>
            Comparing scholarship information with
            your academic preferences.
          </p>
        </div>
      ) : error ? (
        <div
          className="sp-funding-error"
          role="alert"
        >
          <strong>
            Recommendations temporarily unavailable
          </strong>

          <p>{error}</p>

          <button
            type="button"
            className="sp-funding-secondary-button"
            onClick={() =>
              setRetry((previous) => previous + 1)
            }
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          <div
            className="sp-funding-results-heading"
            style={{ marginBottom: '20px' }}
          >
            <div>
              <h3>Recommended for You</h3>

              <p>
                Opportunities matching your recorded
                academic and study preferences.
              </p>
            </div>

            <span className="sp-funding-result-status">
              {recommended.length} potential matches
            </span>
          </div>

          <div
            className="sp-funding-information-notice"
            style={{ marginBottom: '24px' }}
          >
            <strong>
              Personalized matching, not guaranteed eligibility
            </strong>

            <p>
              Recommendations are based on available
              catalog information. Nationality,
              academic qualifications, language scores,
              funding conditions and current application
              requirements must be verified with the
              scholarship provider.
            </p>
          </div>

          {recommended.length > 0 ? (
            <div className="sp-funding-card-grid">
              {recommended.map(
                ({ scholarship, assessment }) =>
                  renderCard(scholarship, assessment)
              )}
            </div>
          ) : (
            <div className="sp-funding-welcome">
              <h3>
                No direct profile matches yet.
              </h3>

              <p>
                Our current catalog may not contain
                opportunities matching your preferences.
                You can explore additional scholarships
                through live discovery.
              </p>

              <button
                type="button"
                className="sp-funding-primary-button"
                onClick={onExplore}
              >
                Explore Scholarships →
              </button>
            </div>
          )}

          {otherOpportunities.length > 0 && (
            <section style={{ marginTop: '36px' }}>
              <div
                className="sp-funding-results-heading"
                style={{ marginBottom: '20px' }}
              >
                <div>
                  <h3>Other Opportunities</h3>

                  <p>
                    Additional scholarships with
                    different preferences or
                    requirements that need review.
                  </p>
                </div>

                <span className="sp-funding-result-status">
                  {otherOpportunities.length} opportunities
                </span>
              </div>

              <div className="sp-funding-card-grid">
                {otherOpportunities.map(
                  ({ scholarship, assessment }) =>
                    renderCard(
                      scholarship,
                      assessment
                    )
                )}
              </div>
            </section>
          )}
        </>
      )}

      <div
        style={{
          textAlign: 'center',
          padding: '28px 16px',
          marginTop: '30px',
          borderTop: '1px solid #e6dfd6',
        }}
      >
        <h3 style={{ color: '#19283D' }}>
          Looking for something different?
        </h3>

        <p
          style={{
            color: '#64748b',
            fontSize: '14px',
            lineHeight: 1.7,
          }}
        >
          Explore international scholarships beyond
          your saved preferences using our catalog
          and live discovery.
        </p>

        <button
          type="button"
          className="sp-funding-secondary-button"
          onClick={onExplore}
        >
          Explore All Scholarships →
        </button>
      </div>
    </section>
  )
}
