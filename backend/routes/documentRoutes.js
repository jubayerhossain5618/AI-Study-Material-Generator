const express = require("express");
const router = express.Router();

const multer = require("multer");
const path = require("path");
const fs = require("fs");

const auth = require("../middleware/authMiddleware");

const {
  uploadDocument,
  getDocuments,
  getDocumentById,
  deleteDocument,
} = require("../controllers/documentController");

// ================= UPLOAD DIRECTORY =================

const uploadDir = path.join(__dirname, "..", "uploads");

fs.mkdirSync(uploadDir, { recursive: true });

// ================= MULTER CONFIG =================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const randomSuffix = Math.round(Math.random() * 1e6);
    cb(null, `${Date.now()}-${randomSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB max file size
  },
  fileFilter: (req, file, cb) => {
    const allowed = [".pdf", ".docx", ".txt"];
    const ext = path.extname(file.originalname).toLowerCase();

    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, DOCX, and TXT files are allowed."));
    }
  },
});

// ================= ROUTES =================

// Upload document with clean Multer error handling
router.post(
  "/upload",
  auth,
  (req, res, next) => {
    upload.single("file")(req, res, (err) => {
      if (err) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({
            message: "File size exceeds the 15 MB limit.",
          });
        }
        return res.status(400).json({
          message: err.message || "Invalid file upload.",
        });
      }
      next();
    });
  },
  uploadDocument
);

// Get all documents belonging to logged-in user
router.get("/", auth, getDocuments);

// Get a single document
router.get("/:id", auth, getDocumentById);

// Delete a document
router.delete("/:id", auth, deleteDocument);

module.exports = router;
