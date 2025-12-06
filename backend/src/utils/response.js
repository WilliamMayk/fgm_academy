export const successResponse = (res, data, message = null, statusCode = 200) => {
  const response = {
    success: true,
    data,
  };

  if (message) {
    response.message = message;
  }

  return res.status(statusCode).json(response);
};

export const paginatedResponse = (res, data, pagination, message = null) => {
  return res.status(200).json({
    success: true,
    data,
    pagination,
    ...(message && { message }),
  });
};

