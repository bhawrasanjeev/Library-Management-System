const form = document.getElementById("bookForm");
const tableBody = document.getElementById("booksTable");
const messageArea = document.getElementById("messageArea");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

document.addEventListener("DOMContentLoaded", loadBooks);

async function loadBooks() {
    let url = "/api/books";

    const category = categoryFilter.value;
    if (category) {
        url += `?category=${encodeURIComponent(category)}`;
    }

    const res = await fetch(url);
    const result = await res.json();

    renderBooks(result.data || []);
}

function renderBooks(books) {
    tableBody.innerHTML = "";

    if (!books.length) {
        tableBody.innerHTML = `
            <tr><td colspan="8" style="text-align:center">No books found</td></tr>
        `;
        return;
    }

    books.forEach(book => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${book.bookId}</td>
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.category}</td>
            <td>${book.totalCopies}</td>
            <td>${book.availableCopies}</td>
            <td>${book.shelf || ""}</td>
            <td>
                <button onclick="deleteBook('${book._id}')">Delete</button>
            </td>
        `;

        tableBody.appendChild(tr);
    });
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
        bookId: document.getElementById("bookId").value,
        title: document.getElementById("title").value,
        author: document.getElementById("author").value,
        isbn: document.getElementById("isbn").value,
        publisher: document.getElementById("publisher").value,
        category: document.getElementById("category").value,
        totalCopies: Number(document.getElementById("totalCopies").value),
        shelf: document.getElementById("shelf").value,
        publishedYear: document.getElementById("publishedYear").value
    };

    const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });

    const result = await res.json();

    if (result.success) {
        messageArea.innerHTML = "Book added successfully";
        form.reset();
        loadBooks();
    } else {
        messageArea.innerHTML = result.message || "Error";
    }
});

async function deleteBook(id) {
    await fetch(`/api/books/${id}`, { method: "DELETE" });
    loadBooks();
}

searchInput.addEventListener("input", searchBooks);
categoryFilter.addEventListener("change", loadBooks);

async function searchBooks() {
    const q = searchInput.value.trim();

    if (!q) {
        loadBooks();
        return;
    }

    const res = await fetch(`/api/books/search?q=${encodeURIComponent(q)}`);
    const result = await res.json();

    renderBooks(result.data || []);
}
