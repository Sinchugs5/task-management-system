import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Calendar, User, Tag, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { tasksAPI, authAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import StatsCards from '../components/StatsCards';
import TaskFilters from '../components/TaskFilters';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    search: ''
  });
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'pending',
    priority: 'medium',
    dueDate: '',
    assignedTo: '',
    tags: ''
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchTasks();
    if (user?.role === 'admin') {
      fetchUsers();
    }
  }, [user]);

  useEffect(() => {
    filterTasks();
  }, [tasks, filters]);

  const fetchTasks = async () => {
    try {
      const response = await tasksAPI.getTasks();
      setTasks(response.data.data.tasks);
    } catch (error) {
      toast.error('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await authAPI.getUsers();
      setUsers(response.data.data.users);
    } catch (error) {
      console.error('Failed to fetch users');
    }
  };

  const filterTasks = () => {
    let filtered = [...tasks];
    
    if (filters.status) {
      filtered = filtered.filter(task => task.status === filters.status);
    }
    
    if (filters.priority) {
      filtered = filtered.filter(task => task.priority === filters.priority);
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(searchLower) ||
        task.description.toLowerCase().includes(searchLower) ||
        (task.tags && task.tags.some(tag => tag.toLowerCase().includes(searchLower)))
      );
    }
    
    setFilteredTasks(filtered);
  };

  const handleFilterChange = (key, value) => {
    if (key === 'clear') {
      setFilters({ status: '', priority: '', search: '' });
    } else {
      setFilters(prev => ({ ...prev, [key]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const taskData = {
      ...formData,
      assignedTo: formData.assignedTo || undefined,
      tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : []
    };

    try {
      if (editingTask) {
        await tasksAPI.updateTask(editingTask._id, taskData);
        toast.success('Task updated successfully');
      } else {
        await tasksAPI.createTask(taskData);
        toast.success('Task created successfully');
      }
      
      resetForm();
      fetchTasks();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
      assignedTo: task.assignedTo?._id || '',
      tags: task.tags?.join(', ') || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await tasksAPI.deleteTask(taskId);
        toast.success('Task deleted successfully');
        fetchTasks();
      } catch (error) {
        toast.error('Failed to delete task');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      status: 'pending',
      priority: 'medium',
      dueDate: '',
      assignedTo: '',
      tags: ''
    });
    setEditingTask(null);
    setShowForm(false);
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'badge-pending',
      'in-progress': 'badge-progress',
      completed: 'badge-completed'
    };
    return badges[status] || 'badge-pending';
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      low: 'badge-low',
      medium: 'badge-medium',
      high: 'badge-high'
    };
    return badges[priority] || 'badge-medium';
  };

  if (loading) {
    return (
      <div>
        <Header />
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header />
      
      <div className="dashboard-container container">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Welcome back, {user?.name}!</h1>
          <p className="dashboard-subtitle">Manage your tasks efficiently with our modern dashboard</p>
        </div>
        
        <StatsCards tasks={tasks} />
        
        <TaskFilters filters={filters} onFilterChange={handleFilterChange} />
        
        <div className="tasks-section">
          <div className="section-header">
            <h2 className="section-title">Your Tasks</h2>
            <button
              onClick={() => setShowForm(!showForm)}
              className="btn btn-primary"
            >
              <Plus size={16} />
              {showForm ? 'Cancel' : 'Add Task'}
            </button>
          </div>

          {showForm && (
            <div className="form-modal">
              <h3 className="form-title">
                {editingTask ? 'Edit Task' : 'Create New Task'}
              </h3>
              <form onSubmit={handleSubmit} className="form-grid">
                <div className="form-group">
                  <label htmlFor="title">Task Title</label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    className="input"
                    placeholder="Enter task title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="status">Status</label>
                  <select
                    id="status"
                    name="status"
                    className="input"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                
                <div className="form-group full-width">
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    className="input"
                    placeholder="Enter task description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows="3"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="priority">Priority</label>
                  <select
                    id="priority"
                    name="priority"
                    className="input"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor="dueDate">Due Date</label>
                  <input
                    type="date"
                    id="dueDate"
                    name="dueDate"
                    className="input"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  />
                </div>
                
                {user?.role === 'admin' && (
                  <div className="form-group">
                    <label htmlFor="assignedTo">Assign To</label>
                    <select
                      id="assignedTo"
                      name="assignedTo"
                      className="input"
                      value={formData.assignedTo}
                      onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                    >
                      <option value="">Select user...</option>
                      {users.map(u => (
                        <option key={u._id} value={u._id}>{u.name}</option>
                      ))}
                    </select>
                  </div>
                )}
                
                <div className="form-group">
                  <label htmlFor="tags">Tags (comma separated)</label>
                  <input
                    type="text"
                    id="tags"
                    name="tags"
                    className="input"
                    placeholder="urgent, project, review"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  />
                </div>
                
                <div className="form-actions full-width">
                  <button type="submit" className="btn btn-success">
                    {editingTask ? 'Update Task' : 'Create Task'}
                  </button>
                  <button type="button" onClick={resetForm} className="btn btn-secondary">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="task-grid">
            {filteredTasks.map(task => (
              <div key={task._id} className={`task-card status-${task.status}`}>
                <div className="task-header">
                  <h3 className="task-title">{task.title}</h3>
                  <div className="task-actions">
                    <button
                      onClick={() => handleEdit(task)}
                      className="btn btn-primary"
                      style={{ padding: '0.5rem' }}
                      title="Edit task"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(task._id)}
                      className="btn btn-danger"
                      style={{ padding: '0.5rem' }}
                      title="Delete task"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                
                <p className="task-description">{task.description}</p>
                
                <div className="task-badges">
                  <span className={`badge ${getStatusBadge(task.status)}`}>
                    {task.status}
                  </span>
                  <span className={`badge ${getPriorityBadge(task.priority)}`}>
                    {task.priority}
                  </span>
                </div>
                
                <div className="task-meta">
                  {task.dueDate && (
                    <div className="task-meta-item">
                      <Calendar size={14} />
                      <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                    </div>
                  )}
                  
                  {task.assignedTo && (
                    <div className="task-meta-item">
                      <User size={14} />
                      <span>Assigned to: {task.assignedTo.name}</span>
                    </div>
                  )}
                  
                  <div className="task-meta-item">
                    <User size={14} />
                    <span>Created by: {task.createdBy?.name || 'Unknown'}</span>
                  </div>
                  
                  <div className="task-meta-item">
                    <Clock size={14} />
                    <span>Created: {new Date(task.createdAt).toLocaleDateString()}</span>
                  </div>
                  
                  {task.tags && task.tags.length > 0 && (
                    <div className="task-tags">
                      <Tag size={14} />
                      {task.tags.map((tag, index) => (
                        <span key={index} className="badge badge-secondary">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredTasks.length === 0 && (
            <div className="empty-state">
              <h3>No tasks found</h3>
              <p>Create your first task to get started!</p>
              <button
                onClick={() => setShowForm(true)}
                className="btn btn-primary"
              >
                <Plus size={16} />
                Create Task
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;