const express = require("express");
const jwt = require("jsonwebtoken");
const router = express.Router();
const borrowController = require("../controllers/borrowController");
const authModule = require("../middleware/authMiddleware");

// Resolve whatever middleware name authMiddleware.js exports
const authHandler =
  typeof authModule === "function"
    ? authModule
    : authModule.authenticate ||
      authModule.verifyToken ||
      authModule.protect ||
      authModule.auth ||
      ((req, res, next) => {
        const header = req.headers.authorization || "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : null;
        if (!token) {
          return res.status(401).json({ message: "Authentication required." });
        }
        try {
          req.user = jwt.verify(
            token,
            process.env.JWT_SECRET || "dev_secret_change_me"
          );
          next();
        } catch {
          return res.status(401).json({ message: "Invalid or expired token." });
        }
      });

router.post("/", authHandler, borrowController.borrowBook);
router.get("/my", authHandler, borrowController.getMyBorrows);
router.put("/:id/return", authHandler, borrowController.returnBook);

module.exports = router;