
const allFields = [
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
]

const image = (fileName) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=900`

// University photographs saved in the public folder
const localImages = {
  tum: '/universities/tum.jpeg',
  heidelberg: '/universities/heidelberg.jpg',
  melbourne: '/universities/melbourne.jpg',
  stanford: '/universities/stanford.jpeg',
  mit: '/universities/mit.png',
  cambridge: '/universities/cambridge.jpeg',
  imperial: '/universities/icl.jpeg',
  uppsala: '/universities/uppsala.jpeg',
  amsterdam: '/universities/amsterdam.jpeg',
}

const university = (
  id,
  name,
  city,
  country,
  type,
  photo,
  website,
  fields = allFields
) => ({
  id,
  name,
  city,
  country,
  type,
  degrees: ["Bachelor's", "Master's", 'PhD'],
  fields,
  description: `Explore academic programs, research opportunities, and study options at ${name} in ${country}.`,
  image: localImages[id] || image(photo),
  imageCredit: localImages[id]
    ? 'Campus photograph stored locally'
    : 'Wikimedia Commons',
  imageSource: localImages[id]
    ? ''
    : `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(photo)}`,
  website,
  admissionWebsite: website,
})

export const universities = [
  // CANADA

  university(
    'toronto',
    'University of Toronto',
    'Toronto',
    'Canada',
    'Public research university',
    'University College in Toronto.jpg',
    'https://www.utoronto.ca/'
  ),

  university(
    'ubc',
    'University of British Columbia',
    'Vancouver',
    'Canada',
    'Public research university',
    'Irving K Barber Learning Centre UBC.jpg',
    'https://www.ubc.ca/'
  ),

  university(
    'mcgill',
    'McGill University',
    'Montreal',
    'Canada',
    'Public research university',
    'Mcgill University Arts Building.jpg',
    'https://www.mcgill.ca/'
  ),

  // GERMANY

  university(
    'tum',
    'Technical University of Munich',
    'Munich',
    'Germany',
    'Public research university',
    'TU München Hauptgebäude.jpg',
    'https://www.tum.de/en',
    [
      'Computer Science & IT',
      'Engineering & Technology',
      'Business & Management',
      'Natural Sciences',
      'Medicine & Health',
      'Architecture & Design',
    ]
  ),

  university(
    'heidelberg',
    'Heidelberg University',
    'Heidelberg',
    'Germany',
    'Public research university',
    'Heidelberg University Old University.jpg',
    'https://www.uni-heidelberg.de/en'
  ),

  university(
    'rwth',
    'RWTH Aachen University',
    'Aachen',
    'Germany',
    'Public research university',
    'RWTH Aachen Hauptgebäude.jpg',
    'https://www.rwth-aachen.de/'
  ),

  // JAPAN

  university(
    'tokyo',
    'University of Tokyo',
    'Tokyo',
    'Japan',
    'National research university',
    'Yasuda Auditorium - Tokyo University.jpg',
    'https://www.u-tokyo.ac.jp/en/'
  ),

  university(
    'kyoto',
    'Kyoto University',
    'Kyoto',
    'Japan',
    'National research university',
    'Kyoto University Clock Tower.jpg',
    'https://www.kyoto-u.ac.jp/en'
  ),

  university(
    'osaka',
    'Osaka University',
    'Osaka',
    'Japan',
    'National research university',
    'Osaka University Toyonaka Campus.jpg',
    'https://www.osaka-u.ac.jp/en'
  ),

  // AUSTRALIA

  university(
    'melbourne',
    'University of Melbourne',
    'Melbourne',
    'Australia',
    'Public research university',
    'University of Melbourne Old Quad.jpg',
    'https://www.unimelb.edu.au/'
  ),

  university(
    'sydney',
    'University of Sydney',
    'Sydney',
    'Australia',
    'Public research university',
    'University of Sydney Quadrangle.jpg',
    'https://www.sydney.edu.au/'
  ),

  // UNITED STATES

  university(
    'harvard',
    'Harvard University',
    'Cambridge, Massachusetts',
    'United States',
    'Private research university',
    'Harvard University.jpg',
    'https://www.harvard.edu/'
  ),

  university(
    'stanford',
    'Stanford University',
    'Stanford, California',
    'United States',
    'Private research university',
    'Stanford University Main Quad.jpg',
    'https://www.stanford.edu/'
  ),

  university(
    'mit',
    'Massachusetts Institute of Technology',
    'Cambridge, Massachusetts',
    'United States',
    'Private research university',
    'MIT Great Dome.jpg',
    'https://www.mit.edu/',
    [
      'Computer Science & IT',
      'Engineering & Technology',
      'Business & Management',
      'Natural Sciences',
      'Social Sciences',
      'Architecture & Design',
    ]
  ),

  // UNITED KINGDOM

  university(
    'oxford',
    'University of Oxford',
    'Oxford',
    'United Kingdom',
    'Public research university',
    'Radcliffe Camera Oxford.jpg',
    'https://www.ox.ac.uk/'
  ),

  university(
    'cambridge',
    'University of Cambridge',
    'Cambridge',
    'United Kingdom',
    'Public research university',
    'Kings College Chapel Cambridge.jpg',
    'https://www.cam.ac.uk/'
  ),

  university(
    'imperial',
    'Imperial College London',
    'London',
    'United Kingdom',
    'Public research university',
    'Imperial College London Queen’s Tower.jpg',
    'https://www.imperial.ac.uk/',
    [
      'Computer Science & IT',
      'Engineering & Technology',
      'Business & Management',
      'Natural Sciences',
      'Medicine & Health',
    ]
  ),

  // SWEDEN

  university(
    'lund',
    'Lund University',
    'Lund',
    'Sweden',
    'Public research university',
    'Lund University Main Building.jpg',
    'https://www.lunduniversity.lu.se/'
  ),

  university(
    'uppsala',
    'Uppsala University',
    'Uppsala',
    'Sweden',
    'Public research university',
    'Uppsala University Main Building.jpg',
    'https://www.uu.se/en'
  ),

  // NETHERLANDS

  university(
    'amsterdam',
    'University of Amsterdam',
    'Amsterdam',
    'Netherlands',
    'Public research university',
    'University of Amsterdam Oudemanhuispoort.jpg',
    'https://www.uva.nl/en'
  ),
]

export const universityCountries = [
  'All Countries',
  ...new Set(universities.map((uni) => uni.country)),
]

export const universityDegrees = [
  'All Degrees',
  "Bachelor's",
  "Master's",
  'PhD',
]

export const universityFields = [
  'All Fields',
  ...allFields,
]
