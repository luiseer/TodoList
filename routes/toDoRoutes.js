import express from 'express';
import {
  addToDo,
  getToDo,
  updateToDo,
  deleteToDo,
  changeState
} from '../controllers/toDoController.js';
import checkAuth from '../middleware/checkAuth.js';

const router = express.Router();

router.post('/', checkAuth, addToDo);

router
  .route('/:id')
  .get(checkAuth, getToDo)
  .put(checkAuth, updateToDo)
  .delete(checkAuth, deleteToDo);

router.post('/state/:id', checkAuth, changeState);

export default router;
