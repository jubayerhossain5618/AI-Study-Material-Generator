const fs = require("fs");
const path = require("path");
const mammoth = require("mammoth");

let pdfParse = require("pdf-parse");

if (pdfParse.default) {
  pdfParse = pdfParse.default;
}

const cleanExtractedText = (rawText) => {
  if (!rawText || typeof rawText !== "string") return "";
  return rawText
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
};

const extractText = async (filePath) => {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === ".pdf") {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return cleanExtractedText(data.text);
  }

  if (ext === ".docx") {
    const result = await mammoth.extractRawText({
      path: filePath,
    });
    return cleanExtractedText(result.value);
  }

  if (ext === ".txt") {
    const raw = fs.readFileSync(filePath, "utf8");
    return cleanExtractedText(raw);
  }

  return "";
};

module.exports = extractText;