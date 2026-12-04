const express = require('express');
const http = require('http');

const app = express();
app.use(express.json());

const employees = [
  { id: 101, name: 'John', salary: 50000 },
  { id: 102, name: 'Jane', salary: 60000 },
];

app.get('/employees', (req, res) => {
  res.status(200).json(employees);
});

app.get('/employees/:id', (req, res) => {
  const id = Number(req.params.id);
  const employee = employees.find((item) => item.id === id);

  if (!employee) {
    return res.status(404).json({ message: 'Employee not found' });
  }

  return res.status(200).json(employee);
});

const server = http.createServer(app);
server.listen(3000, () => {
  console.log('Server is running on port 3000');
});