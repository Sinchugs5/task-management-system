// In-memory storage for demo purposes
const bcrypt = require('bcryptjs');

const users = [];
const tasks = [];

let userIdCounter = 1;
let taskIdCounter = 1;

// Create test users on startup
const initTestUsers = async () => {
  const testUsers = [
    {
      name: 'Admin User',
      email: 'admin@test.com',
      password: await bcrypt.hash('admin123', 12),
      role: 'admin'
    },
    {
      name: 'Test User',
      email: 'user@test.com', 
      password: await bcrypt.hash('user123', 12),
      role: 'user'
    }
  ];
  
  testUsers.forEach(userData => {
    const user = {
      _id: userIdCounter++,
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true
    };
    users.push(user);
  });
  
  console.log('Test users created:');
  console.log('Admin: admin@test.com / admin123');
  console.log('User: user@test.com / user123');
};

// Initialize test users
initTestUsers();

const storage = {
  // User operations
  createUser: (userData) => {
    const user = {
      _id: userIdCounter++,
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true
    };
    users.push(user);
    return user;
  },

  findUserByEmail: (email) => {
    return users.find(user => user.email === email && user.isActive);
  },

  findUserById: (id) => {
    return users.find(user => user._id == id && user.isActive);
  },

  getAllUsers: () => {
    return users.filter(user => user.isActive);
  },

  // Task operations
  createTask: (taskData) => {
    const task = {
      _id: taskIdCounter++,
      ...taskData,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true
    };
    tasks.push(task);
    return task;
  },

  findTasks: (query = {}) => {
    return tasks.filter(task => {
      if (!task.isActive) return false;
      
      if (query.createdBy && task.createdBy != query.createdBy) return false;
      if (query.assignedTo && task.assignedTo != query.assignedTo) return false;
      if (query.status && task.status !== query.status) return false;
      if (query.priority && task.priority !== query.priority) return false;
      
      return true;
    });
  },

  findTaskById: (id) => {
    return tasks.find(task => task._id == id && task.isActive);
  },

  updateTask: (id, updateData) => {
    const taskIndex = tasks.findIndex(task => task._id == id && task.isActive);
    if (taskIndex === -1) return null;
    
    tasks[taskIndex] = {
      ...tasks[taskIndex],
      ...updateData,
      updatedAt: new Date()
    };
    return tasks[taskIndex];
  },

  deleteTask: (id) => {
    const taskIndex = tasks.findIndex(task => task._id == id && task.isActive);
    if (taskIndex === -1) return null;
    
    tasks[taskIndex].isActive = false;
    return tasks[taskIndex];
  }
};

module.exports = storage;