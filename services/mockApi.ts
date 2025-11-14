import { User, Task, Role, Priority, Status, MonthlyScoreItem } from '../types';

// Tải trạng thái ban đầu từ localStorage hoặc mặc định thành mảng trống
let users: User[] = JSON.parse(localStorage.getItem('taskmaster_users') || '[]');
let tasks: Task[] = JSON.parse(localStorage.getItem('taskmaster_tasks') || '[]');

// --- Các hàm trợ giúp để duy trì dữ liệu ---
const saveUsers = () => {
    localStorage.setItem('taskmaster_users', JSON.stringify(users));
};

const saveTasks = () => {
    localStorage.setItem('taskmaster_tasks', JSON.stringify(tasks));
};


const simulateDelay = <T,>(data: T): Promise<T> =>
  new Promise(resolve => setTimeout(() => resolve(data), 500));

// Hàm giả lập để giải mã JWT. Trong một ứng dụng thực tế, điều này sẽ được thực hiện ở backend.
const decodeJwt = (token: string) => {
    try {
        return JSON.parse(atob(token.split('.')[1]));
    } catch (e) {
        console.error("Failed to decode JWT:", e);
        return null;
    }
};

export const handleGoogleLogin = (credential: string): Promise<User> => {
    const decodedToken = decodeJwt(credential);

    if (!decodedToken || !decodedToken.email) {
        return Promise.reject('Invalid Google token');
    }
    
    // Kiểm tra xem người dùng đã tồn tại chưa
    let user = users.find(u => u.email === decodedToken.email);

    if (user) {
        // Nếu người dùng tồn tại, chỉ cần trả về họ
        return simulateDelay(user);
    } else {
        // Nếu người dùng không tồn tại, tạo một người dùng mới
        const newUser: User = {
            id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
            name: decodedToken.name || 'New User',
            email: decodedToken.email,
            // Gán vai trò ADMIN cho người dùng đầu tiên cho mục đích demo
            role: users.length === 0 ? Role.ADMIN : Role.USER,
            avatar: decodedToken.picture || `https://i.pravatar.cc/150?u=${encodeURIComponent(decodedToken.email)}`,
        };
        users.push(newUser);
        saveUsers(); // Lưu người dùng mới
        return simulateDelay(newUser);
    }
};


export const getTasks = (userId: number, userRole: Role): Promise<Task[]> => {
    const userTasks = userRole === Role.ADMIN ? tasks : tasks.filter(t => t.assigneeId === userId || t.assignerId === userId);
    return simulateDelay(userTasks);
};

export const getUsers = (): Promise<User[]> => simulateDelay([...users]);

export const updateTask = (updatedTask: Task): Promise<Task> => {
    const index = tasks.findIndex(t => t.id === updatedTask.id);
    if (index !== -1) {
        tasks[index] = updatedTask;
        saveTasks(); // Lưu cập nhật công việc
        return simulateDelay(tasks[index]);
    }
    return Promise.reject('Task not found');
};

export const createTask = (newTaskData: Omit<Task, 'id' | 'status' | 'score' | 'submittedAt'>): Promise<Task> => {
    const newTask: Task = {
        ...newTaskData,
        id: tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1,
        status: Status.TODO,
        score: null,
        submittedAt: null
    };
    tasks.push(newTask);
    saveTasks(); // Lưu công việc mới
    return simulateDelay(newTask);
}

export const updateUser = (updatedUser: User): Promise<User> => {
    const index = users.findIndex(u => u.id === updatedUser.id);
    if (index !== -1) {
        users[index] = updatedUser;
        saveUsers(); // Lưu cập nhật người dùng
        return simulateDelay(users[index]);
    }
    return Promise.reject('User not found');
};

export const addUser = (newUserData: Omit<User, 'id' | 'avatar'>): Promise<User> => {
    if (users.some(u => u.email === newUserData.email)) {
        return Promise.reject('User with this email already exists.');
    }
    const newUser: User = {
        ...newUserData,
        id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
        avatar: `https://i.pravatar.cc/150?u=${encodeURIComponent(newUserData.email)}`,
    };
    users.push(newUser);
    saveUsers(); // Lưu người dùng mới
    return simulateDelay(newUser);
};

export const deleteUser = (userId: number): Promise<{ success: boolean }> => {
    const isAssociatedWithTask = tasks.some(task => task.assigneeId === userId || task.assignerId === userId);

    if (isAssociatedWithTask) {
        return Promise.reject('This user is associated with existing tasks and cannot be deleted.');
    }

    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
        users.splice(index, 1);
        saveUsers(); // Lưu việc xóa người dùng
        return simulateDelay({ success: true });
    }
    return Promise.reject('User not found');
};

export const getMonthlyScores = (userId: number): Promise<MonthlyScoreItem[]> => {
    const userTasks = tasks.filter(t => t.assigneeId === userId && t.status === Status.DONE && t.submittedAt && t.score !== null);

    const scoresByMonth: { [key: string]: number } = {};

    userTasks.forEach(task => {
        const date = new Date(task.submittedAt!);
        const key = `${date.getFullYear()}-${date.getMonth()}`;
        if (!scoresByMonth[key]) {
            scoresByMonth[key] = 0;
        }
        scoresByMonth[key] += task.score!;
    });
    
    const monthlyScores: Omit<MonthlyScoreItem, 'trend'>[] = Object.entries(scoresByMonth).map(([key, score]) => {
        const [year, month] = key.split('-').map(Number);
        return { year, month: month + 1, total_score: score };
    }).sort((a, b) => new Date(a.year, a.month).getTime() - new Date(b.year, b.month).getTime());
    
    const finalScores: MonthlyScoreItem[] = monthlyScores.map((current, index) => {
        const previous = monthlyScores[index - 1];
        let trend: 'up' | 'down' | 'stable' = 'stable';
        if(previous) {
            if(current.total_score > previous.total_score) trend = 'up';
            else if(current.total_score < previous.total_score) trend = 'down';
        }
        return { ...current, trend };
    });
    
    return simulateDelay(finalScores);
};