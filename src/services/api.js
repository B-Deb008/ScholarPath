const API_BASE_URL = `http://${window.location.hostname}/scholarpath-api/api`

// Common function for communicating with PHP
async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  const data = await response.json()

  if (!response.ok || data.success === false) {
    const error = new Error(data.message || 'Something went wrong.')
    error.status = response.status
    throw error
  }

  return data
}

// Register a new student
export function registerUser(userData) {
  return apiRequest('register.php', {
    method: 'POST',
    body: JSON.stringify(userData),
  })
}

// Log in an existing student
export function loginUser(userData) {
  return apiRequest('login.php', {
    method: 'POST',
    body: JSON.stringify(userData),
  })
}

// Log out the current student
export function logoutUser() {
  return apiRequest('logout.php', {
    method: 'POST',
  })
}

// Get the currently logged-in student
export function getCurrentUser() {
  return apiRequest('me.php', {
    method: 'GET',
  })
}

// Get the student's academic profile
export function getStudentProfile() {
  return apiRequest('profile.php', {
    method: 'GET',
  })
}

// Save or update the student's academic profile
export function saveStudentProfile(profileData) {
  return apiRequest('profile.php', {
    method: 'POST',
    body: JSON.stringify(profileData),
  })
}

// RESEARCH JOURNEY

// Search real research publications through OpenAlex
export function searchResearchPapers(searchQuery, signal) {
  const query = encodeURIComponent(
    searchQuery.trim() || 'research methodology'
  )

  return apiRequest(`research.php?search=${query}`, {
    method: 'GET',
    signal,
  })
}

// Retrieve updated publication information and reading sources
export function resolveResearchPaper(paperId, signal) {
  const workId = String(paperId ?? '')
    .trim()
    .replace(/^openalex-/i, '')
    .replace(/^https:\/\/openalex\.org\//i, '')
    .toUpperCase()

  if (!/^W[0-9]+$/.test(workId)) {
    throw new Error('Invalid OpenAlex publication ID.')
  }

  return apiRequest(
    `research.php?action=resolve&id=${encodeURIComponent(workId)}`,
    {
      method: 'GET',
      signal,
    }
  )
}

// Retrieve the student's saved research papers
export function getSavedPapers(signal) {
  return apiRequest('library.php', {
    method: 'GET',
    signal,
    cache: 'no-store',
  })
}

// Save a research paper to the database
export function savePaper(paper) {
  if (!paper || paper.id == null || !paper.title) {
    throw new Error('Valid research paper information is required.')
  }

  return apiRequest('library.php', {
    method: 'POST',
    body: JSON.stringify({
      paper_id: String(paper.id),
      title: paper.title,
      paper_data: paper,
    }),
  })
}

// Update a saved paper's reading status, notes or collection
export function updateSavedPaper(paperId, updates) {
  return apiRequest('library.php', {
    method: 'PUT',
    body: JSON.stringify({
      ...updates,
      paper_id: String(paperId),
    }),
  })
}

// Remove a research paper from the student's library
export function deleteSavedPaper(paperId) {
  return apiRequest('library.php', {
    method: 'DELETE',
    body: JSON.stringify({
      paper_id: String(paperId),
    }),
  })
}

// SCHOLARSHIPS AND STUDY ABROAD

// Build scholarship search parameters
function buildScholarshipParams(
  filters = {},
  includeNationality = false
) {
  const params = new URLSearchParams()

  const allowedFilters = [
    'country',
    'degree',
    'field',
    'funding',
    'search',
  ]

  if (includeNationality) {
    allowedFilters.push('nationality')
  }

  allowedFilters.forEach((key) => {
    const value = filters[key]

    if (typeof value === 'string' && value.trim()) {
      params.set(key, value.trim())
    }
  })

  return params.toString()
}

// Search live international scholarship opportunities through Tavily
export function searchScholarships(filters = {}, signal) {
  const queryString = buildScholarshipParams(filters)

  const endpoint = queryString
    ? `scholarships.php?${queryString}`
    : 'scholarships.php'

  return apiRequest(endpoint, {
    method: 'GET',
    signal,
    cache: 'no-store',
  })
}

// Search structured scholarship records from MySQL
export function searchScholarshipCatalog(filters = {}, signal) {
  const queryString = buildScholarshipParams(filters, true)

  const endpoint = queryString
    ? `scholarship_catalog.php?${queryString}`
    : 'scholarship_catalog.php'

  return apiRequest(endpoint, {
    method: 'GET',
    signal,
    cache: 'no-store',
  })
}

// Normalize text for scholarship comparison
function normalizeScholarshipText(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// Normalize official source URLs
function normalizeScholarshipUrl(value) {
  try {
    const url = new URL(value)

    if (url.protocol !== 'https:') {
      return ''
    }

    url.hash = ''

    const trackingParameters = [
      'fbclid',
      'gclid',
      'msclkid',
    ]

    Array.from(url.searchParams.keys()).forEach((key) => {
      const normalizedKey = key.toLowerCase()

      if (
        normalizedKey.startsWith('utm_') ||
        trackingParameters.includes(normalizedKey)
      ) {
        url.searchParams.delete(key)
      }
    })

    url.searchParams.sort()

    const host = url.host
      .toLowerCase()
      .replace(/^www[0-9]*\./i, '')

    const path = url.pathname.replace(/\/+$/, '')

    return `${host}${path}${url.search}`
  } catch {
    return ''
  }
}

// Identify whether a URL represents a general homepage
function isHomepageUrl(value) {
  try {
    const url = new URL(value)

    const path = url.pathname
      .replace(/\/+$/, '')
      .toLowerCase()

    return (
      path === '' ||
      /^\/[a-z]{2}(-[a-z]{2})?$/.test(path)
    )
  } catch {
    return false
  }
}

// Retrieve the source domain
function getScholarshipDomain(scholarship) {
  try {
    return new URL(scholarship.url)
      .hostname
      .toLowerCase()
      .replace(/^www[0-9]*\./i, '')
  } catch {
    return ''
  }
}

// Compare scholarship titles
function getComparableScholarshipTitle(value) {
  return normalizeScholarshipText(value)
    .replace(/^pdf\s+/, '')
    .trim()
}

// Check whether two results represent the same resource
function isDuplicateScholarship(first, second) {
  if (
    first.id &&
    second.id &&
    String(first.id) === String(second.id)
  ) {
    return true
  }

  if (
    first.scholarship_code &&
    second.scholarship_code &&
    first.scholarship_code === second.scholarship_code
  ) {
    return true
  }

  const firstUrl = normalizeScholarshipUrl(first.url)
  const secondUrl = normalizeScholarshipUrl(second.url)

  if (
    firstUrl &&
    secondUrl &&
    firstUrl === secondUrl &&
    !isHomepageUrl(first.url) &&
    !isHomepageUrl(second.url)
  ) {
    return true
  }

  const firstTitle = getComparableScholarshipTitle(first.title)
  const secondTitle = getComparableScholarshipTitle(second.title)

  const firstDomain = getScholarshipDomain(first)
  const secondDomain = getScholarshipDomain(second)

  if (
    firstTitle &&
    secondTitle &&
    firstTitle === secondTitle &&
    firstDomain &&
    secondDomain &&
    firstDomain === secondDomain
  ) {
    return true
  }

  return false
}

// Normalize catalog scholarship records
function normalizeCatalogScholarship(scholarship) {
  return {
    ...scholarship,

    discovery_type: 'catalog',

    source_type: 'Curated scholarship catalog',

    verification_status:
      scholarship.verification_status || 'Needs Review',

    funding_type:
      scholarship.funding_type || 'Unknown',

    field_match:
      scholarship.field_match || 'Requires verification',

    nationality_match:
      scholarship.nationality_match || 'Not assessed',

    application_status:
      scholarship.application_status || 'Requires verification',
  }
}

// Normalize live scholarship resources
function normalizeLiveScholarship(scholarship) {
  return {
    ...scholarship,

    discovery_type: 'live',

    source_type:
      scholarship.source_type || 'Live web discovery',

    verification_status: 'Requires verification',

    funding_type: 'Unknown',

    field_match: 'Requires verification',

    nationality_match: 'Not assessed',

    application_status: 'Requires verification',
  }
}

// Validate a scholarship search result
function isValidScholarshipResult(scholarship) {
  if (
    !scholarship ||
    typeof scholarship !== 'object' ||
    typeof scholarship.id !== 'string' ||
    !/^scholarship-[a-f0-9]{20}$/.test(scholarship.id) ||
    typeof scholarship.title !== 'string' ||
    !scholarship.title.trim() ||
    typeof scholarship.url !== 'string'
  ) {
    return false
  }

  try {
    const url = new URL(scholarship.url)

    return url.protocol === 'https:'
  } catch {
    return false
  }
}

// Merge catalog and live scholarship results
function mergeScholarshipResults(
  catalogResults = [],
  liveResults = []
) {
  const merged = []

  const catalog = catalogResults
    .filter(isValidScholarshipResult)
    .map(normalizeCatalogScholarship)

  const live = liveResults
    .filter(isValidScholarshipResult)
    .map(normalizeLiveScholarship)

  // Catalog records receive priority
  const combined = [...catalog, ...live]

  combined.forEach((scholarship) => {
    const existing = merged.some((item) =>
      isDuplicateScholarship(item, scholarship)
    )

    if (!existing) {
      merged.push(scholarship)
    }
  })

  return merged
}

// Retrieve the catalog for personalized recommendations
export async function getRecommendationCatalog(signal) {
  const response = await searchScholarshipCatalog(
    {},
    signal
  )

  if (!Array.isArray(response.results)) {
    throw new Error(
      'Invalid scholarship catalog response.'
    )
  }

  const results = mergeScholarshipResults(
    response.results,
    []
  )

  return {
    success: true,
    results,
    total: results.length,
  }
}

// Translate known live search limits into student-friendly warnings
function getLiveSearchWarning(error) {
  const message = String(error?.message || '').toLowerCase()

  if (error?.status === 429) {
    if (message.includes('daily')) {
      return 'Daily scholarship search limit reached. Please try again tomorrow. You can still explore catalog scholarships.'
    }

    if (message.includes('monthly')) {
      return 'Monthly live search limit reached. You can still explore catalog scholarships.'
    }

    if (
      message.includes('wait') ||
      message.includes('seconds')
    ) {
      return 'Please wait a few seconds before searching again.'
    }

    return 'Live scholarship search limit reached. Please try again later.'
  }

  return 'Live scholarship discovery is temporarily unavailable. Please try again later.'
}

// Search both the catalog and live discovery
export async function searchHybridScholarships(
  filters = {},
  signal
) {
  if (signal?.aborted) {
    throw new DOMException(
      'Scholarship search cancelled.',
      'AbortError'
    )
  }

  // All funding preferences now support live discovery,
  // including Tuition Only.

  const catalogRequest = searchScholarshipCatalog(
    filters,
    signal
  )

  const liveRequest = searchScholarships(
    filters,
    signal
  )

  const [catalogResponse, liveResponse] =
    await Promise.allSettled([
      catalogRequest,
      liveRequest,
    ])

  if (signal?.aborted) {
    throw new DOMException(
      'Scholarship search cancelled.',
      'AbortError'
    )
  }

  const catalogAvailable =
    catalogResponse.status === 'fulfilled'

  const liveAvailable =
    liveResponse.status === 'fulfilled'

  if (!catalogAvailable && !liveAvailable) {
    throw new Error(
      getLiveSearchWarning(liveResponse.reason) +
        ' The scholarship catalog is also temporarily unavailable.'
    )
  }

  const catalogData = catalogAvailable
    ? catalogResponse.value
    : null

  const liveData = liveAvailable
    ? liveResponse.value
    : null

  const catalogResults = Array.isArray(catalogData?.results)
    ? catalogData.results
    : []

  const liveResults = Array.isArray(liveData?.results)
    ? liveData.results
    : []

  const mergedResults = mergeScholarshipResults(
    catalogResults,
    liveResults
  )

  const catalogMatches = mergedResults.filter(
    (scholarship) =>
      scholarship.discovery_type === 'catalog'
  )

  const liveResources = mergedResults.filter(
    (scholarship) =>
      scholarship.discovery_type === 'live'
  )

  const warnings = []

  if (!catalogAvailable) {
    warnings.push(
      'The scholarship catalog is temporarily unavailable.'
    )
  }

  if (!liveAvailable) {
    warnings.push(
      getLiveSearchWarning(liveResponse.reason)
    )
  }

  if (liveResources.length > 0) {
    warnings.push(
      'Live resources require independent verification of funding, eligibility and application dates.'
    )
  }

  let sourceMode = 'hybrid'

  if (!liveAvailable) {
    sourceMode = 'catalog'
  } else if (!catalogAvailable) {
    sourceMode = 'live'
  }

  return {
    success: true,

    message: 'Scholarship discovery completed successfully.',

    source_mode: sourceMode,

    query: liveData?.query || '',

    cached: Boolean(liveData?.cached),

    results: mergedResults,

    total: mergedResults.length,

    catalog_results: catalogMatches,

    live_results: liveResources,

    catalog_total: catalogMatches.length,

    live_total: liveResources.length,

    catalog_available: catalogAvailable,

    live_available: liveAvailable,

    live_search_attempted: true,

    partial:
      !catalogAvailable ||
      !liveAvailable,

    warnings,
  }
}

// UNIVERSITY APPLICATIONS

// Validate university ID
function validateUniversityId(universityId) {
  const id = String(universityId ?? '').trim()

  if (!id || id.length > 100) {
    throw new Error('Valid university ID is required.')
  }

  return id
}

// Retrieve the student's saved universities and applications
export function getApplications(signal) {
  return apiRequest('applications.php', {
    method: 'GET',
    signal,
    cache: 'no-store',
  })
}

// Save a university to the student's shortlist
export function saveUniversity(universityId) {
  const id = validateUniversityId(universityId)

  return apiRequest('applications.php', {
    method: 'POST',
    body: JSON.stringify({
      university_id: id,
    }),
  })
}

// Update university application status or personal notes
export function updateApplication(universityId, updates) {
  const id = validateUniversityId(universityId)

  return apiRequest('applications.php', {
    method: 'PUT',
    body: JSON.stringify({
      ...updates,
      university_id: id,
    }),
  })
}

// Remove a university from the student's shortlist
export function deleteApplication(universityId) {
  const id = validateUniversityId(universityId)

  return apiRequest('applications.php', {
    method: 'DELETE',
    body: JSON.stringify({
      university_id: id,
    }),
  })
}

// SAVED SCHOLARSHIPS

// Validate scholarship ID
function validateScholarshipId(scholarshipId) {
  const id = String(scholarshipId ?? '').trim()

  if (!/^scholarship-[a-f0-9]{20}$/.test(id)) {
    throw new Error('Valid scholarship ID is required.')
  }

  return id
}

// Retrieve the student's saved scholarships
export function getSavedScholarships(signal) {
  return apiRequest('saved_scholarships.php', {
    method: 'GET',
    signal,
    cache: 'no-store',
  })
}

// Save a scholarship to the student's account
export function saveScholarship(scholarship) {
  if (
    !scholarship ||
    typeof scholarship.title !== 'string' ||
    !scholarship.title.trim() ||
    typeof scholarship.url !== 'string' ||
    !scholarship.url.trim()
  ) {
    throw new Error('Valid scholarship information is required.')
  }

  const id = validateScholarshipId(scholarship.id)

  return apiRequest('saved_scholarships.php', {
    method: 'POST',
    body: JSON.stringify({
      scholarship_id: id,
      scholarship_data: {
        ...scholarship,
        id,
      },
    }),
  })
}

// Update scholarship application status or personal notes
export function updateSavedScholarship(scholarshipId, updates) {
  const id = validateScholarshipId(scholarshipId)

  return apiRequest('saved_scholarships.php', {
    method: 'PUT',
    body: JSON.stringify({
      ...updates,
      scholarship_id: id,
    }),
  })
}

// Remove a scholarship from the student's account
export function deleteSavedScholarship(scholarshipId) {
  const id = validateScholarshipId(scholarshipId)

  return apiRequest('saved_scholarships.php', {
    method: 'DELETE',
    body: JSON.stringify({
      scholarship_id: id,
    }),
  })
}
// ROADMAP

// Retrieve roadmap tasks and progress
export function getRoadmap(signal) {
  return apiRequest('roadmap.php', {
    method: 'GET',
    signal,
    cache: 'no-store',
  })
}

// Update roadmap task completion
export function updateRoadmapTask(taskKey, isCompleted) {
  const key = String(taskKey ?? '').trim()

  if (!key) {
    throw new Error('Valid roadmap task is required.')
  }

  if (typeof isCompleted !== 'boolean') {
    throw new Error('Invalid completion status.')
  }

  return apiRequest('roadmap.php', {
    method: 'PUT',
    body: JSON.stringify({
      task_key: key,
      is_completed: isCompleted,
    }),
  })
}