import pool from '../config/db.js';
import { AppError } from '../utils/errors.js';

const like = (s) => `%${String(s || '').trim()}%`;

export async function listBooks(req,res) {
  const { search='', category='' } = req.query;
  const [rows] = await pool.query(`SELECT b.*, c.name category_name FROM books b LEFT JOIN categories c ON c.id=b.category_id
    WHERE (?='' OR b.title LIKE ? OR b.author LIKE ? OR b.isbn LIKE ?)
    AND (?='' OR b.category_id=?) ORDER BY b.created_at DESC`,
    [search,like(search),like(search),like(search),category,category]);
  res.json(rows);
}
export async function getBook(req,res) {
  const [rows]=await pool.query('SELECT * FROM books WHERE id=?',[req.params.id]);
  if(!rows[0]) throw new AppError('Book not found.',404); res.json(rows[0]);
}
export async function createBook(req,res) {
  const {isbn,title,author,publisher,category_id,publication_year,total_copies=1,description,cover_image_url}=req.body;
  if(!title?.trim() || !author?.trim()) throw new AppError('Title and author are required.');
  const total=Number(total_copies);
  if(!Number.isInteger(total)||total<1) throw new AppError('Total copies must be a positive whole number.');
  const [r]=await pool.query(`INSERT INTO books(isbn,title,author,publisher,category_id,publication_year,total_copies,available_copies,description,cover_image_url)
    VALUES(?,?,?,?,?,?,?,?,?,?)`,[isbn||null,title.trim(),author.trim(),publisher||null,category_id||null,publication_year||null,total,total,description||null,cover_image_url||null]);
  res.status(201).json({id:r.insertId,message:'Book created.'});
}
export async function updateBook(req,res) {
  const {isbn,title,author,publisher,category_id,publication_year,total_copies,description,cover_image_url}=req.body;
  if(!title?.trim() || !author?.trim()) throw new AppError('Title and author are required.');
  const conn=await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows]=await conn.query('SELECT total_copies,available_copies FROM books WHERE id=? FOR UPDATE',[req.params.id]);
    if(!rows[0]) throw new AppError('Book not found.',404);
    const issued=rows[0].total_copies-rows[0].available_copies, total=Number(total_copies);
    if(!Number.isInteger(total)||total<issued) throw new AppError(`Total copies cannot be less than ${issued} currently issued copies.`);
    await conn.query(`UPDATE books SET isbn=?,title=?,author=?,publisher=?,category_id=?,publication_year=?,total_copies=?,available_copies=?,description=?,cover_image_url=? WHERE id=?`,
      [isbn||null,title.trim(),author.trim(),publisher||null,category_id||null,publication_year||null,total,total-issued,description||null,cover_image_url||null,req.params.id]);
    await conn.commit(); res.json({message:'Book updated.'});
  } catch(e){await conn.rollback();throw e;} finally{conn.release();}
}
export async function deleteBook(req,res) {
  const [r]=await pool.query('DELETE FROM books WHERE id=?',[req.params.id]);
  if(!r.affectedRows) throw new AppError('Book not found.',404); res.json({message:'Book deleted.'});
}
export async function listCategories(req,res) {
  const [rows]=await pool.query(`SELECT c.*,COUNT(b.id) book_count FROM categories c LEFT JOIN books b ON b.category_id=c.id GROUP BY c.id ORDER BY c.name`);
  res.json(rows);
}
export async function createCategory(req,res) {
  const {name,description}=req.body; if(!name?.trim()) throw new AppError('Category name is required.');
  const [r]=await pool.query('INSERT INTO categories(name,description) VALUES(?,?)',[name.trim(),description||null]);
  res.status(201).json({id:r.insertId,message:'Category created.'});
}
export async function updateCategory(req,res) {
  const {name,description}=req.body; if(!name?.trim()) throw new AppError('Category name is required.');
  const [r]=await pool.query('UPDATE categories SET name=?,description=? WHERE id=?',[name.trim(),description||null,req.params.id]);
  if(!r.affectedRows) throw new AppError('Category not found.',404); res.json({message:'Category updated.'});
}
export async function deleteCategory(req,res) {
  const [r]=await pool.query('DELETE FROM categories WHERE id=?',[req.params.id]);
  if(!r.affectedRows) throw new AppError('Category not found.',404); res.json({message:'Category deleted.'});
}
export async function listMembers(req,res) {
  const s=req.query.search||'';
  const [rows]=await pool.query(`SELECT m.*, (SELECT COUNT(*) FROM borrow_records br WHERE br.member_id=m.id) borrowing_count
    FROM members m WHERE (?='' OR m.name LIKE ? OR m.email LIKE ? OR m.member_code LIKE ?) ORDER BY m.created_at DESC`,
    [s,like(s),like(s),like(s)]);
  res.json(rows);
}
export async function getMember(req,res) {
  const [rows]=await pool.query('SELECT * FROM members WHERE id=?',[req.params.id]);
  if(!rows[0]) throw new AppError('Member not found.',404); res.json(rows[0]);
}
export async function updateMember(req,res) {
  const {name,email,phone,address}=req.body;
  if(!name?.trim()||!email?.trim()) throw new AppError('Name and email are required.');
  const [r]=await pool.query('UPDATE members SET name=?,email=?,phone=?,address=? WHERE id=?',[name.trim(),email.toLowerCase().trim(),phone||null,address||null,req.params.id]);
  if(!r.affectedRows) throw new AppError('Member not found.',404); res.json({message:'Member updated.'});
}
export async function setMemberStatus(req,res) {
  const status=req.body.status; if(!['active','inactive'].includes(status)) throw new AppError('Status must be active or inactive.');
  const [r]=await pool.query('UPDATE members SET status=? WHERE id=?',[status,req.params.id]);
  if(!r.affectedRows) throw new AppError('Member not found.',404); res.json({message:'Member status updated.'});
}
export async function memberHistory(req,res) {
  const [rows]=await pool.query(`SELECT br.*,b.title book_title,rr.return_date FROM borrow_records br JOIN books b ON b.id=br.book_id
    LEFT JOIN return_records rr ON rr.borrow_id=br.id WHERE br.member_id=? ORDER BY br.created_at DESC`,[req.params.id]);
  res.json(rows);
}
export async function listBorrowings(req,res) {
  const [rows]=await pool.query(`SELECT br.*,b.title book_title,b.isbn,m.name member_name,m.member_code,
    CASE WHEN br.status='issued' AND br.due_date<CURDATE() THEN DATEDIFF(CURDATE(),br.due_date) ELSE 0 END overdue_days
    FROM borrow_records br JOIN books b ON b.id=br.book_id JOIN members m ON m.id=br.member_id ORDER BY br.created_at DESC`);
  res.json(rows);
}
export async function issueBook(req,res) {
  const {book_id,member_id,issue_date,due_date}=req.body;
  if(!book_id||!member_id||!issue_date||!due_date||due_date<issue_date) throw new AppError('Book, member, issue date and a valid due date are required.');
  const conn=await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [books]=await conn.query('SELECT id,available_copies FROM books WHERE id=? FOR UPDATE',[book_id]);
    const [members]=await conn.query('SELECT id,status FROM members WHERE id=? FOR UPDATE',[member_id]);
    if(!books[0]) throw new AppError('Book not found.',404);
    if(!members[0]) throw new AppError('Member not found.',404);
    if(members[0].status!=='active') throw new AppError('This member account is inactive.');
    if(books[0].available_copies<1) throw new AppError('No available copies of this book.');
    await conn.query('UPDATE books SET available_copies=available_copies-1 WHERE id=?',[book_id]);
    const [r]=await conn.query(`INSERT INTO borrow_records(book_id,member_id,issued_by,issue_date,due_date,status) VALUES(?,?,?,?,?,'issued')`,
      [book_id,member_id,req.admin.id,issue_date,due_date]);
    await conn.commit(); res.status(201).json({id:r.insertId,message:'Book issued successfully.'});
  } catch(e){await conn.rollback();throw e;} finally{conn.release();}
}
export async function returnBook(req,res) {
  const conn=await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows]=await conn.query('SELECT id,book_id,status FROM borrow_records WHERE id=? FOR UPDATE',[req.params.id]);
    if(!rows[0]) throw new AppError('Borrow record not found.',404);
    if(rows[0].status==='returned') throw new AppError('This book has already been returned.');
    await conn.query("UPDATE borrow_records SET status='returned' WHERE id=?",[req.params.id]);
    await conn.query('UPDATE books SET available_copies=available_copies+1 WHERE id=?',[rows[0].book_id]);
    await conn.query('INSERT INTO return_records(borrow_id,returned_by,return_date,notes) VALUES(?,?,CURDATE(),?)',
      [req.params.id,req.admin.id,req.body.notes||null]);
    await conn.commit(); res.json({message:'Return processed successfully.'});
  } catch(e){await conn.rollback();throw e;} finally{conn.release();}
}
export async function overdue(req,res) {
  const [rows]=await pool.query(`SELECT br.id,br.due_date,b.title book_title,m.name member_name,m.email,m.phone,
    DATEDIFF(CURDATE(),br.due_date) overdue_days FROM borrow_records br JOIN books b ON b.id=br.book_id
    JOIN members m ON m.id=br.member_id WHERE br.status='issued' AND br.due_date<CURDATE() ORDER BY br.due_date`);
  res.json(rows);
}
export async function reports(req,res) {
  const [[b]]=await pool.query('SELECT COUNT(*) titles,COALESCE(SUM(total_copies),0) copies FROM books');
  const [[m]]=await pool.query('SELECT COUNT(*) members FROM members');
  const [[i]]=await pool.query("SELECT COUNT(*) issued FROM borrow_records WHERE status='issued'");
  const [[r]]=await pool.query('SELECT COUNT(*) returned FROM return_records');
  const [[o]]=await pool.query("SELECT COUNT(*) overdue FROM borrow_records WHERE status='issued' AND due_date<CURDATE()");
  res.json({...b,...m,...i,...r,...o});
}
export async function monthlyReports(req,res) {
  const [rows]=await pool.query(`SELECT DATE_FORMAT(issue_date,'%Y-%m') month,COUNT(*) borrowed,
    SUM(status='returned') returned FROM borrow_records WHERE issue_date>=DATE_SUB(CURDATE(),INTERVAL 11 MONTH)
    GROUP BY DATE_FORMAT(issue_date,'%Y-%m') ORDER BY month`);
  res.json(rows);
}
export async function notifications(req,res) {
  const [rows]=await pool.query('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 100'); res.json(rows);
}
export async function readNotification(req,res) {
  const [r]=await pool.query('UPDATE notifications SET is_read=1 WHERE id=?',[req.params.id]);
  if(!r.affectedRows) throw new AppError('Notification not found.',404); res.json({message:'Notification marked as read.'});
}
export async function adminProfile(req,res) {
  const [rows]=await pool.query('SELECT id,name,email,role,created_at FROM admins WHERE id=?',[req.admin.id]);
  if(!rows[0]) throw new AppError('Admin not found.',404); res.json(rows[0]);
}
export async function updateAdminProfile(req,res) {
  const {name,email}=req.body; if(!name?.trim()||!email?.trim()) throw new AppError('Name and email are required.');
  await pool.query('UPDATE admins SET name=?,email=? WHERE id=?',[name.trim(),email.toLowerCase().trim(),req.admin.id]);
  res.json({message:'Profile updated.'});
}
