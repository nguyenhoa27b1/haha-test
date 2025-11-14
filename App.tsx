import React, { useState, useMemo, useCallback, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import MonthlyScore from './components/MonthlyScore';
import Layout from './components/Layout';
import Chatbot from './components/Chatbot';
import { User, Role } from './types';
import { handleGoogleLogin } from './services/mockApi';
import { AppIcon, DashboardIcon, SparkleIcon, ScoreIcon } from './components/icons/Icons';

// This lets TypeScript know that the `google` object will be available on the window
declare global {
  interface Window {
    google: any;
  }
}

export type Page = 'dashboard' | 'admin' | 'monthly-score';

export const AuthContext = React.createContext<{
  user: User | null;
  login: (credential: string) => void;
  logout: () => void;
}>({
  user: null,
  login: () => {},
  logout: () => {},
});

const LoginScreen: React.FC<{ onLogin: (credential: string) => void }> = ({ onLogin }) => {
    
    const handleCredentialResponse = useCallback((response: any) => {
        // The response contains the JWT ID token
        onLogin(response.credential);
    }, [onLogin]);
    
    useEffect(() => {
        const initializeGsi = () => {
            if (window.google) {
                window.google.accounts.id.initialize({
                    // Use a hardcoded public client ID to ensure functionality in non-Vite environments
                    client_id: '148328673757-5oln61majiadptiknn23pdtsraderg28.apps.googleusercontent.com',
                    callback: handleCredentialResponse,
                });
                window.google.accounts.id.renderButton(
                    document.getElementById("googleSignInButton"),
                    { theme: "outline", size: "large", type: 'standard', text: 'signin_with', shape: 'pill' }
                );
                // Optional: For One Tap login prompt
                // window.google.accounts.id.prompt();
            } else {
                 // Retry if the script hasn't loaded yet
                setTimeout(initializeGsi, 100);
            }
        }
        initializeGsi();
    }, [handleCredentialResponse]);

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="grid md:grid-cols-2 min-h-screen">
                {/* Left Side: Branding & Features */}
                <div className="hidden md:flex flex-col justify-center items-start p-12 lg:p-24 bg-indigo-600 text-white">
                    <div className="flex items-center mb-6">
                        <AppIcon className="w-12 h-12 mr-4" />
                        <h1 className="text-4xl font-bold">Gemini TaskMaster AI</h1>
                    </div>
                    <h2 className="text-3xl font-light mb-4">Elevate Your Productivity with AI</h2>
                    <p className="text-indigo-200 mb-8 max-w-md">
                        Streamline your workflow with smart task management, AI-powered assistance, and insightful performance tracking. Let's get things done, intelligently.
                    </p>
                    <ul className="space-y-4 text-indigo-100">
                        <li className="flex items-center">
                            <DashboardIcon className="w-6 h-6 mr-3 text-indigo-300" />
                            <span>Smart Task Management</span>
                        </li>
                        <li className="flex items-center">
                            <SparkleIcon className="w-6 h-6 mr-3 text-indigo-300" />
                            <span>AI-Powered Assistance</span>
                        </li>
                        <li className="flex items-center">
                            <ScoreIcon className="w-6 h-6 mr-3 text-indigo-300" />
                            <span>Performance Tracking</span>
                        </li>
                    </ul>
                </div>

                {/* Right Side: Login Panel */}
                <div className="flex flex-col items-center justify-center p-8 bg-gray-50">
                     {/* Mobile Header */}
                     <div className="md:hidden flex flex-col items-center text-center mb-8">
                        <AppIcon className="w-12 h-12 text-indigo-600 mb-3" />
                        <h1 className="text-2xl font-bold text-gray-900">Gemini TaskMaster AI</h1>
                     </div>

                    <div className="w-full max-w-sm">
                        <div className="bg-white rounded-xl shadow-lg p-12 border border-gray-200 text-center">
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome!</h2>
                            <p className="text-gray-600 mb-8">Sign in with Google to continue.</p>
                            <div id="googleSignInButton" className="flex justify-center"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};


function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');

  const login = useCallback(async (credential: string) => {
    try {
        const userToLogin = await handleGoogleLogin(credential);
        if (userToLogin) {
          setUser(userToLogin);
          setCurrentPage('dashboard');
        }
    } catch(error) {
        console.error("Login failed", error);
        // Here you could set an error state to show a message to the user
    }
  }, []);

  const logout = useCallback(() => {
    // Advise Google that the user has signed out
    if (window.google) {
      window.google.accounts.id.disableAutoSelect();
    }
    setUser(null);
  }, []);

  const authContextValue = useMemo(() => ({ user, login, logout }), [user, login, logout]);

  if (!user) {
    return <LoginScreen onLogin={login} />;
  }

  return (
    <AuthContext.Provider value={authContextValue}>
      <Layout currentPage={currentPage} setCurrentPage={setCurrentPage}>
        {currentPage === 'dashboard' && <Dashboard />}
        {currentPage === 'admin' && user.role === Role.ADMIN && <AdminPanel />}
        {currentPage === 'monthly-score' && <MonthlyScore />}
      </Layout>
      <Chatbot />
    </AuthContext.Provider>
  );
}

export default App;
