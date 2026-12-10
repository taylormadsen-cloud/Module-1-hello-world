const express = require('express');
const db = require('../db');
const { idParam, checkPerson } = require('../lib/validate');
const { handleError } = require('../lib/errors');
const router = express.Router();

// Any route with :id gets this check first: a bad id (abc, 0, -1, 1.5 ...) is a 400.
router.param('id', idParam('student'));

// Look up one student. Returns the row, or undefined if there is no such student.
async function findStudent(id) {
  const [rows] = await db.query('SELECT * FROM student WHERE student_id = ?', [id]);
  return rows[0];
}

// READ ALL
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM student');
    res.json(rows);
  } catch (err) {
    handleError(res, err);
  }
});

// READ ONE
router.get('/:id', async (req, res) => {
  try {
    const student = await findStudent(req.params.id);
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json(student);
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
      'INSERT INTO student (last_name, first_name, email) VALUES (?, ?, ?)',
      [last_name, first_name, email]
    );
    res.status(201).json({ student_id: result.insertId, last_name, first_name, email });
  } catch (err) {
    handleError(res, err);
  }
});

// UPDATE
router.put('/:id', async (req, res) => {
  try {
    const student = await findStudent(req.params.id);
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const { error, values } = checkPerson(req.body);
    if (error) return res.status(400).json({ error });
    const { last_name, first_name, email } = values;

    await db.query(
      'UPDATE student SET last_name = ?, first_name = ?, email = ? WHERE student_id = ?',
      [last_name, first_name, email, student.student_id]
    );
    res.json({ student_id: student.student_id, last_name, first_name, email });
  } catch (err) {
    handleError(res, err);
  }
});

// DELETE (not allowed if the student is registered for a course)
router.delete('/:id', async (req, res) => {
  try {
    const student = await findStudent(req.params.id);
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const [registered] = await db.query('SELECT id FROM student_course WHERE student_id = ?', [student.student_id]);
    if (registered.length > 0) {
      return res.status(409).json({ error: 'Cannot delete: this student is registered for a course' });
    }

    await db.query('DELETE FROM student WHERE student_id = ?', [student.student_id]);
    res.json({ message: 'Student deleted' });
  } catch (err) {
    handleError(res, err);
  }
});

module.exports = router;
