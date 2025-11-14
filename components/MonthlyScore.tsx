import React, { useState, useEffect, useContext, useMemo } from 'react';
import { AuthContext } from '../App';
import { getMonthlyScores, getUsers } from '../services/mockApi';
import { MonthlyScoreItem, User, Role } from '../types';
import { ArrowUpIcon, ArrowDownIcon, MinusIcon, DownloadIcon } from './icons/Icons';

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Sub-component for displaying a single month's score card
const ScoreCard: React.FC<{ item: MonthlyScoreItem }> = ({ item }) => {
    const trendIcon = useMemo(() => {
        if (item.trend === 'up') return <ArrowUpIcon className="w-5 h-5 text-green-500" />;
        if (item.trend === 'down') return <ArrowDownIcon className="w-5 h-5 text-red-500" />;
        return <MinusIcon className="w-5 h-5 text-gray-500" />;
    }, [item.trend]);

    return (
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 flex flex-col justify-between">
            <div>
                <p className="text-sm text-gray-500">{monthNames[item.month - 1]} {item.year}</p>
                <p className="text-4xl font-bold text-gray-900 my-2">{item.total_score}</p>
            </div>
            <div className="flex items-center text-sm">
                {trendIcon}
                <span className="ml-1 text-gray-600">
                    {item.trend.charAt(0).toUpperCase() + item.trend.slice(1)} vs last month
                </span>
            </div>
        </div>
    );
};


// Main MonthlyScore component
const MonthlyScore: React.FC = () => {
    const { user: currentUser } = useContext(AuthContext);
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [selectedUserId, setSelectedUserId] = useState<number | null>(currentUser?.id || null);
    const [scores, setScores] = useState<MonthlyScoreItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

    useEffect(() => {
        if (currentUser?.role === Role.ADMIN) {
            getUsers().then(setAllUsers);
        }
    }, [currentUser]);

    useEffect(() => {
        if (selectedUserId) {
            setLoading(true);
            getMonthlyScores(selectedUserId)
                .then(setScores)
                .finally(() => setLoading(false));
        }
    }, [selectedUserId]);
    
    const availableYears = useMemo(() => {
        const years = new Set(scores.map(s => s.year));
        return Array.from(years).sort((a,b) => b-a);
    }, [scores]);

    const filteredScores = useMemo(() => {
        return scores.filter(s => s.year === selectedYear);
    }, [scores, selectedYear]);

    const handleExportCSV = () => {
        if (filteredScores.length === 0) return;
        const headers = "Month,Year,Total Score,Trend\n";
        const csvContent = filteredScores.map(s => 
            `${monthNames[s.month - 1]},${s.year},${s.total_score},${s.trend}`
        ).join("\n");
        
        const blob = new Blob([headers + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        const userName = allUsers.find(u=>u.id === selectedUserId)?.name || currentUser?.name || 'user';
        link.setAttribute("download", `monthly_scores_${userName.replace(' ','_')}_${selectedYear}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const Chart = () => {
        const width = 500;
        const height = 200;
        const padding = 30;

        const maxScore = Math.max(...filteredScores.map(s => s.total_score), 0);
        const minScore = Math.min(...filteredScores.map(s => s.total_score), 0);
        
        const yRange = maxScore - minScore;
        const yMax = yRange === 0 ? Math.max(1, maxScore + 1) : Math.ceil((maxScore + yRange * 0.1) / 2) * 2;
        const yMin = yRange === 0 ? Math.min(-1, minScore -1) : Math.floor((minScore - yRange * 0.1) / 2) * 2;
        
        const getX = (month: number) => padding + (month - 1) * (width - 2 * padding) / 11;
        const getY = (score: number) => height - padding - ((score - yMin) / (yMax - yMin)) * (height - 2 * padding);
        
        const path = filteredScores
            .map(s => `${getX(s.month)},${getY(s.total_score)}`)
            .join(' L ');
            
        return (
             <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6 shadow-sm">
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
                    {/* Y-Axis */}
                    <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#D1D5DB" />
                    {[...Array(5)].map((_, i) => {
                        const y = padding + i * (height - 2 * padding) / 4;
                        const score = yMax - i * (yMax - yMin) / 4;
                        return (
                            <g key={i}>
                                <line x1={padding - 5} y1={y} x2={width - padding} y2={y} stroke="#E5E7EB" strokeDasharray="2,2"/>
                                <text x={padding - 8} y={y + 3} fill="#6B7280" fontSize="8" textAnchor="end">{score}</text>
                            </g>
                        )
                    })}

                    {/* X-Axis */}
                    <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#D1D5DB" />
                     {monthNames.map((name, i) => (
                        <text key={name} x={getX(i + 1)} y={height - padding + 15} fill="#6B7280" fontSize="8" textAnchor="middle">{name}</text>
                     ))}

                    {/* Data Line */}
                    {filteredScores.length > 1 && <path d={`M ${path}`} fill="none" stroke="#6366F1" strokeWidth="2" />}
                    
                    {/* Data Points */}
                    {filteredScores.map(s => (
                        <g key={s.month} className="group">
                           <circle cx={getX(s.month)} cy={getY(s.total_score)} r="3" fill="#6366F1" className="cursor-pointer" />
                           <text x={getX(s.month)} y={getY(s.total_score) - 10} fill="#111827" fontSize="10" textAnchor="middle" className="opacity-0 group-hover:opacity-100 transition-opacity font-semibold">
                            {s.total_score}
                           </text>
                        </g>
                    ))}
                </svg>
             </div>
        )
    }

    if (loading) {
        return <div className="flex justify-center items-center h-full"><div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-indigo-500"></div></div>;
    }

    return (
        <div className="container mx-auto">
            <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
                <h1 className="text-3xl font-bold text-gray-900">Monthly Score Overview</h1>
                <div className="flex items-center gap-4">
                    {currentUser?.role === Role.ADMIN && (
                        <select
                            value={selectedUserId || ''}
                            onChange={(e) => setSelectedUserId(Number(e.target.value))}
                            className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 p-2.5"
                        >
                            {allUsers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                    )}
                     <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 p-2.5"
                    >
                        {availableYears.length > 0 ? (
                           availableYears.map(year => <option key={year} value={year}>{year}</option>)
                        ) : (
                           <option value={new Date().getFullYear()}>{new Date().getFullYear()}</option>
                        )}
                    </select>
                    <button 
                        onClick={handleExportCSV}
                        disabled={filteredScores.length === 0}
                        className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed">
                        <DownloadIcon className="w-5 h-5 mr-2"/>
                        Export CSV
                    </button>
                </div>
            </div>

            {filteredScores.length > 0 ? (
                <>
                    <Chart />
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {filteredScores.map(item => (
                            <ScoreCard key={`${item.year}-${item.month}`} item={item} />
                        ))}
                    </div>
                </>
            ) : (
                <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-800">No score data available.</h2>
                    <p className="text-gray-500 mt-2">There are no completed tasks for the selected user and year.</p>
                </div>
            )}
        </div>
    );
};

export default MonthlyScore;