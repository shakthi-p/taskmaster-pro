import React from 'react';
import { Task, Priority } from '../types';
import { Icons } from '../constants';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onDelete, onEdit }) => {
  const isExpired = new Date(task.dueDate) < new Date() && !task.completed;

  // Modern pill colors
  const priorityStyles = {
    [Priority.HIGH]: 'bg-rose-100 text-rose-700 border-rose-200',
    [Priority.MEDIUM]: 'bg-amber-100 text-amber-700 border-amber-200',
    [Priority.LOW]: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  };

  return (
    <div 
      className={`group relative bg-white rounded-2xl border border-gray-100 p-5 transition-all duration-300 hover:shadow-xl hover:shadow-gray-200/50 hover:-translate-y-1 ${
        task.completed ? 'opacity-60 grayscale' : ''
      }`}
    >
      {/* Header: Priority & Date */}
      <div className="flex items-center justify-between mb-3">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${priorityStyles[task.priority]}`}>
          {task.priority}
        </span>
        <div className={`flex items-center gap-1.5 text-xs font-medium ${isExpired ? 'text-rose-500' : 'text-gray-400'}`}>
          <Icons.Calendar />
          <span>{new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
        </div>
      </div>

      {/* Content */}
      <div className="mb-4">
        <h3 className={`text-lg font-bold leading-tight mb-2 text-gray-900 ${task.completed ? 'line-through decoration-2 decoration-gray-300' : ''}`}>
          {task.title}
        </h3>
        <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">
          {task.description || 'No additional details provided.'}
        </p>
      </div>

      {/* Footer: Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-50">
        <label className="flex items-center gap-3 cursor-pointer group/check">
          <div className={`w-5 h-5 rounded-md border-2 transition-all duration-200 flex items-center justify-center ${
            task.completed 
              ? 'bg-primary border-primary text-white' 
              : 'border-gray-300 group-hover/check:border-primary'
          }`}>
             <input 
              type="checkbox" 
              className="hidden"
              checked={task.completed}
              onChange={() => onToggle(task.id, !task.completed)}
            />
            {task.completed && <div className="transform scale-75"><Icons.Check /></div>}
          </div>
          <span className="text-sm font-medium text-gray-500 group-hover/check:text-gray-700 select-none">
            {task.completed ? 'Completed' : 'Mark done'}
          </span>
        </label>

        <div className="flex items-center gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-all duration-200 transform lg:translate-x-2 lg:group-hover:translate-x-0">
          <button
            onClick={() => onEdit(task)}
            className="p-2 text-gray-400 hover:text-primary hover:bg-violet-50 rounded-lg transition-colors"
            title="Edit Task"
          >
            <Icons.Edit />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm('Delete this task?')) onDelete(task.id);
            }}
            className="p-2 text-gray-400 hover:text-danger hover:bg-rose-50 rounded-lg transition-colors"
            title="Delete Task"
          >
            <Icons.Trash />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskItem;