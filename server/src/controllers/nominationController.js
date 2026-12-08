const Award = require('../models/Award');
const Nomination = require('../models/Nomination');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const generateNominationId = require('../utils/generateNominationId');

const MAX_NOMINATIONS_PER_USER = 2;

exports.createNomination = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;
  const {
    nominationType,
    nomineeName,
    nomineeEmail,
    nomineeMobile,
    awardId,
    age,
    socialMediaUrl = '',
    biography,
    guardianName = '',
    guardianContact = '',
  } = req.body;

  // Rule 1: Maximum TWO nominations per registered user
  const existingCount = await Nomination.countDocuments({ userId });
  if (existingCount >= MAX_NOMINATIONS_PER_USER) {
    return next(
      new AppError(
        `You have reached the maximum limit of ${MAX_NOMINATIONS_PER_USER} nominations.`,
        400
      )
    );
  }

  // Verify award exists and check Rules 7 & 8
  const award = await Award.findById(awardId);
  if (!award) {
    return next(new AppError('Selected award category was not found.', 404));
  }

  // Rule 8: Inactive awards cannot be nominated
  if (!award.isActive) {
    return next(
      new AppError(
        'This award category is currently inactive and not accepting nominations.',
        400
      )
    );
  }

  // Rule 7: Award age eligibility check
  const numericAge = Number(age);
  if (
    Number.isNaN(numericAge) ||
    numericAge < award.minimumAge ||
    numericAge > award.maximumAge
  ) {
    return next(
      new AppError(
        `Nominee age (${age}) does not meet the eligibility criteria for "${award.title}" (${award.minimumAge}–${award.maximumAge} years).`,
        400
      )
    );
  }

  // Rule 3: Mandatory guardian info for nominees aged 8 to 17
  if (numericAge >= 8 && numericAge <= 17) {
    if (!guardianName.trim() || !guardianContact.trim()) {
      return next(
        new AppError(
          'Parent or legal guardian name and contact information are mandatory for nominees aged 8 to 17.',
          400
        )
      );
    }
  }

  // Rule 2: Duplicate prevention (same user, same award, same nominee email or name)
  const normalizedNomineeEmail = nomineeEmail.toLowerCase().trim();
  const escapedName = nomineeName.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const duplicate = await Nomination.findOne({
    userId,
    awardId,
    $or: [
      { nomineeEmail: normalizedNomineeEmail },
      { nomineeName: { $regex: new RegExp(`^${escapedName}$`, 'i') } },
    ],
  });

  if (duplicate) {
    return next(
      new AppError(
        'Duplicate nomination: you have already nominated this person for this award category.',
        409
      )
    );
  }

  // Rule 4: Generate unique nomination ID (e.g., OCAI-2026-000001)
  const nominationId = await generateNominationId();

  const nomination = await Nomination.create({
    nominationId,
    userId,
    nominationType,
    nomineeName: nomineeName.trim(),
    nomineeEmail: normalizedNomineeEmail,
    nomineeMobile: nomineeMobile.trim(),
    awardId,
    age: numericAge,
    socialMediaUrl: socialMediaUrl.trim(),
    biography: biography.trim(),
    guardianName: numericAge >= 8 && numericAge <= 17 ? guardianName.trim() : '',
    guardianContact: numericAge >= 8 && numericAge <= 17 ? guardianContact.trim() : '',
    status: 'Pending',
  });

  const populated = await Nomination.findById(nomination._id).populate(
    'awardId',
    'title category minimumAge maximumAge'
  );

  res.status(201).json({
    success: true,
    message: 'Nomination submitted successfully.',
    data: {
      nomination: populated,
    },
  });
});

exports.getMyNominations = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { status = '', page = 1, limit = 20 } = req.query;

  const query = { userId };
  if (status && ['Pending', 'Accepted', 'Rejected'].includes(status)) {
    query.status = status;
  }

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const skip = (pageNum - 1) * limitNum;

  const [nominations, total, statusCounts] = await Promise.all([
    Nomination.find(query)
      .populate('awardId', 'title category minimumAge maximumAge isActive')
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Nomination.countDocuments(query),
    Nomination.aggregate([
      { $match: { userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const summary = {
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
    remainingQuota: MAX_NOMINATIONS_PER_USER,
  };

  statusCounts.forEach((item) => {
    summary.total += item.count;
    if (item._id === 'Pending') summary.pending = item.count;
    if (item._id === 'Accepted') summary.accepted = item.count;
    if (item._id === 'Rejected') summary.rejected = item.count;
  });
  summary.remainingQuota = Math.max(MAX_NOMINATIONS_PER_USER - summary.total, 0);

  res.status(200).json({
    success: true,
    data: {
      nominations,
      summary,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    },
  });
});
