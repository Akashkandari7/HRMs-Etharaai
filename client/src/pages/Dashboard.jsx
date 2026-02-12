/*
 * Dashboard page - shows stats and recent hires
 * by Akash Khandari
 */

import { useState, useEffect, useContext, useRef } from 'react';
import { attendanceApi } from '../api';
import { NavigationContext } from '../App';

/* animated number counter hook */
function useAnimatedCounter(target, duration = 800) {
    const [count, setCount] = useState(0);
    const prevTarget = useRef(0);

    useEffect(() => {
        if (target === null || target === undefined) return;
        const start = prevTarget.current;
        const diff = target - start;
        if (diff === 0) return;

        const startTime = performance.now();
        function animate(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(start + diff * eased));
            if (progress < 1) requestAnimationFrame(animate);
        }
        requestAnimationFrame(animate);
        prevTarget.current = target;
    }, [target, duration]);

    return count;
}

function Dashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useContext(NavigationContext);

    useEffect(() => {
        loadStats();
    }, []);

    async function loadStats() {
        try {
            setLoading(true);
            setError(null);
            const res = await attendanceApi.getStats();
            setStats(res.data);
        } catch (err) {
            setError(err.message || 'Failed to load');
        } finally {
            setLoading(false);
        }
    }

    function handleAddEmployee() {
        navigate('employees');
    }

    // animated counters
    const totalEmp = useAnimatedCounter(stats?.summary?.totalEmployees ?? 0);
    const presentToday = useAnimatedCounter(stats?.summary?.presentToday ?? 0);
    const absentToday = useAnimatedCounter(stats?.summary?.absentToday ?? 0);

    if (loading) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-white">Dashboard</h1>
                    <p className="text-blue-300/60 text-sm mt-1">Overview of your workforce metrics and recent activity.</p>
                </div>
                <div className="flex items-center justify-center py-20">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-400 border-t-transparent"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-white">Dashboard</h1>
                </div>
                <div className="glass-card p-8 text-center">
                    <p className="text-red-400 mb-4">{error}</p>
                    <button onClick={loadStats} className="glass-btn px-4 py-2 rounded-lg">
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    const { summary, employeeStats } = stats;
    const totalMarked = summary.presentToday + summary.absentToday;
    const rate = totalMarked > 0 ? Math.round((summary.presentToday / totalMarked) * 100) : 0;

    return (
        <div className="space-y-6">
            {/* header with add btn */}
            <div className="flex flex-wrap items-center justify-between gap-4 animate-fade-in">
                <div>
                    <h1 className="text-2xl font-bold text-white">Dashboard</h1>
                    <p className="text-blue-300/60 text-sm mt-1">Overview of your workforce metrics and recent activity.</p>
                </div>
                <button
                    onClick={handleAddEmployee}
                    className="glass-btn px-4 py-2.5 rounded-lg font-medium text-sm flex items-center gap-2"
                >
                    <span className="material-symbols-outlined text-lg">add</span>
                    Add Employee
                </button>
            </div>

            {/* 3 stat cards with animated counters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-card p-5 animate-slide-up stagger-1">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-blue-300/70 text-sm">Total Employees</p>
                            <h2 className="text-3xl font-bold text-white mt-1 animate-counter">{totalEmp}</h2>
                        </div>
                        <div className="bg-blue-500/15 p-2 rounded-lg">
                            <span className="material-symbols-outlined text-blue-400">person</span>
                        </div>
                    </div>
                    <p className="text-xs text-emerald-400 mt-3 flex items-center gap-1">
                        <span>↗</span> Active workforce members
                    </p>
                </div>

                <div className="glass-card p-5 animate-slide-up stagger-2">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-blue-300/70 text-sm">Today's Present</p>
                            <h2 className="text-3xl font-bold text-white mt-1 animate-counter">{presentToday}</h2>
                        </div>
                        <div className="bg-emerald-500/15 p-2 rounded-lg">
                            <span className="material-symbols-outlined text-emerald-400">check_circle</span>
                        </div>
                    </div>
                    <p className="text-xs text-emerald-400 mt-3">{rate}% attendance rate today</p>
                </div>

                <div className="glass-card p-5 animate-slide-up stagger-3">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-blue-300/70 text-sm">Today's Absent</p>
                            <h2 className="text-3xl font-bold text-white mt-1 animate-counter">{absentToday}</h2>
                        </div>
                        <div className="bg-red-500/15 p-2 rounded-lg">
                            <span className="material-symbols-outlined text-red-400">cancel</span>
                        </div>
                    </div>
                    <p className="text-xs text-amber-400 mt-3">{summary.notMarkedToday} not marked</p>
                </div>
            </div>

            {/* recent hires table */}
            <div className="glass-table animate-slide-up stagger-4">
                <div className="flex items-center justify-between px-5 py-4 border-b border-blue-500/10">
                    <h3 className="font-semibold text-white">Recent Hires</h3>
                    <button onClick={() => navigate('employees')} className="text-blue-400 text-sm font-medium hover:text-blue-300 transition-colors">View All</button>
                </div>

                {employeeStats.length === 0 ? (
                    <div className="p-12 text-center">
                        <span className="material-symbols-outlined text-4xl text-blue-400/30 mb-2">group</span>
                        <p className="text-white font-medium">No employees yet</p>
                        <p className="text-blue-300/50 text-sm">Add employees to see statistics</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="text-xs uppercase text-blue-300/60 border-b border-blue-500/10">
                                <tr>
                                    <th className="px-5 py-3 font-medium">Name</th>
                                    <th className="px-5 py-3 font-medium">Role</th>
                                    <th className="px-5 py-3 font-medium">Department</th>
                                    <th className="px-5 py-3 font-medium">Status</th>
                                    <th className="px-5 py-3 font-medium">Date Added</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-blue-500/5">
                                {employeeStats.slice(0, 5).map(emp => {
                                    const initials = emp.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                                    const colors = ['bg-teal-500/20 text-teal-300', 'bg-orange-500/20 text-orange-300', 'bg-yellow-500/20 text-yellow-300', 'bg-purple-500/20 text-purple-300', 'bg-blue-500/20 text-blue-300'];
                                    const colorIdx = emp.full_name.length % colors.length;

                                    return (
                                        <tr key={emp.employee_id} className="hover:bg-blue-500/5 transition-colors">
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-medium ${colors[colorIdx]}`}>
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-white">{emp.full_name}</p>
                                                        <p className="text-blue-300/40 text-xs">{emp.employee_id}@company.com</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-slate-300">Employee</td>
                                            <td className="px-5 py-4">
                                                <span className="px-2.5 py-1 rounded-md bg-blue-500/15 text-blue-300 text-xs font-medium border border-blue-500/20">
                                                    {emp.department}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="flex items-center gap-1.5">
                                                    <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
                                                    <span className="text-emerald-400 text-sm">Active</span>
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-slate-400">Recently</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
