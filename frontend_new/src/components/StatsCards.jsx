import { CheckCircle, Clock, AlertCircle, TrendingUp } from 'lucide-react';

const StatsCards = ({ tasks }) => {
  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    pending: tasks.filter(t => t.status === 'pending').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length
  };

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="stats-grid">
      <div className="stat-card total">
        <div className="stat-icon">
          <TrendingUp size={24} />
        </div>
        <div className="stat-content">
          <h3>{stats.total}</h3>
          <p>Total Tasks</p>
        </div>
      </div>
      
      <div className="stat-card completed">
        <div className="stat-icon">
          <CheckCircle size={24} />
        </div>
        <div className="stat-content">
          <h3>{stats.completed}</h3>
          <p>Completed</p>
        </div>
      </div>
      
      <div className="stat-card pending">
        <div className="stat-icon">
          <Clock size={24} />
        </div>
        <div className="stat-content">
          <h3>{stats.pending}</h3>
          <p>Pending</p>
        </div>
      </div>
      
      <div className="stat-card progress">
        <div className="stat-icon">
          <AlertCircle size={24} />
        </div>
        <div className="stat-content">
          <h3>{completionRate}%</h3>
          <p>Completion Rate</p>
        </div>
      </div>
    </div>
  );
};

export default StatsCards;