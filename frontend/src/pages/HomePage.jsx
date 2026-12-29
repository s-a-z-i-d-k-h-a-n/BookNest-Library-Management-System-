import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function HomePage() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");

    const params = {};
    if (search.trim()) params.search = search.trim();
    if (selectedCategory) params.category_id = selectedCategory;

    api
      .get("/books", { params })
      .then((res) => setBooks(res.data.books || []))
      .catch(() =>
        setError("Could not load books. Make sure the backend server is running.")
      )
      .finally(() => setLoading(false));
  }, [search, selectedCategory]);

  return (
    <main className="container">
      <section className="hero">
        <h1>BookNest Digital Library</h1>
        <p>
          Browse free educational and literary eBooks across {categories.length || 0} categories.
        </p>
      </section>

      <div className="filters">
        <input
          type="text"
          placeholder="Search by title, author, ISBN, or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name} ({cat.book_count})
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <p>Loading books...</p>
      ) : (
        <>
          <p className="count-label">
            Showing {books.length} {books.length === 1 ? "book" : "books"}
          </p>

          {books.length === 0 ? (
            <p>No books match your search.</p>
          ) : (
            <div className="book-grid">
              {books.map((book) => (
                <article key={book.id} className="book-card">
                  <div className="book-meta">
                    <span className="badge">{book.category_name}</span>
                    {book.is_free === 1 && (
                      <span className="badge badge-free">Free eBook</span>
                    )}
                  </div>

                  <h3>
                    <Link to={`/books/${book.id}`} className="book-title-link">
                      {book.title}
                    </Link>
                  </h3>

                  <p className="book-author">
                    {book.author_name}
                    {book.publication_year ? ` · ${book.publication_year}` : ""}
                  </p>
                  <p className="book-desc">
                    {book.description || "No description available."}
                  </p>

                  <div className="book-actions">
                    <Link to={`/books/${book.id}`} className="btn btn-outline">
                      View Details
                    </Link>
                    {book.external_read_url && (
                      <a
                        href={book.external_read_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-primary"
                      >
                        Read Online
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}