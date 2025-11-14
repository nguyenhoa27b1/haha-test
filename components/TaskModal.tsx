import React, { useState, useEffect, useContext } from 'react';
import { Task, Priority, Status, Role, User } from '../types';
import { AuthContext } from '../App';
import { generateTaskDescription } from '../services/geminiService';
import { CloseIcon, SparkleIcon, UploadIcon } from './icons/Icons';

// FIX: Create a type alias for the onSave parameter to resolve a TypeScript parsing error with the complex Omit type.
type TaskDataForSave = Task | Omit<Task, 'id' | 'status' | 'score' | 'submittedAt'>;

interface TaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (task: TaskDataForSave) => void;
    task: Task | null;
    isCreating: boolean;
    users: User[];
}

const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, onSave, task, isCreating, users }) => {
    const { user: currentUser } = useContext(AuthContext);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [assigneeId, setAssigneeId] = useState<number>(currentUser?.id || 0);
    const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
    const [deadline, setDeadline] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        if (task) {
            setTitle(task.title);
            setDescription(task.description);
            setAssigneeId(task.assigneeId);
            setPriority(task.priority);
            setDeadline(new Date(task.deadline).toISOString().substring(0, 16));
            setFile(null); // Reset file on modal open
        } else if(isCreating && currentUser) {
            setTitle('');
            setDescription('');
            setAssigneeId(currentUser.id);
            setPriority(Priority.MEDIUM);
            setDeadline(new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().substring(0, 16));
            setFile(null); // Reset file on modal open
        }
    }, [task, isCreating, currentUser]);

    const handleGenerateDescription = async () => {
        if (!title) {
            alert("Please enter a title first.");
            return;
        }
        setIsGenerating(true);
        try {
            const generatedDesc = await generateTaskDescription(title);
            setDescription(generatedDesc);
        } catch (error) {
            console.error("Failed to generate description:", error);
            setDescription("Error generating description. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const taskData = {
            title,
            description,
            assigneeId,
            assignerId: isCreating ? currentUser!.id : (task?.assignerId || currentUser!.id),
            priority,
            deadline: new Date(deadline).toISOString(),
            ...(file ? { file: { name: file.name, url: URL.createObjectURL(file) } } : {}),
        };

        if (isCreating) {
            onSave(taskData);
        } else if (task) {
            onSave({
                ...task,
                ...taskData,
                file: file ? { name: file.name, url: URL.createObjectURL(file) } : task.file
            });
        }
    };
    
    const calculateScore = (submittedAt: Date, deadlineDate: Date): number => {
        // Compare time in seconds to avoid millisecond discrepancies from new Date()
        const submittedTime = Math.floor(submittedAt.getTime() / 1000);
        const deadlineTime = Math.floor(deadlineDate.getTime() / 1000);
        
        if (submittedTime < deadlineTime) {
            return 1; // Early submission
        } else if (submittedTime === deadlineTime) {
            return 0; // Exactly on time
        } else {
            return -1; // Late submission
        }
    }
    
    const handleSubmitWork = () => {
        if (!task || !file) return;
        const submittedAt = new Date();
        const score = calculateScore(submittedAt, new Date(task.deadline));

        const updatedTask = {
            ...task,
            status: Status.DONE,
            submittedAt: submittedAt.toISOString(),
            score,
            file: { name: file.name, url: URL.createObjectURL(file) },
        }
        onSave(updatedTask);
    }

    if (!isOpen) return null;

    const assigner = users.find(u => u.id === task?.assignerId);
    const assignee = users.find(u => u.id === (isCreating ? assigneeId : task?.assigneeId));
    const isOwner = currentUser?.id === task?.assigneeId;
    const isEditable = isCreating || (currentUser?.role === Role.ADMIN || currentUser?.id === task?.assignerId);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-gray-200" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center p-5 border-b border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-900">{isCreating ? 'Create New Task' : 'Task Details'}</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                        <CloseIcon className="w-6 h-6 text-gray-500" />
                    </button>
                </div>
                
                <form id="task-form" onSubmit={handleSubmit} className="flex-grow overflow-y-auto p-6 space-y-6">
                    <div>
                        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                        <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} disabled={!isEditable} required className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg p-2.5 focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-70 disabled:bg-gray-200"/>
                    </div>
                    
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <div className="relative">
                            <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} disabled={!isEditable} rows={5} required className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg p-2.5 focus:ring-indigo-500 focus:border-indigo-500 pr-12 disabled:opacity-70 disabled:bg-gray-200"></textarea>
                            {isEditable && (
                                <button type="button" onClick={handleGenerateDescription} disabled={isGenerating || !title} title="Generate with AI" className="absolute top-2.5 right-2.5 p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors">
                                    {isGenerating ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <SparkleIcon className="w-4 h-4"/>}
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="assignee" className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
                            {isEditable ? (
                                <select id="assignee" value={assigneeId} onChange={e => setAssigneeId(Number(e.target.value))} className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg p-2.5 focus:ring-indigo-500 focus:border-indigo-500">
                                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                                </select>
                            ) : (
                                <p className="p-2.5 text-gray-700 h-[46px] flex items-center">{assignee?.name}</p>
                            )}
                        </div>
                        <div>
                            <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                             <select id="priority" value={priority} onChange={e => setPriority(e.target.value as Priority)} disabled={!isEditable} className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg p-2.5 focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-70 disabled:bg-gray-200">
                                {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                         <div>
                            <label htmlFor="deadline" className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
                            <input type="datetime-local" id="deadline" value={deadline} onChange={e => setDeadline(e.target.value)} disabled={!isEditable} required className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg p-2.5 focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-70 disabled:bg-gray-200"/>
                        </div>
                        {!isCreating && task && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <p className="p-2.5 text-gray-700 h-[46px] flex items-center">{task.status}</p>
                            </div>
                        )}
                        {!isCreating && task && assigner && (
                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Assigned By</label>
                                <p className="p-2.5 text-gray-700 h-[46px] flex items-center">{assigner.name}</p>
                            </div>
                        )}
                        {!isCreating && task && task.score !== null && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Score</label>
                                <p className="p-2.5 text-lg font-bold text-indigo-600 h-[46px] flex items-center">{task.score}</p>
                            </div>
                        )}
                    </div>
                    
                    {(isOwner || isEditable) && (task?.status !== Status.DONE || isEditable) && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{isOwner && task?.status !== 'Done' ? 'Attach File for Submission' : 'Attached File'}</label>
                            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                                <div className="space-y-1 text-center">
                                    <UploadIcon className="mx-auto h-12 w-12 text-gray-400" />
                                    <div className="flex text-sm text-gray-600">
                                        <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                                            <span>Upload a file</span>
                                            <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={e => setFile(e.target.files ? e.target.files[0] : null)} />
                                        </label>
                                        <p className="pl-1">or drag and drop</p>
                                    </div>
                                    <p className="text-xs text-gray-500 truncate max-w-xs">{file ? file.name : (task?.file ? task.file.name : "PNG, JPG, PDF up to 10MB")}</p>
                                </div>
                            </div>
                             {task?.file && <a href={task.file.url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline mt-2 inline-block">View current attachment: {task.file.name}</a>}
                        </div>
                    )}

                </form>

                <div className="p-5 border-t border-gray-200 bg-gray-50 flex justify-end space-x-4">
                    <button type="button" onClick={onClose} className="py-2 px-4 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 font-semibold rounded-lg transition-colors">Cancel</button>
                    {isEditable && <button type="submit" form="task-form" className="py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors shadow-sm">Save Changes</button>}
                    {!isCreating && isOwner && task?.status !== Status.DONE && (
                        <button 
                            type="button" 
                            onClick={handleSubmitWork} 
                            disabled={!file}
                            className="py-2 px-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                            Submit Work
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TaskModal;