import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const EMPTY_FORM = {
  isbn: "",
  title: "",
  author_id: "",
  category_id: "",
  publisher: "",
  publication_year: "",
  format: "ebook",
  is_free: 1,
  external_read_url: "",
  description: "",
};

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [books, setBooks] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const isStaff =
    user && (user.role === "librarian" || user.role === "super_admin");

  const loadData = async () => {
    setLoading(true);
    try {
      const [booksRes, authorsRes, catsRes] = await Promise.all([
        api.get("/books"),
        api.get("/authors"),
        api.get("/categories"),
      ]);
      setBooks(booksRes.data.books || []);
      setAuthors(authorsRes.data.authors || []);
      setCategories(catsRes.data.categories || []);
    } catch {
      setError("Failed to load dashboard data from the backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isStaff) {
      loadData();
    }
  }, [isStaff]);

  if (authLoading) {
    return (
      <main className="container">
        <p>Checking session...</p>
      </main>
    );
  }

  if (!isStaff) {
    return <Navigate to="/login" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "is_free" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      if (editingId) {
        await api.put(`/books/${editingId}`, form);
        setMessage("Book updated successfully.");
      } else {
        await api.post("/books", form);
        setMessage("Book added successfully.");
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save book.");
    }
  };

  const handleEdit = (book) => {
    setEditingId(book.id);
    setMessage("");
    setError("");
    setForm({
      isbn: book.isbn || "",
      title: book.title || "",
      author_id: book.author_id || "",
      category_id: book.category_id || "",
      publisher: book.publisher || "",
      publication_year: book.publication_year || "",
      format: book.format || "ebook",
      is_free: book.is_free ? 1 : 0,
      external_read_url: book.external_read_url || "",
      description: book.description || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (book) => {
    if (!window.confirm(`Delete "${book.title}"?`)) return;
    setMessage("");
    setError("");
    try {
      await api.delete(`/books/${book.id}`);
      setMessage(`Deleted "${book.title}".`);
      if (editingId === book.id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete book.");
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setMessage("");
    setError("");
  };

  return (
    <main className="container">
      <div className="dashboard-header">
        <div>
          <h1>Staff Dashboard</h1>
          <p className="nav-user">
            Manage BookNest catalog ({books.length} books, {categories.length}{" "}
            categories, {authors.length} authors)
          </p>
        </div>
      </div>

      <section className="panel">
        <h2>{editingId ? `Edit Book #${editingId}` : "Add New Book"}</h2>

        {message && <div className="alert-success">{message}</div>}
        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="isbn">ISBN *</label>
              <input
                id="isbn"
                name="isbn"
                value={form.isbn}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input
                id="title"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="author_id">Author *</label>
              <select
                id="author_id"
                name="author_id"
                value={form.author_id}
                onChange={handleChange}
                required
              >
                <option value="">Select author...</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="category_id">Category *</label>
              <select
                id="category_id"
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                required
              >
                <option value="">Select category...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="publisher">Publisher</label>
              <input
                id="publisher"
                name="publisher"
                value={form.publisher}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="publication_year">Publication Year</label>
              <input
                id="publication_year"
                name="publication_year"
                type="number"
                value={form.publication_year}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="format">Format</label>
              <select
                id="format"
                name="format"
                value={form.format}
                onChange={handleChange}
              >
                <option value="ebook">eBook</option>
                <option value="physical">Physical</option>
                <option value="both">Both</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="is_free">Access Type</label>
              <select
                id="is_free"
                name="is_free"
                value={form.is_free}
                onChange={handleChange}
              >
                <option value={1}>Free</option>
                <option value={0}>Restricted / Physical Only</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: "0.85rem" }}>
            <label htmlFor="external_read_url">Read Online URL</label>
            <input
              id="external_read_url"
              name="external_read_url"
              type="url"
              placeholder="https://..."
              value={form.external_read_url}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editingId ? "Update Book" : "Add Book"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleCancelEdit}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel">
        <h2>All Books ({books.length})</h2>
        {loading ? (
          <p>Loading books...</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Category</th>
                  <th>Format</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book.id}>
                    <td>{book.id}</td>
                    <td>{book.title}</td>
                    <td>{book.author_name}</td>
                    <td>{book.category_name}</td>
                    <td>{book.format}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => handleEdit(book)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(book)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}