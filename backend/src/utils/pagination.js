/**
 * Pagination utility — Build Sequelize pagination options and meta
 */
const paginate = (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
  const offset = (page - 1) * limit;

  const sortField = query.sort || 'created_at';
  const sortOrder = (query.order || 'desc').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  return {
    page,
    limit,
    offset,
    order: [[sortField, sortOrder]],
  };
};

const buildMeta = (total, page, limit) => ({
  page,
  limit,
  total_data: total,
  total_page: Math.ceil(total / limit),
  has_next: page < Math.ceil(total / limit),
  has_prev: page > 1,
});

module.exports = { paginate, buildMeta };
