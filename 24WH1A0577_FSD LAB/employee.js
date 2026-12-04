
const express = require('express');
const app = express();
app.use(express.json());

const employees = [
  { id: 101, name: 'John', age: 30, department: 'HR' },
  { id: 102, name: 'Jane', age: 25, department: 'Finance' },
  { id: 103, name: 'Mike', age: 35, department: 'IT' },
];

// GET - Retrieve all employees
app.get('/employees', (req, res) => {
  res.status(200).json(employees);
});

// POST - Add a new employee
app.post('/employees', (req, res) => {
  const newEmployee = req.body;
  employees.push(newEmployee);

  return res.status(201).json({
    message: 'Employee added successfully',
    employee: newEmployee
  });
});

// PUT - Completely update an employee
app.put('/employees/:id', (req, res) => {
  let emp = employees.find(emp => emp.id === parseInt(req.params.id));

  if (emp) {
    emp.name = req.body.name;
    emp.age = req.body.age;
    emp.department = req.body.department;

    return res.status(200).json({
      message: 'Employee updated successfully',
      employee: emp
    });
  }

  return res.status(404).json({
    message: 'Employee not found'
  });
});

// PATCH - Partially update an employee
app.patch('/employees/:id', (req, res) => {
  let emp = employees.find(emp => emp.id === parseInt(req.params.id));

  if (emp) {
    if (req.body.name !== undefined)
      emp.name = req.body.name;

    if (req.body.age !== undefined)
      emp.age = req.body.age;

    if (req.body.department !== undefined)
      emp.department = req.body.department;

    return res.status(200).json({
      message: 'Employee partially updated successfully',
      employee: emp
    });
  }

  return res.status(404).json({
    message: 'Employee not found'
  });
});

// Start server
app.listen(3000, () => {
  console.log('Server is running: http://localhost:3000/employees');
});
