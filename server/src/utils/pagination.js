function getPagination(page, limit) {
  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

function formatPagination(page, limit, total) {
  return {
    page,
    limit,
    total,
    pages: Math.ceil(total / limit),
  };
}

module.exports = {
  getPagination,
  formatPagination,
};
