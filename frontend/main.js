const API_BASE = 'http://localhost:3000';

async function api(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      if (body && body.error) msg += `: ${body.error}`;
    } catch (_) {}
    throw new Error(msg);
  }
  return res.json();
}

async function refreshEmployeeSelect() {
  const select = document.getElementById('leave-emp');
  select.innerHTML = '';
  const emps = await api('/employees');
  emps.forEach(e => {
    const opt = document.createElement('option');
    opt.value = e.id;
    opt.textContent = `${e.id} – ${e.name} (${e.department})`;
    select.appendChild(opt);
  });
}

function renderEmployees(emps) {
  const tbody = document.querySelector('#emp-table tbody');
  tbody.innerHTML = '';
  emps.forEach(e => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${e.id}</td>
      <td>${e.name}</td>
      <td>${e.department}</td>
      <td>${e.leaveBalance}</td>
      <td><button class="small danger" data-del="${e.id}">Delete</button></td>
    `;
    tbody.appendChild(tr);
  });
  tbody.querySelectorAll('button[data-del]').forEach(btn => {
    btn.addEventListener('click', async (ev) => {
      const id = ev.target.getAttribute('data-del');
      if (!confirm(`Delete employee #${id}?`)) return;
      const res = await fetch(`${API_BASE}/employees/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const text = await res.text();
        alert('Error: ' + text);
      } else {
        loadEmployees();
        refreshEmployeeSelect();
      }
    });
  });
}

function renderLeave(leaves, employeeMap) {
  const tbody = document.querySelector('#leave-table tbody');
  tbody.innerHTML = '';
  leaves.forEach(l => {
    const name = employeeMap.get(l.employeeId) || `#${l.employeeId}`;
    const status = l.approved
      ? `<span class="status-badge badge-approved">Approved</span>`
      : `<span class="status-badge badge-pending">Pending</span>`;
    const approveBtn = l.approved
      ? ''
      : `<button class="small" data-approve="${l.id}">Approve</button>`;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${l.id}</td>
      <td>${name}</td>
      <td>${l.startDate}</td>
      <td>${l.endDate}</td>
      <td>${l.reason}</td>
      <td>${status}</td>
      <td>${approveBtn}</td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('button[data-approve]').forEach(btn => {
    btn.addEventListener('click', async (ev) => {
      const id = ev.target.getAttribute('data-approve');
      try {
        await api(`/leave/${id}/approve`, { method: 'PATCH' });
        loadLeave();
      } catch (e) {
        alert(e.message);
      }
    });
  });
}

async function loadEmployees() {
  try {
    const emps = await api('/employees');
    renderEmployees(emps);
  } catch (e) {
    alert(e.message);
  }
}

async function loadLeave() {
  try {
    const [leaves, emps] = await Promise.all([api('/leave'), api('/employees')]);
    const map = new Map(emps.map(e => [e.id, e.name]));
    renderLeave(leaves, map);
  } catch (e) {
    alert(e.message);
  }
}

document.getElementById('employee-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('emp-name').value.trim();
  const dept = document.getElementById('emp-dept').value.trim();
  const balance = Number(document.getElementById('emp-balance').value);
  try {
    await api('/employees', {
      method: 'POST',
      body: JSON.stringify({ name, department: dept, leaveBalance: balance }),
    });
    e.target.reset();
    await Promise.all([loadEmployees(), refreshEmployeeSelect()]);
  } catch (err) {
    alert(err.message);
  }
});

document.getElementById('leave-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const employeeId = Number(document.getElementById('leave-emp').value);
  const startDate = document.getElementById('leave-start').value;
  const endDate = document.getElementById('leave-end').value;
  const reason = document.getElementById('leave-reason').value.trim();
  try {
    await api('/leave', {
      method: 'POST',
      body: JSON.stringify({ employeeId, startDate, endDate, reason }),
    });
    e.target.reset();
    await Promise.all([loadLeave(), loadEmployees(), refreshEmployeeSelect()]);
  } catch (err) {
    alert(err.message);
  }
});

document.getElementById('btn-load-emps').addEventListener('click', loadEmployees);
document.getElementById('btn-load-leave').addEventListener('click', loadLeave);

// Bootstrap initial state
(async function init() {
  await refreshEmployeeSelect();
  await loadEmployees();
  await loadLeave();
})();
