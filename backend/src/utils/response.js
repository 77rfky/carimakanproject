/**
 * Standard API Response Helper
 */

const success = (res, data = null, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({ success: true, message, data });
};

const paginated = (res, data, meta, message = 'Data berhasil diambil') => {
  return res.status(200).json({ success: true, message, data, meta });
};

const error = (res, message = 'Internal Server Error', statusCode = 500, errorCode = 'ERR_SERVER', errors = null) => {
  const payload = { success: false, message, error_code: errorCode };
  if (errors) payload.errors = errors;
  return res.status(statusCode).json(payload);
};

const created = (res, data = null, message = 'Data berhasil dibuat') => {
  return success(res, data, message, 201);
};

const notFound = (res, message = 'Data tidak ditemukan') => {
  return error(res, message, 404, 'ERR_NOT_FOUND');
};

const unauthorized = (res, message = 'Token tidak valid atau expired') => {
  return error(res, message, 401, 'ERR_AUTH_INVALID');
};

const forbidden = (res, message = 'Tidak punya akses') => {
  return error(res, message, 403, 'ERR_AUTH_UNAUTHORIZED');
};

const conflict = (res, message = 'Data sudah ada') => {
  return error(res, message, 409, 'ERR_CONFLICT');
};

const validationError = (res, message = 'Input tidak valid', errors = []) => {
  return error(res, message, 422, 'ERR_VALIDATION', errors);
};

module.exports = { success, paginated, error, created, notFound, unauthorized, forbidden, conflict, validationError };
