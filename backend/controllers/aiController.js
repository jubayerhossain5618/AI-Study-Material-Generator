const mongoose = require("mongoose");
const Document = require("../models/Document");
const Material = require("../models/Material");

const { generateContent } = require("../services/aiServices");


// ==============================
// Helper: Get User Document
// ==============================

const getUserDocument = async (documentId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(documentId)) {
    throw new Error("DOCUMENT_NOT_FOUND");
  }

  const document = await Document.findOne({
    _id: documentId,
    userId: userId,
  });

  if (!document) {
    throw new Error("DOCUMENT_NOT_FOUND");
  }

  if (!document.extractedText || !document.extractedText.trim()) {
    throw new Error("NO_READABLE_TEXT");
  }

  return document;
};


// ==============================
// Common Error Handler
// ==============================

const handleAIError = (error, res) => {
  if (error.message === "DOCUMENT_NOT_FOUND") {
    return res.status(404).json({
      message: "Document not found.",
    });
  }

  if (error.message === "NO_READABLE_TEXT") {
    return res.status(400).json({
      message:
        "No readable text found in this document. Please upload a text-based PDF, DOCX or TXT file.",
    });
  }

  return res.status(500).json({
    message:
      error.message || "AI generation failed. Please try again.",
  });
};


// ==============================
// Generate Summary
// ==============================

exports.generateSummary = async (req, res) => {
  try {
    const document = await getUserDocument(
      req.params.id,
      req.user.id
    );

    const style = String(req.body?.style || "comprehensive").toLowerCase();
    const focusTopic = String(req.body?.focusTopic || "").trim();

    let styleInstruction =
      "- Organize into Key Overview, Core Concepts, Important Takeaways, and Exam Revision Points.";

    if (style === "concise") {
      styleInstruction =
        "- Keep the summary brief, high-level, and easy to scan in under 2 minutes.";
    } else if (style === "bullet-points") {
      styleInstruction =
        "- Present the entire summary as structured, high-yield bullet points grouped by topic.";
    } else if (style === "definitions") {
      styleInstruction =
        "- Focus on extracting key terms, definitions, formulas, and core principles.";
    }

    const focusClause = focusTopic
      ? `\n- Pay special attention to the topic: "${focusTopic}".`
      : "";

    const prompt = `
Create a clear and well-structured summary from the following study material.

Requirements:
- Focus on the most important concepts.
- Use simple language suitable for university students.
${styleInstruction}${focusClause}
- Do not add information that is not present in the study material.

Study Material:

${document.extractedText}
`;

    const summary = await generateContent(prompt);

    const saved = await Material.create({
      documentId: document._id,
      userId: req.user.id,
      materialType: "summary",
      content: summary,
    });

    res.json(saved);
  } catch (error) {
    handleAIError(error, res);
  }
};


// ==============================
// Generate MCQ
// ==============================

exports.generateMCQ = async (req, res) => {
  try {
    const document = await getUserDocument(
      req.params.id,
      req.user.id
    );

    const requestedCount = Number(req.body?.count) || 10;
    const count = Math.min(Math.max(requestedCount, 3), 20);
    const difficulty = String(req.body?.difficulty || "mixed").toLowerCase();

    const difficultyNote =
      difficulty === "mixed"
        ? "- Include a balanced mix of easy, medium, and challenging questions."
        : `- Target difficulty level: ${difficulty.toUpperCase()}.`;

    const prompt = `
Generate exactly ${count} multiple choice questions from the following study material.

For every question use this exact format:

Question 1: [Question text]
A) [Option A]
B) [Option B]
C) [Option C]
D) [Option D]
Answer: [Correct letter A, B, C, or D]
Explanation: [Short explanation]

Requirements:
- Exactly ${count} questions numbered Question 1: through Question ${count}:.
- Four options (A), B), C), D)) for every question.
- Only one correct answer letter on the "Answer:" line (e.g., Answer: B).
- Include a short explanation on the "Explanation:" line.
${difficultyNote}
- Avoid duplicate questions.
- Use only information from the provided study material.

Study Material:

${document.extractedText}
`;

    const mcqs = await generateContent(prompt);

    const saved = await Material.create({
      documentId: document._id,
      userId: req.user.id,
      materialType: "mcq",
      content: mcqs,
    });

    res.json(saved);
  } catch (error) {
    handleAIError(error, res);
  }
};


// ==============================
// Generate Flashcards
// ==============================

exports.generateFlashcards = async (req, res) => {
  try {
    const document = await getUserDocument(
      req.params.id,
      req.user.id
    );

    const requestedCount = Number(req.body?.count) || 15;
    const count = Math.min(Math.max(requestedCount, 5), 25);

    const prompt = `
Create ${count} useful flashcards from the following study material.

Use this exact format for every flashcard:

Flashcard 1
Q: [Question or concept prompt]
A: [Clear, concise answer]

Requirements:
- Create exactly ${count} flashcards numbered Flashcard 1 through Flashcard ${count}.
- Keep answers concise and memorable.
- Cover important concepts, definitions, and relationships.
- Avoid duplicate flashcards.
- Use only information from the provided study material.

Study Material:

${document.extractedText}
`;

    const flashcards = await generateContent(prompt);

    const saved = await Material.create({
      documentId: document._id,
      userId: req.user.id,
      materialType: "flashcard",
      content: flashcards,
    });

    res.json(saved);
  } catch (error) {
    handleAIError(error, res);
  }
};


// ==============================
// Generate Quiz
// ==============================

exports.generateQuiz = async (req, res) => {
  try {
    const document = await getUserDocument(
      req.params.id,
      req.user.id
    );

    const requestedCount = Number(req.body?.count) || 10;
    const count = Math.min(Math.max(requestedCount, 5), 20);
    const difficulty = String(req.body?.difficulty || "mixed").toLowerCase();

    const difficultySection =
      difficulty === "mixed"
        ? `Difficulty distribution across ${count} questions:
- Easy questions (foundational recall)
- Medium questions (conceptual understanding)
- Hard questions (application & analysis)`
        : `Difficulty:
- All ${count} questions should be at ${difficulty.toUpperCase()} level.`;

    const prompt = `
Create a ${count}-question educational quiz from the following study material.

${difficultySection}

Use this format for every question:

Question 1 [Easy/Medium/Hard]: [Question text]
Answer: [Comprehensive model answer]

Requirements:
- Exactly ${count} questions.
- Include a clear model answer for every question on the "Answer:" line.
- Use only the provided study material.
- Do not invent information.

Study Material:

${document.extractedText}
`;

    const quiz = await generateContent(prompt);

    const saved = await Material.create({
      documentId: document._id,
      userId: req.user.id,
      materialType: "quiz",
      content: quiz,
    });

    res.json(saved);
  } catch (error) {
    handleAIError(error, res);
  }
};


// ==============================
// Get Generated Materials
// ==============================

exports.getMaterials = async (req, res) => {
  try {
    const filter = { userId: req.user.id };

    if (
      req.query.documentId &&
      mongoose.Types.ObjectId.isValid(req.query.documentId)
    ) {
      filter.documentId = req.query.documentId;
    }

    if (req.query.type) {
      filter.materialType = req.query.type;
    }

    const materials = await Material.find(filter)
      .populate("documentId", "fileName fileType")
      .sort({
        createdAt: -1,
      });

    res.json(materials);
  } catch (error) {
    res.status(500).json({
      message:
        error.message || "Unable to load generated materials.",
    });
  }
};


// ==============================
// Delete Generated Material
// ==============================

exports.deleteMaterial = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        message: "Material not found.",
      });
    }

    const material = await Material.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!material) {
      return res.status(404).json({
        message: "Material not found.",
      });
    }

    await material.deleteOne();

    res.json({
      message: "Study material deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Unable to delete material.",
    });
  }
};