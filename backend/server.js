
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


// Leave Request database structure
const leaveSchema = new mongoose.Schema({
  employeeName: {
    type: String,
    required: true,
    trim: true
  },
  employeeEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  leaveType: {
    type: String,
    enum: ['Casual Leave', 'Sick Leave', 'Earned Leave'],
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Leave = mongoose.model('Leave', leaveSchema);

// Expense database structure
const expenseSchema = new mongoose.Schema({
  employeeName: {
    type: String,
    required: true,
    trim: true
  },
  employeeEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['Travel', 'Food', 'Equipment', 'Other'],
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0.01
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Expense = mongoose.model('Expense', expenseSchema);


// Activity Logs database structure
const activitySchema = new mongoose.Schema({
  action: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  relatedId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Activity = mongoose.model('Activity', activitySchema);

// Helper function to save activity
const logActivity = async (action, description, category, relatedId = null) => {
  try {
    await Activity.create({
      action,
      description,
      category,
      relatedId
    });
  } catch (error) {
    console.error('Activity log error:', error.message);
  }
};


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


// Get all activity logs
app.get('/api/activities', async (req, res) => {
  try {
    const activities = await Activity.find().sort({
      createdAt: -1
    });

    res.json({
      success: true,
      activities
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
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

    await logActivity(
  'Workflow Created',
  `A new workflow was created: ${instruction}`,
  'Workflow',
  newWorkflow._id
);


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

    await logActivity(
  `Workflow ${status}`,
  `Workflow "${updatedWorkflow.instruction}" was ${status.toLowerCase()}`,
  'Workflow',
  updatedWorkflow._id
);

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

    await logActivity(
  'Employee Added',
  `${name} was added to the ${department} department`,
  'Employee',
  employee._id
);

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


// Submit a leave request
app.post('/api/leaves', async (req, res) => {
  try {
    const {
      employeeName,
      employeeEmail,
      leaveType,
      startDate,
      endDate,
      reason
    } = req.body;

    if (
      !employeeName ||
      !employeeEmail ||
      !leaveType ||
      !startDate ||
      !endDate ||
      !reason
    ) {
      return res.status(400).json({
        success: false,
        message: 'All leave fields are required'
      });
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: 'End date cannot be before start date'
      });
    }

    const leave = await Leave.create({
      employeeName,
      employeeEmail,
      leaveType,
      startDate,
      endDate,
      reason
    });

    await logActivity(
  'Leave Submitted',
  `${employeeName} submitted a ${leaveType} request`,
  'Leave',
  leave._id
); 

    res.status(201).json({
      success: true,
      message: 'Leave request submitted successfully!',
      leave
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all leave requests
app.get('/api/leaves', async (req, res) => {
  try {
    const leaves = await Leave.find().sort({
      createdAt: -1
    });

    res.json({
      success: true,
      leaves
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Approve or reject leave request
app.patch('/api/leaves/:id/status', async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Approved or Rejected'
      });
    }

    const leave = await Leave.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: 'after', runValidators: true }
    );

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }

    await logActivity(
  `Leave ${status}`,
  `${leave.employeeName}'s ${leave.leaveType} request was ${status.toLowerCase()}`,
  'Leave',
  leave._id
);

    res.json({
      success: true,
      message: `Leave request ${status.toLowerCase()} successfully!`,
      leave
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


// Submit expense request
app.post('/api/expenses', async (req, res) => {
  try {
    const {
      employeeName,
      employeeEmail,
      category,
      amount,
      description
    } = req.body;

    if (
      !employeeName ||
      !employeeEmail ||
      !category ||
      amount === undefined ||
      !description
    ) {
      return res.status(400).json({
        success: false,
        message: 'All expense fields are required'
      });
    }

    const expense = await Expense.create({
      employeeName,
      employeeEmail,
      category,
      amount,
      description
    });

    await logActivity(
  'Expense Submitted',
  `${employeeName} submitted a ${category} expense of ₹${amount}`,
  'Expense',
  expense._id
);

    res.status(201).json({
      success: true,
      message: 'Expense submitted successfully!',
      expense
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Get all expense requests
app.get('/api/expenses', async (req, res) => {
  try {
    const expenses = await Expense.find().sort({
      createdAt: -1
    });

    res.json({
      success: true,
      expenses
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Approve or reject expense
app.patch('/api/expenses/:id/status', async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Approved or Rejected'
      });
    }

    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        returnDocument: 'after',
        runValidators: true
      }
    );

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense request not found'
      });
    }

    await logActivity(
  `Expense ${status}`,
  `${expense.employeeName}'s expense of ₹${expense.amount} was ${status.toLowerCase()}`,
  'Expense',
  expense._id
);

    res.json({
      success: true,
      message: `Expense ${status.toLowerCase()} successfully!`,
      expense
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
