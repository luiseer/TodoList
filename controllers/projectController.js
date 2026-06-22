import Project from '../models/Project.js';
import User from '../models/usermodel.js';

const getAllProjects = async (req, res) => {
  const projects = await Project.find({
    '$or': [
      { 'collaborators': { $in: req.user } },
      { 'creator': { $in: req.user } },
    ]
  })
    .select('-todos')
  res.json(projects);
};

const newProject = async (req, res) => {
  const project = new Project(req.body);
  project.creator = req.user._id;
  try {
    const projectStored = await project.save();
    res.json(projectStored);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ msg: 'Server error' });
  }
};

//==========================================================//
const getProject = async (req, res) => {
  const { id } = req.params;
  const project = await Project.findById(id)
    .populate({
      path: 'todos',
      populate: {path: 'complete', select: 'name'}})
    .populate('collaborators', 'name email');


  if (!project) {
    const error = new Error('not found');
    return res.status(404).json({ message: error.message });
  }

  if (project.creator.toString() !== req.user._id.toString() &&
      !project.collaborators.some(collaborator => collaborator._id.toString() === req.user._id.toString())) {
    const error = new Error('Access denied');
    return res.status(404).json({ msg: error.message });
  }

  res.json(project);
};

const editProject = async (req, res) => {
  const { id } = req.params;
  const project = await Project.findById(id);
  if (!project) {
    const error = new Error('not found');
    return res.status(404).json({ msg: error.message });
  }
  if (project.creator.toString() !== req.user._id.toString()) {
    const error = new Error('Access denied');
    return res.status(404).json({ msg: error.message });
  }

  project.name = req.body.name || project.name;
  project.description = req.body.description || project.description;
  project.deliveryDate = req.body.deliveryDate || project.deliveryDate;
  project.client = req.body.client || project.client;

  try {
    const projectStored = await project.save();
    res.json(projectStored);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ msg: 'Server error' });
  }
};

//==========================================================//
const deleteProject = async (req, res) => {
  const { id } = req.params;
  const project = await Project.findById(id);
  if (!project) {
    const error = new Error('not found');
    return res.status(404).json({ msg: error.message });
  }
  if (project.creator.toString() !== req.user._id.toString()) {
    const error = new Error('Access denied');
    return res.status(404).json({ msg: error.message });
  }
  try {
    await project.deleteOne();
    res.json({ msg: 'Delete project success' });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ msg: 'Server error' });
  }
};

//==========================================================//
const findCollaborator = async (req, res) => {

  const { email } = req.body;
  const user = await User.findOne({ email }).select('-confirm -createdAt -token -updatedAt -password -__v');
  if (!user) {
    const error = new Error('User not found');
    return res.status(404).json({ msg: error.message });
  }
  res.json(user);
};

const addCollaborator = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email }).select('-confirm -createdAt -token -updatedAt -password -__v');
  const project = await Project.findById(req.params.id);

  if (!project) {
    const error = new Error('Project not found');
    return res.status(404).json({ msg: error.message });
  }
  if (project.creator.toString() !== req.user._id.toString()
  && !project.collaborators.some(collaborator => collaborator._id.toString() === req.user._id.toString() )) {
    const error = new Error('Access denied');
    return res.status(404).json({ msg: error.message });
  }

  if (!user) {
    const error = new Error('User not found');
    return res.status(404).json({ msg: error.message });
  }

  if (project.creator.toString() === user._id.toString()) {
    const error = new Error('You are Tyler:  The creator');
    return res.status(404).json({ msg: error.message });
  }

  if (project.collaborators.includes(user._id)) {
    const error = new Error('User already collaborator');
    return res.status(404).json({ msg: error.message });
  }

  project.collaborators.push(user._id);
  await project.save();
  res.json({
    msg: 'Collaborator added'
  })
};

const deleteCollaborator = async (req, res) => {

  const project = await Project.findById(req.params.id);

  if (!project) {
    const error = new Error('Project not found');
    return res.status(404).json({ msg: error.message });
  }
  if (project.creator.toString() !== req.user._id.toString()) {
    const error = new Error('Access denied');
    return res.status(404).json({ msg: error.message });
  }

  project.collaborators.pull(req.body.id);

  await project.save();
  res.json({
    msg: 'Collaborator removed successfully'
  })

};

export {
  getAllProjects,
  newProject,
  getProject,
  editProject,
  deleteProject,
  findCollaborator,
  addCollaborator,
  deleteCollaborator
};
