import { Filter, Search } from 'lucide-react';

const TaskFilters = ({ filters, onFilterChange }) => {
  return (
    <div className="filters-section">
      <div className="filters-header">
        <h3>Filter Tasks</h3>
        <Filter size={18} />
      </div>
      
      <div className="filters-grid">
        <div className="filter-group">
          <label>Status</label>
          <select 
            value={filters.status} 
            onChange={(e) => onFilterChange('status', e.target.value)}
            className="filter-select"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        
        <div className="filter-group">
          <label>Priority</label>
          <select 
            value={filters.priority} 
            onChange={(e) => onFilterChange('priority', e.target.value)}
            className="filter-select"
          >
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        
        <div className="filter-group search-group">
          <label>Search</label>
          <div className="search-input">
            <Search size={16} />
            <input 
              type="text" 
              placeholder="Search tasks..."
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
            />
          </div>
        </div>
        
        <div className="filter-actions">
          <button 
            className="btn btn-secondary"
            onClick={() => onFilterChange('clear')}
          >
            Clear Filters
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskFilters;