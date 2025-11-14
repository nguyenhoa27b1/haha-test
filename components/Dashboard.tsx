import React, { useState, useEffect, useContext, useMemo } from 'react';
import { AuthContext } from '../App';
import { getTasks, getUsers, updateTask as apiUpdateTask, createTask as apiCreateTask } from '../services/mockApi';
import { Task, Status, User } from '../types';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';
import { PlusIcon } from './icons/Icons';

const Dashboard: React.FC = () => {
    const { user } = useContext(AuthContext);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCreatingNew, setIsCreatingNew] = useState(false);

    const fetchData = () => {
        if (user) {
            setLoading(true);
            Promise.all([
                getTasks(user.id, user.role),
                getUsers()
            ]).then(([userTasks, allUsersData]) => {
                setTasks(userTasks);
                setAllUsers(allUsersData);
            }).finally(() => setLoading(false));
        }
    };

    useEffect(() => {
        fetchData();
    }, [user]);

    const handleViewTask = (task: Task) => {
        setSelectedTask(task);
        setIsCreatingNew(false);
        setIsModalOpen(true);
    };
    
    const handleCreateNewTask = () => {
        setSelectedTask(null);
        setIsCreatingNew(true);
        setIsModalOpen(true);
    }

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedTask(null);
        setIsCreatingNew(false);
    };

    const handleSaveTask = async (taskToSave: Task | Omit<Task, 'id' | 'status' | 'score' | 'submittedAt'>) => {
        if ('id' in taskToSave) {
            await apiUpdateTask(taskToSave as Task);
        } else {
            if (!user) return; // Should not happen
            await apiCreateTask({ ...taskToSave, assignerId: user.id });
        }
        fetchData();
        handleCloseModal();
    };

    const taskColumns = useMemo(() => {
        const columns: { [key in Status]?: Task[] } = {
            [Status.TODO]: [],
            [Status.IN_PROGRESS]: [],
            [Status.DONE]: [],
            [Status.OVERDUE]: [],
        };
        tasks.forEach(task => {
            const status = new Date(task.deadline) < new Date() && task.status !== Status.DONE ? Status.OVERDUE : task.status;
            if (columns[status]) {
                 columns[status]?.push(task);
            }
        });
        return columns;
    }, [tasks]);
    
    const columnOrder: Status[] = [Status.IN_PROGRESS, Status.TODO, Status.OVERDUE, Status.DONE];

    const getColumnTitleColor = (status: Status) => {
        switch(status) {
            case Status.IN_PROGRESS: return 'text-blue-600';
            case Status.TODO: return 'text-yellow-600';
            case Status.OVERDUE: return 'text-red-600';
            case Status.DONE: return 'text-green-600';
            default: return 'text-gray-600';
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-full"><div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-indigo-500"></div></div>;
    }

    return (
        <div className="container mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
                <button 
                    onClick={handleCreateNewTask}
                    className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 shadow-sm">
                    <PlusIcon className="w-5 h-5 mr-2"/>
                    Create Task
                </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {columnOrder.map(status => (
                    <div key={status} className="bg-white rounded-lg p-4 border border-gray-200 flex flex-col shadow-sm">
                        <h2 className={`text-lg font-semibold mb-4 ${getColumnTitleColor(status)}`}>{status} ({taskColumns[status]?.length || 0})</h2>
                        <div className="space-y-4 h-full overflow-y-auto">
                            {taskColumns[status]?.sort((a,b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()).map(task => (
                                <TaskCard 
                                    key={task.id} 
                                    task={task} 
                                    assignee={allUsers.find(u => u.id === task.assigneeId)}
                                    onView={handleViewTask} 
                                />
                            ))}
                             {taskColumns[status]?.length === 0 && (
                                <p className="text-gray-500 text-center py-4">No tasks here.</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <TaskModal
                    isOpen={isModalOpen}
                    onClose={handleCloseModal}
                    onSave={handleSaveTask}
                    task={selectedTask}
                    users={allUsers}
                    isCreating={isCreatingNew}
                />
            )}
        </div>
    );
};

export default Dashboard;