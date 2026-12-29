import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function MyBorrowsPage() {
  const { user, loading: authLoading } = useAuth();
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadBorrows = async () => {
    setLoading(true);
    try {
      const res = await api.get("/borrows/my");
      setBorrows(res.data.borrows || []);
    } catch {
      setError("Could not load your borrowed books.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadBorrows();
    }
  }, [user]);

  if (authLoading) {
    return (
      <main className="container">
        <p>Checking session...</p>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleReturn = async (id) => {
    setMessage("");
    setError("");
    try {
      const res = await api.put(`/borrows/${id}/return`);
      setMessage(res.data.message);
      await loadBorrows();
    } catch (err) {
      setError(err.response?.data?.message || "Could not return book.");
    }
  };

  const activeCount = borrows.filter((b) => b.status === "borrowed").length;

  return (
    <main className="container">
      <div className="dashboard-header">
        <div>
          <h1>My Borrowed Books</h1>
          <p className="nav-user">
            Active loans: <strong>{activeCount} / 4</strong> (14-day loan period)
          </p>
        </div>
        <Link to="/" className="btn btn-outline">
          Browse Catalog
        </Link>
      </div>

      {message && <div className="alert-success">{message}</div>}
      {error && <div className="alert-error">{error}</div>}

      <section className="panel">
        {loading ? (
          <p>Loading your borrow history...</p>
        ) : borrows.length === 0 ? (
          <p>
            You haven&apos;t borrowed any books yet.{" "}
            <Link to="/" style={{ color: "var(--primary)", fontWeight: 600 }}>
              Browse the catalog
            </Link>{" "}
            to get started!
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Borrowed</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Fine</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {borrows.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Link
                        to={`/books/${item.book_id}`}
                        className="book-title-link"
                      >
                        <strong>{item.title}</strong>
                      </Link>
                    </td>
                    <td>{item.author_name}</td>
                    <td>{new Date(item.borrowed_at).toLocaleDateString()}</td>
                    <td>{new Date(item.due_date).toLocaleDateString()}</td>
                    <td>
                      <span
                        className={`badge ${
                          item.status === "returned"
                            ? "badge-free"
                            : "badge-warn"
                        }`}
                        style={{ textTransform: "capitalize" }}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td>{Number(item.fine_amount || 0).toFixed(2)}</td>
                    <td>
                      {item.status === "borrowed" ? (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleReturn(item.id)}
                        >
                          Return
                        </button>
                      ) : (
                        <span className="nav-user">Completed</span>
                      )}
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