import pool from '../config/db.js';
export async function dashboard(req, res) {
  const [[books]] = await pool.query('SELECT COUNT(*) totalBooks, COALESCE(SUM(total_copies),0) totalCopies, COALESCE(SUM(available_copies),0) availableCopies FROM books');
  const [[members]] = await pool.query('SELECT COUNT(*) totalMembers FROM members');
  const [[borrows]] = await pool.query("SELECT COUNT(*) issuedBooks FROM borrow_records WHERE status='issued'");
  const [[returns]] = await pool.query('SELECT COUNT(*) returnedBooks FROM return_records');
  const [[overdue]] = await pool.query("SELECT COUNT(*) overdueBooks FROM borrow_records WHERE status='issued' AND due_date < CURDATE()");
  const [recent] = await pool.query(`SELECT br.id, b.title, m.name memberName, br.issue_date issueDate, br.due_date dueDate, br.status
    FROM borrow_records br JOIN books b ON b.id=br.book_id JOIN members m ON m.id=br.member_id
    ORDER BY br.created_at DESC LIMIT 8`);
  const [categories] = await pool.query(`SELECT c.name, COUNT(b.id) bookTitles FROM categories c LEFT JOIN books b ON b.category_id=c.id GROUP BY c.id ORDER BY bookTitles DESC`);
  const [recentBooks] = await pool.query('SELECT id,title,author,created_at FROM books ORDER BY created_at DESC LIMIT 5');
  const [monthly] = await pool.query(`SELECT DATE_FORMAT(issue_date,'%Y-%m') month, COUNT(*) total FROM borrow_records
    WHERE issue_date >= DATE_SUB(CURDATE(), INTERVAL 11 MONTH) GROUP BY DATE_FORMAT(issue_date,'%Y-%m') ORDER BY month`);
  res.json({ stats: { ...books, ...members, ...borrows, ...returns, ...overdue }, recent, categories, recentBooks, monthly });
}
