import mongoose from 'mongoose';
import Goal from '../models/Goal.js';
import Entry from '../models/Entry.js';
import { HttpError } from '../middleware/errors.js';
import { requireValidId } from '../utils/ids.js';

const FIELDS = [
  'goal', 'externalKey', 'title', 'author', 'pages', 'coverId',
  'status', 'pagesRead', 'startDate', 'finishDate', 'rating', 'notes',
];

//copy only the allowed fields that were sent
function pick(body) {
  const out = {};
  for (const key of FIELDS) {
    if (body[key] !== undefined) out[key] = body[key];
  }
  return out;
}

//pagesRead can never be more than the book's page count, helper function to check
function checkPages(pages, pagesRead) {
  if (pagesRead > pages) {
    throw new HttpError(400, 'Validation failed', [
      { field: 'pagesRead', message: 'cannot be more than pages' },
    ]);
  }
}

// An entry is accessible only through a goal owned by the signed-in user.
async function getOwnedGoal(goalId, userId) {
  const goal = await Goal.findById(goalId);

  if (!goal) {
    throw new HttpError(404, `Goal not found: ${goalId}`);
  }

  if (!goal.user || goal.user.toString() !== userId) {
    throw new HttpError(403, 'You are not authorized to access this goal');
  }

  return goal;
}

//GET /api/entries
export async function listEntries(req, res) {
  const { goal, status } = req.query;

  const filter = {};

  if (status !== undefined) {
    if (
      typeof status !== 'string' ||
      !['to-read', 'in-progress', 'finished'].includes(status)
    ) {
      throw new HttpError(400, 'Invalid query', [
        {
          field: 'status',
          message: 'must be one of: to-read, in-progress, finished',
        },
      ]);
    }

    filter.status = status;
  }

  if (typeof goal === 'string') {
    if (!mongoose.isObjectIdOrHexString(goal)) {
      return res.status(200).json([]);
    }

    await getOwnedGoal(goal, req.session.userId);
    filter.goal = goal;

    const entries = await Entry.find(filter)
      .populate('goal', 'title goalType year')
      .sort({ createdAt: 1 });

    return res.status(200).json(entries);
  }

  const ownedGoals = await Goal.find({ user: req.session.userId })
    .select('_id')
    .lean();

  const ownedGoalIds = ownedGoals.map((item) => item._id);

  const pipeline = [
    {
      $match: {
        goal: { $in: ownedGoalIds },
        ...(filter.status ? { status: filter.status } : {}),
      },
    },
    { $sort: { createdAt: 1 } },
  ];

  const entries = await Entry.aggregate(pipeline);

  await Entry.populate(entries, {
    path: 'goal',
    select: 'title goalType year',
  });

  return res.status(200).json(entries);
}

//GET /api/entries/:id
export async function getEntry(req, res) {
  requireValidId(req.params.id, 'Entry');
  const entry = await Entry.findById(req.params.id);
  if (!entry) throw new HttpError(404, `Entry not found: ${req.params.id}`);

  await getOwnedGoal(entry.goal, req.session.userId);
  await entry.populate('goal', 'title goalType year');

  res.status(200).json(entry);
}

//POST /api/entries
export async function createEntry(req, res) {
  const data = pick(req.body)

  requireValidId(data.goal, 'Goal');
  await getOwnedGoal(data.goal, req.session.userId);
  checkPages(data.pages, data.pagesRead ?? 0); //with ?? 0: pagesRead defaults to 0 when missing

  const entry = await Entry.create(data); //run schema validation then saves
  res.status(201).json(entry);
}

//PUT /api/entries/:id
export async function updateEntry(req, res) {
  requireValidId(req.params.id, 'Entry');
  
  //load current entry first, so pages check can use its current values when the request only sends of of two fields
  const existing = await Entry.findById(req.params.id);
  if (!existing) throw new HttpError(404, `Entry not found: ${req.params.id}`);

  await getOwnedGoal(existing.goal, req.session.userId);

  const changes = pick(req.body);
  delete changes.goal; //an entry cannot move to another goal

  checkPages(changes.pages ?? existing.pages, changes.pagesRead ?? existing.pagesRead);

  const entry = await Entry.findByIdAndUpdate(req.params.id, changes, {
    returnDocument: 'after',
    runValidators: true,
  });
  res.status(200).json(entry);
}

//DELETE /api/entries/:id
export async function deleteEntry(req, res) {
  requireValidId(req.params.id, 'Entry');
  const entry = await Entry.findById(req.params.id);
  if (!entry) throw new HttpError(404, `Entry not found: ${req.params.id}`);

  await getOwnedGoal(entry.goal, req.session.userId);
  await Entry.findByIdAndDelete(req.params.id);

  res.status(204).send();
}
