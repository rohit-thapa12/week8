import { Router } from 'express';
import * as tasks from '../controllers/taskController.js';

export const taskRoutes = Router();

taskRoutes.param('id', tasks.loadTask);

taskRoutes.route('/').get(tasks.listTasks).post(tasks.createTask);
taskRoutes.route('/:id').get(tasks.getTask).patch(tasks.updateTask).delete(tasks.deleteTask);
