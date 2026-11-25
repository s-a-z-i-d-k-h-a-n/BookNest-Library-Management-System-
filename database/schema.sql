-- Clean local development schema ONLY. Review the existing BookNest schema before integration.
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS return_records;
DROP TABLE IF EXISTS borrow_records;
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS members;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS admins;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE admins (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin','librarian') NOT NULL DEFAULT 'librarian',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE categories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(500) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE members (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  member_code VARCHAR(40) NOT NULL UNIQUE,
  name VARCHAR(140) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  phone VARCHAR(30) NULL,
  address VARCHAR(500) NULL,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  joined_at DATE NOT NULL DEFAULT (CURRENT_DATE),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_members_name (name),
  INDEX idx_members_status (status)
) ENGINE=InnoDB;

CREATE TABLE books (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  isbn VARCHAR(20) NULL UNIQUE,
  title VARCHAR(220) NOT NULL,
  author VARCHAR(180) NOT NULL,
  publisher VARCHAR(180) NULL,
  category_id BIGINT UNSIGNED NULL,
  publication_year SMALLINT UNSIGNED NULL,
  total_copies INT UNSIGNED NOT NULL DEFAULT 1,
  available_copies INT UNSIGNED NOT NULL DEFAULT 1,
  description TEXT NULL,
  cover_image_url VARCHAR(1000) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_books_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_book_copies CHECK (available_copies <= total_copies),
  INDEX idx_books_title (title),
  INDEX idx_books_author (author),
  INDEX idx_books_category (category_id)
) ENGINE=InnoDB;

CREATE TABLE borrow_records (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  book_id BIGINT UNSIGNED NOT NULL,
  member_id BIGINT UNSIGNED NOT NULL,
  issued_by BIGINT UNSIGNED NULL,
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  status ENUM('issued','returned') NOT NULL DEFAULT 'issued',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_borrow_book FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE RESTRICT,
  CONSTRAINT fk_borrow_member FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE RESTRICT,
  CONSTRAINT fk_borrow_admin FOREIGN KEY (issued_by) REFERENCES admins(id) ON DELETE SET NULL,
  CONSTRAINT chk_borrow_dates CHECK (due_date >= issue_date),
  INDEX idx_borrow_status_due (status, due_date),
  INDEX idx_borrow_member (member_id),
  INDEX idx_borrow_book (book_id)
) ENGINE=InnoDB;

CREATE TABLE return_records (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  borrow_id BIGINT UNSIGNED NOT NULL UNIQUE,
  returned_by BIGINT UNSIGNED NULL,
  return_date DATE NOT NULL,
  notes VARCHAR(500) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_return_borrow FOREIGN KEY (borrow_id) REFERENCES borrow_records(id) ON DELETE RESTRICT,
  CONSTRAINT fk_return_admin FOREIGN KEY (returned_by) REFERENCES admins(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE notifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  message VARCHAR(1000) NOT NULL,
  type ENUM('info','warning','success') NOT NULL DEFAULT 'info',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notifications_read_created (is_read, created_at)
) ENGINE=InnoDB;

INSERT INTO categories (name, description) VALUES
('Computer Science','Programming, software and computing'),
('Literature','Fiction, poetry and classic literature'),
('Science','Natural and applied sciences'),
('Business','Management, economics and entrepreneurship');

INSERT INTO books (isbn,title,author,publisher,category_id,publication_year,total_copies,available_copies,description) VALUES
('9780131103627','The C Programming Language','Brian W. Kernighan','Prentice Hall',1,1988,5,5,'A classic introduction to C programming.'),
('9780262033848','Introduction to Algorithms','Thomas H. Cormen et al.','MIT Press',1,2009,4,3,'A comprehensive algorithms textbook.'),
('9780141439518','Pride and Prejudice','Jane Austen','Penguin Classics',2,1813,3,3,'A classic novel.'),
('9781449369415','Learning Python','Mark Lutz','O’Reilly Media',1,2013,2,2,'A practical Python programming guide.');

INSERT INTO members (member_code,name,email,phone,status) VALUES
('BN-1001','Ayesha Rahman','ayesha@example.com','01700000001','active'),
('BN-1002','Tanvir Hasan','tanvir@example.com','01700000002','active'),
('BN-1003','Nusrat Jahan','nusrat@example.com','01700000003','inactive');

INSERT INTO notifications (title,message,type) VALUES
('Welcome to BookNest Admin','Your library administration workspace is ready.','success'),
('Review overdue records','Check the overdue section regularly to follow up on late returns.','warning');
