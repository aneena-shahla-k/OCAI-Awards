const User = require('../models/User');
const Award = require('../models/Award');
const Nomination = require('../models/Nomination');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

exports.getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalNominations,
    pendingNominations,
    acceptedNominations,
    rejectedNominations,
    totalAwards,
    activeAwards,
    recentNominations,
    categoryBreakdown,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Nomination.countDocuments(),
    Nomination.countDocuments({ status: 'Pending' }),
    Nomination.countDocuments({ status: 'Accepted' }),
    Nomination.countDocuments({ status: 'Rejected' }),
    Award.countDocuments(),
    Award.countDocuments({ isActive: true }),
    Nomination.find()
      .populate('awardId', 'title category')
      .populate('userId', 'name email')
      .sort({ submittedAt: -1 })
      .limit(5),
    Nomination.aggregate([
      {
        $lookup: {
          from: 'awards',
          localField: 'awardId',
          foreignField: '_id',
          as: 'award',
        },
      },
      { $unwind: { path: '$award', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$award.category',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),
  ]);

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalUsers,
        totalNominations,
        pendingNominations,
        acceptedNominations,
        rejectedNominations,
        totalAwards,
        activeAwards,
      },
      recentNominations,
      categoryBreakdown: categoryBreakdown.map((item) => ({
        category: item._id || 'Uncategorized',
        count: item.count,
      })),
    },
  });
});

exports.getAdminAwards = asyncHandler(async (req, res) => {
  const { search = '', category = '', isActive, page = 1, limit = 20 } = req.query;

  const query = {};
  if (isActive !== undefined && isActive !== '') {
    query.isActive = isActive === 'true';
  }
  if (category && category !== 'All') {
    query.category = category;
  }
  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ title: regex }, { description: regex }, { category: regex }];
  }

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const skip = (pageNum - 1) * limitNum;

  const [awards, total] = await Promise.all([
    Award.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Award.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      awards,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    },
  });
});

exports.createAward = asyncHandler(async (req, res, next) => {
  const {
    title,
    description,
    category,
    minimumAge,
    maximumAge,
    eligibilityCriteria,
    isActive = true,
  } = req.body;

  if (Number(maximumAge) < Number(minimumAge)) {
    return next(
      new AppError('Maximum age must be greater than or equal to minimum age.', 400)
    );
  }

  const award = await Award.create({
    title: title.trim(),
    description: description.trim(),
    category: category.trim(),
    minimumAge: Number(minimumAge),
    maximumAge: Number(maximumAge),
    eligibilityCriteria: eligibilityCriteria.trim(),
    isActive: Boolean(isActive),
  });

  res.status(201).json({
    success: true,
    message: 'Award created successfully.',
    data: { award },
  });
});

exports.updateAward = asyncHandler(async (req, res, next) => {
  const award = await Award.findById(req.params.id);
  if (!award) {
    return next(new AppError('Award not found.', 404));
  }

  const {
    title,
    description,
    category,
    minimumAge,
    maximumAge,
    eligibilityCriteria,
    isActive,
  } = req.body;

  const nextMin = minimumAge !== undefined ? Number(minimumAge) : award.minimumAge;
  const nextMax = maximumAge !== undefined ? Number(maximumAge) : award.maximumAge;

  if (nextMax < nextMin) {
    return next(
      new AppError('Maximum age must be greater than or equal to minimum age.', 400)
    );
  }

  if (title !== undefined) award.title = title.trim();
  if (description !== undefined) award.description = description.trim();
  if (category !== undefined) award.category = category.trim();
  if (minimumAge !== undefined) award.minimumAge = nextMin;
  if (maximumAge !== undefined) award.maximumAge = nextMax;
  if (eligibilityCriteria !== undefined) {
    award.eligibilityCriteria = eligibilityCriteria.trim();
  }
  if (isActive !== undefined) award.isActive = Boolean(isActive);

  await award.save();

  res.status(200).json({
    success: true,
    message: 'Award updated successfully.',
    data: { award },
  });
});

exports.toggleAwardStatus = asyncHandler(async (req, res, next) => {
  const award = await Award.findById(req.params.id);
  if (!award) {
    return next(new AppError('Award not found.', 404));
  }

  award.isActive =
    req.body.isActive !== undefined ? Boolean(req.body.isActive) : !award.isActive;
  await award.save();

  res.status(200).json({
    success: true,
    message: `Award ${award.isActive ? 'activated' : 'deactivated'} successfully.`,
    data: { award },
  });
});

exports.getAdminNominations = asyncHandler(async (req, res) => {
  const {
    search = '',
    status = '',
    awardId = '',
    page = 1,
    limit = 20,
  } = req.query;

  const query = {};
  if (status && ['Pending', 'Accepted', 'Rejected'].includes(status)) {
    query.status = status;
  }
  if (awardId) {
    query.awardId = awardId;
  }
  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [
      { nominationId: regex },
      { nomineeName: regex },
      { nomineeEmail: regex },
    ];
  }

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const skip = (pageNum - 1) * limitNum;

  const [nominations, total] = await Promise.all([
    Nomination.find(query)
      .populate('awardId', 'title category minimumAge maximumAge')
      .populate('userId', 'name email')
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Nomination.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      nominations,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    },
  });
});

exports.updateNominationStatus = asyncHandler(async (req, res, next) => {
  const { status, adminRemarks = '' } = req.body;

  if (!['Pending', 'Accepted', 'Rejected'].includes(status)) {
    return next(
      new AppError('Status must be Pending, Accepted, or Rejected.', 400)
    );
  }

  const nomination = await Nomination.findById(req.params.id);
  if (!nomination) {
    return next(new AppError('Nomination not found.', 404));
  }

  nomination.status = status;
  nomination.adminRemarks = adminRemarks.trim();
  await nomination.save();

  const updated = await Nomination.findById(nomination._id)
    .populate('awardId', 'title category minimumAge maximumAge')
    .populate('userId', 'name email');

  res.status(200).json({
    success: true,
    message: `Nomination marked as ${status}.`,
    data: { nomination: updated },
  });
});

exports.getAdminUsers = asyncHandler(async (req, res) => {
  const { search = '', role = '', page = 1, limit = 20 } = req.query;

  const query = {};
  if (role && ['customer', 'admin'].includes(role)) {
    query.role = role;
  }
  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ name: regex }, { email: regex }];
  }

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    User.countDocuments(query),
  ]);

  const userIds = users.map((u) => u._id);
  const nominationCounts = await Nomination.aggregate([
    { $match: { userId: { $in: userIds } } },
    { $group: { _id: '$userId', count: { $sum: 1 } } },
  ]);

  const countMap = new Map(
    nominationCounts.map((item) => [String(item._id), item.count])
  );

  const enrichedUsers = users.map((u) => ({
    ...u,
    nominationCount: countMap.get(String(u._id)) || 0,
  }));

  res.status(200).json({
    success: true,
    data: {
      users: enrichedUsers,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    },
  });
});

exports.getAdminUserById = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id).select('-password').lean();
  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  const nominations = await Nomination.find({ userId: user._id })
    .populate('awardId', 'title category')
    .sort({ submittedAt: -1 });

  res.status(200).json({
    success: true,
    data: {
      user,
      nominations,
    },
  });
});
