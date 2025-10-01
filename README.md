
This repo contains a minimal **HR management system** with a Node.js/Express backend and a vanilla JS frontend.

## Structure
```
/backend   
/frontend 
```

## Backend – How to run
```bash
cd backend
npm install
npm start
```

### Endpoints
#### Employees
- `GET /employees` – list employees (200)
- `POST /employees` – create employee (201)  
- `GET /employees/:id` – get employee by id (200 / 404)
- `DELETE /employees/:id` – delete by id (200 / 404)

#### Leave Requests
- `POST /leave` – create leave (201)  
- `GET /leave` – list all requests (200)

**Bonus**  
- `PATCH /leave/:id/approve` – mark as approved (200 / 404)  
- Validation: cannot create leave when `leaveBalance <= 0` (400)

### Example API usage
```bash
# Add an employee
curl -X POST http://localhost:3000/employees \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","department":"Engineering","leaveBalance":5}'

# List employees
curl http://localhost:3000/employees

# Create a leave request for employee #1
curl -X POST http://localhost:3000/leave \
  -H "Content-Type: application/json" \
  -d '{"employeeId":1,"startDate":"2025-10-02","endDate":"2025-10-03","reason":"Vacation"}'

# Approve a leave request #1
curl -X PATCH http://localhost:3000/leave/1/approve
```

## Frontend – How to open
Open `frontend/index.html` in your browser (double-click).  
The page expects the backend at **http://localhost:3000**. Make sure the server is running.

Features:
- Add employee form
- List employees (table + delete)
- Create leave request (employee dropdown auto-populated)
- List leave requests (with **Approved/Pending** column)
- Approve request from the table

