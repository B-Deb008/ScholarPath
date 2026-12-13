
export const researchFields = {
  'Engineering & Technology': [
    'Computer Science',
    'Artificial Intelligence',
    'Cybersecurity',
    'Human-Computer Interaction',
    'Software Engineering',
    'Robotics and Automation',
    'Civil Engineering',
    'Renewable Energy',
  ],

  'Medicine & Health': [
    'Public Health',
    'Clinical Medicine',
    'Biomedical Science',
    'Neuroscience',
    'Pharmacy and Pharmacology',
    'Nutrition and Dietetics',
    'Nursing and Healthcare',
    'Mental Health Research',
  ],

  'Natural Sciences': [
    'Physics',
    'Chemistry',
    'Biology',
    'Mathematics',
    'Environmental Science',
    'Climate Science',
    'Astronomy and Astrophysics',
    'Genetics and Biotechnology',
  ],

  'Business & Economics': [
    'Finance and Banking',
    'Marketing and Consumer Behaviour',
    'Management and Leadership',
    'Entrepreneurship',
    'Development Economics',
    'Accounting and Auditing',
    'International Business',
    'Business Analytics',
  ],

  'Social Sciences': [
    'Psychology',
    'Sociology',
    'Political Science',
    'International Relations',
    'Anthropology',
    'Social Work',
    'Human Geography',
    'Development Studies',
  ],

  'Arts & Humanities': [
    'Literature and Cultural Studies',
    'History and Archaeology',
    'Linguistics',
    'Philosophy and Ethics',
    'Fine Arts',
    'Religious Studies',
    'Music and Performing Arts',
    'Heritage and Museum Studies',
  ],

  'Law & Public Policy': [
    'Constitutional Law',
    'International Law',
    'Human Rights',
    'Criminal Justice',
    'Environmental Law',
    'Public Administration',
    'Governance and Policy',
    'Technology and Cyber Law',
  ],

  'Agriculture & Food Sciences': [
    'Agricultural Science',
    'Food Science and Technology',
    'Plant Science',
    'Animal Science',
    'Soil Science',
    'Sustainable Agriculture',
    'Fisheries and Aquaculture',
    'Agricultural Economics',
  ],

  'Architecture & Design': [
    'Architecture',
    'Urban Planning',
    'Landscape Architecture',
    'Interior Design',
    'Industrial Design',
    'Graphic Design',
    'Sustainable Design',
    'Interaction Design',
  ],

  'Education & Learning': [
    'Educational Psychology',
    'Curriculum Development',
    'Educational Technology',
    'Higher Education',
    'Inclusive Education',
    'Early Childhood Education',
    'Language Education',
    'Education Policy',
  ],

  'Media & Communication': [
    'Journalism',
    'Digital Media',
    'Mass Communication',
    'Film and Cinema Studies',
    'Advertising',
    'Public Relations',
    'Social Media Research',
    'Visual Communication',
  ],

  'Interdisciplinary Studies': [
    'Data Science',
    'Bioinformatics',
    'Cognitive Science',
    'Digital Humanities',
    'Sustainability Studies',
    'Science and Technology Studies',
    'Computational Social Science',
    'Health Informatics',
  ],
}

export const disciplineList = Object.keys(researchFields)

export const allResearchTopics = Object.entries(researchFields)
  .flatMap(([discipline, topics]) =>
    topics.map((topic) => ({
      discipline,
      name: topic,
      id: `${discipline}-${topic}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, ''),
    }))
  )
