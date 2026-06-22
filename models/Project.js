import mongoose from 'mongoose';

const projectSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    deliveryDate: {
      type: Date,
      default: Date.now()
    },
    client: {
      type: String,
      required: true,
      trim: true
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user'
    },
    todos: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'toDo'
      }
    ],
    collaborators: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user'
      }
    ]
  },
  {
    timestamps: true,
    collection: 'proyects'
  }
);

const Project = mongoose.model('Project', projectSchema);

export default Project;
