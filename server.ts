import express from 'express';
import cors from 'cors';
import path from 'path';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { getStorage } from 'firebase-admin/storage';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import PDFDocument from 'pdfkit';

// Initialize Firebase Admin
const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

const adminApp = initializeApp({
  credential: applicationDefault(),
  projectId: firebaseConfig.projectId,
});

const db = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);
const auth = getAuth(adminApp);
const storage = getStorage(adminApp);

// Initialize Gemini
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

const app = express();
app.use(cors());
app.use(express.json());

// Middleware to verify Firebase token
const requireAuth = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await auth.verifyIdToken(token);
    (req as any).user = decodedToken;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Middleware to verify Admin role
const requireAdmin = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const uid = (req as any).user.uid;
    const userDoc = await db.collection('users').doc(uid).get();
    if (!userDoc.exists) {
      return res.status(403).json({ error: 'Forbidden: User not found' });
    }
    const userData = userDoc.data();
    if (userData?.role !== 'admin' && userData?.role !== 'super-admin') {
      return res.status(403).json({ error: 'Forbidden: Requires admin role' });
    }
    next();
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// --- API Routes ---

// 1. Generate Questions using Gemini
app.post('/api/generate-questions', requireAuth, requireAdmin, async (req, res) => {
  if (!ai) {
    return res.status(500).json({ error: 'Gemini API not configured' });
  }
  try {
    const { grade, lesson, topic, count = 5 } = req.body;
    
    const prompt = `Generate ${count} multiple choice questions for Grade ${grade} students about ${lesson} (${topic}).
    Align with CBSE Artificial Intelligence curriculum.
    Return STRICT JSON matching this schema:
    {
      "questions": [
        {
          "questionText": "string",
          "options": ["string", "string", "string", "string"],
          "correctOption": 0, // index 0-3
          "explanation": "string",
          "difficulty": "Beginner|Intermediate|Advanced|Challenge",
          "cognitiveLevel": "Remember|Understand|Apply|Analyse|Evaluate|Create",
          "competency": "string",
          "topic": "string"
        }
      ]
    }
    Make sure the questions are age-appropriate and avoid ambiguity.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const text = response.text;
    const result = JSON.parse(text || '{}');
    
    // Validate output
    if (!result.questions || !Array.isArray(result.questions)) {
      throw new Error("Invalid output format from Gemini");
    }

    res.json(result);
  } catch (error: any) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// 2. Score Assessment
app.post('/api/score', async (req, res) => {
  try {
    const { assessmentId, answers } = req.body;
    

    const assessmentRef = db.collection('assessments').doc(assessmentId);
    const assessmentDoc = await assessmentRef.get();
    
    if (!assessmentDoc.exists) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    const assessmentData = assessmentDoc.data()!;
    if (assessmentData.status !== 'in_progress') {
       return res.status(400).json({ error: 'Assessment already completed or invalid state.' });
    }

    const snapshotQuestions = assessmentData.questionSnapshot || [];
    
    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;

    const detailedAnalysis: any[] = [];

    snapshotQuestions.forEach((q: any, index: number) => {
      const studentAnswer = answers[q.id];
      const isCorrect = studentAnswer === q.correctOption;
      
      if (studentAnswer === undefined || studentAnswer === null) {
        unansweredCount++;
      } else if (isCorrect) {
        correctCount++;
      } else {
        incorrectCount++;
      }

      detailedAnalysis.push({
        questionId: q.id,
        isCorrect,
        studentAnswer,
        correctOption: q.correctOption,
        difficulty: q.difficulty,
        topic: q.topic,
        competency: q.competency
      });
    });

    const totalQuestions = snapshotQuestions.length;
    const score = correctCount;
    const percentage = Math.round((correctCount / totalQuestions) * 100);

    let performanceLevel = 'Beginning';
    if (percentage >= 90) performanceLevel = 'Advanced Mastery';
    else if (percentage >= 75) performanceLevel = 'Proficient';
    else if (percentage >= 50) performanceLevel = 'Developing';

    await assessmentRef.update({
      status: 'completed',
      answers,
      score,
      percentage,
      correctCount,
      incorrectCount,
      unansweredCount,
      performanceLevel,
      detailedAnalysis,
      submittedAt: FieldValue.serverTimestamp()
    });

    res.json({ success: true, score, percentage, performanceLevel });
  } catch (error: any) {
    console.error("Scoring Error:", error);
    res.status(500).json({ error: 'Failed to score assessment' });
  }
});

// 3. Generate PDF Report
app.post('/api/generate-report', async (req, res) => {
  try {
    const { assessmentId } = req.body;
    

    const assessmentRef = db.collection('assessments').doc(assessmentId);
    const assessmentDoc = await assessmentRef.get();

    if (!assessmentDoc.exists) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    const data = assessmentDoc.data()!;

    // Generate PDF in memory
    const doc = new PDFDocument({ margin: 50 });
    const buffers: Buffer[] = [];
    doc.on('data', buffers.push.bind(buffers));
    
    doc.on('end', async () => {
      const pdfData = Buffer.concat(buffers);
      
      // Upload to Firebase Storage
      const bucket = storage.bucket(firebaseConfig.storageBucket);
      const filename = `reports/\${assessmentId}.pdf`;
      const file = bucket.file(filename);
      
      await file.save(pdfData, {
        metadata: { contentType: 'application/pdf' },
        public: false
      });
      
      const [url] = await file.getSignedUrl({
        action: 'read',
        expires: '03-01-2500' // Far future, or make it short-lived and require re-fetch
      });

      await assessmentRef.update({ reportUrl: url });

      res.json({ success: true, url });
    });

    // --- PDF Content ---
    doc.fontSize(20).text('AI Assessment Hub - Student Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(14).text(`Student: \${data.studentDetails?.name || 'Unknown'}`);
    doc.text(`Class: \${data.studentDetails?.class || 'N/A'} - Section: \${data.studentDetails?.section || 'N/A'}`);
    doc.text(`Admission Number: \${data.studentDetails?.admissionNumber || 'N/A'}`);
    doc.moveDown();
    doc.fontSize(16).text('Assessment Results', { underline: true });
    doc.fontSize(12).text(`Score: \${data.score} / \${data.questionSnapshot?.length || 20}`);
    doc.text(`Percentage: \${data.percentage}%`);
    doc.text(`Performance Level: \${data.performanceLevel}`);
    doc.moveDown();
    doc.text(`Correct: \${data.correctCount} | Incorrect: \${data.incorrectCount} | Unanswered: \${data.unansweredCount}`);
    
    doc.moveDown(2);
    doc.fontSize(10).fillColor('grey').text('Disclaimer: This supplementary assessment is designed with reference to CBSE Artificial Intelligence curriculum themes, NEP 2020 principles, and NCF-SE 2023 competencies. It is not an official CBSE examination or certification.', { align: 'center' });

    doc.end();

  } catch (error: any) {
    console.error("PDF Generation Error:", error);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

// 4. Start Assessment
app.post('/api/start-assessment', async (req, res) => {
  try {
    const { studentDetails, gradeId, lessonId } = req.body;
    
    // Fetch lesson questions
    const questionsSnapshot = await db.collection('questions')
      .where('gradeId', '==', gradeId)
      .where('lessonId', '==', lessonId)
      .where('status', '==', 'approved')
      .limit(50) // Or sample 20
      .get();
      
    let allQuestions = questionsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    // Shuffle and pick 20
    allQuestions = allQuestions.sort(() => 0.5 - Math.random()).slice(0, 20);

    if (allQuestions.length === 0) {
      return res.status(400).json({ error: 'No questions available for this lesson' });
    }

    const assessmentRef = db.collection('assessments').doc();
    
    // The server stores everything including answers
    await assessmentRef.set({
      studentDetails,
      gradeId,
      lessonId,
      status: 'in_progress',
      questionSnapshot: allQuestions, // Includes correctOption
      createdAt: FieldValue.serverTimestamp()
    });

    // Sanitize for client
    const sanitizedQuestions = allQuestions.map((q: any) => ({
      id: q.id,
      questionText: q.questionText,
      options: q.options,
      difficulty: q.difficulty
    }));

    res.json({
      assessmentId: assessmentRef.id,
      questions: sanitizedQuestions
    });

  } catch (error: any) {
    console.error("Start Assessment Error:", error);
    res.status(500).json({ error: 'Failed to start assessment' });
  }
});

// 5. Get Assessment Results
app.get('/api/assessment/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const assessmentDoc = await db.collection('assessments').doc(id).get();
    
    if (!assessmentDoc.exists) {
      return res.status(404).json({ error: 'Assessment not found' });
    }

    const data = assessmentDoc.data()!;
    
    // Only return data if it's completed (to prevent fetching answers early)
    if (data.status !== 'completed') {
      return res.status(403).json({ error: 'Assessment not completed' });
    }

    res.json({ id: assessmentDoc.id, ...data });

  } catch (error: any) {
    console.error("Get Assessment Error:", error);
    res.status(500).json({ error: 'Failed to fetch assessment' });
  }
});

// 6. Seed Data (Development/Testing only)
app.post('/api/seed', requireAuth, requireAdmin, async (req, res) => {
  try {
    const dbRefs: any[] = [];
    
    // 1. Clear existing Data
    const collectionsToClear = ['grades', 'lessons', 'questions'];
    for (const coll of collectionsToClear) {
      const snapshot = await db.collection(coll).get();
      snapshot.docs.forEach((doc) => {
        dbRefs.push(doc.ref.delete());
      });
    }

    const grades = [
      { id: 'grade-3', name: 'Grade 3', stage: 'Preparatory', displayOrder: 1 },
      { id: 'grade-4', name: 'Grade 4', stage: 'Preparatory', displayOrder: 2 },
      { id: 'grade-5', name: 'Grade 5', stage: 'Preparatory', displayOrder: 3 },
      { id: 'grade-6', name: 'Grade 6', stage: 'Middle', displayOrder: 4 },
      { id: 'grade-7', name: 'Grade 7', stage: 'Middle', displayOrder: 5 },
      { id: 'grade-8', name: 'Grade 8', stage: 'Middle', displayOrder: 6 },
      { id: 'grade-9', name: 'Grade 9', stage: 'Secondary', displayOrder: 7 },
      { id: 'grade-10', name: 'Grade 10', stage: 'Secondary', displayOrder: 8 }
    ];

    const lessons = [
      { id: 'g3-l1', gradeId: 'grade-3', title: 'Algorithmic Thinking', description: 'Step-by-step problem solving.', displayOrder: 1 },
      { id: 'g3-l2', gradeId: 'grade-3', title: 'Pattern Recognition', description: 'Finding similarities in data.', displayOrder: 2 },
      { id: 'g4-l1', gradeId: 'grade-4', title: 'Visual Block Programming', description: 'Introduction to block-based coding.', displayOrder: 1 },
      { id: 'g4-l2', gradeId: 'grade-4', title: 'Digital Citizenship', description: 'Being safe and responsible online.', displayOrder: 2 },
      { id: 'g5-l1', gradeId: 'grade-5', title: 'Loops & Conditionals', description: 'Repeating actions and making choices in code.', displayOrder: 1 },
      { id: 'g5-l2', gradeId: 'grade-5', title: 'Understanding Data', description: 'How computers store and use information.', displayOrder: 2 },
      { id: 'g6-l1', gradeId: 'grade-6', title: 'Introduction to CT & AI', description: 'What is Computational Thinking and Artificial Intelligence?', displayOrder: 1 },
      { id: 'g6-l2', gradeId: 'grade-6', title: 'Smart Devices around us', description: 'Identifying AI in everyday gadgets.', displayOrder: 2 },
      { id: 'g7-l1', gradeId: 'grade-7', title: 'AI Domains', description: 'Data, Computer Vision, and NLP.', displayOrder: 1 },
      { id: 'g7-l2', gradeId: 'grade-7', title: 'AI Ethics & Bias', description: 'Understanding fair and responsible AI.', displayOrder: 2 },
      { id: 'g8-l1', gradeId: 'grade-8', title: 'Introduction to AI', description: 'Understanding what AI is and its applications.', displayOrder: 1 },
      { id: 'g8-l2', gradeId: 'grade-8', title: 'AI Ethics', description: 'Exploring ethical considerations and bias.', displayOrder: 2 },
      { id: 'g8-l3', gradeId: 'grade-8', title: 'AI Project Lifecycle', description: 'The basic stages of an AI project.', displayOrder: 3 },
      { id: 'g9-l1', gradeId: 'grade-9', title: 'AI Project Cycle', description: 'Deep dive into Problem Scoping and Modeling.', displayOrder: 1 },
      { id: 'g9-l2', gradeId: 'grade-9', title: 'Data Literacy & Math for AI', description: 'Understanding types of data, statistics.', displayOrder: 2 },
      { id: 'g9-l3', gradeId: 'grade-9', title: 'Introduction to Python', description: 'Basic programming concepts.', displayOrder: 3 },
      { id: 'g9-l4', gradeId: 'grade-9', title: 'AI Domains', description: 'Data Science, Computer Vision, and NLP.', displayOrder: 4 },
      { id: 'g10-l1', gradeId: 'grade-10', title: 'Computer Vision', description: 'Image recognition and object detection.', displayOrder: 1 },
      { id: 'g10-l2', gradeId: 'grade-10', title: 'Natural Language Processing', description: 'Text processing and language models.', displayOrder: 2 },
      { id: 'g10-l3', gradeId: 'grade-10', title: 'Evaluation & Model Training', description: 'Understanding model evaluation metrics.', displayOrder: 3 },
      { id: 'g10-l4', gradeId: 'grade-10', title: 'Advanced Python (Pandas/NumPy)', description: 'Working with real datasets.', displayOrder: 4 }
    ];

    const questions = [
      { gradeId: 'grade-3', lessonId: 'g3-l1', questionText: 'What is an algorithm?', options: ['A type of computer', 'A step-by-step set of instructions to solve a problem', 'A robot', 'A video game'], correctOption: 1, explanation: 'An algorithm is simply a list of instructions that you follow to finish a task.', difficulty: 'Beginner', cognitiveLevel: 'Remember', competency: 'Conceptual understanding', status: 'approved' },
      { gradeId: 'grade-4', lessonId: 'g4-l1', questionText: 'What does a loop do in programming?', options: ['Turns off the computer', 'Changes the color of the screen', 'Repeats a set of instructions multiple times', 'Deletes your code'], correctOption: 2, explanation: 'A loop allows you to run the same piece of code over and over again without having to write it multiple times.', difficulty: 'Beginner', cognitiveLevel: 'Understand', competency: 'Conceptual understanding', status: 'approved' },
      { gradeId: 'grade-5', lessonId: 'g5-l1', questionText: 'Which word represents a "conditional" in programming?', options: ['IF', 'LOOP', 'REPEAT', 'PRINT'], correctOption: 0, explanation: 'An "If" statement is a conditional because it checks IF something is true before running the code.', difficulty: 'Intermediate', cognitiveLevel: 'Understand', competency: 'Conceptual understanding', status: 'approved' },
      { gradeId: 'grade-6', lessonId: 'g6-l1', questionText: 'Which of the following is NOT a pillar of Computational Thinking?', options: ['Decomposition', 'Pattern Recognition', 'Typing Fast', 'Abstraction'], correctOption: 2, explanation: 'The 4 pillars are Decomposition, Pattern Recognition, Abstraction, and Algorithms. Typing fast is a motor skill.', difficulty: 'Intermediate', cognitiveLevel: 'Remember', competency: 'Conceptual understanding', status: 'approved' },
      { gradeId: 'grade-7', lessonId: 'g7-l1', questionText: 'What does NLP stand for in Artificial Intelligence?', options: ['New Learning Process', 'Natural Language Processing', 'National Language Program', 'Number Logic Processing'], correctOption: 1, explanation: 'NLP stands for Natural Language Processing, which helps computers understand human language.', difficulty: 'Beginner', cognitiveLevel: 'Remember', competency: 'Conceptual understanding', status: 'approved' },
      { gradeId: 'grade-8', lessonId: 'g8-l1', questionText: 'What is Artificial Intelligence?', options: ['A robot that looks like a human', 'A machine capable of imitating intelligent human behavior', 'A highly advanced calculator', 'A new type of computer monitor'], correctOption: 1, explanation: 'AI refers to machines designed to mimic cognitive functions that humans associate with other human minds, such as learning and problem solving.', difficulty: 'Beginner', cognitiveLevel: 'Remember', competency: 'Conceptual understanding', status: 'approved' },
      { gradeId: 'grade-8', lessonId: 'g8-l1', questionText: 'Which of the following is an example of AI in daily life?', options: ['A traditional mechanical watch', 'A toaster', 'Google Maps calculating traffic', 'A printed map'], correctOption: 2, explanation: 'Google Maps uses AI to analyze traffic speed, road closures, and historical data to predict the fastest route.', difficulty: 'Beginner', cognitiveLevel: 'Understand', competency: 'Application', status: 'approved' },
      { gradeId: 'grade-8', lessonId: 'g8-l2', questionText: 'What is AI Bias?', options: ['When AI works too fast', 'When an AI system produces prejudiced results due to biased training data', 'When AI systems refuse to turn off', 'When AI prefers certain programming languages'], correctOption: 1, explanation: 'AI bias occurs when an algorithm produces systematically prejudiced results due to erroneous assumptions in the machine learning process, often inherited from human bias in the data.', difficulty: 'Intermediate', cognitiveLevel: 'Understand', competency: 'Ethical awareness', status: 'approved' },
      { gradeId: 'grade-9', lessonId: 'g9-l1', questionText: 'What is the first stage of the AI Project Cycle?', options: ['Data Exploration', 'Modeling', 'Problem Scoping', 'Data Acquisition'], correctOption: 2, explanation: 'Problem Scoping involves defining the problem, understanding who it affects, and determining the goal of the AI project.', difficulty: 'Beginner', cognitiveLevel: 'Remember', competency: 'Process knowledge', status: 'approved' },
      { gradeId: 'grade-9', lessonId: 'g9-l1', questionText: 'In the 4Ws canvas for Problem Scoping, what does "Who" refer to?', options: ['Who created the AI?', 'Who are the stakeholders affected by the problem?', 'Who is funding the project?', 'Who will write the code?'], correctOption: 1, explanation: 'The "Who" block identifies the stakeholders—the people who face the problem and would benefit from its solution.', difficulty: 'Intermediate', cognitiveLevel: 'Understand', competency: 'Problem solving', status: 'approved' },
      { gradeId: 'grade-9', lessonId: 'g9-l4', questionText: 'Which AI domain focuses on enabling computers to understand and process human language?', options: ['Computer Vision', 'Data Science', 'Natural Language Processing', 'Robotics'], correctOption: 2, explanation: 'Natural Language Processing (NLP) deals with the interaction between computers and humans using the natural language.', difficulty: 'Beginner', cognitiveLevel: 'Remember', competency: 'Conceptual understanding', status: 'approved' },
      { gradeId: 'grade-10', lessonId: 'g10-l1', questionText: 'In Computer Vision, what is an image composed of?', options: ['Only code', 'Pixels', 'Sound waves', 'Text strings'], correctOption: 1, explanation: 'Digital images are made up of tiny squares called pixels (picture elements), each holding a specific color value.', difficulty: 'Beginner', cognitiveLevel: 'Remember', competency: 'Technical concept', status: 'approved' },
      { gradeId: 'grade-10', lessonId: 'g10-l1', questionText: 'Which task involves drawing a bounding box around identified objects in an image?', options: ['Image Classification', 'Object Detection', 'Image Generation', 'Text-to-Speech'], correctOption: 1, explanation: 'Object detection goes beyond classifying the main subject by locating multiple objects within an image and enclosing them in bounding boxes.', difficulty: 'Intermediate', cognitiveLevel: 'Understand', competency: 'Application', status: 'approved' },
      { gradeId: 'grade-10', lessonId: 'g10-l2', questionText: 'What is the purpose of "Stemming" in Natural Language Processing?', options: ['To translate text', 'To reduce words to their root or base form', 'To generate images from text', 'To add punctuation'], correctOption: 1, explanation: 'Stemming is the process of reducing inflected or derived words to their word stem, base or root form.', difficulty: 'Advanced', cognitiveLevel: 'Apply', competency: 'Technical execution', status: 'approved' },
      { gradeId: 'grade-10', lessonId: 'g10-l3', questionText: 'In a confusion matrix, what does "False Positive" mean?', options: ['The model correctly predicted the positive class', 'The model incorrectly predicted the positive class when it was actually negative', 'The model predicted everything as negative', 'The model crashed during prediction'], correctOption: 1, explanation: 'A False Positive (Type I error) occurs when the model predicts the positive class, but the actual true class is negative.', difficulty: 'Advanced', cognitiveLevel: 'Analyse', competency: 'Evaluation', status: 'approved' }
    ];

    grades.forEach((g) => {
      const gRef = db.collection('grades').doc(g.id);
      dbRefs.push(gRef.set({ name: g.name, curricularStage: g.stage, displayOrder: g.displayOrder || 1, active: true }));
    });

    lessons.forEach((l) => {
      const lRef = db.collection('lessons').doc(l.id);
      dbRefs.push(lRef.set({ gradeId: l.gradeId, title: l.title, description: l.description, displayOrder: l.displayOrder, active: true }));
    });

    questions.forEach((q) => {
      const qRef = db.collection('questions').doc();
      dbRefs.push(qRef.set(q));
    });

    await Promise.all(dbRefs);
    res.json({ success: true, message: 'Database seeded successfully with CBSE curriculum' });

  } catch (error: any) {
    console.error("Seed Error:", error);
    res.status(500).json({ error: 'Failed to seed database' });
  }
});

// Serve Vite in dev, static files in prod
if (process.env.NODE_ENV !== 'production') {
  import('vite').then(({ createServer }) => {
    createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    }).then(vite => {
      app.use(vite.middlewares);
      startServer();
    });
  });
} else {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
  startServer();
}

function startServer() {
  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port \${PORT}`);
  });
}
