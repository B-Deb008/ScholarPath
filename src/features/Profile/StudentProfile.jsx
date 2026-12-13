
import '../../styles/student-profile.css'

function ProfileItem({ label, value }) {
  return (
    <div className="sp-profile-item">
      <span className="sp-profile-label">{label}</span>
      <strong className="sp-profile-value">
        {value !== null && value !== undefined && value !== ''
          ? value
          : 'Not added yet'}
      </strong>
    </div>
  )
}

function ProfileTags({ items, emptyMessage }) {
  if (!Array.isArray(items) || items.length === 0) {
    return (
      <p className="sp-profile-empty">
        {emptyMessage}
      </p>
    )
  }

  return (
    <div className="sp-profile-tags">
      {items.map((item, index) => (
        <span className="sp-profile-tag" key={`${item}-${index}`}>
          {item}
        </span>
      ))}
    </div>
  )
}

function StudentProfile({
  studentName = 'Student',
  profile = null,
  onboardingCompleted = false,
  onEdit,
}) {
  const data = profile || {}

  const profileFields = [
    data.educationLevel,
    data.institution,
    data.academicField,
    data.cgpa,
    data.graduationYear,
    data.researchInterests,
    data.targetDegree,
    data.fundingPreference,
    data.tuitionBudget,
    data.languageTest,
  ]

  const filledFields = profileFields.filter(
    (value) => value !== null &&
      value !== undefined &&
      String(value).trim() !== ''
  ).length

  const strengthsFilled =
    Array.isArray(data.strengths) && data.strengths.length > 0

  const countriesFilled =
    Array.isArray(data.preferredCountries) &&
    data.preferredCountries.length > 0

  const completedCount =
    filledFields +
    (strengthsFilled ? 1 : 0) +
    (countriesFilled ? 1 : 0)

  const completionPercentage = Math.round(
    (completedCount / 12) * 100
  )

  return (
    <div className="sp-profile-page">
      <div className="sp-profile-heading">
        <div>
          <span className="sp-profile-eyebrow">
            YOUR SCHOLARPATH PROFILE
          </span>

          <h1>Your academic identity</h1>

          <p>
            A personalized home for your academic background,
            research interests, and study abroad ambitions.
          </p>
        </div>

        <button
          className="sp-profile-edit"
          type="button"
          onClick={onEdit}
        >
          Edit profile <span>↗</span>
        </button>
      </div>

      <section className="sp-profile-hero">
        <div className="sp-profile-avatar">
          {studentName.charAt(0).toUpperCase()}
        </div>

        <div className="sp-profile-hero-info">
          <span className="sp-profile-overline">
            STUDENT PROFILE
          </span>

          <h2>{studentName}</h2>

          <p>
            {data.academicField || 'Your academic field'}
          </p>

          <span className="sp-profile-status">
            <span className="sp-profile-status-dot" />
            {onboardingCompleted
              ? 'Onboarding completed'
              : 'Onboarding incomplete'}
          </span>
        </div>

        <div className="sp-profile-completion">
          <strong>{completionPercentage}%</strong>
          <span>Profile details added</span>

          <div className="sp-profile-progress">
            <div
              style={{
                width: `${completionPercentage}%`,
              }}
            />
          </div>
        </div>
      </section>

      <div className="sp-profile-grid">
        <section className="sp-profile-card">
          <div className="sp-profile-card-heading">
            <div className="sp-profile-card-icon">🎓</div>

            <div>
              <span>01 / ACADEMIC BACKGROUND</span>
              <h3>Education</h3>
            </div>
          </div>

          <div className="sp-profile-details">
            <ProfileItem
              label="Current education level"
              value={data.educationLevel}
            />

            <ProfileItem
              label="Institution"
              value={data.institution}
            />

            <ProfileItem
              label="Academic field"
              value={data.academicField}
            />

            <ProfileItem
              label="CGPA / Grade"
              value={
                data.cgpa
                  ? `${data.cgpa} / ${data.gradingScale || '4'}`
                  : ''
              }
            />

            <ProfileItem
              label="Graduation year"
              value={data.graduationYear}
            />
          </div>
        </section>

        <section className="sp-profile-card">
          <div className="sp-profile-card-heading">
            <div className="sp-profile-card-icon">✦</div>

            <div>
              <span>02 / YOUR POTENTIAL</span>
              <h3>Strengths & interests</h3>
            </div>
          </div>

          <div className="sp-profile-subsection">
            <h4>Academic strengths</h4>

            <ProfileTags
              items={data.strengths}
              emptyMessage="Add your academic strengths to personalize your journey."
            />
          </div>

          <div className="sp-profile-subsection">
            <h4>Research interests</h4>

            <p className="sp-profile-description">
              {data.researchInterests ||
                'Tell us what subjects, ideas, or problems interest you.'}
            </p>
          </div>
        </section>

        <section className="sp-profile-card">
          <div className="sp-profile-card-heading">
            <div className="sp-profile-card-icon">🌍</div>

            <div>
              <span>03 / FUTURE DIRECTION</span>
              <h3>Study abroad goals</h3>
            </div>
          </div>

          <div className="sp-profile-details">
            <ProfileItem
              label="Target degree"
              value={data.targetDegree}
            />
          </div>

          <div className="sp-profile-subsection">
            <h4>Preferred countries</h4>

            <ProfileTags
              items={data.preferredCountries}
              emptyMessage="No preferred countries selected yet."
            />
          </div>
        </section>

        <section className="sp-profile-card">
          <div className="sp-profile-card-heading">
            <div className="sp-profile-card-icon">◇</div>

            <div>
              <span>04 / FINANCIAL PLANNING</span>
              <h3>Funding preferences</h3>
            </div>
          </div>

          <div className="sp-profile-details">
            <ProfileItem
              label="Funding preference"
              value={data.fundingPreference}
            />

            <ProfileItem
              label="Tuition budget"
              value={
                data.tuitionBudget
                  ? `$${data.tuitionBudget} USD`
                  : ''
              }
            />

            <ProfileItem
              label="Language test"
              value={data.languageTest}
            />
          </div>
        </section>
      </div>

      <section className="sp-profile-next">
        <div>
          <span>YOUR JOURNEY STARTS HERE</span>

          <h3>One profile. More possibilities.</h3>

          <p>
            Your academic profile will help ScholarPath connect
            your interests with relevant research opportunities,
            universities, and scholarships as personalized
            matching features are developed.
          </p>
        </div>

        <button type="button" onClick={onEdit}>
          {onboardingCompleted
            ? 'Update my information'
            : 'Complete my profile'}
          <span>→</span>
        </button>
      </section>
    </div>
  )
}

export default StudentProfile
