import express from 'express';
import checkAuth from '../middleware/checkAuth.js';
const router = express.Router();
import {
  getAllProjects,
  newProject,
  getProject,
  editProject,
  deleteProject,
  findCollaborator,
  addCollaborator,
  deleteCollaborator
} from '../controllers/projectController.js';

router.use(checkAuth);

router.route('/').get(getAllProjects).post(newProject);
router.route('/:id').get(getProject).put(editProject).delete(deleteProject);

router.post('/collaborators', checkAuth, findCollaborator);
router.post('/collaborators/:id', checkAuth, addCollaborator);
router.post('/delete-collaborator/:id', checkAuth, deleteCollaborator);

export default router;
