/*
 * Employees page - manage employee records with sort dropdown
 * by Akash Khandari
 */

import { useState, useEffect, useRef } from 'react';
import { employeeApi } from '../api';
import { useToast } from '../App';
import Modal from '../components/Modal';

function Employees() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('name');
    const [sortDir, setSortDir] = useState('asc');
    const [showSortDropdown, setShowSortDropdown] = useState(false);
    const [showFilterDropdown, setShowFilterDropdown] = useState(false);
    const [filterDept, setFilterDept] = useState('');
    const sortRef = useRef(null);
    const filterRef = useRef(null);
    const [formData, setFormData] = useState({
        employee_id: '',
        full_name: '',
        email: '',
        department: ''
    });
    const [formErrors, setFormErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    const showToast = useToast();

    useEffect(() => {
        loadEmployees();
    }, []);

    // close dropdowns on outside click
    useEffect(() => {
        function handleClick(e) {
            if (sortRef.current && !sortRef.current.contains(e.target)) setShowSortDropdown(false);
            if (filterRef.current && !filterRef.current.contains(e.target)) setShowFilterDropdown(false);
        }
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    async function loadEmployees() {
        try {
            setLoading(true);
            const res = await employeeApi.getAll();
            setEmployees(res.data);
        } catch (err) {
            showToast(err.message || 'Failed to load', 'error');
        } finally {
            setLoading(false);
        }
    }

    function openModal() {
        setFormData({ employee_id: '', full_name: '', email: '', department: '' });
        setFormErrors({});
        setShowModal(true);
    }

    function closeModal() {
        setShowModal(false);
        setFormErrors({});
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setFormErrors({});
        setSubmitting(true);

        try {
            await employeeApi.create(formData);
            showToast('Employee added successfully');
            closeModal();
            loadEmployees();
        } catch (err) {
            if (err.errors) {
                const errors = {};
                err.errors.forEach(e => { errors[e.field] = e.message; });
                setFormErrors(errors);
            } else {
                showToast(err.message || 'Failed', 'error');
            }
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDelete(id, name) {
        if (!confirm(`Delete ${name}?`)) return;

        try {
            await employeeApi.delete(id);
            showToast('Employee deleted');
            loadEmployees();
        } catch (err) {
            showToast(err.message || 'Failed', 'error');
        }
    }

    // filter + sort logic
    const departments = [...new Set(employees.map(e => e.department))];

    const filtered = employees
        .filter(emp =>
            (emp.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                emp.employee_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                emp.department.toLowerCase().includes(searchTerm.toLowerCase())) &&
            (filterDept === '' || emp.department === filterDept)
        )
        .sort((a, b) => {
            let cmp = 0;
            if (sortBy === 'name') cmp = a.full_name.localeCompare(b.full_name);
            else if (sortBy === 'id') cmp = a.employee_id.localeCompare(b.employee_id);
            else if (sortBy === 'dept') cmp = a.department.localeCompare(b.department);
            else if (sortBy === 'email') cmp = a.email.localeCompare(b.email);
            return sortDir === 'asc' ? cmp : -cmp;
        });

    const getDeptColor = (dept) => {
        const d = dept.toLowerCase();
        if (d.includes('engineer')) return 'bg-blue-500/15 text-blue-300 border-blue-500/20';
        if (d.includes('hr') || d.includes('human')) return 'bg-purple-500/15 text-purple-300 border-purple-500/20';
        if (d.includes('market')) return 'bg-pink-500/15 text-pink-300 border-pink-500/20';
        if (d.includes('sales')) return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/20';
        if (d.includes('finance')) return 'bg-amber-500/15 text-amber-300 border-amber-500/20';
        if (d.includes('design')) return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/20';
        return 'bg-slate-500/15 text-slate-300 border-slate-500/20';
    };

    const sortOptions = [
        { value: 'name', label: 'Name', icon: 'sort_by_alpha' },
        { value: 'id', label: 'Employee ID', icon: 'tag' },
        { value: 'dept', label: 'Department', icon: 'domain' },
        { value: 'email', label: 'Email', icon: 'email' },
    ];

    if (loading) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-white">Employee Directory</h1>
                    <p className="text-blue-300/60 text-sm mt-1">Manage your organization's employee records and profiles.</p>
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
                    <h1 className="text-2xl font-bold text-white">Employee Directory</h1>
                    <p className="text-blue-300/60 text-sm mt-1">Manage your organization's employee records and profiles.</p>
                </div>
                <button
                    onClick={openModal}
                    className="glass-btn px-4 py-2.5 rounded-lg font-medium text-sm flex items-center gap-2"
                >
                    <span className="material-symbols-outlined text-lg">add</span>
                    Add Employee
                </button>
            </div>

            {/* stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass-card p-4 animate-slide-up stagger-1">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-blue-300/70 text-sm">Total Employees</p>
                            <h2 className="text-2xl font-bold text-white mt-1">{employees.length}</h2>
                        </div>
                        <span className="material-symbols-outlined text-blue-400/50">people</span>
                    </div>
                </div>
                <div className="glass-card p-4 animate-slide-up stagger-2">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-blue-300/70 text-sm">New Hires</p>
                            <h2 className="text-2xl font-bold text-white mt-1">{Math.min(employees.length, 5)}</h2>
                        </div>
                        <span className="material-symbols-outlined text-blue-400/50">person_add</span>
                    </div>
                </div>
                <div className="glass-card p-4 animate-slide-up stagger-3">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-blue-300/70 text-sm">Departments</p>
                            <h2 className="text-2xl font-bold text-white mt-1">{departments.length}</h2>
                        </div>
                        <span className="material-symbols-outlined text-blue-400/50">domain</span>
                    </div>
                </div>
                <div className="glass-card p-4 animate-slide-up stagger-4">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-blue-300/70 text-sm">Active</p>
                            <h2 className="text-2xl font-bold text-white mt-1">{employees.length}</h2>
                        </div>
                        <span className="material-symbols-outlined text-blue-400/50">verified</span>
                    </div>
                </div>
            </div>

            {/* search + sort + filter bar */}
            <div className="flex items-center gap-3 flex-wrap animate-slide-up stagger-5">
                <div className="relative flex-1 min-w-[200px] max-w-md">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-blue-400/50 text-xl">search</span>
                    <input
                        type="text"
                        placeholder="Search employees..."
                        className="glass-input w-full pl-10 pr-4 py-2.5 rounded-lg text-sm"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>

                {/* sort dropdown */}
                <div className="relative" ref={sortRef}>
                    <button
                        onClick={() => setShowSortDropdown(!showSortDropdown)}
                        className="glass-card px-4 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white flex items-center gap-2 transition-colors"
                    >
                        <span className="material-symbols-outlined text-lg">swap_vert</span>
                        Sort
                        <span className={`material-symbols-outlined text-sm transition-transform duration-200 ${showSortDropdown ? 'rotate-180' : ''}`}>expand_more</span>
                    </button>

                    {showSortDropdown && (
                        <div className="absolute left-0 top-full mt-2 w-52 glass-dropdown z-40">
                            <div className="px-3 py-2 text-xs text-blue-300/50 uppercase font-medium">Sort by</div>
                            {sortOptions.map(opt => (
                                <button
                                    key={opt.value}
                                    className={`glass-dropdown-item ${sortBy === opt.value ? 'text-blue-300' : ''}`}
                                    onClick={() => {
                                        if (sortBy === opt.value) {
                                            setSortDir(d => d === 'asc' ? 'desc' : 'asc');
                                        } else {
                                            setSortBy(opt.value);
                                            setSortDir('asc');
                                        }
                                        setShowSortDropdown(false);
                                    }}
                                >
                                    <span className="material-symbols-outlined text-lg">{opt.icon}</span>
                                    {opt.label}
                                    {sortBy === opt.value && (
                                        <span className="material-symbols-outlined text-sm ml-auto">
                                            {sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward'}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* filter dropdown */}
                <div className="relative" ref={filterRef}>
                    <button
                        onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                        className={`glass-card px-4 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ${filterDept ? 'text-blue-300 border-blue-500/30' : 'text-slate-300 hover:text-white'}`}
                    >
                        <span className="material-symbols-outlined text-lg">filter_list</span>
                        {filterDept || 'Filter'}
                        <span className={`material-symbols-outlined text-sm transition-transform duration-200 ${showFilterDropdown ? 'rotate-180' : ''}`}>expand_more</span>
                    </button>

                    {showFilterDropdown && (
                        <div className="absolute left-0 top-full mt-2 w-52 glass-dropdown z-40">
                            <div className="px-3 py-2 text-xs text-blue-300/50 uppercase font-medium">Department</div>
                            <button
                                className={`glass-dropdown-item ${filterDept === '' ? 'text-blue-300' : ''}`}
                                onClick={() => { setFilterDept(''); setShowFilterDropdown(false); }}
                            >
                                <span className="material-symbols-outlined text-lg">clear_all</span>
                                All Departments
                            </button>
                            <div className="glass-dropdown-divider" />
                            {departments.map(dept => (
                                <button
                                    key={dept}
                                    className={`glass-dropdown-item ${filterDept === dept ? 'text-blue-300' : ''}`}
                                    onClick={() => { setFilterDept(dept); setShowFilterDropdown(false); }}
                                >
                                    <span className="material-symbols-outlined text-lg">domain</span>
                                    {dept}
                                    {filterDept === dept && <span className="material-symbols-outlined text-sm ml-auto text-blue-400">check</span>}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* result count */}
                <span className="text-xs text-slate-500 ml-auto">{filtered.length} of {employees.length} employees</span>
            </div>

            {/* table */}
            <div className="glass-table animate-slide-up">
                {filtered.length === 0 ? (
                    <div className="p-12 text-center">
                        <span className="material-symbols-outlined text-4xl text-blue-400/30 mb-2">group</span>
                        <p className="text-white font-medium">No employees found</p>
                        <p className="text-blue-300/50 text-sm">{employees.length === 0 ? 'Add your first employee' : 'Try a different search or filter'}</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="text-xs uppercase text-blue-300/60 border-b border-blue-500/10">
                                <tr>
                                    <th className="px-5 py-3 font-medium sort-btn" onClick={() => { setSortBy('id'); setSortDir(d => sortBy === 'id' ? (d === 'asc' ? 'desc' : 'asc') : 'asc'); }}>
                                        <span className="flex items-center gap-1">ID {sortBy === 'id' && <span className="material-symbols-outlined text-xs">{sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward'}</span>}</span>
                                    </th>
                                    <th className="px-5 py-3 font-medium sort-btn" onClick={() => { setSortBy('name'); setSortDir(d => sortBy === 'name' ? (d === 'asc' ? 'desc' : 'asc') : 'asc'); }}>
                                        <span className="flex items-center gap-1">Full Name {sortBy === 'name' && <span className="material-symbols-outlined text-xs">{sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward'}</span>}</span>
                                    </th>
                                    <th className="px-5 py-3 font-medium sort-btn" onClick={() => { setSortBy('email'); setSortDir(d => sortBy === 'email' ? (d === 'asc' ? 'desc' : 'asc') : 'asc'); }}>
                                        <span className="flex items-center gap-1">Email {sortBy === 'email' && <span className="material-symbols-outlined text-xs">{sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward'}</span>}</span>
                                    </th>
                                    <th className="px-5 py-3 font-medium sort-btn" onClick={() => { setSortBy('dept'); setSortDir(d => sortBy === 'dept' ? (d === 'asc' ? 'desc' : 'asc') : 'asc'); }}>
                                        <span className="flex items-center gap-1">Department {sortBy === 'dept' && <span className="material-symbols-outlined text-xs">{sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward'}</span>}</span>
                                    </th>
                                    <th className="px-5 py-3 font-medium">Status</th>
                                    <th className="px-5 py-3 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-blue-500/5">
                                {filtered.map(emp => {
                                    const initials = emp.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                                    const colors = ['bg-teal-500/20 text-teal-300', 'bg-orange-500/20 text-orange-300', 'bg-yellow-500/20 text-yellow-300', 'bg-purple-500/20 text-purple-300'];
                                    const colorIdx = emp.full_name.length % colors.length;

                                    return (
                                        <tr key={emp.id} className="hover:bg-blue-500/5 transition-colors">
                                            <td className="px-5 py-4 text-slate-400">{emp.employee_id}</td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-medium ${colors[colorIdx]}`}>
                                                        {initials}
                                                    </div>
                                                    <span className="font-medium text-white">{emp.full_name}</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-slate-300">{emp.email}</td>
                                            <td className="px-5 py-4">
                                                <span className={`px-2.5 py-1 rounded-md text-xs font-medium border ${getDeptColor(emp.department)}`}>
                                                    {emp.department}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="flex items-center gap-1.5">
                                                    <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
                                                    <span className="text-emerald-400 text-sm">Active</span>
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <button
                                                    onClick={() => handleDelete(emp.employee_id, emp.full_name)}
                                                    className="text-slate-500 hover:text-red-400 transition-colors"
                                                >
                                                    <span className="material-symbols-outlined text-lg">delete</span>
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* modal */}
            {showModal && (
                <Modal title="Add New Employee" onClose={closeModal}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-blue-200/80 mb-1">Employee ID</label>
                            <input
                                type="text"
                                className={`glass-input w-full px-3 py-2.5 rounded-lg text-sm ${formErrors.employee_id ? 'border-red-500/50' : ''}`}
                                value={formData.employee_id}
                                onChange={e => setFormData({ ...formData, employee_id: e.target.value })}
                                placeholder="EMP-001"
                            />
                            {formErrors.employee_id && <p className="text-red-400 text-xs mt-1">{formErrors.employee_id}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-blue-200/80 mb-1">Full Name</label>
                            <input
                                type="text"
                                className={`glass-input w-full px-3 py-2.5 rounded-lg text-sm ${formErrors.full_name ? 'border-red-500/50' : ''}`}
                                value={formData.full_name}
                                onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                                placeholder="John Doe"
                            />
                            {formErrors.full_name && <p className="text-red-400 text-xs mt-1">{formErrors.full_name}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-blue-200/80 mb-1">Email Address</label>
                            <input
                                type="email"
                                className={`glass-input w-full px-3 py-2.5 rounded-lg text-sm ${formErrors.email ? 'border-red-500/50' : ''}`}
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                placeholder="john@company.com"
                            />
                            {formErrors.email && <p className="text-red-400 text-xs mt-1">{formErrors.email}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-blue-200/80 mb-1">Department</label>
                            <select
                                className={`glass-input w-full px-3 py-2.5 rounded-lg text-sm ${formErrors.department ? 'border-red-500/50' : ''}`}
                                value={formData.department}
                                onChange={e => setFormData({ ...formData, department: e.target.value })}
                            >
                                <option value="">Select department</option>
                                <option value="Engineering">Engineering</option>
                                <option value="Human Resources">Human Resources</option>
                                <option value="Marketing">Marketing</option>
                                <option value="Sales">Sales</option>
                                <option value="Finance">Finance</option>
                                <option value="Design">Design</option>
                            </select>
                            {formErrors.department && <p className="text-red-400 text-xs mt-1">{formErrors.department}</p>}
                        </div>
                        <div className="flex gap-3 pt-2">
                            <button type="button" onClick={closeModal} className="flex-1 px-4 py-2.5 glass-card rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors">
                                Cancel
                            </button>
                            <button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 glass-btn rounded-lg text-sm font-medium disabled:opacity-50">
                                {submitting ? 'Saving...' : 'Save Employee'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
}

export default Employees;
