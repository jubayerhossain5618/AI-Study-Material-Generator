const express = require("express");

const router = express.Router();

const auth = require("../middleware/authMiddleware");

const {
  askAI,
  getChatHistory,
  deleteChat,
  clearDocumentChat,
} = require("../controllers/chatController");

// Get History
router.get("/history", auth, getChatHistory);

// Clear History for Document
router.delete("/document/:documentId", auth, clearDocumentChat);

// Ask AI
router.post("/:documentId", auth, askAI);

// Delete Chat
router.delete("/:id", auth, deleteChat);

module.exports = router;