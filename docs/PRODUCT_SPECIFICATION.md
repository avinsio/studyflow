# Project: StudyFlow — Personal Learning Platform

## Role and objective

Act as a senior full-stack software engineer, software architect, UI/UX designer, security engineer and product engineer.

Build a complete, production-quality personal learning management platform called **StudyFlow**.

I am a self-taught student studying Machine Learning, Deep Learning, Data Science, Mathematics, Statistics, Python, SQL and software engineering.

My biggest problem is that educational resources are scattered across YouTube, GitHub, documentation websites, Jupyter Notebooks, PDFs and online courses. Managing these resources and tracking my progress becomes difficult.

GitHub repositories are particularly difficult to learn from because their content is distributed across folders, Markdown files, notebooks, source code and external links.

I want a centralized platform that transforms these resources into structured, easy-to-follow courses and provides the learning experience of modern educational platforms such as Coursera, while maintaining its own original visual identity.

The application must be functional, secure, responsive, maintainable and deployable for personal use entirely within free-tier limits.

## 1. Technology stack

Use the following technologies:

- React and TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Lucide React icons
- React Router
- Supabase Authentication
- Supabase PostgreSQL database
- IndexedDB using Dexie.js for local caching
- Cloudflare Workers for backend APIs and deployment
- YouTube Data API v3
- YouTube IFrame Player API
- GitHub REST API
- Recharts for analytics
- KaTeX for mathematical equations
- A secure Markdown and Jupyter Notebook renderer
- Vitest for unit and integration testing
- Playwright for end-to-end testing

Use current stable and mutually compatible dependencies.

Avoid unnecessary dependencies, microservices, complex infrastructure and overengineering.

Do not require paid APIs, paid AI models, paid hosting or paid database services.

## 2. Authentication and user accounts

Implement a secure and professionally designed authentication system using Supabase Auth.

Support:

- Google OAuth login
- GitHub OAuth login
- Email and password registration
- Email verification
- Password reset
- Persistent login sessions
- Secure logout
- Protected application routes
- User profiles
- Account settings
- Account deletion

Include an optional personal-only access mode that allows only approved accounts to access the application.

Each user's learning resources, progress, notes and other data must be private and isolated from other users.

Do not implement authentication or password storage from scratch.

## 3. Dashboard

Create a modern learning dashboard that allows me to immediately resume my studies.

Display:

- My active courses
- Recently accessed lessons
- Continue learning section
- Completed courses
- Total learning time
- Daily and weekly study activity
- Course progress bars
- Current study streak
- Recently added resources
- Favorite courses
- Learning goals

Provide filtering and organization by subject, category, progress and recently accessed courses.

Allow users to create custom categories such as Machine Learning, Deep Learning, Python, Statistics, Mathematics, SQL, MLOps and System Design.

## 4. Universal course builder

The core feature of StudyFlow is the ability to create structured courses from multiple educational resources.

Support the following hierarchy:

Learning Path → Courses → Modules → Lessons → Resources

A lesson can contain:

- Video
- Reading material
- Jupyter Notebook
- Source code
- PDF
- Documentation
- Assignment
- Exercise
- Project
- External link

Allow users to:

- Create courses manually.
- Import courses automatically.
- Create and rename modules.
- Add, edit, delete and reorder lessons.
- Drag and drop learning resources.
- Combine resources from different platforms.
- Create custom learning paths.
- Set course descriptions and learning objectives.

For example, I should be able to create a Machine Learning course containing YouTube lectures, GitHub notebooks, mathematical documentation and practical assignments within the same structured course.

## 5. YouTube playlist importer

Allow the user to paste any accessible YouTube playlist URL.

Use the official YouTube Data API to retrieve:

- Playlist title
- Playlist description
- Playlist thumbnail
- Channel name
- Video titles
- Video IDs
- Video thumbnails
- Video durations
- Video descriptions
- Original playlist order
- Total course duration

Automatically convert the playlist into a structured course.

Preserve the author's original video order.

Where meaningful organizational information exists, suggest modules based on chapter names, video titles or numbered sequences. Otherwise, retain a simple ordered curriculum.

Handle:

- API pagination
- Large playlists
- Invalid URLs
- Unavailable videos
- Deleted videos
- Private videos
- Duplicate imports
- API quota limits
- Network failures

Provide a manual import option when API access is unavailable.

## 6. Long YouTube video-to-course converter

This is an essential feature.

When I provide a long educational YouTube video, allow me to convert it into multiple smaller, manageable lessons.

For example, a six-hour Python course should be convertible into twelve 30-minute lessons.

Support three splitting methods:

### Chapter-based splitting

Extract available chapter timestamps from video descriptions and other supported metadata.

Use existing chapter titles and timestamps to create individual lessons.

### Duration-based splitting

Allow the user to select a preferred lesson duration:

- 5 minutes
- 10 minutes
- 15 minutes
- 20 minutes
- 30 minutes
- 45 minutes
- 60 minutes
- Custom duration

Handle the final segment correctly if its duration is shorter than the selected interval.

### Manual splitting

Allow users to define their own lesson titles, start timestamps and end timestamps.

Provide a preview of the generated curriculum before saving it.

Each lesson must have:

- Unique lesson ID
- Lesson title
- Source video ID
- Start timestamp
- End timestamp
- Individual lesson duration
- Completion status
- Watch progress
- Notes
- Bookmark timestamps
- Individual application lesson URL
- Shareable YouTube timestamp link

Use the YouTube embedded player to play only the selected segment.

Automatically pause or move to the next lesson when the segment ends, according to user preferences.

Allow lessons to be merged, split, renamed, edited, reordered or deleted.

Do not download, convert, edit or re-upload the original YouTube video.

Create virtual playlists using timestamp-based segments.

If chapter information is unavailable, fall back to duration-based or manual splitting.

Do not invent topic-specific lesson titles without supporting metadata.

## 7. GitHub repository-to-course engine

This is another core feature of StudyFlow.

Allow me to paste a public GitHub repository URL and transform its educational content into a structured learning course.

Use the official GitHub REST API to retrieve:

- Repository name
- Description
- Default branch
- README content
- Repository directory structure
- Relevant files
- Documentation
- Notebook files
- Source code
- Educational links

Support repository URLs, branch URLs, folder URLs and individual file URLs.

### Curriculum generation

Analyze the repository using:

- README navigation
- Existing syllabus
- Numbered folders
- Module directories
- Markdown headings
- Documentation indexes
- Jupyter Notebooks
- Educational source code
- Homework files
- Assignments
- Linked video lectures

Prioritize the repository author's intended learning order.

When no explicit learning order exists, generate an editable suggested curriculum using deterministic rules.

Convert relevant folders into modules and educational files into lessons where appropriate.

Do not automatically treat every repository file as a lesson.

Exclude irrelevant files by default, including:

- Package lock files
- Dependency folders
- Cache directories
- Generated artifacts
- Build directories
- Git metadata
- Large binary files
- Unnecessary configuration files

Allow users to manually include excluded files when relevant.

### GitHub learning interface

Display the imported repository as a structured course instead of a traditional file explorer.

Provide:

- Course overview
- Module-based navigation
- Individual lessons
- Reading progress
- Notebook viewer
- Code viewer
- Exercise tracking
- Assignment tracking
- Personal notes
- Original GitHub source links

Detect YouTube links in educational content and allow users to embed those videos into the course.

Maintain appropriate attribution, original source links and applicable repository licensing requirements.

Support refreshing imported repository content while preserving existing user notes and completion progress.

## 8. Jupyter Notebook learning experience

Since I prefer learning through Jupyter Notebooks, provide excellent support for `.ipynb` files.

Render:

- Markdown cells
- Code cells
- Saved text outputs
- Tables
- Stored charts and images
- Mathematical expressions
- Syntax-highlighted code

Support:

- Copying code cells
- Downloading notebooks
- Opening supported public notebooks in Google Colab
- Marking notebooks as completed
- Writing personal notes
- Bookmarking important cells
- Navigating between notebooks

Clearly distinguish saved notebook outputs from newly executed results.

Do not automatically execute code imported from GitHub or other external sources.

Notebook execution is not required in the initial version.

## 9. Reading and documentation interface

Provide a clean, distraction-free reading interface for educational material.

Support:

- Markdown
- Mathematical equations
- Tables
- Images
- Code blocks
- Syntax highlighting
- Internal document links
- Table of contents
- Heading navigation
- PDF documents
- External documentation links

Resolve relative paths and images correctly when rendering GitHub content.

Allow users to add documentation from sources such as NumPy, pandas, scikit-learn, PyTorch and other learning websites.

When external sites cannot be embedded or fetched because of technical or access restrictions, provide an organized external reading link with manual progress tracking.

Do not bypass paywalls, scrape private content or violate provider terms.

## 10. Course learning workspace

Create a professional course player and learning workspace inspired by established educational platforms, but with an original design.

The learning workspace should contain:

- Main content area
- Collapsible course sidebar
- Module and lesson navigation
- Course progress bar
- Previous and next lesson buttons
- Mark as completed button
- Resume learning functionality
- Personal notes panel
- Bookmark controls
- Full-screen mode
- Distraction-free mode

Depending on the lesson type, the main content area should display the video player, notebook, reading material, code file, PDF or external resource information.

Allow users to move through an entire course sequentially without frequently switching between external websites.

## 11. Progress tracking

Implement a reliable progress tracking system.

Track progress at the following levels:

- Individual video segment
- Individual lesson
- Module
- Course
- Learning path

Store:

- Last playback position
- Watched video ranges
- Watched duration
- Completion percentage
- Completion status
- Last accessed date
- Completion date
- Reading progress
- Study session duration

Support three lesson states:

- Not started
- In progress
- Completed

Automatically save progress throughout video playback.

Allow manual completion for readings, notebooks, external courses, exercises and other non-video resources.

Use duration-weighted progress for video-only courses. For mixed-content courses, use a clearly defined lesson-based or configurable weighting system.

Do not count skipped video portions as watched.

Do not inflate completion progress through repeatedly watching the same segment.

Track repeated viewing separately as study activity when appropriate.

Allow users to reset progress for individual lessons or complete courses.

## 12. Personal notes and bookmarks

Implement an integrated note-taking system.

Support:

- Markdown notes
- Mathematical equations
- Syntax-highlighted code blocks
- Lesson-specific notes
- Course-specific notes
- Timestamp-based video bookmarks
- Notebook cell bookmarks
- Note search
- Tags
- Editing and deleting notes
- Exporting notes as Markdown

Allow me to click a timestamp bookmark and return directly to the corresponding video position.

Automatically save notes with appropriate synchronization feedback.

## 13. Exercises and revision

Allow courses to contain:

- Exercises
- Assignments
- Homework
- Practice questions
- Projects
- Revision checklists
- Manually created flashcards

Track completion independently from video watching.

Provide a revision section containing bookmarked lessons, important notes, unfinished exercises and custom flashcards.

Do not require AI to generate study materials.

AI-assisted explanations, quiz generation and personalized tutoring can be optional future features.

## 14. Learning analytics

Build a learning analytics page displaying:

- Daily study duration
- Weekly study duration
- Monthly study duration
- Study streak
- Lessons completed over time
- Courses completed
- Time spent by subject
- Course completion percentages
- Active and inactive learning days
- Weekly learning goal progress

Use readable charts and accurate calculations based on recorded study sessions.

Avoid tracking inactive browser time as study time.

## 15. Search and resource management

Implement global search across:

- Courses
- Modules
- Lessons
- Resources
- Notes
- Bookmarks
- Tags

Support filtering, sorting, favorites, archiving and custom collections.

Allow users to save resources for later without immediately converting them into a course.

Detect potential duplicate resources and ask before importing duplicates.

## 16. Database and persistent cloud storage

Use Supabase PostgreSQL as the primary cloud database.

Design a normalized, maintainable database schema covering:

- Profiles
- Learning paths
- Courses
- Modules
- Lessons
- Resources
- Imported repositories
- Video segments
- Learning progress
- Study sessions
- Notes
- Bookmarks
- Exercises
- Flashcards
- Categories
- Tags
- User preferences

Use appropriate primary keys, foreign keys, constraints, indexes and timestamps.

Associate all private data with the authenticated user's identity.

Implement database migrations and document the schema.

Do not store actual YouTube video files in the database or cloud storage.

Store only necessary metadata, source references, personal learning data and permitted content.

## 17. Cross-device synchronization and offline support

I should be able to start learning on my laptop and continue from my phone without losing progress.

Synchronize:

- Courses
- Learning progress
- Playback positions
- Notes
- Bookmarks
- Study history
- User preferences

Use IndexedDB as a local cache for permitted content and pending changes.

Support:

- Offline viewing of previously cached supported content
- Offline editing of notes and progress
- Automatic synchronization after reconnecting
- Conflict resolution
- Clear synchronization indicators
- Failed synchronization recovery

Do not claim that YouTube videos can be played offline.

Ensure cached data is isolated by user and appropriately cleared or protected when logging out.

## 18. Security and privacy

Treat security as a core engineering requirement.

Implement:

- Row Level Security on every user-owned database table.
- Strict cross-user data isolation.
- Server-side authorization checks where required.
- Secure authentication and session management.
- Input validation.
- Content sanitization.
- Protection against cross-site scripting.
- Protection against API abuse.
- Appropriate rate limiting.
- Restricted OAuth redirect URLs.
- Server-side storage of sensitive credentials.

Never expose privileged Supabase credentials, YouTube API secrets or private access tokens in the frontend.

Prevent arbitrary backend URL fetching and access to unauthorized sources.

Treat all imported GitHub and external content as untrusted.

Do not execute imported scripts, notebook code or embedded arbitrary HTML.

Do not send private user notes or learning data to external AI services without explicit consent.

Test security policies using multiple user accounts and unauthorized requests.

## 19. Backup and data portability

Implement:

- Full account data export as JSON
- JSON backup restoration
- Markdown notes export
- Course progress export as CSV
- Individual course export
- Account deletion
- Permanent personal data deletion

Validate backup files before importing them.

Preserve data integrity and avoid creating duplicate records during restoration.

Do not depend exclusively on cloud-provider backups.

The user must be able to independently preserve and recover their study data.

## 20. UI and UX design

Design an original, premium-looking educational productivity application.

The interface should be:

- Modern
- Minimal
- Professional
- Responsive
- Accessible
- Distraction-free
- Consistent
- Fast

Include:

- Light and dark themes
- Collapsible navigation sidebar
- Clear course cards
- Meaningful progress indicators
- Desktop and mobile layouts
- Keyboard navigation
- Accessible forms
- Loading skeletons
- Empty states
- Error states
- Notifications and feedback
- Confirmation dialogs for destructive actions

Main navigation:

- Dashboard
- My Learning
- Learning Paths
- Resource Library
- Notes
- Revision
- Analytics
- Settings

Use a structured course experience similar in functionality to established educational platforms, but do not copy their proprietary interfaces, branding or assets.

Avoid excessive animations, gradients, decorative elements and unnecessary complexity.

Prioritize an excellent learning experience.

## 21. Performance and API management

Implement:

- Lazy loading
- Pagination
- Efficient database queries
- Appropriate caching
- Request deduplication
- API batching where supported
- Debounced searches
- Video player lifecycle management
- Graceful network failure handling

Fetch large repository files only when needed.

Handle GitHub API rate limits and YouTube API quotas gracefully.

Follow the providers' current API, metadata storage, refresh and usage policies.

Provide manual fallbacks whenever external services are unavailable.

The application should remain useful even if an external API quota has been exhausted.

## 22. Free deployment requirements

The entire application must be deployable for personal usage within free-tier limits.

Use:

- Cloudflare Workers for hosting and backend APIs
- Supabase free plan for authentication and PostgreSQL
- YouTube Data API free quota
- GitHub REST API public repository access
- A free Cloudflare-provided website subdomain
- GitHub for source control

Avoid paid services and automatic billing upgrades.

Do not require the purchase of a custom domain.

Do not require paid AI APIs.

Before deployment, verify current free-tier quotas, provider restrictions and configuration requirements using official documentation.

Clearly document any free-tier limitations, including project inactivity, storage restrictions, API quotas and backup limitations.

## 23. Testing requirements

Write meaningful unit, integration and end-to-end tests for:

- Authentication
- Protected routes
- Cross-user data isolation
- YouTube URL parsing
- Playlist importing and pagination
- Video duration parsing
- Video segmentation
- Segment playback boundaries
- GitHub repository importing
- Curriculum generation
- Notebook rendering
- Markdown sanitization
- Progress calculation
- Data synchronization
- Offline changes
- Backup and restore
- Core learning workflows

Run:

- Linting
- Type checking
- Unit tests
- Integration tests
- End-to-end tests
- Production build

Resolve errors before declaring the application complete.

## 24. Engineering workflow

Before writing application code:

1. Analyze the entire product specification.
2. Identify technical constraints and provider limitations.
3. Design the application architecture.
4. Design the database schema.
5. Define the folder structure.
6. Create an implementation plan with milestones.
7. Establish acceptance criteria.

Then implement the application incrementally.

### Phase 1 — Core foundation

Implement authentication, database, dashboard, course management, YouTube importing, video splitting and progress tracking.

### Phase 2 — Universal learning platform

Implement GitHub repository importing, curriculum generation, notebook rendering, Markdown reading and mixed-resource courses.

### Phase 3 — Learning productivity

Implement notes, bookmarks, exercises, revision tools, analytics, offline support and cloud synchronization.

### Phase 4 — Production readiness

Implement security verification, automated testing, performance optimization, backup functionality and deployment configuration.

Do not stop after producing an architecture plan or UI prototype.

Continue implementation until the core application is complete, functional and ready for deployment.

If credentials or external account configuration are required, implement the integration, provide precise setup instructions and clearly identify what remains unverified.

## 25. Final deliverables

Provide:

- Complete working application source code
- Modular project structure
- Database schema and migrations
- Row Level Security policies
- Environment configuration example
- Git ignore configuration
- Cloudflare deployment configuration
- Automated tests
- Architecture documentation
- Detailed README
- Local development instructions
- Supabase setup instructions
- Google and GitHub OAuth setup instructions
- YouTube API setup instructions
- Free deployment instructions
- Backup and recovery instructions

Include development, testing, build and deployment commands.

Do not commit credentials, tokens, API keys or private environment files.

Do not use fake data or mock functionality in the final application unless clearly identified as an optional demo mode.

## Final acceptance criteria

The application is considered complete when I can:

1. Open my deployed website.
2. Create an account and securely log in.
3. Import a YouTube playlist as a course.
4. Convert a long YouTube video into smaller lessons.
5. Import a GitHub repository into a structured curriculum.
6. Read Markdown and Jupyter Notebooks inside the application.
7. Combine videos, notebooks, documentation and exercises into one course.
8. Track individual lesson and course progress.
9. Automatically save playback positions and notes.
10. Continue studying from another device using the same account.
11. Search and organize all my learning resources.
12. View my learning analytics.
13. Export and restore my study data.
14. Use the platform without any mandatory paid service.

Build StudyFlow as a genuinely useful, secure, long-term personal learning platform, not just a visually attractive demonstration.

Keep the application simple to use, robust, maintainable and completely free within the selected services' free-tier limits.