// Turns an unexpected error into a sensible HTTP response.
// Checks done in the routes catch the normal mistakes first; this is the safety net for
// anything the database itself rejects (duplicate key, broken foreign key, and so on).
// The raw MySQL message is never sent to the browser. It is logged on the server instead.

function handleError(res, err) {
  switch (err.code) {
    case 'ER_DUP_ENTRY':
      return res.status(409).json({ error: 'That record already exists' });
    case 'ER_NO_REFERENCED_ROW_2':
      return res.status(400).json({ error: 'A referenced student, course or faculty member does not exist' });
    case 'ER_ROW_IS_REFERENCED_2':
      return res.status(409).json({ error: 'Cannot delete: other records still depend on this one' });
    case 'ER_DATA_TOO_LONG':
    case 'ER_BAD_NULL_ERROR':
    case 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD':
      return res.status(400).json({ error: 'One of the values is missing or not valid' });
    case 'ECONNREFUSED':
    case 'PROTOCOL_CONNECTION_LOST':
    case 'ER_ACCESS_DENIED_ERROR':
    case 'ER_BAD_DB_ERROR':
      console.error('Database problem:', err.code, err.message);
      return res.status(503).json({ error: 'The database is not available right now' });
    default:
      console.error(err);
      return res.status(500).json({ error: 'Something went wrong on the server' });
  }
}

module.exports = { handleError };
