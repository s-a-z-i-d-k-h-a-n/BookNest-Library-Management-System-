-- ============================================================
-- Library Management System — Seed Data
-- Database: library_management_db
-- 40 Free Readable eBooks | 10 Categories | 37 Authors
-- ============================================================

USE library_management_db;

-- 1. DEFAULT ROLES (3)
INSERT IGNORE INTO roles (id, role_name, description) VALUES
  (1, 'member', 'Registered library member'),
  (2, 'librarian', 'Library staff managing books, requests, issues, and returns'),
  (3, 'super_admin', 'Administrator with full control over users and settings');

-- 2. DEMO USERS (3 — placeholder hashes replaced in Step 4 with bcrypt)
INSERT IGNORE INTO users (id, full_name, username, email, password_hash, phone, address, role_id, status) VALUES
  (1, 'System Admin', 'admin1', 'admin@library.edu', 'TEMP_HASH_UPDATE_IN_STEP_4', '01700000001', 'Dhaka, Bangladesh', 3, 'active'),
  (2, 'Main Librarian', 'librarian1', 'librarian@library.edu', 'TEMP_HASH_UPDATE_IN_STEP_4', '01700000002', 'SIMT Engineering College', 2, 'active'),
  (3, 'Demo Member', 'member1', 'member@library.edu', 'TEMP_HASH_UPDATE_IN_STEP_4', '01700000003', 'Dhaka, Bangladesh', 1, 'active');

-- 3. CATEGORIES (10)
INSERT IGNORE INTO categories (id, name, description) VALUES
  (1,  'Computer Science', 'Algorithms, operating systems, programming, and data structures'),
  (2,  'Software Engineering', 'JavaScript, Git, clean software practices, and functional thinking'),
  (3,  'Networking', 'Computer networks, HTTP, TCP/IP, and socket programming'),
  (4,  'AI & Data Science', 'Deep learning, data science, probability, and statistics'),
  (5,  'Mathematics', 'Linear algebra, proofs, calculus, and discrete math'),
  (6,  'Classics & Fiction', 'Public-domain novels and timeless literature'),
  (7,  'Comedy', 'Classic comic novels, satire, plays, and witty short stories'),
  (8,  'Adventure', 'Classic voyages, exploration, survival, and action fiction'),
  (9,  'World Knowledge', 'World geography, history, society, and global facts'),
  (10, 'News', 'Journalism, digital news research, media literacy, and press history');

-- 4. AUTHORS (37)
INSERT IGNORE INTO authors (id, name, bio) VALUES
  (1,  'Allen B. Downey', 'Author of open-access Think Python, Think Stats, and Think Bayes'),
  (2,  'Remzi & Andrea Arpaci-Dusseau', 'Authors of Operating Systems: Three Easy Pieces'),
  (3,  'Brad Miller & David Ranum', 'Authors of Problem Solving with Algorithms and Data Structures'),
  (4,  'David J. Eck', 'Author of Introduction to Programming Using Java'),
  (5,  'Marijn Haverbeke', 'Author of Eloquent JavaScript (open edition)'),
  (6,  'Scott Chacon & Ben Straub', 'Authors of Pro Git (open edition)'),
  (7,  'Kyle Simpson', 'Author of You Don''t Know JS Yet'),
  (8,  'Brian Harvey & Matthew Wright', 'Authors of Simply Scheme'),
  (9,  'Peter L. Dordal', 'Author of An Introduction to Computer Networks'),
  (10, 'Ilya Grigorik', 'Author of High Performance Browser Networking'),
  (11, 'Brian "Beej" Hall', 'Author of Beej''s Guide to Network Programming'),
  (12, 'Larry Peterson & Bruce Davie', 'Authors of Computer Networks: A Systems Approach'),
  (13, 'Aston Zhang et al.', 'Authors of Dive into Deep Learning'),
  (14, 'Jake VanderPlas', 'Author of Python Data Science Handbook'),
  (15, 'Sheldon Axler', 'Author of Linear Algebra Done Right (open edition)'),
  (16, 'Richard Hammack', 'Author of Book of Proof'),
  (17, 'David Guichard', 'Author of Calculus — Early Transcendentals'),
  (18, 'Oscar Levin', 'Author of Discrete Mathematics: An Open Introduction'),
  (19, 'Jane Austen', 'Classic English novelist'),
  (20, 'H. G. Wells', 'Pioneer of science fiction'),
  (21, 'Arthur Conan Doyle', 'Creator of Sherlock Holmes'),
  (22, 'Mary Shelley', 'Author of Frankenstein'),
  (23, 'Jerome K. Jerome', 'English writer and humorist known for Three Men in a Boat'),
  (24, 'Oscar Wilde', 'Irish playwright and novelist famed for sharp wit and comedy'),
  (25, 'Mark Twain', 'American author known for humorous travelogues and novels'),
  (26, 'P. G. Wodehouse', 'English author famous for the Jeeves and Wooster comic stories'),
  (27, 'Robert Louis Stevenson', 'Scottish novelist celebrated for adventure classics'),
  (28, 'Jules Verne', 'French pioneer of adventure and science fiction'),
  (29, 'Jack London', 'American novelist known for wilderness adventure stories'),
  (30, 'Alexandre Dumas', 'French author of classic historical adventure novels'),
  (31, 'Caitlin Finlayson', 'Geography professor and author of World Regional Geography'),
  (32, 'Eugene Berger et al.', 'University historians and authors of World History to 1500'),
  (33, 'OpenStax', 'Nonprofit open-access textbook publisher at Rice University'),
  (34, 'CIA', 'Publisher of the archived public-domain World Factbook reference'),
  (35, 'Reuters Institute for the Study of Journalism', 'Global journalism research center at the University of Oxford'),
  (36, 'UNESCO', 'United Nations agency publishing open journalism and media resources'),
  (37, 'Charles A. Dana', '19th-century journalist and editor of the New York Sun');

-- 5. BOOKS (40 — ALL FREE READABLE eBOOKS)
INSERT IGNORE INTO books
  (id, isbn, title, author_id, category_id, publisher, publication_year, description, cover_url, is_free, format, file_url, external_read_url)
VALUES
  -- Category 1: Computer Science (4)
  (1,  '9781098155438', 'Think Python (3rd Ed.)', 1, 1, 'Green Tea Press', 2024, 'Free introductory guide to Python programming and computational thinking.', '', 1, 'ebook', NULL, 'https://allendowney.github.io/ThinkPython/'),
  (2,  '9781985086593', 'Operating Systems: Three Easy Pieces', 2, 1, 'Arpaci-Dusseau Books', 2023, 'Free classic textbook covering virtualization, concurrency, and persistence.', '', 1, 'ebook', NULL, 'https://pages.cs.wisc.edu/~remzi/OSTEP/'),
  (3,  '9781590282571', 'Problem Solving with Algorithms & Data Structures', 3, 1, 'Runestone Academy', 2022, 'Interactive free textbook teaching data structures and algorithms using Python.', '', 1, 'ebook', NULL, 'https://runestone.academy/ns/books/published/pythonds/index.html'),
  (4,  '9781616100667', 'Introduction to Programming Using Java', 4, 1, 'HWS Open', 2023, 'Free university textbook covering Java fundamentals, OOP, and GUI design.', '', 1, 'ebook', NULL, 'https://math.hws.edu/javanotes/'),

  -- Category 2: Software Engineering (4)
  (5,  '9781718504103', 'Eloquent JavaScript (4th Ed.)', 5, 2, 'No Starch / Open', 2024, 'Modern free introduction to JavaScript, the browser, and Node.js.', '', 1, 'ebook', NULL, 'https://eloquentjavascript.net/'),
  (6,  '9781484200773', 'Pro Git (2nd Ed.)', 6, 2, 'Apress / Open', 2022, 'Complete free reference for Git version control and GitHub workflows.', '', 1, 'ebook', NULL, 'https://git-scm.com/book/en/v2'),
  (7,  '9781098123994', 'You Don''t Know JS Yet: Get Started', 7, 2, 'Open Source', 2020, 'Deep dive into core JavaScript mechanics, free to read online.', '', 1, 'ebook', NULL, 'https://github.com/getify/You-Dont-Know-JS'),
  (8,  '9780262082815', 'Simply Scheme', 8, 2, 'MIT Press / Open', 1999, 'Free introduction to computer science concepts through functional thinking.', '', 1, 'ebook', NULL, 'https://people.eecs.berkeley.edu/~bh/ss-toc2.html'),

  -- Category 3: Networking (4)
  (9,  '9781607820222', 'An Introduction to Computer Networks', 9, 3, 'Loyola Open', 2024, 'Free comprehensive textbook covering TCP/IP, routing, HTTP, and security.', '', 1, 'ebook', NULL, 'https://intronetworks.cs.luc.edu/'),
  (10, '9781492031215', 'High Performance Browser Networking', 10, 3, 'Open Web Edition', 2020, 'Free guide to web performance, TLS, HTTP/2, and WebSockets.', '', 1, 'ebook', NULL, 'https://hpbn.co/'),
  (11, '9781593275648', 'Beej''s Guide to Network Programming', 11, 3, 'Open Guide', 2024, 'Popular free beginner-friendly guide to socket programming.', '', 1, 'ebook', NULL, 'https://beej.us/guide/bgnet/'),
  (12, '9780128182000', 'Computer Networks: A Systems Approach', 12, 3, 'Systems Approach Open', 2024, 'Open-source textbook on network architecture, protocols, and distributed systems.', '', 1, 'ebook', NULL, 'https://book.systemsapproach.org/'),

  -- Category 4: AI & Data Science (4)
  (13, '9781009389433', 'Dive into Deep Learning', 13, 4, 'Cambridge / Open', 2023, 'Free interactive deep learning textbook with PyTorch/JAX code.', '', 1, 'ebook', NULL, 'https://d2l.ai/'),
  (14, '9781491912058', 'Python Data Science Handbook', 14, 4, 'O''Reilly / Open', 2023, 'Free online handbook for NumPy, Pandas, Matplotlib, and Scikit-Learn.', '', 1, 'ebook', NULL, 'https://jakevdp.github.io/PythonDataScienceHandbook/'),
  (15, '9781491907337', 'Think Stats (2nd Ed.)', 1, 4, 'Green Tea Press', 2020, 'Free probability and statistics guide for programmers using Python.', '', 1, 'ebook', NULL, 'https://allendowney.github.io/ThinkStats/'),
  (16, '9781491946008', 'Think Bayes (2nd Ed.)', 1, 4, 'Green Tea Press', 2021, 'Free introduction to Bayesian statistics in Python.', '', 1, 'ebook', NULL, 'https://allendowney.github.io/ThinkBayes2/'),

  -- Category 5: Mathematics (4)
  (17, '9783031410253', 'Linear Algebra Done Right (4th Ed.)', 15, 5, 'Springer Open', 2024, 'Open-access textbook on vector spaces, linear maps, and eigenvalues.', '', 1, 'ebook', NULL, 'https://linear.axler.net/'),
  (18, '9780989472128', 'Book of Proof (3rd Ed.)', 16, 5, 'VCU Open', 2018, 'Free introduction to mathematical proofs, logic, sets, and relations.', '', 1, 'ebook', NULL, 'https://www.people.vcu.edu/~rhammack/BookOfProof/'),
  (19, '9781938168154', 'Calculus — Early Transcendentals', 17, 5, 'Whitman Open', 2023, 'Free textbook covering limits, derivatives, integrals, and series.', '', 1, 'ebook', NULL, 'https://www.whitman.edu/mathematics/calculus_online/'),
  (20, '9781792901690', 'Discrete Mathematics: An Open Introduction', 18, 5, 'Open Textbook', 2023, 'Free CSE-friendly discrete math book covering logic, graphs, and combinatorics.', '', 1, 'ebook', NULL, 'https://discrete.openmathbooks.org/dmoi3.html'),

  -- Category 6: Classics & Fiction (4)
  (21, '9780141439518', 'Pride and Prejudice', 19, 6, 'Project Gutenberg', 1813, 'Classic public-domain romance novel by Jane Austen.', '', 1, 'ebook', NULL, 'https://www.gutenberg.org/ebooks/1342'),
  (22, '9780486284729', 'The Time Machine', 20, 6, 'Project Gutenberg', 1895, 'Classic public-domain science fiction novella by H. G. Wells.', '', 1, 'ebook', NULL, 'https://www.gutenberg.org/ebooks/35'),
  (23, '9780486474915', 'The Adventures of Sherlock Holmes', 21, 6, 'Project Gutenberg', 1892, 'Twelve classic detective stories in the public domain.', '', 1, 'ebook', NULL, 'https://www.gutenberg.org/ebooks/1661'),
  (24, '9780486282114', 'Frankenstein', 22, 6, 'Project Gutenberg', 1818, 'Mary Shelley''s gothic classic, free in the public domain.', '', 1, 'ebook', NULL, 'https://www.gutenberg.org/ebooks/84'),

  -- Category 7: Comedy (4)
  (25, '9798238003085', 'Three Men in a Boat', 23, 7, 'Project Gutenberg', 1889, 'A comic account of three friends and a dog boating up the Thames.', '', 1, 'ebook', NULL, 'https://www.gutenberg.org/ebooks/308'),
  (26, '9798238008448', 'The Importance of Being Earnest', 24, 7, 'Project Gutenberg', 1895, 'A witty farcical comedy satirizing Victorian society and identity.', '', 1, 'ebook', NULL, 'https://www.gutenberg.org/ebooks/844'),
  (27, '9798238031767', 'The Innocents Abroad', 25, 7, 'Project Gutenberg', 1869, 'Mark Twain''s humorous chronicle of a voyage through Europe and the Middle East.', '', 1, 'ebook', NULL, 'https://www.gutenberg.org/ebooks/3176'),
  (28, '9798238081649', 'My Man Jeeves', 26, 7, 'Project Gutenberg', 1919, 'Eight classic comic short stories introducing Bertie Wooster and Jeeves.', '', 1, 'ebook', NULL, 'https://www.gutenberg.org/ebooks/8164'),

  -- Category 8: Adventure (4)
  (29, '9780486275598', 'Treasure Island', 27, 8, 'Project Gutenberg', 1883, 'Classic high-seas adventure of pirates, maps, and buried treasure.', '', 1, 'ebook', NULL, 'https://www.gutenberg.org/ebooks/120'),
  (30, '9780486411118', 'Around the World in Eighty Days', 28, 8, 'Project Gutenberg', 1872, 'Phileas Fogg races across the globe against time in this classic voyage.', '', 1, 'ebook', NULL, 'https://www.gutenberg.org/ebooks/103'),
  (31, '9780486264738', 'The Call of the Wild', 29, 8, 'Project Gutenberg', 1903, 'A domesticated dog fights to survive in the harsh Yukon wilderness.', '', 1, 'ebook', NULL, 'https://www.gutenberg.org/ebooks/215'),
  (32, '9780140449266', 'The Count of Monte Cristo', 30, 8, 'Project Gutenberg', 1844, 'Epic tale of betrayal, daring escape, hidden treasure, and revenge.', '', 1, 'ebook', NULL, 'https://www.gutenberg.org/ebooks/1184'),

  -- Category 9: World Knowledge (4)
  (33, '9781946135483', 'World Regional Geography', 31, 9, 'Open Textbook Library', 2019, 'Concise open textbook covering global regions, cultures, climate, and geopolitics.', '', 1, 'ebook', NULL, 'https://open.umn.edu/opentextbooks/textbooks/world-regional-geography'),
  (34, '9781940771250', 'World History: Cultures, States, and Societies to 1500', 32, 9, 'ALG Open Textbooks', 2016, 'Comprehensive open-access introduction to world history from prehistory to 1500.', '', 1, 'ebook', NULL, 'https://oer.galileo.usg.edu/history-textbooks/2/'),
  (35, '9781951693367', 'Introduction to Sociology 3e', 33, 9, 'OpenStax', 2021, 'Free peer-reviewed textbook exploring culture, institutions, and global society.', '', 1, 'ebook', NULL, 'https://openstax.org/details/books/introduction-sociology-3e'),
  (36, '9781510778429', 'The World Factbook (Archive)', 34, 9, 'Public Domain Archive', 2026, 'Archived public-domain reference of world countries, demographics, and geography.', '', 1, 'ebook', NULL, 'https://worldfactbookarchive.org/'),

  -- Category 10: News (4)
  (37, '9781916050266', 'Digital News Report 2026', 35, 10, 'Reuters Institute', 2026, 'Global annual study on news consumption, trust, video platforms, and AI.', '', 1, 'ebook', NULL, 'https://reutersinstitute.politics.ox.ac.uk/digital-news-report/2026'),
  (38, '9789231002816', 'Journalism, ''Fake News'' & Disinformation', 36, 10, 'UNESCO', 2018, 'Free open-access handbook for journalism, fact-checking, and media literacy.', '', 1, 'ebook', NULL, 'https://unesdoc.unesco.org/ark:/48223/pf0000265552'),
  (39, '9789231000000', 'Is journalism old news?', 36, 10, 'UNESCO Digital Library', 2026, 'The UNESCO Courier issue exploring how journalism adapts to AI and social media.', '', 1, 'ebook', NULL, 'https://unesdoc.unesco.org/ark:/48223/pf0000398668_eng'),
  (40, '9781421800000', 'The Art of Newspaper Making', 37, 10, 'Public Domain', 1895, 'Three classic lectures on journalism, reporting, and running a newspaper.', '', 1, 'ebook', NULL, 'https://www.gutenberg.org/ebooks/65868');

-- 6. SYSTEM SETTINGS (3)
INSERT IGNORE INTO system_settings (setting_key, setting_value, description) VALUES
  ('max_borrow_limit', '3', 'Maximum number of physical books a member can borrow at once'),
  ('loan_duration_days', '14', 'Default borrowing period in days'),
  ('daily_fine_amount', '10', 'Overdue fine per day in BDT (Taka)');