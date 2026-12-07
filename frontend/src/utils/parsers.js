/**
 * Clean raw markdown characters while keeping line breaks and bullet structure readable.
 */
export function cleanMarkdown(text) {
  if (!text) return "";

  return text
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/`(.*?)`/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "• ")
    .trim();
}

/**
 * Parse AI-generated flashcards text into structured { id, question, answer } items
 * for interactive 3D flip cards.
 */
export function parseFlashcards(rawText) {
  if (!rawText || typeof rawText !== "string") return [];

  const text = cleanMarkdown(rawText);
  const cards = [];

  // Pattern 1: Q: ... A: ... blocks
  const qaRegex =
    /(?:Flashcard\s*\d+[:.)\s]*\n+)?Q(?:uestion)?\s*[:.-]\s*([\s\S]*?)\n+A(?:nswer)?\s*[:.-]\s*([\s\S]*?)(?=\n+(?:Flashcard\s*\d+|Q(?:uestion)?\s*[:.-])|$)/gi;

  let match;
  while ((match = qaRegex.exec(text)) !== null) {
    const question = match[1]?.trim();
    const answer = match[2]?.trim();
    if (question && answer) {
      cards.push({
        id: cards.length + 1,
        question,
        answer,
      });
    }
  }

  if (cards.length > 0) return cards;

  // Fallback Pattern 2: Split by "Flashcard N" blocks
  const blocks = text.split(/Flashcard\s+\d+[:.)]?\s*/i).filter((b) => b.trim());
  blocks.forEach((block) => {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length >= 2) {
      const qLine = lines[0].replace(/^Q(?:uestion)?\s*[:.-]\s*/i, "");
      const aLine = lines
        .slice(1)
        .join("\n")
        .replace(/^A(?:nswer)?\s*[:.-]\s*/i, "");
      if (qLine && aLine) {
        cards.push({
          id: cards.length + 1,
          question: qLine,
          answer: aLine,
        });
      }
    }
  });

  return cards;
}

/**
 * Parse AI-generated MCQs into structured interactive question objects:
 * { id, question, options: [{ letter, text }], answer, explanation }
 */
export function parseMCQs(rawText) {
  if (!rawText || typeof rawText !== "string") return [];

  const text = cleanMarkdown(rawText);
  const blocks = text
    .split(/(?=Question\s+\d+\s*[:.)])/i)
    .map((b) => b.trim())
    .filter(Boolean);

  const questions = [];

  for (const block of blocks) {
    const qMatch = block.match(
      /^Question\s+\d+\s*[:.)]?\s*([\s\S]*?)(?=\n\s*[A-D][).:-]\s)/i
    );
    if (!qMatch) continue;

    const questionText = qMatch[1].trim();
    const options = [];

    const optionRegex =
      /^\s*([A-D])[).:-]\s*(.+)$/gim;
    let optMatch;
    while ((optMatch = optionRegex.exec(block)) !== null) {
      options.push({
        letter: optMatch[1].toUpperCase(),
        text: optMatch[2].trim(),
      });
    }

    const ansMatch = block.match(/Answer\s*[:.-]\s*([A-D])/i);
    const expMatch = block.match(/Explanation\s*[:.-]\s*([\s\S]*?)$/i);

    if (questionText && options.length >= 2) {
      questions.push({
        id: questions.length + 1,
        question: questionText,
        options,
        answer: ansMatch ? ansMatch[1].toUpperCase() : "A",
        explanation: expMatch ? expMatch[1].trim() : "",
      });
    }
  }

  return questions;
}

/**
 * Parse AI-generated Quiz questions into structured interactive self-assessment items:
 * { id, difficulty, question, answer }
 */
export function parseQuiz(rawText) {
  if (!rawText || typeof rawText !== "string") return [];

  const text = cleanMarkdown(rawText);
  const items = [];

  // Split by Question N or numbered items
  const blocks = text
    .split(/(?=(?:Question\s+\d+|\b\d+\s*[.)])\s*)/i)
    .map((b) => b.trim())
    .filter(Boolean);

  for (const block of blocks) {
    if (!/Answer\s*[:.-]/i.test(block)) continue;

    const parts = block.split(/\n+\s*Answer\s*[:.-]\s*/i);
    if (parts.length < 2) continue;

    let headerAndQ = parts[0].trim();
    const answer = parts.slice(1).join("\n").trim();

    let difficulty = "Medium";
    if (/\bEasy\b/i.test(headerAndQ)) difficulty = "Easy";
    else if (/\bHard\b/i.test(headerAndQ)) difficulty = "Hard";
    else if (/\bMedium\b/i.test(headerAndQ)) difficulty = "Medium";

    const question = headerAndQ
      .replace(/^(?:Question\s+\d+|\d+\s*[.)])\s*(?:\[(?:Easy|Medium|Hard)\]|\((?:Easy|Medium|Hard)\))?\s*[:.-]?\s*/i, "")
      .trim();

    if (question && answer) {
      items.push({
        id: items.length + 1,
        difficulty,
        question,
        answer,
      });
    }
  }

  return items;
}
