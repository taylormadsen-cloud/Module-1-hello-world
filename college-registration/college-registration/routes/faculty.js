const express = require('express');
const db = require('../db');
const { idParam, checkPerson } = require('../lib/validate');
const { handleError } = require('../lib/errors');
const router = express.Router();

// Any route with :id gets this check first: a bad id (abc, 0, -1, 1.5 ...) is a 400.
router.param('id', idParam('faculty'));

// Look up one faculty member. Returns the row, or undefined if there is none.
async function findFaculty(id) {
  const [rows] = await db.query('SELECT * FROM faculty WHERE faculty_id = ?', [id]);
  return rows[0];
}

// READ ALL
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM faculty');
    res.json(rows);
  } catch (err) {
    handleError(res, err);
  }
});

// READ ONE
router.get('/:id', async (req, res) => {
  try {
    const faculty = await findFaculty(req.params.id);
    if (!faculty) return res.status(404).json({ error: 'Faculty not found' });
    res.json(faculty);
  } catch (err) {
    handleError(res, err);
  }
});

// CREATE
router.post('/', async (req, res) => {
  try {
    const { error, values } = checkPerson(req.body);
    if (error) return res.status(400).json({ error });
    const { last_name, first_name, email } = values;

    const [result] = await db.query(
      'INSERT INTO faculty (last_name, first_name, email) VALUES (?, ?, ?)',
      [last_name, first_name, email]
    );
    res.status(201).json({ faculty_id: result.insertId, last_name, first_name, email });
  } catch (err) {
    handleError(res, err);
  }
});

// UPDATE
router.put('/:id', async (req, res) => {
  try {
    const faculty = await findFaculty(req.params.id);
    if (!faculty) return res.status(404).json({ error: 'Faculty not found' });

    const { error, values } = checkPerson(req.body);
    if (error) return res.status(400).json({ error });
    const { last_name, first_name, email } = values;

    await db.query(
      'UPDATE faculty SET last_name = ?, first_name = ?, email = ? WHERE faculty_id = ?',
      [last_name, first_name, email, faculty.faculty_id]
    );
    res.json({ faculty_id: faculty.faculty_id, last_name, first_name, email });
  } catch (err) {
    handleError(res, err);
  }
});

// DELETE (not allowed if the faculty member is assigned to a course)
router.delete('/:id', async (req, res) => {
  try {
    const faculty = await findFaculty(req.params.id);
    if (!faculty) return res.status(404).json({ error: 'Faculty not found' });

    const [courses] = await db.query('SELECT course_id FROM course WHERE faculty_id = ?', [faculty.faculty_id]);
    if (courses.length > 0) {
      return res.status(409).json({ error: 'Cannot delete: this faculty member is assigned to a course' });
    }

    await db.query('DELETE FROM faculty WHERE faculty_id = ?', [faculty.faculty_id]);
    res.json({ message: 'Faculty deleted' });
  } catch (err) {
    handleError(res, err);
  }
});

module.exports = router;
