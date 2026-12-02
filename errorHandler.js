export function notFound(req, res) { res.status(404).json({ message: 'API route not found.' }); }
export function errorHandler(err, req, res, next) {
  const status = err.statusCode || (err.code === 'ER_DUP_ENTRY' ? 409 : 500);
  const message = err.code === 'ER_DUP_ENTRY' ? 'A record with this unique value already exists.' :
    err.code === 'ER_ROW_IS_REFERENCED_2' ? 'This record is in use and cannot be deleted.' :
    (status === 500 ? 'Internal server error.' : err.message);
  if (process.env.NODE_ENV !== 'production') console.error(err);
  res.status(status).json({ message });
}
