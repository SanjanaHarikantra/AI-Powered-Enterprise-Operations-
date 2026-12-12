
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();

app.use(cors());
app.use(express.json());

// Workflow database structure
const workflowSchema = new mongoose.Schema({
  instruction: {
    type: String,
    required: true
  },
  steps: {
    type: [String],
    required: true
  },
  status: {
    type: String,
    default: 'Pending Approval'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Workflow = mongoose.model('Workflow', workflowSchema);


// Employee database structure
const employeeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  department: {
    type: String,
    required: true
  },
  role: {
    type: String,
    required: true
  },
  status: {
    type: String,
    default: 'Active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Employee = mongoose.model('Employee', employeeSchema);


// Welcome route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to EnterpriseFlow AI Backend!'
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'EnterpriseFlow AI Backend is connected!'
  });
});

// Save workflow in MongoDB
app.post('/api/workflows', async (req, res) => {
  try {
    const { instruction, steps } = req.body;

    if (!instruction || !Array.isArray(steps) || steps.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Instruction and workflow steps are required'
      });
    }

    const newWorkflow = await Workflow.create({
      instruction,
      steps
    });

    res.status(201).json({
      success: true,
      message: 'Workflow saved successfully!',
      workflow: newWorkflow
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all saved workflows
app.get('/api/workflows', async (req, res) => {
  try {
    const workflows = await Workflow.find().sort({
      createdAt: -1
    });

    res.json({
      success: true,
      workflows
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


// Approve or reject a workflow
app.patch('/api/workflows/:id/status', async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Approved or Rejected'
      });
    }

    const updatedWorkflow = await Workflow.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedWorkflow) {
      return res.status(404).json({
        success: false,
        message: 'Workflow not found'
      });
    }

    res.json({
      success: true,
      message: `Workflow ${status.toLowerCase()} successfully!`,
      workflow: updatedWorkflow
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


// Add new employee
app.post('/api/employees', async (req, res) => {
  try {
    const { name, email, department, role } = req.body;

    if (!name || !email || !department || !role) {
      return res.status(400).json({
        success: false,
        message: 'All employee fields are required'
      });
    }

    const employee = await Employee.create({
      name,
      email,
      department,
      role
    });

    res.status(201).json({
      success: true,
      message: 'Employee added successfully!',
      employee
    });

  } catch (error) {
    res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message: error.code === 11000
        ? 'This email already exists'
        : error.message
    });
  }
});

// Get all employees
app.get('/api/employees', async (req, res) => {
  try {
    const employees = await Employee.find().sort({
      createdAt: -1
    });

    res.json({
      success: true,
      employees
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update employee
app.put('/api/employees/:id', async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    res.json({
      success: true,
      message: 'Employee updated successfully!',
      employee
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete employee
app.delete('/api/employees/:id', async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(
      req.params.id
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    res.json({
      success: true,
      message: 'Employee deleted successfully!'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Connect MongoDB and start server
const PORT = process.env.PORT || 5000;
const mongoUri = process.env.MONGO_URI;

if (!mongoUri) {
  console.error('MongoDB connection failed: MONGO_URI is not set in backend/.env.');
  process.exit(1);
}

mongoose.connect(mongoUri)
  .then(() => {
    console.log('MongoDB connected successfully!');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exitCode = 1;
  });
