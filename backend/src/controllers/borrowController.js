const db = require("../config/db");

const MAX_ACTIVE_BORROWS = 4;
const LOAN_DAYS = 14;
const FINE_PER_DAY = 10;

// POST /api/borrows — Borrow a book
exports.borrowBook = async (req, res) => {
  const userId = req.user.id || req.user.userId;
  const { book_id } = req.body;

  if (!userId) {
    return res.status(401).json({ message: "Invalid user token." });
  }
  if (!book_id) {
    return res.status(400).json({ message: "book_id is required." });
  }

  try {
    // 1. Check active borrow quota
    const [activeRows] = await db.query(
      "SELECT COUNT(*) AS count FROM borrow_records WHERE user_id = ? AND status = 'borrowed'",
      [userId]
    );
    if (activeRows[0].count >= MAX_ACTIVE_BORROWS) {
      return res.status(400).json({
        message: `Borrow limit reached (max ${MAX_ACTIVE_BORROWS} active books).`,
      });
    }

    // 2. Prevent borrowing the same book twice at once
    const [dupRows] = await db.query(
      "SELECT id FROM borrow_records WHERE user_id = ? AND book_id = ? AND status = 'borrowed'",
      [userId, book_id]
    );
    if (dupRows.length > 0) {
      return res
        .status(400)
        .json({ message: "You already have this book borrowed." });
    }

    // 3. Check book exists & has available copies
    const [bookRows] = await db.query("SELECT * FROM books WHERE id = ?", [
      book_id,
    ]);
    if (bookRows.length === 0) {
      return res.status(404).json({ message: "Book not found." });
    }

    const book = bookRows[0];
    if (
      Number(book.total_copies ?? 0) > 0 &&
      Number(book.available_copies ?? 0) <= 0
    ) {
      return res
        .status(400)
        .json({ message: "No copies are currently available to borrow." });
    }

    // 4. Create borrow record with 14-day due date
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + LOAN_DAYS);

    await db.query(
      "INSERT INTO borrow_records (user_id, book_id, due_date, status) VALUES (?, ?, ?, 'borrowed')",
      [userId, book_id, dueDate]
    );

    // 5. Decrement available_copies if tracked
    if (Number(book.total_copies ?? 0) > 0) {
      await db.query(
        "UPDATE books SET available_copies = GREATEST(available_copies - 1, 0) WHERE id = ?",
        [book_id]
      );
    }

    res.status(201).json({
      message: "Book borrowed successfully.",
      due_date: dueDate,
    });
  } catch (err) {
    console.error("borrowBook error:", err);
    res.status(500).json({ message: "Server error while borrowing book." });
  }
};

// GET /api/borrows/my — Get logged-in user's borrow history
exports.getMyBorrows = async (req, res) => {
  const userId = req.user.id || req.user.userId;
  try {
    const [rows] = await db.query(
      `SELECT br.*, b.title, b.isbn, a.name AS author_name, c.name AS category_name
       FROM borrow_records br
       JOIN books b ON br.book_id = b.id
       LEFT JOIN authors a ON b.author_id = a.id
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE br.user_id = ?
       ORDER BY br.borrowed_at DESC`,
      [userId]
    );
    res.json({ borrows: rows });
  } catch (err) {
    console.error("getMyBorrows error:", err);
    res.status(500).json({ message: "Server error loading borrows." });
  }
};

// PUT /api/borrows/:id/return — Return a borrowed book
exports.returnBook = async (req, res) => {
  const userId = req.user.id || req.user.userId;
  const borrowId = req.params.id;

  try {
    const [rows] = await db.query(
      "SELECT * FROM borrow_records WHERE id = ? AND user_id = ?",
      [borrowId, userId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: "Borrow record not found." });
    }

    const record = rows[0];
    if (record.status === "returned") {
      return res.status(400).json({ message: "Book is already returned." });
    }

    const now = new Date();
    const due = new Date(record.due_date);
    const msLate = now - due;
    const daysLate =
      msLate > 0 ? Math.floor(msLate / (1000 * 60 * 60 * 24)) : 0;
    const fineAmount = daysLate * FINE_PER_DAY;

    await db.query(
      `UPDATE borrow_records
       SET returned_at = NOW(), fine_amount = ?, status = 'returned'
       WHERE id = ?`,
      [fineAmount, borrowId]
    );

    await db.query(
      `UPDATE books
       SET available_copies = LEAST(available_copies + 1, total_copies)
       WHERE id = ? AND total_copies > 0`,
      [record.book_id]
    );

    res.json({
      message:
        fineAmount > 0
          ? `Book returned. Overdue fine: ${fineAmount}`
          : "Book returned on time. No fine!",
      fine_amount: fineAmount,
    });
  } catch (err) {
    console.error("returnBook error:", err);
    res.status(500).json({ message: "Server error while returning book." });
  }
};