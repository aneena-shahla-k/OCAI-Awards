const Counter = require('../models/Counter');

const generateNominationId = async () => {
  const year = new Date().getFullYear();
  const counterKey = `nomination_${year}`;

  const counter = await Counter.findByIdAndUpdate(
    counterKey,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const paddedSeq = String(counter.seq).padStart(6, '0');
  return `OCAI-${year}-${paddedSeq}`;
};

module.exports = generateNominationId;
