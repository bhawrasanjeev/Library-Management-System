document.addEventListener("DOMContentLoaded", () => {
  loadIssues();
  const form = document.getElementById("issueForm");
  if (form) form.addEventListener("submit", handleIssue);
});

async function loadIssues() {
  const table = document.getElementById("issuedBooksTable");
  if (!table) return;
  try {
    const res = await fetch("/api/issues");
    const result = await res.json();
    const issues = (result.success && result.data) ? result.data : [];
    if (!issues.length) {
      table.innerHTML = '<tr><td colspan="9" style="text-align:center">No issued books</td></tr>';
      return;
    }
    table.innerHTML = issues.map(i => `
      <tr>
        <td>${i.user?.name || ""}</td>
        <td>${i.user?.rollNumber || ""}</td>
        <td>${i.book?.title || ""}</td>
        <td>${i.book?.bookId || ""}</td>
        <td>${i.issueDate ? new Date(i.issueDate).toLocaleDateString() : ""}</td>
        <td>${i.dueDate ? new Date(i.dueDate).toLocaleDateString() : ""}</td>
        <td>${i.status || ""}</td>
        <td>${i.fine != null ? "₹" + i.fine : ""}</td>
        <td>${i.status === "issued" || i.status === "overdue" ? `<button type="button" onclick="returnBook('${i._id}')">Return</button>` : "-"}</td>
      </tr>
    `).join("");
  } catch (err) {
    table.innerHTML = '<tr><td colspan="9" style="text-align:center">Failed to load issues</td></tr>';
  }
}

async function handleIssue(e) {
  e.preventDefault();
  const userId = document.getElementById("userId")?.value?.trim();
  const bookId = document.getElementById("bookId")?.value?.trim();
  const issueDate = document.getElementById("issueDate")?.value;
  const dueDate = document.getElementById("dueDate")?.value;
  const messageArea = document.getElementById("messageArea");
  if (!userId || !bookId || !dueDate) {
    if (messageArea) messageArea.textContent = "Please fill Student ID, Book ID and Due Date.";
    return;
  }
  try {
    const res = await fetch("/api/issues", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, bookId, issueDate: issueDate || new Date().toISOString().slice(0, 10), dueDate })
    });
    const result = await res.json();
    if (result.success) {
      if (messageArea) messageArea.textContent = "Book issued successfully.";
      document.getElementById("issueForm").reset();
      loadIssues();
    } else {
      if (messageArea) messageArea.textContent = result.message || "Failed to issue book.";
    }
  } catch (err) {
    if (messageArea) messageArea.textContent = "Network error.";
  }
}

async function returnBook(issueId) {
  try {
    const res = await fetch(`/api/issues/${issueId}/return`, { method: "PUT" });
    const result = await res.json();
    if (result.success) loadIssues();
    else alert(result.message || "Return failed.");
  } catch (err) {
    alert("Network error.");
  }
}
