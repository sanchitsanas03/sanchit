/* =====================================================================
   ALL PORTFOLIO CONTENT LIVES HERE (and only here).
   The website, the resume PDF and SANCHIT AI all read from this file.
   Edit it by hand, or open admin.html and download a new copy.
   Leave a value as "" if you do not have it yet. Never guess.
   After editing, run `node build.js` to refresh the SEO copy of index.html.
   ===================================================================== */
(typeof window !== "undefined" ? window : globalThis).PORTFOLIO = {
  "site": {
    "title": "SANCHIT SANAS – PERSONAL PORTFOLIO",
    "description": "Personal portfolio of Sanchit Santosh Sanas, a First Year BSc Data Science student in Turbhe, Navi Mumbai, interested in AI, Data Science and Machine Learning.",
    "url": "",
    "showPlaceholders": true
  },
  "profile": {
    "fullName": "Sanchit Santosh Sanas",
    "firstName": "Sanchit",
    "displayName": "Sanchit Sanas",
    "headline": "Aspiring AI & Data Science Professional",
    "intro": "First Year BSc Data Science student from Navi Mumbai, learning Python, SQL and Artificial Intelligence by building projects.",
    "location": "Turbhe, Navi Mumbai, Maharashtra, India",
    "photo": "",
    "rotatingWords": ["Artificial Intelligence", "Data Science", "Machine Learning", "Technology"],
    "about": [
      "I am a passionate and ambitious BSc Data Science student who is interested in Artificial Intelligence, technology, programming and innovation.",
      "I am currently developing my technical knowledge and programming skills. I enjoy learning new technologies, building projects and improving my knowledge.",
      "My long-term goal is to become an AI professional and build innovative technology solutions."
    ],
    "interests": ["Artificial Intelligence", "Data Science", "Machine Learning", "Technology"],
    "careerGoal": "Become a successful AI and Data Science professional and achieve a high-paying career."
  },
  "education": {
    "course": "BSc Data Science",
    "year": "First Year",
    "academicYear": "2026–2027",
    "institution": ""
  },
  "contact": {
    "email": "",
    "phone": "",
    "formEndpoint": ""
  },
  "socials": [
    { "label": "Instagram", "handle": "@sanchit.offroute", "url": "https://www.instagram.com/sanchit.offroute/" },
    { "label": "GitHub", "handle": "", "url": "" },
    { "label": "LinkedIn", "handle": "", "url": "" }
  ],
  "skills": [
    { "name": "Python Programming", "level": "Beginner", "group": "Programming", "keywords": ["python"] },
    { "name": "Basic Programming Concepts", "level": "", "group": "Programming", "keywords": ["programming concepts", "basic programming", "coding"] },
    { "name": "SQL and MySQL", "level": "Learning", "group": "Data", "keywords": ["sql", "mysql", "database", "dbms"] },
    { "name": "Data Science Fundamentals", "level": "", "group": "Data", "keywords": ["data science"] },
    { "name": "Artificial Intelligence", "level": "Learning", "group": "AI", "keywords": ["ai", "artificial intelligence"] },
    { "name": "Computer Knowledge", "level": "", "group": "Computing", "keywords": ["computer knowledge", "computers"] },
    { "name": "Microsoft Office and Computer Operations", "level": "", "group": "Computing", "keywords": ["microsoft office", "ms office", "office", "computer operations"] }
  ],
  "projects": [
    {
      "title": "Gym Membership Management System",
      "type": "DBMS college project",
      "status": "College project",
      "category": "Database",
      "summary": "A DBMS college project covering an ER diagram and database concepts for managing gym memberships.",
      "tags": ["DBMS", "ER Diagram", "Database Concepts"],
      "keywords": ["gym", "membership"],
      "entities": ["Member", "Membership Plan", "Payment"],
      "diagram": "",
      "link": ""
    },
    {
      "title": "Theatre Management System",
      "type": "Database design",
      "status": "Design project",
      "category": "Database",
      "summary": "Database design and ER diagram for a theatre management system.",
      "tags": ["Database Design", "ER Diagram"],
      "keywords": ["theatre", "theater", "cinema"],
      "entities": ["Show", "Ticket", "Customer"],
      "diagram": "",
      "link": ""
    },
    {
      "title": "Student Marks Analyzer",
      "type": "Personal learning project",
      "status": "Learning project",
      "category": "Learning",
      "summary": "A personal learning project built around analyzing student marks.",
      "tags": ["Personal Project", "Learning"],
      "keywords": ["marks analyzer", "marks analyser", "student marks", "analyzer", "analyser"],
      "entities": [],
      "diagram": "",
      "link": ""
    },
    {
      "title": "Future Prediction Project",
      "type": "AI / Data Science learning project",
      "status": "Planned",
      "category": "Planned",
      "summary": "A planned AI and Data Science learning project. Work on it has not been completed.",
      "tags": ["AI", "Data Science", "Planned"],
      "keywords": ["future prediction", "prediction"],
      "entities": [],
      "diagram": "",
      "link": ""
    }
  ],
  "timeline": [
    { "period": "2026–2027", "title": "First Year, BSc Data Science", "text": "Studying Data Science and building a technical foundation.", "state": "Current" },
    { "period": "Now", "title": "Learning and building", "text": "Developing Python, SQL/MySQL and AI knowledge through learning and project work.", "state": "Current" },
    { "period": "Next", "title": "Future Prediction Project", "text": "A planned AI and Data Science learning project.", "state": "Planned" },
    { "period": "Long term", "title": "AI & Data Science professional", "text": "Build innovative technology solutions and grow a successful, high-paying career.", "state": "Goal" }
  ],
  "certificates": [],
  "experience": [],
  "resume": {
    "file": ""
  },
  "assistant": {
    "name": "SANCHIT AI",
    "apiEndpoint": "",
    "suggestions": ["Who is Sanchit?", "What are his skills?", "Show his projects", "What is his career goal?", "Instagram?"]
  }
};
if (typeof module !== "undefined") module.exports = globalThis.PORTFOLIO;
