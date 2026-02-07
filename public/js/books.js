(function () {
  window.API_BASE = window.API_BASE || '';
})();
const form = document.getElementById("bookForm");
const tableBody = document.getElementById("booksTable");
const messageArea = document.getElementById("messageArea");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

document.addEventListener("DOMContentLoaded", () => {
  loadBooks();
  form?.addEventListener("submit", handleAddBook);
  searchInput?.addEventListener("input", debounce(searchBooks, 300));
  categoryFilter?.addEventListener("change", loadBooks);
});

function debounce(fn, wait) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

async function loadBooks() {
  try {
    let url = `${window.API_BASE}/api/books`;
    const category = categoryFilter?.value;
    if (category) url += `?category=${encodeURIComponent(category)}`;
    const res = await fetch(url);
    const result = await res.json();
    if (!result || !result.data) {
      tableBody.innerHTML = "<tr><td colspan='8'>No books found</td></tr>";
      return;
    }
    renderBooks(result.data);
  } catch (err) {
    console.error("loadBooks error:", err);
    tableBody.innerHTML = "<tr><td colspan='8'>Failed to load books. Open from http://localhost:3000 and start the server.</td></tr>";
  }
}

function renderBooks(books) {
  tableBody.innerHTML = "";
  if (!books.length) {
    tableBody.innerHTML = "<tr><td colspan='8'>No books available</td></tr>";
    return;
  }
  books.forEach(b => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${b.bookId || ""}</td>
      <td>${b.title || ""}</td>
      <td>${b.author || ""}</td>
      <td>${b.category || ""}</td>
      <td>${b.totalCopies ?? ""}</td>
      <td>${b.availableCopies ?? ""}</td>
      <td>${b.shelf || ""}</td>
      <td><button onclick="deleteBook('${b._id}')">Delete</button></td>
    `;
    tableBody.appendChild(tr);
  });
}

async function handleAddBook(e) {
  e.preventDefault();
  const data = {
    bookId: (document.getElementById("bookId")?.value || "").trim(),
    title: (document.getElementById("title")?.value || "").trim(),
    author: (document.getElementById("author")?.value || "").trim(),
    isbn: (document.getElementById("isbn")?.value || "").trim(),
    publisher: (document.getElementById("publisher")?.value || "").trim(),
    category: (document.getElementById("category")?.value || "").trim(),
    totalCopies: Number(document.getElementById("totalCopies")?.value) || 0,
    shelf: (document.getElementById("shelf")?.value || "").trim(),
    publishedYear: Number(document.getElementById("publishedYear")?.value) || undefined
  };

  try {
    const res = await fetch(`${window.API_BASE}/api/books`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const result = await res.json().catch(() => ({}));
    if (res.ok && result.success) {
      messageArea.textContent = "Book added successfully";
      form.reset();
      loadBooks();
    } else {
      messageArea.textContent = result.message || "Failed to add book. Open this page from http://localhost:3000 and ensure the server is running.";
      console.error("Add book failed:", res.status, result);
    }
  } catch (err) {
    messageArea.textContent = "Network error. Open this page from http://localhost:3000 and ensure the server is running.";
    console.error("Network error:", err);
  }
}

async function deleteBook(id) {
  if (!confirm("Delete this book?")) return;
  await fetch(`${window.API_BASE}/api/books/${id}`, { method: "DELETE" });
  loadBooks();
}

async function searchBooks() {
  const q = searchInput?.value.trim();
  if (!q) { loadBooks(); return; }
  const res = await fetch(`${window.API_BASE}/api/books/search?q=${encodeURIComponent(q)}`);
  const result = await res.json();
  renderBooks(result.data || []);
}
