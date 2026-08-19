import path from 'path';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';

// Initialize Firebase Admin
const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

const adminApp = initializeApp({
  credential: applicationDefault(),
  projectId: firebaseConfig.projectId,
});

const db = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);

const grades = [
  { id: 'grade-8', name: 'Grade 8', stage: 'Middle' },
  { id: 'grade-9', name: 'Grade 9', stage: 'Secondary' },
  { id: 'grade-10', name: 'Grade 10', stage: 'Secondary' }
];

const lessons = [
  // Grade 8
  { id: 'g8-l1', gradeId: 'grade-8', title: 'Introduction to AI', description: 'Understanding what AI is and its applications in daily life.', displayOrder: 1 },
  { id: 'g8-l2', gradeId: 'grade-8', title: 'AI Ethics', description: 'Exploring ethical considerations, bias, and responsible AI.', displayOrder: 2 },
  { id: 'g8-l3', gradeId: 'grade-8', title: 'AI Project Lifecycle', description: 'The basic stages of an AI project.', displayOrder: 3 },
  // Grade 9
  { id: 'g9-l1', gradeId: 'grade-9', title: 'AI Project Cycle', description: 'Deep dive into Problem Scoping, Data Acquisition, Exploration, and Modeling.', displayOrder: 1 },
  { id: 'g9-l2', gradeId: 'grade-9', title: 'Data Literacy & Math for AI', description: 'Understanding types of data, statistics, and probability.', displayOrder: 2 },
  { id: 'g9-l3', gradeId: 'grade-9', title: 'Introduction to Python', description: 'Basic programming concepts using Python for AI.', displayOrder: 3 },
  { id: 'g9-l4', gradeId: 'grade-9', title: 'AI Domains', description: 'Data Science, Computer Vision, and Natural Language Processing.', displayOrder: 4 },
  // Grade 10
  { id: 'g10-l1', gradeId: 'grade-10', title: 'Computer Vision', description: 'Image recognition, classification, and object detection.', displayOrder: 1 },
  { id: 'g10-l2', gradeId: 'grade-10', title: 'Natural Language Processing', description: 'Text processing and language models.', displayOrder: 2 },
  { id: 'g10-l3', gradeId: 'grade-10', title: 'Evaluation & Model Training', description: 'Understanding model training, testing, and evaluation metrics.', displayOrder: 3 },
  { id: 'g10-l4', gradeId: 'grade-10', title: 'Advanced Python (Pandas/NumPy)', description: 'Working with real datasets using Python libraries.', displayOrder: 4 }
];

const questions = [
  // Grade 8 - Introduction to AI
  {
    gradeId: 'grade-8', lessonId: 'g8-l1',
    questionText: 'What is Artificial Intelligence?',
    options: ['A robot that looks like a human', 'A machine capable of imitating intelligent human behavior', 'A highly advanced calculator', 'A new type of computer monitor'],
    correctOption: 1, explanation: 'AI refers to machines designed to mimic cognitive functions that humans associate with other human minds, such as learning and problem solving.',
    difficulty: 'Beginner', cognitiveLevel: 'Remember', competency: 'Conceptual understanding', status: 'approved'
  },
  {
    gradeId: 'grade-8', lessonId: 'g8-l1',
    questionText: 'Which of the following is an example of AI in daily life?',
    options: ['A traditional mechanical watch', 'A toaster', 'Google Maps calculating traffic', 'A printed map'],
    correctOption: 2, explanation: 'Google Maps uses AI to analyze traffic speed, road closures, and historical data to predict the fastest route.',
    difficulty: 'Beginner', cognitiveLevel: 'Understand', competency: 'Application', status: 'approved'
  },
  // Grade 8 - AI Ethics
  {
    gradeId: 'grade-8', lessonId: 'g8-l2',
    questionText: 'What is AI Bias?',
    options: ['When AI works too fast', 'When an AI system produces prejudiced results due to biased training data', 'When AI systems refuse to turn off', 'When AI prefers certain programming languages'],
    correctOption: 1, explanation: 'AI bias occurs when an algorithm produces systematically prejudiced results due to erroneous assumptions in the machine learning process, often inherited from human bias in the data.',
    difficulty: 'Intermediate', cognitiveLevel: 'Understand', competency: 'Ethical awareness', status: 'approved'
  },
  // Grade 9 - AI Project Cycle
  {
    gradeId: 'grade-9', lessonId: 'g9-l1',
    questionText: 'What is the first stage of the AI Project Cycle?',
    options: ['Data Exploration', 'Modeling', 'Problem Scoping', 'Data Acquisition'],
    correctOption: 2, explanation: 'Problem Scoping involves defining the problem, understanding who it affects, and determining the goal of the AI project.',
    difficulty: 'Beginner', cognitiveLevel: 'Remember', competency: 'Process knowledge', status: 'approved'
  },
  {
    gradeId: 'grade-9', lessonId: 'g9-l1',
    questionText: 'In the 4Ws canvas for Problem Scoping, what does "Who" refer to?',
    options: ['Who created the AI?', 'Who are the stakeholders affected by the problem?', 'Who is funding the project?', 'Who will write the code?'],
    correctOption: 1, explanation: 'The "Who" block identifies the stakeholders—the people who face the problem and would benefit from its solution.',
    difficulty: 'Intermediate', cognitiveLevel: 'Understand', competency: 'Problem solving', status: 'approved'
  },
  // Grade 9 - Domains
  {
    gradeId: 'grade-9', lessonId: 'g9-l4',
    questionText: 'Which AI domain focuses on enabling computers to understand and process human language?',
    options: ['Computer Vision', 'Data Science', 'Natural Language Processing', 'Robotics'],
    correctOption: 2, explanation: 'Natural Language Processing (NLP) deals with the interaction between computers and humans using the natural language.',
    difficulty: 'Beginner', cognitiveLevel: 'Remember', competency: 'Conceptual understanding', status: 'approved'
  },
  // Grade 10 - Computer Vision
  {
    gradeId: 'grade-10', lessonId: 'g10-l1',
    questionText: 'In Computer Vision, what is an image composed of?',
    options: ['Only code', 'Pixels', 'Sound waves', 'Text strings'],
    correctOption: 1, explanation: 'Digital images are made up of tiny squares called pixels (picture elements), each holding a specific color value.',
    difficulty: 'Beginner', cognitiveLevel: 'Remember', competency: 'Technical concept', status: 'approved'
  },
  {
    gradeId: 'grade-10', lessonId: 'g10-l1',
    questionText: 'Which task involves drawing a bounding box around identified objects in an image?',
    options: ['Image Classification', 'Object Detection', 'Image Generation', 'Text-to-Speech'],
    correctOption: 1, explanation: 'Object detection goes beyond classifying the main subject by locating multiple objects within an image and enclosing them in bounding boxes.',
    difficulty: 'Intermediate', cognitiveLevel: 'Understand', competency: 'Application', status: 'approved'
  },
  // Grade 10 - NLP
  {
    gradeId: 'grade-10', lessonId: 'g10-l2',
    questionText: 'What is the purpose of "Stemming" in Natural Language Processing?',
    options: ['To translate text', 'To reduce words to their root or base form', 'To generate images from text', 'To add punctuation'],
    correctOption: 1, explanation: 'Stemming is the process of reducing inflected or derived words to their word stem, base or root form (e.g., "running" to "run").',
    difficulty: 'Advanced', cognitiveLevel: 'Apply', competency: 'Technical execution', status: 'approved'
  },
  // Grade 10 - Evaluation
  {
    gradeId: 'grade-10', lessonId: 'g10-l3',
    questionText: 'In a confusion matrix, what does "False Positive" mean?',
    options: ['The model correctly predicted the positive class', 'The model incorrectly predicted the positive class when it was actually negative', 'The model predicted everything as negative', 'The model crashed during prediction'],
    correctOption: 1, explanation: 'A False Positive (Type I error) occurs when the model predicts the positive class, but the actual true class is negative.',
    difficulty: 'Advanced', cognitiveLevel: 'Analyse', competency: 'Evaluation', status: 'approved'
  }
];

async function seed() {
  console.log('Starting seed process...');
  
  // 1. Clear existing Data (optional but good for clean slate)
  const collectionsToClear = ['grades', 'lessons', 'questions'];
  for (const coll of collectionsToClear) {
    const snapshot = await db.collection(coll).get();
    const batch = db.batch();
    snapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });
    await batch.commit();
    console.log(`Cleared collection: ${coll}`);
  }

  // 2. Add Grades
  const gradeBatch = db.batch();
  grades.forEach((g, idx) => {
    const ref = db.collection('grades').doc(g.id);
    gradeBatch.set(ref, {
      name: g.name,
      curricularStage: g.stage,
      displayOrder: idx + 1,
      active: true
    });
  });
  await gradeBatch.commit();
  console.log('Seeded Grades');

  // 3. Add Lessons
  const lessonBatch = db.batch();
  lessons.forEach((l) => {
    const ref = db.collection('lessons').doc(l.id);
    lessonBatch.set(ref, {
      gradeId: l.gradeId,
      title: l.title,
      description: l.description,
      displayOrder: l.displayOrder,
      active: true
    });
  });
  await lessonBatch.commit();
  console.log('Seeded Lessons');

  // 4. Add Questions
  const questionBatch = db.batch();
  questions.forEach((q) => {
    const ref = db.collection('questions').doc();
    questionBatch.set(ref, q);
  });
  await questionBatch.commit();
  console.log('Seeded Questions');

  console.log('Seed process complete!');
  process.exit(0);
}

seed().catch(console.error);
