# ScholarPath

### Research Journey & Scholarships and Study Abroad

ScholarPath is a web-based academic planning platform designed
to help students explore research opportunities, discover
scholarships, and plan their higher education journey.

The platform supports students from different academic
disciplines through two integrated modules: Research Journey
and Scholarships & Study Abroad.

## Key Features

### Research Journey

- Academic discipline and research topic exploration
- Research paper discovery and recommendations
- Integrated research paper reader
- Personal research library
- Reading progress tracking
- Research collections and personal notes

### Scholarships & Study Abroad

- University exploration
- Scholarship discovery and recommendations
- Profile-based scholarship matching
- Scholarship eligibility information
- Funding and estimated cost calculator
- Saved scholarships
- University and scholarship application tracking

### Academic Roadmap

- Activity-based milestone tracking
- Automatic progress updates based on user activities
- Separate research and study abroad progress
- Overall academic journey visualization

### User Management

- User registration and login
- Student onboarding
- Personalized student profile
- Academic dashboard
- Session-based authentication

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development and build environment |
| JavaScript | Application logic |
| HTML5 | Web structure |
| CSS3 | Styling and user interface |
| PHP | Backend development |
| MySQL | Database management |
| PDO | Database connectivity |
| REST API | Frontend and backend communication |
| XAMPP | Local server environment |
| PDF.js | Research paper viewing |
| Git and GitHub | Version control and source management |

## System Architecture

The application follows a client-server architecture.

React Frontend → PHP API → MySQL Database

The frontend communicates with PHP API endpoints to perform
database operations and retrieve user-specific information.

## Database Structure

The ScholarPath database consists of seven tables:

- users
- student_profiles
- saved_papers
- scholarship_catalog
- saved_scholarships
- university_applications
- roadmap_tasks

The provided SQL file contains the database structure and
scholarship catalog data without private student records.

## Project Structure

```text
scholarpath/
├── database/
│   └── scholarpath_db.sql
├── scholarpath-api/
│   ├── api/
│   └── config/
│       ├── cors.php
│       └── database.example.php
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── features/
│   ├── pages/
│   ├── services/
│   └── styles/
├── .gitignore
├── index.html
├── package.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- XAMPP
- PHP
- MySQL
- Git

### 1. Install Frontend Dependencies

Open the project folder in a terminal and run:

```bash
npm install
```

### 2. Configure the Backend

Copy the scholarpath-api folder into the htdocs directory
of your XAMPP installation.

Inside scholarpath-api/config, copy database.example.php
and rename the copy to database.php.

Update the database credentials according to your local
MySQL configuration.

### 3. Configure the Database

Start Apache and MySQL from the XAMPP Control Panel.

Open phpMyAdmin:

http://localhost/phpmyadmin

Import the database/scholarpath_db.sql file.

### 4. Run the Application

From the main project directory, run:

```bash
npm run dev
```

Open the application at:

http://localhost:5173

On Windows PowerShell, if npm scripts are restricted, use:

```powershell
npm.cmd run dev
```

## Production Build

To generate the frontend production build, run:

```bash
npm run build
```

The generated build files will be available in the dist folder.

## Security and Privacy

- Session-based user authentication
- PDO prepared statements for database operations
- User-specific data management
- Database credentials excluded from version control
- Private student records excluded from the database export

## Project Objectives

- Simplify academic research exploration.
- Improve access to scholarship information.
- Support structured higher education planning.
- Help students monitor their academic progress.
- Integrate research and study abroad planning within
  a single platform.

## Developer

**Bintee Deb**

Department of Computer Science and Engineering  
Metropolitan University, Bangladesh

## Project Information

- Project Name: ScholarPath
- Project Type: Full-Stack Web Application
- Course: Web + Project
- Development Type: Individual Academic Project

## Project Status

Developed as an academic semester project.
The application is configured to run in a local development
environment using React, PHP, and MySQL.