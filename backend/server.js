const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

let employees = [
];
let leaveRequests = [
];

function nextId(collection) {
  const maxId = collection.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);
  return maxId + 1;
}


// GET /employees 
app.get('/employees', (req, res) => {
  res.status(200).json(employees);
});

// POST /employees 
app.post('/employees', (req, res) => {
  const { id, name, department, leaveBalance } = req.body || {};

  if (!name || !department || leaveBalance == null || Number.isNaN(Number(leaveBalance))) {
    return res.status(400).json({ error: 'Missing or invalid fields: name, department, leaveBalance are required.' });
  }

  const newEmployee = {
    id: id ?? nextId(employees),
    name,
    department,
    leaveBalance: Number(leaveBalance),
  };
  employees.push(newEmployee);
  return res.status(201).json(newEmployee);
});

// GET /employees/:id 
app.get('/employees/:id', (req, res) => {
  const id = Number(req.params.id);
  const employee = employees.find(e => Number(e.id) === id);
  if (!employee) return res.status(404).json({ error: 'Employee not found' });
  return res.status(200).json(employee);
});

// DELETE /employees/:id 
app.delete('/employees/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = employees.findIndex(e => Number(e.id) === id);
  if (index === -1) return res.status(404).json({ error: 'Employee not found' });
  const removed = employees.splice(index, 1)[0];
  leaveRequests = leaveRequests.filter(lr => Number(lr.employeeId) !== Number(removed.id));
  return res.status(200).json({ message: 'Employee deleted', employee: removed });
});

// ===== Leave Requests Endpoints =====

// POST /leave 
app.post('/leave', (req, res) => {
  const { employeeId, startDate, endDate, reason } = req.body || {};

  if (employeeId == null || !startDate || !endDate || !reason) {
    return res.status(400).json({ error: 'Missing fields: employeeId, startDate, endDate, reason are required.' });
  }

  const employee = employees.find(e => Number(e.id) === Number(employeeId));
  if (!employee) return res.status(404).json({ error: 'Employee not found' });

  if (employee.leaveBalance <= 0) {
    return res.status(400).json({ error: 'Insufficient leave balance' });
  }

  const newLeave = {
    id: nextId(leaveRequests),
    employeeId: Number(employeeId),
    startDate,
    endDate,
    reason,
    approved: false,
    createdAt: new Date().toISOString()
  };

  leaveRequests.push(newLeave);
  employee.leaveBalance = Number(employee.leaveBalance) - 1;

  return res.status(201).json({ leave: newLeave, updatedEmployee: employee });
});

// GET /leave 
app.get('/leave', (req, res) => {
  return res.status(200).json(leaveRequests);
});

// Bonus: PATCH /leave/:id/approve → mark a leave request as approved.
app.patch('/leave/:id/approve', (req, res) => {
  const id = Number(req.params.id);
  const lr = leaveRequests.find(l => Number(l.id) === id);
  if (!lr) return res.status(404).json({ error: 'Leave request not found' });

  lr.approved = true;
  return res.status(200).json(lr);
});

// Health check
app.get('/', (_req, res) => {
  res.send('HRM API is running');
});

app.listen(PORT, () => {
  console.log(`HRM API listening on http://localhost:${PORT}`);
});
