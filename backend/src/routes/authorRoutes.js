const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const {
  getAllAuthors,
  createAuthor,
  updateAuthor,
  deleteAuthor,
} = require("../controllers/authorController");

router.get("/", getAllAuthors);
router.post("/", authMiddleware, roleMiddleware("librarian", "super_admin"), createAuthor);
router.put("/:id", authMiddleware, roleMiddleware("librarian", "super_admin"), updateAuthor);
router.delete("/:id", authMiddleware, roleMiddleware("librarian", "super_admin"), deleteAuthor);

module.exports = router;