const express = require('express');

const app = express();

const courses = [
  { id: 1, name: 'Introduction to Programming' },
  { id: 2, name: 'Web Development' },
  { id: 3, name: 'Database Fundamentals' },
  { id: 4, name: 'Computer Networks' },
  { id: 5, name: 'Software Engineering' },
];

app.get('/', (req, res) => {
  res.send('Course service is running. Visit /api/courses.');
});

app.get('/api/courses', (req, res) => {
  res.json(courses);
});

app.get('/api/courses/:id', (req, res) => {
  const course = courses.find((item) => item.id === Number(req.params.id));

  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }

  res.json(course);
});

module.exports = app;
