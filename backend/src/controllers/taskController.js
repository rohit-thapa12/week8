import mongoose from 'mongoose';
import { HttpError } from '../middleware/errors.js';
import { Task } from '../models/Task.js';

const EDITABLE = ['title', 'description', 'isCompleted', 'dueDate'];

// Copies only the fields a client may set, so id and timestamps cannot be overwritten.
function editableFields(body = {}) {
  return Object.fromEntries(EDITABLE.filter((key) => key in body).map((key) => [key, body[key]]));
}

// Runs before every /:id route and puts the matching task on the request.
// Someone else's task gives the same 404 as a missing one, so its existence stays private.
export async function loadTask(req, _res, next, id) {
  req.task = mongoose.isValidObjectId(id) ? await Task.findOne({ _id: id, owner: req.userId }) : null;
  if (!req.task) throw new HttpError(404, 'Task not found');
  next();
}

export async function listTasks(req, res) {
  const { completed } = req.query;
  if (completed !== undefined && completed !== 'true' && completed !== 'false') {
    throw new HttpError(400, 'completed must be true or false');
  }

  const filter = { owner: req.userId };
  if (completed !== undefined) filter.isCompleted = completed === 'true';
  res.json(await Task.find(filter).sort({ createdAt: -1 }));
}

export async function createTask(req, res) {
  const task = await Task.create({ ...editableFields(req.body), owner: req.userId });
  res.status(201).location(`${req.baseUrl}/${task.id}`).json(task);
}

export function getTask(req, res) {
  res.json(req.task);
}

export async function updateTask(req, res) {
  const changes = editableFields(req.body);
  if (Object.keys(changes).length === 0) {
    throw new HttpError(400, `Send at least one of: ${EDITABLE.join(', ')}`);
  }

  req.task.set(changes);
  res.json(await req.task.save());
}

export async function deleteTask(req, res) {
  await req.task.deleteOne();
  res.status(204).end();
}
