/*
 * Attendance page - mark and view attendance
 * by Akash Khandari
 */

import { useState, useEffect } from 'react';
import { employeeApi, attendanceApi } from '../api';
import { useToast } from '../App';

function Attendance() {
    const [employees, setEmployees] = useState([]);
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedEmployee, setSelectedEmployee] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedStatus, setSelectedStatus] = useState('Present');
    const [submitting, setSubmitting] = useState(false);
    const [stats, setStats] = useState({ present: 0, absent: 0 });

    const showToast = useToast();

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        loadRecords();
    }, [selectedDate]);

    async function loadData() {
        try {
            setLoading(true);
            const [empRes, attRes, statsRes] = await Promise.all([
                employeeApi.getAll(),
                attendanceApi.getAll({ date: selectedDate }),
                attendanceApi.getStats()
            ]);
            setEmployees(empRes.data);
            setRecords(attRes.data);
            setStats({
                present: statsRes.data.summary.presentToday,
                absent: statsRes.data.summary.absentToday
            });
        } catch (err) {
            showToast(err.message || 'Failed to load', 'error');
        } finally {
            setLoading(false);
        }
    }

    async function loadRecords() {
        try {
            const res = await attendanceApi.getAll({ date: selectedDate });
            setRecords(res.data);
        } catch (err) {
            console.error(err);
        }
    }

    async function handleMarkAttendance() {
        if (!selectedEmployee) {
            showToast('Select an employee', 'error');
            return;
        }

        setSubmitting(true);
        try {
            await attendanceApi.mark({
                employee_id: selectedEmployee,
                date: selectedDate,
                status: selectedStatus
            });
            showToast(`Marked ${selectedStatus.toLowerCase()}`);
            loadData();
            setSelectedEmployee('');
        } catch (err) {
            showToast(err.message || 'Failed', 'error');
        } finally {
            setSubmitting(false);
        }
    }

    if (loading) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-white">Attendance Management</h1>
                    <p className="text-blue-300/60 text-sm mt-1">Track daily logs and manage employee attendance records.</p>
                </div>
                <div className="flex items-center justify-center py-20">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-400 border-t-transparent"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* header */}
            <div className="flex flex-wrap items-center justify-between gap-4 animate-fade-in">
                <div>
                    <h1 className="text-2xl font-bold text-white">Attendance Management</h1>
                    <p className="text-blue-300/60 text-sm mt-1">Track daily logs and manage employee attendance records.</p>
                </div>
                <button className="glass-card px-4 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white flex items-center gap-2 transition-colors">
                    <span className="material-symbols-outlined text-lg">download</span>
                    Export Report
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* left side - mark attendance form */}
                <div className="space-y-4">
                    <div className="glass-card p-5 animate-slide-up stagger-1">
                        <h3 className="font-semibold text-white mb-1">Mark Attendance</h3>
                        <p className="text-blue-300/50 text-sm mb-4">Quickly log status for an employee.</p>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-blue-200/80 mb-1">Select Employee</label>
                                <div className="relative">
                                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-blue-400/50 text-lg">person</span>
                                    <select
                                        className="glass-input w-full pl-10 pr-4 py-2.5 rounded-lg text-sm appearance-none"
                                        value={selectedEmployee}
                                        onChange={e => setSelectedEmployee(e.target.value)}
                                    >
                                        <option value="">Select an employee...</option>
                                        {employees.map(emp => (
                                            <option key={emp.employee_id} value={emp.employee_id}>
                                                {emp.full_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-blue-200/80 mb-1">Date</label>
                                <div className="relative">
                                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-blue-400/50 text-lg">calendar_month</span>
                                    <input
                                        type="date"
                                        className="glass-input w-full pl-10 pr-4 py-2.5 rounded-lg text-sm"
                                        value={selectedDate}
                                        onChange={e => setSelectedDate(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-blue-200/80 mb-2">Status</label>
                                <div className="flex gap-2">
                                    <button
                                        className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-all duration-300 ${selectedStatus === 'Present'
                                            ? 'bg-emerald-500/80 text-white border-emerald-400/50 shadow-lg shadow-emerald-500/20'
                                            : 'glass-card text-slate-300 hover:text-white'
                                            }`}
                                        onClick={() => setSelectedStatus('Present')}
                                    >
                                        Present
                                    </button>
                                    <button
                                        className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-all duration-300 ${selectedStatus === 'Absent'
                                            ? 'bg-slate-600/80 text-white border-slate-500/50 shadow-lg shadow-slate-500/20'
                                            : 'glass-card text-slate-300 hover:text-white'
                                            }`}
                                        onClick={() => setSelectedStatus('Absent')}
                                    >
                                        Absent
                                    </button>
                                </div>
                            </div>

                            <button
                                onClick={handleMarkAttendance}
                                disabled={submitting || !selectedEmployee}
                                className="w-full glass-btn py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
                            >
                                {submitting ? 'Saving...' : 'Log Attendance'}
                            </button>
                        </div>
                    </div>

                    {/* today summary */}
                    <div className="glass-card p-5 animate-slide-up stagger-2" style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.4), rgba(99, 102, 241, 0.3))' }}>
                        <h3 className="font-semibold text-white mb-4">Today's Summary</h3>
                        <div className="flex gap-8">
                            <div>
                                <p className="text-3xl font-bold text-white">{stats.present}</p>
                                <p className="text-blue-200/60 text-sm">PRESENT</p>
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-white">{stats.absent}</p>
                                <p className="text-blue-200/60 text-sm">ABSENT</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* right side - recent logs table */}
                <div className="lg:col-span-2">
                    <div className="glass-table animate-slide-up stagger-3">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-blue-500/10">
                            <h3 className="font-semibold text-white">Recent Logs</h3>
                            <div className="relative">
                                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-blue-400/50 text-lg">search</span>
                                <input
                                    type="text"
                                    placeholder="Search by name, date..."
                                    className="glass-input pl-10 pr-4 py-2 rounded-lg text-sm w-64"
                                />
                            </div>
                        </div>

                        {records.length === 0 ? (
                            <div className="p-12 text-center">
                                <span className="material-symbols-outlined text-4xl text-blue-400/30 mb-2">event_busy</span>
                                <p className="text-white font-medium">No attendance records</p>
                                <p className="text-blue-300/50 text-sm">Mark attendance for employees</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="text-xs uppercase text-blue-300/60 border-b border-blue-500/10">
                                        <tr>
                                            <th className="px-5 py-3 font-medium">Employee</th>
                                            <th className="px-5 py-3 font-medium">Date</th>
                                            <th className="px-5 py-3 font-medium">Time In</th>
                                            <th className="px-5 py-3 font-medium">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-blue-500/5">
                                        {records.slice(0, 10).map(rec => {
                                            const initials = rec.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '??';
                                            const colors = ['bg-teal-500/20 text-teal-300', 'bg-orange-500/20 text-orange-300', 'bg-blue-500/20 text-blue-300', 'bg-purple-500/20 text-purple-300'];
                                            const colorIdx = (rec.full_name?.length || 0) % colors.length;
                                            const time = rec.marked_at ? new Date(rec.marked_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '--:--';

                                            return (
                                                <tr key={rec.id} className="hover:bg-blue-500/5 transition-colors">
                                                    <td className="px-5 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-medium ${colors[colorIdx]}`}>
                                                                {initials}
                                                            </div>
                                                            <div>
                                                                <p className="font-medium text-white">{rec.full_name}</p>
                                                                <p className="text-blue-300/40 text-xs">{rec.department}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-4 text-slate-300">
                                                        {new Date(rec.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                    </td>
                                                    <td className="px-5 py-4 text-slate-400">{time}</td>
                                                    <td className="px-5 py-4">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${rec.status === 'Present'
                                                            ? 'bg-emerald-500/20 text-emerald-300'
                                                            : 'bg-red-500/20 text-red-300'
                                                            }`}>
                                                            {rec.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Attendance;
