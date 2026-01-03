import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Calendar, User, Tag, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { tasksAPI, authAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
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
      <div className="container p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Tasks Dashboard</h2>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary"
          >
            <Plus size={16} />
            {showForm ? 'Cancel' : 'Add Task'}
          </button>
        </div>

        {showForm && (
          <div className="card mb-6">
            <h3 className="text-lg font-semibold mb-4">
              {editingTask ? 'Edit Task' : 'Create New Task'}
            </h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              
              <div className="form-group md:col-span-2">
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
              
              <div className="md:col-span-2 flex gap-2">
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map(task => (
            <div key={task._id} className="card">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-semibold text-lg">{task.title}</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(task)}
                    className="btn btn-primary p-2"
                    title="Edit task"
                  >
                    <Edit size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(task._id)}
                    className="btn btn-danger p-2"
                    title="Delete task"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              
              <p className="text-gray-600 mb-4">{task.description}</p>
              
              <div className="flex gap-2 mb-4 flex-wrap">
                <span className={`badge ${getStatusBadge(task.status)}`}>
                  {task.status}
                </span>
                <span className={`badge ${getPriorityBadge(task.priority)}`}>
                  {task.priority}
                </span>
              </div>
              
              <div className="space-y-2 text-sm text-gray-600">
                {task.dueDate && (
                  <div className="flex items-center gap-2">
                    <Calendar size={14} />
                    <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                  </div>
                )}
                
                {task.assignedTo && (
                  <div className="flex items-center gap-2">
                    <User size={14} />
                    <span>Assigned to: {task.assignedTo.name}</span>
                  </div>
                )}
                
                <div className="flex items-center gap-2">
                  <User size={14} />
                  <span>Created by: {task.createdBy?.name || 'Unknown'}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Clock size={14} />
                  <span>Created: {new Date(task.createdAt).toLocaleDateString()}</span>
                </div>
                
                {task.tags && task.tags.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <Tag size={14} />
                    <div className="flex gap-1 flex-wrap">
                      {task.tags.map((tag, index) => (
                        <span key={index} className="badge badge-secondary text-xs">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {tasks.length === 0 && (
          <div className="text-center p-6">
            <h3 className="text-lg font-semibold mb-2">No tasks found</h3>
            <p className="text-gray-600 mb-4">Create your first task to get started!</p>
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
  );
};

export default Dashboard;