const express = require('express');
const db = require('../db');
const { idParam, checkCourse } = require('../lib/validate');
const { handleError } = require('../lib/errors');
const router = express.Router();

// A bad id in the URL (abc, 0, -1, 1.5 ...) is a 400.
router.param('id', idParam('course'));
router.param('facultyId', idParam('faculty'));

// Every course query also returns the faculty member's name.
const COURSE_SELECT =
  'SELECT c.*, f.first_name AS faculty_first_name, f.last_name AS faculty_last_name ' +
  'FROM course c JOIN faculty f ON c.faculty_id = f.faculty_id';

async function findCourse(id) {
  const [rows] = await db.query(COURSE_SELECT + ' WHERE c.course_id = ?', [id]);
  return rows[0];
}

async function findFaculty(id) {
  const [rows] = await db.query('SELECT * FROM faculty WHERE faculty_id = ?', [id]);
  return rows[0];
}

// READ ALL
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(COURSE_SELECT);
    res.json(rows);
  } catch (err) {
    handleError(res, err);
  }
});

// READ ALL FOR ONE FACULTY MEMBER (faculty schedule)
router.get('/faculty/:facultyId', async (req, res) => {
  try {
    const faculty = await findFaculty(req.params.facultyId);
    if (!faculty) return res.status(404).json({ error: 'Faculty not found' });
    const [rows] = await db.query(COURSE_SELECT + ' WHERE c.faculty_id = ?', [faculty.faculty_id]);
    res.json(rows);
  } catch (err) {
    handleError(res, err);
  }
});

// READ ONE
router.get('/:id', async (req, res) => {
  try {
    const course = await findCourse(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json(course);
  } catch (err) {
    handleError(res, err);
  }
});

// CREATE
router.post('/', async (req, res) => {
  try {
    const { error, values } = checkCourse(req.body);
    if (error) return res.status(400).json({ error });
    const { course_number, course_name, faculty_id, enrollment_limit } = values;

    if (!(await findFaculty(faculty_id))) {
      return res.status(400).json({ error: 'faculty_id must be an existing faculty member' });
    }
    const [result] = await db.query(
      'INSERT INTO course (course_number, course_name, faculty_id, enrollment_limit) VALUES (?, ?, ?, ?)',
      [course_number, course_name, faculty_id, enrollment_limit]
    );
    res.status(201).json({ course_id: result.insertId, course_number, course_name, faculty_id, enrollment_limit });
  } catch (err) {
    handleError(res, err);
  }
});

// UPDATE
router.put('/:id', async (req, res) => {
  try {
    const course = await findCourse(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });

    const { error, values } = checkCourse(req.body);
    if (error) return res.status(400).json({ error });
    const { course_number, course_name, faculty_id, enrollment_limit } = values;

    if (!(await findFaculty(faculty_id))) {
      return res.status(400).json({ error: 'faculty_id must be an existing faculty member' });
    }

    // the new limit can't be lower than the number of students already registered
    const [enrolled] = await db.query('SELECT COUNT(*) AS total FROM student_course WHERE course_id = ?', [course.course_id]);
    if (enrollment_limit < enrolled[0].total) {
      return res.status(409).json({
        error: 'enrollment_limit cannot be lower than the ' + enrolled[0].total + ' students already registered'
      });
    }

    await db.query(
      'UPDATE course SET course_number = ?, course_name = ?, faculty_id = ?, enrollment_limit = ? WHERE course_id = ?',
      [course_number, course_name, faculty_id, enrollment_limit, course.course_id]
    );
    res.json({ course_id: course.course_id, course_number, course_name, faculty_id, enrollment_limit });
  } catch (err) {
    handleError(res, err);
  }
});

// DELETE (not allowed if students are registered for the course)
router.delete('/:id', async (req, res) => {
  try {
    const course = await findCourse(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });

    const [enrolled] = await db.query('SELECT id FROM student_course WHERE course_id = ?', [course.course_id]);
    if (enrolled.length > 0) {
      return res.status(409).json({ error: 'Cannot delete: students are registered for this course' });
    }

    await db.query('DELETE FROM course WHERE course_id = ?', [course.course_id]);
    res.json({ message: 'Course deleted' });
  } catch (err) {
    handleError(res, err);
  }
});

module.exports = router;
