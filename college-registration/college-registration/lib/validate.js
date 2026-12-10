// Shared input checks used by all of the route files.

const MAX_INT = 2147483647; // largest value a MySQL INT column can hold
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Turn a value into a positive whole number (1, 2, 3 ...), or return null if it isn't one.
// "5" and 5 are fine. "abc", "1abc", "1.5", "-3", "0", "", null and undefined all give null.
function toId(value) {
  let n = null;
  if (typeof value === 'number') n = value;
  else if (typeof value === 'string' && /^\d+$/.test(value.trim())) n = Number(value.trim());
  if (n === null || !Number.isInteger(n) || n < 1 || n > MAX_INT) return null;
  return n;
}

// Trimmed text, or '' if the value is missing or not a string.
function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// router.param() callback: rejects an :id that isn't a positive whole number with a 400,
// before any database query runs. Usage: router.param('id', idParam('student'));
function idParam(label) {
  return function (req, res, next, value) {
    if (toId(value) === null) {
      return res.status(400).json({ error: 'Invalid ' + label + ' id "' + value + '": it must be a positive whole number' });
    }
    next();
  };
}

// Students and faculty have the same three fields.
// Returns { error } if something is wrong, otherwise { values: { last_name, first_name, email } }.
function checkPerson(body) {
  const last_name = text(body.last_name);
  const first_name = text(body.first_name);
  const email = text(body.email) || null;

  if (!last_name || !first_name) return { error: 'last_name and first_name are required' };
  if (last_name.length > 100 || first_name.length > 100) return { error: 'last_name and first_name must be 100 characters or fewer' };
  if (email !== null && (email.length > 255 || !EMAIL_PATTERN.test(email))) return { error: 'email is not a valid email address' };

  return { values: { last_name, first_name, email } };
}

// Returns { error } if something is wrong, otherwise
// { values: { course_number, course_name, faculty_id, enrollment_limit } }.
// (Whether faculty_id actually exists is checked in the route, because that needs the database.)
function checkCourse(body) {
  const course_number = text(body.course_number);
  const course_name = text(body.course_name);
  const faculty_id = toId(body.faculty_id);
  const enrollment_limit = toId(body.enrollment_limit);

  if (!course_number) return { error: 'course_number is required' };
  if (course_number.length > 20) return { error: 'course_number must be 20 characters or fewer' };
  if (!course_name) return { error: 'course_name is required' };
  if (course_name.length > 150) return { error: 'course_name must be 150 characters or fewer' };
  if (faculty_id === null) return { error: 'faculty_id is required and must be a positive whole number' };
  if (enrollment_limit === null) return { error: 'enrollment_limit is required and must be a positive whole number' };

  return { values: { course_number, course_name, faculty_id, enrollment_limit } };
}

module.exports = { toId, text, idParam, checkPerson, checkCourse };
