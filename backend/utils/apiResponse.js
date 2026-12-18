export const sendSuccess = (res, statusCode, data, message = null) => {
  const payload = {
    status: 'success',
    ...(message && { message }),
    ...(data !== undefined && { data }),
  };
  return res.status(statusCode).json(payload);
};
