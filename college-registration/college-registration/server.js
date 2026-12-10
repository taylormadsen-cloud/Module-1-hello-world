// Load settings (DB password, port) from .env, or from server.env if that is the file you have.
const path = require('path');
require('dotenv').config({ path: [path.join(__dirname, '.env'), path.join(__dirname, 'server.env')] });
const express = require('express');

const app = express();
app.use(express.json());
app.use(express.static(__dirname + '/public'));

app.use('/students', require('./routes/students'));
app.use('/faculty', require('./routes/faculty'));
app.use('/courses', require('./routes/courses'));
app.use('/student-courses', require('./routes/studentCourses'));

// Anything that didn't match a route or a file in /public
app.use((req, res) => {
  res.status(404).json({ error: 'Not found: ' + req.method + ' ' + req.path });
});

// Last-resort error handler. The main case is a request body that isn't valid JSON.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server running at http://localhost:' + PORT));
