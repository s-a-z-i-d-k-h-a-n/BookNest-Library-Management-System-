const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} = require("../controllers/bookController");

// Public routes
router.get("/", getAllBooks);
router.get("/:id", getBookById);

// Protected staff routes
router.post("/", authMiddleware, roleMiddleware("librarian", "super_admin"), createBook);
router.put("/:id", authMiddleware, roleMiddleware("librarian", "super_admin"), updateBook);
router.delete("/:id", authMiddleware, roleMiddleware("librarian", "super_admin"), deleteBook);

module.exports = router;