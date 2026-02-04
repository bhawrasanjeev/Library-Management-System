document.addEventListener("DOMContentLoaded", loadIssues);

async function loadIssues() {
  const res = await fetch("/api/issues");
  const issues = await res.json();

  const table = document.getElementById("issuesTableBody");
  table.innerHTML = "";

  issues.forEach(i => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${i.user?.name || ""}</td>
      <td>${i.book?.title || ""}</td>
      <td>${new Date(i.issueDate).toLocaleDateString()}</td>
    `;

    table.appendChild(tr);
  });
}
