# AI Assessment Hub

A full-stack modern web application for K-12 Digital Excellence, providing an interactive student assessment experience and a comprehensive administrative portal for curriculum and question bank management.

## Features

### 🎓 Student Experience
- **Simple Onboarding:** Select grade, lesson, and provide basic student details (Name, Class, Section, Admission Number).
- **Interactive Assessments:** Dynamic, full-screen multiple-choice assessments with responsive UI.
- **Immediate Feedback:** View results, score breakdown, and download a PDF report card instantly.

### 🛡️ Admin Portal
- **Secure Access:** Firebase Google Sign-In with Role-Based Access Control (RBAC). Only users with `admin` privileges can access the dashboard.
- **Curriculum Management:** Seed and manage grades, subjects, and lessons aligned with standards (e.g., CBSE).
- **Question Bank:** View, add, and organize questions by difficulty and cognitive level.
- **AI Integration:** Automatically generate new assessment questions using the Gemini API.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide React (Icons), Zustand (State Management), React Router.
- **Backend:** Node.js, Express, ESBuild.
- **Database & Auth:** Firebase Auth (Google Sign-In), Firestore Database.
- **PDF Generation:** PDFKit.

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- Firebase Project with Firestore and Google Sign-In enabled.
- Gemini API Key (for AI Question Generation).

### Installation

1. **Clone the repository:**
   \`\`\`bash
   git clone <repository-url>
   cd ai-assessment-hub
   \`\`\`

2. **Install dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

3. **Environment Setup:**
   Create a \`.env\` file in the root directory and add your Firebase and Gemini credentials:
   \`\`\`env
   # Gemini
   GEMINI_API_KEY=your_gemini_api_key

   # Firebase Client Config (Vite)
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_firebase_app_id
   \`\`\`

4. **Run the Development Server:**
   \`\`\`bash
   npm run dev
   \`\`\`
   The app will be available at \`http://localhost:3000\`.

### Production Build

To build the application for production:

\`\`\`bash
npm run build
npm start
\`\`\`
This will bundle the React frontend via Vite and compile the Express server via ESBuild into the \`dist/\` directory.

## License

This project is licensed under the MIT License.
