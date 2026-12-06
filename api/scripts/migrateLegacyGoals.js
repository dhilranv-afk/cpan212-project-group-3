import mongoose from 'mongoose';
import User from '../src/models/User.js';
import Goal from '../src/models/Goal.js';

const designatedEmail = 'ranveer_dhillon@icloud.com';

const legacyFilter = {
  $or: [
    { user: { $exists: false } },
    { user: null },
  ],
};

try {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing.');
  }

  await mongoose.connect(process.env.MONGODB_URI);

  const user = await User.findOne({ email: designatedEmail }).select('_id email');

  if (!user) {
    throw new Error(`Designated account not found: ${designatedEmail}`);
  }

  const [legacyCount, alreadyOwnedCount, totalCount] = await Promise.all([
    Goal.countDocuments(legacyFilter),
    Goal.countDocuments({ user: { $exists: true, $ne: null } }),
    Goal.countDocuments(),
  ]);

  console.log('========== LEGACY GOAL MIGRATION ==========');
  console.log('Mode:', (
    process.env.MIGRATE_LEGACY_TO_EMAIL === designatedEmail &&
    process.env.CONFIRM_LEGACY_OWNERSHIP === 'yes'
  ) ? 'APPLY' : 'DRY RUN');
  console.log('Designated account:', user.email);
  console.log('Legacy goals to assign:', legacyCount);
  console.log('Already-owned goals to preserve:', alreadyOwnedCount);
  console.log('Total goals:', totalCount);

  if (legacyCount + alreadyOwnedCount !== totalCount) {
    throw new Error('Ownership counts do not reconcile. Migration stopped.');
  }

  if (
    process.env.MIGRATE_LEGACY_TO_EMAIL !== designatedEmail ||
    process.env.CONFIRM_LEGACY_OWNERSHIP !== 'yes'
  ) {
    console.log('DRY RUN ONLY: no database records were changed.');
  } else {
    const result = await Goal.updateMany(
      legacyFilter,
      { $set: { user: user._id } }
    );

    console.log('Matched legacy goals:', result.matchedCount);
    console.log('Modified legacy goals:', result.modifiedCount);
    console.log('Migration completed.');
  }
} catch (error) {
  console.error('Migration stopped:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
