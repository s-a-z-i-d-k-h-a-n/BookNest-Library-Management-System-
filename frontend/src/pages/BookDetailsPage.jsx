import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function BookDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [borrowMsg, setBorrowMsg] = useState("");
  const [borrowErr, setBorrowErr] = useState("");
  const [borrowing, setBorrowing] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError("");
    setBorrowMsg("");
    setBorrowErr("");

    api
      .get(`/books/${id}`)
      .then((res) => setBook(res.data.book || res.data))
      .catch((err) => {
        if (err.response?.status === 404) {
          setError("Book not found.");
        } else {
          setError(
            "Could not load book details. Make sure the backend is running."
          );
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleBorrow = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    setBorrowMsg("");
    setBorrowErr("");
    setBorrowing(true);

    try {
      const res = await api.post("/borrows", { book_id: book.id });
      setBorrowMsg(
        `${res.data.message} Due: ${new Date(
          res.data.due_date
        ).toLocaleDateString()}`
      );
      const updated = await api.get(`/books/${id}`);
      setBook(updated.data.book || updated.data);
    } catch (err) {
      setBorrowErr(err.response?.data?.message || "Could not borrow book.");
    } finally {
      setBorrowing(false);
    }
  };

  if (loading) {
    return (
      <main className="container">
        <p>Loading book details...</p>
      </main>
    );
  }

  if (error || !book) {
    return (
      <main className="container">
        <Link to="/" className="back-link">
          &larr; Back to Catalog
        </Link>
        <div className="alert-error">{error || "Book not found."}</div>
      </main>
    );
  }

  const totalCopies = Number(book.total_copies ?? 0);
  const availableCopies = Number(book.available_copies ?? 0);
  const isPhysicalAvailable = totalCopies > 0 && availableCopies > 0;
  const canBorrow = totalCopies === 0 || isPhysicalAvailable;

  return (
    <main className="container">
      <Link to="/" className="back-link">
        &larr; Back to Catalog
      </Link>

      <article className="details-card">
        <div className="details-header">
          {book.category_name && (
            <span className="badge">{book.category_name}</span>
          )}
          {book.is_free === 1 && (
            <span className="badge badge-free">Free eBook</span>
          )}
          {book.format && (
            <span className="badge" style={{ textTransform: "capitalize" }}>
              {book.format}
            </span>
          )}
          {totalCopies > 0 ? (
            <span
              className={`badge ${
                isPhysicalAvailable ? "badge-free" : "badge-warn"
              }`}
            >
              {isPhysicalAvailable
                ? `${availableCopies} of ${totalCopies} copies available`
                : "All copies currently borrowed"}
            </span>
          ) : (
            <span className="badge badge-free">Digital / Online Access</span>
          )}
        </div>

        <h1 className="details-title">{book.title}</h1>
        <p className="details-author">
          by <strong>{book.author_name || "Unknown Author"}</strong>
        </p>

        <p className="details-description">
          {book.description || "No description available for this book."}
        </p>

        <div className="details-meta-grid">
          <div className="meta-item">
            <span className="meta-label">ISBN</span>
            <span className="meta-value">{book.isbn || "N/A"}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Publisher</span>
            <span className="meta-value">{book.publisher || "N/A"}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Publication Year</span>
            <span className="meta-value">{book.publication_year || "N/A"}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Format</span>
            <span
              className="meta-value"
              style={{ textTransform: "capitalize" }}
            >
              {book.format || "N/A"}
            </span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Total Copies</span>
            <span className="meta-value">{totalCopies}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Available Copies</span>
            <span className="meta-value">{availableCopies}</span>
          </div>
        </div>

        {borrowMsg && <div className="alert-success">{borrowMsg}</div>}
        {borrowErr && <div className="alert-error">{borrowErr}</div>}

        <div className="details-actions">
          <button
            onClick={handleBorrow}
            className="btn btn-primary"
            disabled={borrowing || !canBorrow}
          >
            {borrowing
              ? "Borrowing..."
              : canBorrow
              ? "Borrow Book (14 Days)"
              : "Out of Stock"}
          </button>

          {book.external_read_url && (
            <a
              href={book.external_read_url}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline"
            >
              Read Online
            </a>
          )}
          {book.file_url && (
            <a
              href={book.file_url}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline"
            >
              Open eBook File
            </a>
          )}
          <Link to="/" className="btn btn-outline">
            Browse More Books
          </Link>
        </div>
      </article>
    </main>
  );
}