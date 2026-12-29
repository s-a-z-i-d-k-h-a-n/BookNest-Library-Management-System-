const pool = require("../config/db");

// GET /api/books  (supports ?search=, ?category_id=, ?author_id=, ?is_free=, ?format=)
const getAllBooks = async (req, res, next) => {
  try {
    const { search, category_id, author_id, is_free, format } = req.query;

    let sql = `
      SELECT
        b.*,
        a.name AS author_name,
        c.name AS category_name,
        (SELECT COUNT(*) FROM book_copies bc WHERE bc.book_id = b.id AND bc.status = 'available') AS available_copies,
        (SELECT COUNT(*) FROM book_copies bc WHERE bc.book_id = b.id) AS total_copies
      FROM books b
      JOIN authors a ON b.author_id = a.id
      JOIN categories c ON b.category_id = c.id
      WHERE 1 = 1
    `;
    const params = [];

    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      sql += " AND (b.title LIKE ? OR b.isbn LIKE ? OR a.name LIKE ? OR c.name LIKE ?)";
      params.push(term, term, term, term);
    }

    if (category_id) {
      sql += " AND b.category_id = ?";
      params.push(Number(category_id));
    }

    if (author_id) {
      sql += " AND b.author_id = ?";
      params.push(Number(author_id));
    }

    if (is_free !== undefined && is_free !== "") {
      sql += " AND b.is_free = ?";
      params.push(Number(is_free));
    }

    if (format && ["ebook", "physical", "both"].includes(format)) {
      sql += " AND b.format = ?";
      params.push(format);
    }

    sql += " ORDER BY b.id ASC";

    const [rows] = await pool.query(sql, params);
    res.json({ success: true, count: rows.length, books: rows });
  } catch (err) {
    next(err);
  }
};

// GET /api/books/:id
const getBookById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT
        b.*,
        a.name AS author_name,
        a.bio AS author_bio,
        c.name AS category_name,
        (SELECT COUNT(*) FROM book_copies bc WHERE bc.book_id = b.id AND bc.status = 'available') AS available_copies,
        (SELECT COUNT(*) FROM book_copies bc WHERE bc.book_id = b.id) AS total_copies
       FROM books b
       JOIN authors a ON b.author_id = a.id
       JOIN categories c ON b.category_id = c.id
       WHERE b.id = ?
       LIMIT 1`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Book not found." });
    }

    const [copies] = await pool.query(
      "SELECT id, copy_code, shelf_location, status FROM book_copies WHERE book_id = ? ORDER BY id ASC",
      [req.params.id]
    );

    res.json({ success: true, book: { ...rows[0], copies } });
  } catch (err) {
    next(err);
  }
};

// POST /api/books  (Librarian / Super Admin)
const createBook = async (req, res, next) => {
  try {
    const {
      isbn,
      title,
      author_id,
      category_id,
      publisher,
      publication_year,
      description,
      cover_url,
      is_free = 1,
      format = "ebook",
      file_url,
      external_read_url,
    } = req.body;

    if (!isbn || !title || !author_id || !category_id) {
      return res.status(400).json({
        success: false,
        message: "ISBN, title, author_id, and category_id are required.",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO books
        (isbn, title, author_id, category_id, publisher, publication_year, description, cover_url, is_free, format, file_url, external_read_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        isbn.trim(),
        title.trim(),
        Number(author_id),
        Number(category_id),
        publisher ? publisher.trim() : null,
        publication_year ? Number(publication_year) : null,
        description || null,
        cover_url || "",
        Number(is_free) ? 1 : 0,
        format,
        file_url || null,
        external_read_url || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Book added successfully.",
      id: result.insertId,
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "A book with this ISBN already exists.",
      });
    }
    next(err);
  }
};

// PUT /api/books/:id  (Librarian / Super Admin)
const updateBook = async (req, res, next) => {
  try {
    const {
      isbn,
      title,
      author_id,
      category_id,
      publisher,
      publication_year,
      description,
      cover_url,
      is_free,
      format,
      file_url,
      external_read_url,
    } = req.body;

    const [existing] = await pool.query("SELECT id FROM books WHERE id = ?", [
      req.params.id,
    ]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: "Book not found." });
    }

    await pool.query(
      `UPDATE books SET
        isbn = COALESCE(?, isbn),
        title = COALESCE(?, title),
        author_id = COALESCE(?, author_id),
        category_id = COALESCE(?, category_id),
        publisher = ?,
        publication_year = ?,
        description = ?,
        cover_url = ?,
        is_free = COALESCE(?, is_free),
        format = COALESCE(?, format),
        file_url = ?,
        external_read_url = ?
       WHERE id = ?`,
      [
        isbn ? isbn.trim() : null,
        title ? title.trim() : null,
        author_id ? Number(author_id) : null,
        category_id ? Number(category_id) : null,
        publisher ?? null,
        publication_year ? Number(publication_year) : null,
        description ?? null,
        cover_url ?? "",
        is_free !== undefined ? (Number(is_free) ? 1 : 0) : null,
        format ?? null,
        file_url ?? null,
        external_read_url ?? null,
        req.params.id,
      ]
    );

    res.json({ success: true, message: "Book updated successfully." });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/books/:id  (Librarian / Super Admin)
const deleteBook = async (req, res, next) => {
  try {
    const [result] = await pool.query("DELETE FROM books WHERE id = ?", [
      req.params.id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Book not found." });
    }

    res.json({ success: true, message: "Book deleted successfully." });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
};