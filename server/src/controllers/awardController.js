const Award = require('../models/Award');
const asyncHandler = require('../utils/asyncHandler');

exports.getAwards = asyncHandler(async (req, res) => {
  const {
    search = '',
    category = '',
    isActive,
    page = 1,
    limit = 20,
  } = req.query;

  const query = {};

  if (isActive !== undefined && isActive !== '') {
    query.isActive = isActive === 'true';
  }

  if (category && category !== 'All') {
    query.category = category;
  }

  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [
      { title: regex },
      { description: regex },
      { category: regex },
      { eligibilityCriteria: regex },
    ];
  }

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const skip = (pageNum - 1) * limitNum;

  const [awards, total, categories] = await Promise.all([
    Award.find(query).sort({ isActive: -1, createdAt: -1 }).skip(skip).limit(limitNum),
    Award.countDocuments(query),
    Award.distinct('category'),
  ]);

  res.status(200).json({
    success: true,
    data: {
      awards,
      categories: categories.sort(),
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    },
  });
});
