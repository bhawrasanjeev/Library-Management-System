document.addEventListener("DOMContentLoaded", loadUsers);

async function loadUsers() {
  const res = await fetch("/api/users");
  const users = await res.json();

  const table = document.getElementById("usersTableBody");
  table.innerHTML = "";

  users.forEach(u => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${u.name}</td>
      <td>${u.email}</td>
      <td>
        <button onclick="deleteUser('${u._id}')">Delete</button>
      </td>
    `;

    table.appendChild(tr);
  });
}

async function deleteUser(id) {
  await fetch(`/api/users/${id}`, { method: "DELETE" });
  loadUsers();
}
