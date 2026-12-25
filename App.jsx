
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api/books";

const emptyForm = {
  title: "",
  author: "",
  category: "",
  isbn: "",
  quantity: ""
};

function App() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(emptyForm);

  async function loadBooks() {
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error("Unable to load books");
      const data = await response.json();
      setBooks(data);
    } catch {
      setMessage("Backend connection failed. Please check server.");
    }
  }

  useEffect(() => {
    loadBooks();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setMessage("");
  }

  function openEditForm(book) {
    setEditingId(book.id);
    setForm({
      title: book.title,
      author: book.author,
      category: book.category,
      isbn: book.isbn,
      quantity: String(book.quantity)
    });
    setShowForm(true);
    setMessage("");
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function saveBook(e) {
    e.preventDefault();

    const isEditing = editingId !== null;
    const url = isEditing ? `${API}/${editingId}` : API;

    try {
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          quantity: Number(form.quantity)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to save book");
        return;
      }

      setMessage(
        isEditing
          ? "Book updated successfully!"
          : "Book added successfully!"
      );

      closeForm();
      await loadBooks();
    } catch {
      setMessage("Backend connection failed.");
    }
  }

  async function deleteBook(id) {
    if (!window.confirm("Are you sure you want to delete this book?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();
      setMessage(data.message);

      if (response.ok) {
        await loadBooks();
      }
    } catch {
      setMessage("Unable to delete book.");
    }
  }

  const filteredBooks = books.filter(book =>
    `${book.title} ${book.author} ${book.category} ${book.isbn}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalBooks = books.reduce((sum, book) => sum + book.quantity, 0);
  const availableBooks = books.reduce((sum, book) => sum + book.available, 0);
  const categories = new Set(books.map(book => book.category)).size;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">📚 BookNest</div>
        <p className="menu-title">MAIN MENU</p>
        <div className="menu active">▦ Dashboard</div>
        <div className="menu">▤ Books Collection</div>
        <div className="menu">👥 Members</div>
        <div className="menu">↗ Issue & Returns</div>
        <div className="menu">⚙ Settings</div>
        <div className="sidebar-bottom">Library Management System</div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h2>Library Dashboard</h2>
            <p>Welcome back! Here's your library overview.</p>
          </div>
          <div className="admin">👤 Admin</div>
        </header>

        <section className="welcome">
          <div>
            <h1>Manage Your Library 📖</h1>
            <p>Organize books and keep your collection updated.</p>
          </div>
          <button className="add-btn" onClick={openAddForm}>
            + Add New Book
          </button>
        </section>

        {message && (
          <div className="message">
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        {showForm && (
          <section className="form-card">
            <h3>{editingId ? "Edit Book Details" : "Add a New Book"}</h3>

            <form onSubmit={saveBook}>
              <div className="form-grid">
                <input
                  name="title"
                  placeholder="Book Title"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
                <input
                  name="author"
                  placeholder="Author Name"
                  value={form.author}
                  onChange={handleChange}
                  required
                />
                <input
                  name="category"
                  placeholder="Category"
                  value={form.category}
                  onChange={handleChange}
                  required
                />
                <input
                  name="isbn"
                  placeholder="ISBN Number"
                  value={form.isbn}
                  onChange={handleChange}
                  required
                />
                <input
                  name="quantity"
                  type="number"
                  min="0"
                  placeholder="Quantity"
                  value={form.quantity}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-actions">
                <button className="add-btn" type="submit">
                  {editingId ? "Update Book" : "Save Book"}
                </button>
                <button
                  className="cancel-btn"
                  type="button"
                  onClick={closeForm}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="stats">
          <div className="stat-card">
            <span>📚</span>
            <p>Total Book Copies</p>
            <h2>{totalBooks}</h2>
          </div>
          <div className="stat-card">
            <span>📖</span>
            <p>Available Copies</p>
            <h2>{availableBooks}</h2>
          </div>
          <div className="stat-card">
            <span>🏷️</span>
            <p>Categories</p>
            <h2>{categories}</h2>
          </div>
          <div className="stat-card">
            <span>📋</span>
            <p>Book Titles</p>
            <h2>{books.length}</h2>
          </div>
        </section>

        <section className="table-card">
          <div className="table-heading">
            <div>
              <h3>Books Collection</h3>
              <p>Manage all books in your library</p>
            </div>

            <input
              className="search"
              placeholder="Search books..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Book Title</th>
                  <th>Author</th>
                  <th>Category</th>
                  <th>ISBN</th>
                  <th>Quantity</th>
                  <th>Available</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredBooks.map(book => (
                  <tr key={book.id}>
                    <td><strong>{book.title}</strong></td>
                    <td>{book.author}</td>
                    <td>
                      <span className="category">{book.category}</span>
                    </td>
                    <td>{book.isbn}</td>
                    <td>{book.quantity}</td>
                    <td>{book.available}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-btn"
                          onClick={() => openEditForm(book)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => deleteBook(book.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredBooks.length === 0 && (
                  <tr>
                    <td colSpan="7" className="empty">No books found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer>© 2026 BookNest Library Management System</footer>
      </main>
    </div>
  );
}

export default App;
