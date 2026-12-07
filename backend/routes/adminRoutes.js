const express = require("express");

const router = express.Router();

const auth = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const {
  getDashboardStats,
  getUsers,
  updateUserRole,
  deleteUser,
  getDocuments,
  deleteDocument,
  getChats,
  deleteChat,
} = require("../controllers/adminController");

// Dashboard
router.get("/dashboard", auth, admin, getDashboardStats);

// Users
router.get("/users", auth, admin, getUsers);
router.put("/users/:id/role", auth, admin, updateUserRole);
router.delete("/users/:id", auth, admin, deleteUser);

// Documents
router.get("/documents", auth, admin, getDocuments);
router.delete("/documents/:id", auth, admin, deleteDocument);

// Chats
router.get("/chats", auth, admin, getChats);
router.delete("/chats/:id", auth, admin, deleteChat);

module.exports = router;
