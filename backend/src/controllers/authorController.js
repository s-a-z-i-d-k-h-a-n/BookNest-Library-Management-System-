const pool = require("../config/db");

// GET /api/authors
const getAllAuthors = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        a.*,
        COUNT(b.id) AS book_count
      FROM authors a
      LEFT JOIN books b ON b.author_id = a.id
      GROUP BY a.id
      ORDER BY a.name ASC
    `);
    res.json({ success: true, count: rows.length, authors: rows });
  } catch (err) {
    next(err);
  }
};

// POST /api/authors
const createAuthor = async (req, res, next) => {
  try {
    const { name, bio } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: "Author name is required." });
    }

    const [result] = await pool.query(
      "INSERT INTO authors (name, bio) VALUES (?, ?)",
      [name.trim(), bio || null]
    );

    res.status(201).json({
      success: true,
      message: "Author created successfully.",
      id: result.insertId,
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/authors/:id
const updateAuthor = async (req, res, next) => {
  try {
    const { name, bio } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: "Author name is required." });
    }

    const [result] = await pool.query(
      "UPDATE authors SET name = ?, bio = ? WHERE id = ?",
      [name.trim(), bio || null, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Author not found." });
    }

    res.json({ success: true, message: "Author updated successfully." });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/authors/:id
const deleteAuthor = async (req, res, next) => {
  try {
    const [result] = await pool.query("DELETE FROM authors WHERE id = ?", [
      req.params.id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Author not found." });
    }

    res.json({ success: true, message: "Author deleted successfully." });
  } catch (err) {
    if (err.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        success: false,
        message: "Cannot delete author because books are assigned to them.",
      });
    }
    next(err);
  }
};

module.exports = {
  getAllAuthors,
  createAuthor,
  updateAuthor,
  deleteAuthor,
};