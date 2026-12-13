import { useState } from 'react'
import '../../styles/onboarding.css'

const initialProfile = {
  educationLevel: '',
  institution: '',
  academicField: '',
  cgpa: '',
  gradingScale: '4',
  graduationYear: '',
  strengths: [],
  researchInterests: '',
  targetDegree: '',
  preferredCountries: [],
  fundingPreference: '',
  tuitionBudget: '',
  languageTest: '',
}

const educationOptions = [
  'Higher Secondary / A-Level',
  "Bachelor's student",
  "Bachelor's graduate",
  "Master's student",
  "Master's graduate",
  'Other',
]

const academicFields = [
  'Computer Science & IT',
  'Engineering & Technology',
  'Business & Management',
  'Arts & Humanities',
  'Social Sciences',
  'Natural Sciences',
  'Medicine & Health',
  'Agriculture & Environment',
  'Education',
  'Law',
  'Architecture & Design',
  'Other',
]

const strengthOptions = [
  'Research & Publications',
  'Academic Projects',
  'Internships & Work Experience',
  'Technical Skills',
  'Creative Portfolio',
  'Leadership & Volunteering',
  'Academic Achievements',
  'Still Exploring',
]

const countryOptions = [
  'United States',
  'United Kingdom',
  'Canada',
  'Germany',
  'Australia',
  'Japan',
  'South Korea',
  'Sweden',
  'Netherlands',
  'France',
  'Italy',
  'Other / Open to Anywhere',
]

function createProfile(initialData) {
  const saved = initialData || {}

  return {
    ...initialProfile,
    ...saved,
    educationLevel: saved.educationLevel ?? '',
    institution: saved.institution ?? '',
    academicField: saved.academicField ?? '',
    cgpa: saved.cgpa ?? '',
    gradingScale: String(saved.gradingScale ?? '4'),
    graduationYear: saved.graduationYear ?? '',
    strengths: Array.isArray(saved.strengths)
      ? [...saved.strengths]
      : [],
    researchInterests: saved.researchInterests ?? '',
    targetDegree: saved.targetDegree ?? '',
    preferredCountries: Array.isArray(saved.preferredCountries)
      ? [...saved.preferredCountries]
      : [],
    fundingPreference: saved.fundingPreference ?? '',
    tuitionBudget: saved.tuitionBudget ?? '',
    languageTest: saved.languageTest ?? '',
  }
}

function StudentOnboarding({
  onComplete,
  onSkip,
  initialData = null,
  isEditing = false,
}) {
  const [step, setStep] = useState(0)

  const [profile, setProfile] = useState(() =>
    createProfile(initialData)
  )

  const [validationError, setValidationError] = useState('')

  const isCurrentStudent = [
    "Bachelor's student",
    "Master's student",
  ].includes(profile.educationLevel)

  const isGraduate = [
    "Bachelor's graduate",
    "Master's graduate",
  ].includes(profile.educationLevel)

  const isHigherSecondary =
    profile.educationLevel === 'Higher Secondary / A-Level'

  const currentYear = new Date().getFullYear()

  const cgpaLabel = isCurrentStudent
    ? 'Current CGPA / GPA'
    : isGraduate
      ? 'Final CGPA / GPA'
      : isHigherSecondary
        ? 'Current or latest GPA'
        : 'Latest CGPA / GPA'

  const graduationLabel = isCurrentStudent
    ? 'Expected graduation year'
    : isGraduate
      ? 'Graduation year'
      : 'Completion year (actual or expected)'

  const cgpaHint = isCurrentStudent
    ? 'Enter your latest available cumulative result. Leave blank if you have not received any results yet.'
    : isGraduate
      ? 'Enter the final CGPA or GPA awarded for your completed degree.'
      : 'Enter your latest available academic result, if applicable.'

  const graduationHint = isCurrentStudent
    ? 'Enter the year you expect to complete your current degree.'
    : isGraduate
      ? 'Enter the year you completed your degree.'
      : 'Enter your actual or expected year of completion, if known.'

  const updateField = (field, value) => {
    setValidationError('')

    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const toggleMultiple = (field, value) => {
    setProfile((previous) => {
      const selected = Array.isArray(previous[field])
        ? previous[field]
        : []

      return {
        ...previous,
        [field]: selected.includes(value)
          ? selected.filter((item) => item !== value)
          : [...selected, value],
      }
    })
  }

  const validateEducation = () => {
    if (profile.cgpa !== '') {
      const cgpa = Number(profile.cgpa)
      const scale = Number(profile.gradingScale)

      if (
        !Number.isFinite(cgpa) ||
        cgpa < 0 ||
        cgpa > scale
      ) {
        return `Please enter a valid CGPA / GPA between 0 and ${scale.toFixed(2)}.`
      }
    }

    if (profile.graduationYear !== '') {
      const year = Number(profile.graduationYear)

      if (
        !Number.isInteger(year) ||
        year < 1900 ||
        year > currentYear + 15
      ) {
        return 'Please enter a valid completion year.'
      }

      if (isCurrentStudent && year < currentYear) {
        return 'Your expected graduation year cannot be in the past.'
      }

      if (isGraduate && year > currentYear) {
        return 'Your graduation year cannot be in the future.'
      }
    }

    return ''
  }

  const nextStep = () => {
    setValidationError('')

    if (step === 0) {
      const error = validateEducation()

      if (error) {
        setValidationError(error)
        return
      }
    }

    if (step < 4) {
      setStep((previous) => previous + 1)
    } else {
      if (
        profile.tuitionBudget !== '' &&
        (
          !Number.isFinite(Number(profile.tuitionBudget)) ||
          Number(profile.tuitionBudget) < 0
        )
      ) {
        setValidationError(
          'Please enter a valid tuition budget.'
        )
        return
      }

      onComplete?.(profile)
    }
  }

  const previousStep = () => {
    setValidationError('')
    setStep((previous) => Math.max(previous - 1, 0))
  }

  const renderOption = (value, selected, onClick) => (
    <button
      key={value}
      type="button"
      className={`sp-onboard-option ${selected ? 'selected' : ''}`}
      onClick={onClick}
      aria-pressed={selected}
    >
      <span>{value}</span>

      <span className="sp-onboard-check">
        {selected ? '✓' : '+'}
      </span>
    </button>
  )

  const steps = [
    {
      title: 'Your academic journey starts here.',
      subtitle: 'Tell us a little about your education.',
    },
    {
      title: 'What makes you stand out?',
      subtitle: 'Everyone has different strengths. Select yours.',
    },
    {
      title: 'Follow your curiosity.',
      subtitle: 'Help us discover what you love learning about.',
    },
    {
      title: 'Where will your journey take you?',
      subtitle: 'Choose your future study goals.',
    },
    {
      title: 'Plan your possibilities.',
      subtitle: 'Let us understand your funding preferences.',
    },
  ]

  const fieldHintStyle = {
    display: 'block',
    marginTop: '6px',
    color: '#817781',
    fontSize: '12px',
    fontWeight: '400',
    lineHeight: '1.6',
  }

  return (
    <main className="sp-onboard-page">
      <div className="sp-onboard-container">
        <header className="sp-onboard-header">
          <div className="sp-onboard-brand">
            <span className="sp-onboard-brand-mark">S</span>
            <span>ScholarPath</span>
          </div>

          <button
            type="button"
            className="sp-onboard-skip"
            onClick={() => {
              if (!isEditing) {
                const error = validateEducation()

                if (error) {
                  setStep(0)
                  setValidationError(error)
                  return
                }
              }

              onSkip?.(profile)
            }}
          >
            {isEditing
              ? 'Cancel editing →'
              : 'Skip for now →'}
          </button>
        </header>

        <section className="sp-onboard-card">
          <div className="sp-onboard-topline">
            <span>
              {isEditing
                ? 'UPDATE YOUR ACADEMIC PROFILE'
                : 'PERSONALIZE YOUR JOURNEY'}
            </span>

            <span>STEP {step + 1} OF 5</span>
          </div>

          <div className="sp-onboard-progress">
            {steps.map((item, index) => (
              <span
                key={index}
                className={index <= step ? 'active' : ''}
              />
            ))}
          </div>

          <div className="sp-onboard-intro">
            <span className="sp-onboard-eyebrow">
              A JOURNEY BUILT AROUND YOU
            </span>

            <h1>{steps[step].title}</h1>

            <p>{steps[step].subtitle}</p>
          </div>

          {step === 0 && (
            <div className="sp-onboard-fields">
              <label>
                Current education level

                <select
                  value={profile.educationLevel}
                  onChange={(event) =>
                    updateField(
                      'educationLevel',
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    Select your education level
                  </option>

                  {educationOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Institution / University

                <input
                  type="text"
                  value={profile.institution}
                  onChange={(event) =>
                    updateField(
                      'institution',
                      event.target.value
                    )
                  }
                  placeholder="Enter your institution name"
                />
              </label>

              <label>
                Academic field

                <select
                  value={profile.academicField}
                  onChange={(event) =>
                    updateField(
                      'academicField',
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    Choose your field
                  </option>

                  {academicFields.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <div className="sp-onboard-two-columns">
                <label>
                  {cgpaLabel}(optional)

                  

                  <input
                    type="number"
                    min="0"
                    max={profile.gradingScale}
                    step="0.01"
                    value={profile.cgpa}
                    onChange={(event) =>
                      updateField(
                        'cgpa',
                        event.target.value
                      )
                    }
                    placeholder={
                      profile.gradingScale === '5'
                        ? 'e.g. 4.75'
                        : 'e.g. 3.75'
                    }
                  />

                  <small style={fieldHintStyle}>
                    {cgpaHint}
                  </small>
                </label>

                <label>
                  Grading scale

                  <select
                    value={profile.gradingScale}
                    onChange={(event) =>
                      updateField(
                        'gradingScale',
                        event.target.value
                      )
                    }
                  >
                    <option value="4">
                      Out of 4.00
                    </option>

                    <option value="5">
                      Out of 5.00
                    </option>
                  </select>

                  <small style={fieldHintStyle}>
                    Select the maximum GPA or CGPA used
                    by your institution.
                  </small>
                </label>
              </div>

              <label>
                {graduationLabel}

                <input
                  type="number"
                  min={
                    isCurrentStudent
                      ? currentYear
                      : 1900
                  }
                  max={
                    isGraduate
                      ? currentYear
                      : currentYear + 15
                  }
                  step="1"
                  value={profile.graduationYear}
                  onChange={(event) =>
                    updateField(
                      'graduationYear',
                      event.target.value
                    )
                  }
                  placeholder={
                    isCurrentStudent
                      ? `e.g. ${currentYear + 2}`
                      : `e.g. ${currentYear}`
                  }
                />

                <small style={fieldHintStyle}>
                  {graduationHint}
                </small>
              </label>
            </div>
          )}

          {step === 1 && (
            <div className="sp-onboard-fields">
              <p className="sp-onboard-question">
                Select all the strengths that describe you.
              </p>

              <div className="sp-onboard-options">
                {strengthOptions.map((option) =>
                  renderOption(
                    option,
                    profile.strengths.includes(option),
                    () => toggleMultiple('strengths', option)
                  )
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="sp-onboard-fields">
              <label>
                Your academic interests

                <textarea
                  rows="4"
                  value={profile.researchInterests}
                  onChange={(event) =>
                    updateField(
                      'researchInterests',
                      event.target.value
                    )
                  }
                  placeholder="e.g. Human-Computer Interaction, Psychology, Environmental Science, Literature..."
                />
              </label>

              <p className="sp-onboard-hint">
                These interests will help ScholarPath
                personalize your Research Journey and future
                recommendations.
              </p>
            </div>
          )}

          {step === 3 && (
            <div className="sp-onboard-fields">
              <label>
                What degree would you like to pursue?

                <select
                  value={profile.targetDegree}
                  onChange={(event) =>
                    updateField(
                      'targetDegree',
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    Select your target degree
                  </option>

                  <option value="Bachelor's">
                    Bachelor's
                  </option>

                  <option value="Master's">
                    Master's
                  </option>

                  <option value="PhD">
                    PhD
                  </option>

                  <option value="Undecided">
                    Not sure yet
                  </option>
                </select>
              </label>

              <p className="sp-onboard-question">
                Which countries interest you?
                Select as many as you like.
              </p>

              <div className="sp-onboard-options">
                {countryOptions.map((country) =>
                  renderOption(
                    country,
                    profile.preferredCountries.includes(country),
                    () =>
                      toggleMultiple(
                        'preferredCountries',
                        country
                      )
                  )
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="sp-onboard-fields">
              <label>
                What type of funding are you looking for?

                <select
                  value={profile.fundingPreference}
                  onChange={(event) =>
                    updateField(
                      'fundingPreference',
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    Select funding preference
                  </option>

                  <option value="Fully funded">
                    Fully funded
                  </option>

                  <option value="Partially funded">
                    Partially funded
                  </option>

                  <option value="Self-funded">
                    Self-funded
                  </option>

                  <option value="Undecided">
                    Not sure yet
                  </option>
                </select>
              </label>

              <label>
                Maximum annual tuition budget (USD)

                <input
                  type="number"
                  min="0"
                  value={profile.tuitionBudget}
                  onChange={(event) =>
                    updateField(
                      'tuitionBudget',
                      event.target.value
                    )
                  }
                  placeholder="e.g. 10000"
                />
              </label>

              <label>
                Language proficiency

                <select
                  value={profile.languageTest}
                  onChange={(event) =>
                    updateField(
                      'languageTest',
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    Select your status
                  </option>

                  <option value="IELTS">
                    IELTS completed
                  </option>

                  <option value="TOEFL">
                    TOEFL completed
                  </option>

                  <option value="Duolingo">
                    Duolingo completed
                  </option>

                  <option value="Not taken">
                    Not taken yet
                  </option>

                  <option value="Other">
                    Other
                  </option>
                </select>
              </label>
            </div>
          )}

          {validationError && (
            <div
              role="alert"
              style={{
                marginTop: '20px',
                padding: '12px 16px',
                borderRadius: '10px',
                border: '1px solid #ead1d7',
                background: '#fff5f7',
                color: '#702d40',
                fontSize: '13px',
                lineHeight: '1.6',
              }}
            >
              {validationError}
            </div>
          )}

          <footer className="sp-onboard-footer">
            <button
              type="button"
              className="sp-onboard-back"
              onClick={previousStep}
              disabled={step === 0}
            >
              ← Back
            </button>

            <button
              type="button"
              className="sp-onboard-next"
              onClick={nextStep}
            >
              {step === 4
                ? isEditing
                  ? 'Save Changes ✓'
                  : 'Complete Profile ✓'
                : 'Continue →'}
            </button>
          </footer>
        </section>

        <p className="sp-onboard-bottom-note">
          Your journey is unique. Your opportunities should be too.
        </p>
      </div>
    </main>
  )
}

export default StudentOnboarding