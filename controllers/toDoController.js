import Project from '../models/Project.js';
import ToDo from '../models/ToDo.js';

const addToDo = async (req, res) => {
  const { project } = req.body;
  const validProject = await Project.findById(project);

  if (!validProject) {
    const error = new Error('Project does not exist');
    return res.status(404).json({
      msg: error.message
    });
  }
  if (validProject.creator.toString() !== req.user._id.toString()) {
    const error = new Error('insufficient permissions');
    return res.status(404).json({
      msg: error.message
    });
  }
  try {
    const todoStored = await ToDo.create(req.body);
    validProject.todos.push(todoStored._id);
    await validProject.save();
    res.json(todoStored);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ msg: 'Server error' });
  }
};

//==========================================================
const getToDo = async (req, res) => {
  const { id } = req.params;
  const todo = await ToDo.findById(id).populate('project');

  if (!todo) {
    const error = new Error('todo not found');
    return res.status(404).json({
      msg: error.message
    });
  }

  if (todo.project.creator.toString() !== req.user._id.toString()) {
    const error = new Error('invalid action');
    return res.status(403).json({
      msg: error.message
    });
  }

  res.json(todo);
};

//==========================================================
const updateToDo = async (req, res) => {
  const { id } = req.params;
  const todo = await ToDo.findById(id).populate('project');

  if (!todo) {
    const error = new Error('todo not found');
    return res.status(404).json({
      msg: error.message
    });
  }

  if (todo.project.creator.toString() !== req.user._id.toString()) {
    const error = new Error('invalid action');
    return res.status(403).json({
      msg: error.message
    });
  }

  todo.name = req.body.name || todo.name;
  todo.description = req.body.description || todo.description;
  todo.priority = req.body.priority || todo.priority;
  todo.deliveryDate = req.body.deliveryDate || todo.deliveryDate;

  try {
    const todoStored = await todo.save();
    res.json(todoStored);
  } catch (error) {
    console.log(error);
  }
};

//==========================================================
const deleteToDo = async (req, res) => {
  const { id } = req.params;
  const todo = await ToDo.findById(id).populate('project');

  if (!todo) {
    const error = new Error('not found');
    return res.status(404).json({ msg: error.message });
  }

  if (todo.project.creator.toString() !== req.user._id.toString()) {
    const error = new Error('Access denied');
    return res.status(404).json({ msg: error.message });
  }

  try {
    const project = await Project.findById(todo.project);
    project.todos.pull(todo._id);
    await Promise.allSettled([
      await project.save(),
      await todo.deleteOne()

    ]);
    res.json({ msg: 'the task was deleted successfully' });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ msg: 'Server error' });
  }
};

//==========================================================
const changeState = async (req, res) => {
  const { id } = req.params;
  const todo = await ToDo.findById(id).populate('project')

  if (!todo) {
    const error = new Error('not found');
    return res.status(404).json({ msg: error.message });
  }

  if (todo.project.creator.toString() !== req.user._id.toString() && 
  !todo.project.collaborators.some(collaborator => collaborator._id.toString() === req.user._id.toString())) 
  {
    const error = new Error('Access denied');
    return res.status(404).json({ msg: error.message });
  }
  
  todo.state = !todo.state;
  todo.complete = req.user._id
  await todo.save();

  const todoStored = await ToDo.findById(id)
    .populate('project')
    .populate('complete');

  res.json(todoStored)
};
export { addToDo, getToDo, updateToDo, deleteToDo, changeState };
