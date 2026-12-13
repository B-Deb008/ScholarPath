
const fieldGroups = {
  'Computer Science & IT': [
    'Computer Science and Technology',
    'Computer Science & IT',
    'Computer Science',
    'Information Technology',
  ],

  'Engineering & Technology': [
    'Engineering',
    'Engineering & Technology',
  ],

  'Business & Management': [
    'Business and Management',
    'Business & Management',
  ],

  'Arts & Humanities': [
    'Arts and Design',
    'Humanities',
    'Arts & Humanities',
  ],

  'Social Sciences': [
    'Social Sciences',
  ],

  'Natural Sciences': [
    'Natural Sciences',
  ],

  'Medicine & Health': [
    'Medicine and Health Sciences',
    'Medicine & Health',
  ],

  'Agriculture & Environment': [
    'Agriculture and Environmental Sciences',
    'Agriculture & Environment',
  ],

  'Education': [
    'Education',
  ],

  'Law': [
    'Law',
  ],

  'Architecture & Design': [
    'Architecture',
    'Architecture & Design',
    'Arts and Design',
  ],
}

function normalize(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/&/g, 'and')
    .replace(/\s+/g, ' ')
}

function toList(value) {
  if (Array.isArray(value)) {
    return value.filter(
      (item) =>
        typeof item === 'string' && item.trim()
    )
  }

  if (typeof value === 'string' && value.trim()) {
    return [value.trim()]
  }

  return []
}

export function getMatchingPreferences(profile) {
  const student = profile || {}

  const countries = toList(
    student.preferredCountries
  ).filter(
    (country) =>
      normalize(country) !==
      'other / open to anywhere'
  )

  const openToAnywhere = toList(
    student.preferredCountries
  ).some(
    (country) =>
      normalize(country) ===
      'other / open to anywhere'
  )

  const validDegrees = [
    "Bachelor's",
    "Master's",
    'PhD',
  ]

  const degree = validDegrees.find(
    (item) =>
      normalize(item) ===
      normalize(student.targetDegree)
  ) || ''

  const funding = normalize(
    student.fundingPreference
  )

  const fundingPreference =
    funding === 'fully funded'
      ? 'Fully Funded'
      : funding === 'partially funded'
        ? 'Partially Funded'
        : ''

  const academicField =
    student.academicField &&
    student.academicField !== 'Other'
      ? student.academicField
      : ''

  const academicFields = academicField
    ? fieldGroups[academicField] || [academicField]
    : []

  return {
    countries,
    openToAnywhere,
    degree,
    academicField,
    academicFields,
    fundingPreference,

    hasPreferences: Boolean(
      countries.length ||
      degree ||
      academicField ||
      fundingPreference
    ),
  }
}

export function assessScholarship(
  scholarship,
  profile
) {
  const student = profile || {}

  const preferences =
    getMatchingPreferences(student)

  const matched = []
  const mismatched = []
  const unconfirmed = []
  const preparation = []

  if (scholarship.discovery_type !== 'catalog') {
    return {
      label: 'Requires verification',
      matched,
      mismatched,
      unconfirmed: [
        'Structured eligibility and funding information is unavailable.',
      ],
      preparation,
      matchCount: 0,
      recommended: false,
    }
  }

  if (
    preferences.countries.length &&
    !preferences.openToAnywhere
  ) {
    const destinations = toList(
      scholarship.country
    )

    if (!destinations.length) {
      unconfirmed.push('Study destination')
    } else if (
      destinations.some((destination) =>
        preferences.countries.some(
          (country) =>
            normalize(country) ===
            normalize(destination)
        )
      )
    ) {
      matched.push('Preferred study destination')
    } else {
      mismatched.push(
        'Outside your preferred destinations'
      )
    }
  }

  if (preferences.degree) {
    const levels = toList(
      scholarship.study_levels
    )

    if (!levels.length) {
      unconfirmed.push('Supported study level')
    } else if (
      levels.some(
        (level) =>
          normalize(level) ===
          normalize(preferences.degree)
      )
    ) {
      matched.push(
        `Supports your ${preferences.degree} goal`
      )
    } else {
      mismatched.push(
        'Target degree is not listed'
      )
    }
  }

  if (preferences.academicField) {
    const listedFields = toList(
      scholarship.academic_fields
    )

    const acceptedFields =
      preferences.academicFields.map(normalize)

    if (!listedFields.length) {
      unconfirmed.push(
        'Academic field eligibility'
      )
    } else if (
      listedFields.some((field) =>
        acceptedFields.includes(
          normalize(field)
        )
      )
    ) {
      matched.push(
        'Your academic field is listed'
      )
    } else {
      unconfirmed.push(
        'Your specific discipline is not confirmed'
      )
    }
  }

  if (preferences.fundingPreference) {
    const funding = normalize(
      scholarship.funding_type
    )

    if (!funding || funding === 'unknown') {
      unconfirmed.push('Funding coverage')
    } else if (
      funding ===
      normalize(preferences.fundingPreference)
    ) {
      matched.push(
        `Matches your ${preferences.fundingPreference.toLowerCase()} preference`
      )
    } else {
      mismatched.push(
        'Different funding type from your preference'
      )
    }
  }

  if (
    scholarship.application_status ===
    'Listed deadline passed'
  ) {
    preparation.push(
      'The listed deadline has passed. Check the next application cycle.'
    )
  } else if (!scholarship.application_deadline) {
    unconfirmed.push(
      'Current application deadline'
    )
  }

  unconfirmed.push(
    'Nationality and citizenship eligibility'
  )

  unconfirmed.push(
    'Minimum academic qualifications and CGPA'
  )

  if (student.cgpa) {
    preparation.push(
      `Your recorded CGPA is ${student.cgpa} out of ${student.gradingScale || '4'}. Compare it with the provider's requirements.`
    )
  }

  if (student.educationLevel) {
    preparation.push(
      `Current education: ${student.educationLevel}. Check the required qualification.`
    )
  }

  if (student.graduationYear) {
    preparation.push(
      `Graduation year: ${student.graduationYear}. Check qualification completion deadlines.`
    )
  }

  if (student.languageTest === 'Not taken') {
    preparation.push(
      'Check whether a language proficiency test is required.'
    )
  } else if (student.languageTest) {
    preparation.push(
      `Language proficiency status: ${student.languageTest}. Verify accepted tests and minimum scores.`
    )
  }

  if (
    student.tuitionBudget !== '' &&
    student.tuitionBudget != null &&
    Number.isFinite(Number(student.tuitionBudget)) &&
    Number(student.tuitionBudget) >= 0
  ) {
    preparation.push(
      `Annual tuition budget: USD ${Number(student.tuitionBudget).toLocaleString('en-US')}. Confirm the remaining tuition cost after funding.`
    )
  }

  const strengths = toList(
    student.strengths
  ).filter(
    (strength) =>
      strength !== 'Still Exploring'
  )

  if (strengths.length) {
    preparation.push(
      `Your recorded strengths: ${strengths.join(', ')}. Compare them with the selection criteria.`
    )
  }

  if (
    scholarship.verification_status !== 'Verified'
  ) {
    unconfirmed.push(
      'Current scholarship information requires review'
    )
  }

  const recommended =
    preferences.hasPreferences &&
    matched.length > 0 &&
    mismatched.length === 0 &&
    scholarship.application_status !==
      'Listed deadline passed'

  let label = 'More information needed'

  if (mismatched.length > 0) {
    label = 'Different from your preferences'
  } else if (recommended) {
    label = 'Potential profile match'
  } else if (matched.length > 0) {
    label = 'Some preferences match'
  }

  return {
    label,
    matched,
    mismatched,
    unconfirmed,
    preparation,
    matchCount: matched.length,
    recommended,
  }
}

export function rankScholarships(
  scholarships,
  profile
) {
  if (!Array.isArray(scholarships)) {
    return []
  }

  return scholarships
    .filter(
      (scholarship) =>
        scholarship.discovery_type === 'catalog'
    )
    .map((scholarship) => ({
      scholarship,
      assessment: assessScholarship(
        scholarship,
        profile
      ),
    }))
    .sort((first, second) => {
      if (
        first.assessment.recommended !==
        second.assessment.recommended
      ) {
        return (
          Number(second.assessment.recommended) -
          Number(first.assessment.recommended)
        )
      }

      const mismatchDifference =
        first.assessment.mismatched.length -
        second.assessment.mismatched.length

      if (mismatchDifference !== 0) {
        return mismatchDifference
      }

      return (
        second.assessment.matchCount -
        first.assessment.matchCount
      )
    })
}
