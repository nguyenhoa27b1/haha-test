import React from 'react';
import { Task, Priority, Status, User } from '../types';
import { CalendarIcon } from './icons/Icons';

interface TaskCardProps {
  task: Task;
  onView: (task: Task) => void;
  assignee?: User;
}

const getPriorityClass = (priority: Priority) => {
  switch (priority) {
    case Priority.HIGH: return 'bg-red-500';
    case Priority.MEDIUM: return 'bg-yellow-500';
    case Priority.LOW: return 'bg-green-500';
    default: return 'bg-gray-500';
  }
};

const TaskCard: React.FC<TaskCardProps> = ({ task, onView, assignee }) => {
  const isOverdue = new Date(task.deadline) < new Date() && task.status !== Status.DONE;

  return (
    <div 
        onClick={() => onView(task)}
        className="bg-white rounded-lg p-4 shadow-sm cursor-pointer hover:shadow-md hover:ring-2 hover:ring-indigo-500 transition-all duration-200 border border-gray-200"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-800 mr-2">{task.title}</h3>
        <span className={`flex-shrink-0 ml-2 px-2 py-0.5 text-xs font-semibold rounded-full ${getPriorityClass(task.priority)} text-white`}>
            {task.priority}
        </span>
      </div>
      <p className="text-sm text-gray-500 mb-4 line-clamp-2">{task.description}</p>
      <div className="flex justify-between items-center text-xs text-gray-500">
        <div className={`flex items-center ${isOverdue ? 'text-red-600 font-semibold' : ''}`}>
          <CalendarIcon className="w-4 h-4 mr-1.5" />
          <span>{new Date(task.deadline).toLocaleDateString()}</span>
        </div>
        {assignee && (
          <div className="flex items-center" title={assignee.name}>
            <img src={assignee.avatar} alt={assignee.name} className="w-6 h-6 rounded-full" />
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCard;