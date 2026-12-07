const fs = require("fs");
const User = require("../models/User");
const Document = require("../models/Document");
const Material = require("../models/Material");
const ChatHistory = require("../models/ChatHistory");


// ======================
// Dashboard Statistics
// ======================

exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalDocuments,
      totalMaterials,
      totalChats,
      materialBreakdown,
    ] = await Promise.all([
      User.countDocuments(),
      Document.countDocuments(),
      Material.countDocuments(),
      ChatHistory.countDocuments(),
      Material.aggregate([
        {
          $group: {
            _id: "$materialType",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const byType = {
      summary: 0,
      mcq: 0,
      flashcard: 0,
      quiz: 0,
    };

    materialBreakdown.forEach((item) => {
      if (item._id && byType[item._id] !== undefined) {
        byType[item._id] = item.count;
      }
    });

    res.json({
      totalUsers,
      totalDocuments,
      totalMaterials,
      totalChats,
      materialsByType: byType,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// ======================
// Get All Users
// ======================

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// ======================
// Update User Role
// ======================

exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!["student", "admin"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role specified",
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (String(user._id) === String(req.user._id) && role !== "admin") {
      return res.status(400).json({
        message: "You cannot remove your own admin privileges",
      });
    }

    user.role = role;
    await user.save();

    res.json({
      message: `User role updated to ${role}`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// ======================
// Delete User
// ======================

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Admin account cannot be deleted
    if (user.role === "admin") {
      return res.status(400).json({
        message: "Admin account cannot be deleted",
      });
    }

    // Remove physical uploaded files belonging to this user
    const userDocs = await Document.find({ userId: user._id });
    for (const doc of userDocs) {
      if (doc.filePath && fs.existsSync(doc.filePath)) {
        try {
          fs.unlinkSync(doc.filePath);
        } catch (err) {
          console.warn("Could not remove physical file:", err.message);
        }
      }
    }

    // Delete user's related data
    await Promise.all([
      Document.deleteMany({ userId: user._id }),
      Material.deleteMany({ userId: user._id }),
      ChatHistory.deleteMany({ userId: user._id }),
    ]);

    // Delete user
    await user.deleteOne();

    res.json({
      message: "User and related data deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// ======================
// Get All Documents
// ======================

exports.getDocuments = async (req, res) => {
  try {
    const docs = await Document.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    res.json(docs);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// ======================
// Delete Document
// ======================

exports.deleteDocument = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);

    if (!doc) {
      return res.status(404).json({
        message: "Document not found",
      });
    }

    // Delete physical file from disk
    if (doc.filePath && fs.existsSync(doc.filePath)) {
      try {
        fs.unlinkSync(doc.filePath);
      } catch (err) {
        console.warn("Could not remove physical file:", err.message);
      }
    }

    // Delete materials and chats generated from this document
    await Promise.all([
      Material.deleteMany({ documentId: doc._id }),
      ChatHistory.deleteMany({ documentId: doc._id }),
      doc.deleteOne(),
    ]);

    res.json({
      message:
        "Document, physical file, and related materials deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// ======================
// Get All Chats
// ======================

exports.getChats = async (req, res) => {
  try {
    const chats = await ChatHistory.find()
      .populate("userId", "name email")
      .populate("documentId", "fileName")
      .sort({ createdAt: -1 });

    res.json(chats);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// ======================
// Delete Chat (Admin)
// ======================

exports.deleteChat = async (req, res) => {
  try {
    const chat = await ChatHistory.findById(req.params.id);

    if (!chat) {
      return res.status(404).json({
        message: "Chat entry not found",
      });
    }

    await chat.deleteOne();

    res.json({
      message: "Chat entry deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};