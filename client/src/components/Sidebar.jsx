/*
 * Sidebar component with user profile dropdown
 * by Akash Khandari
 */

import { useState, useRef, useEffect } from 'react';

function Sidebar({ currentPage, onNavigate }) {
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);

    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
        { id: 'employees', label: 'Employees', icon: 'people' },
        { id: 'attendance', label: 'Attendance', icon: 'event_available' },
    ];

    const dropdownItems = [
        { icon: 'person', label: 'My Profile', action: () => { } },
        { icon: 'settings', label: 'Settings', action: () => { } },
        { icon: 'help', label: 'Help & Support', action: () => { } },
        { divider: true },
        { icon: 'logout', label: 'Logout', action: () => { }, danger: true },
    ];

    // close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(e) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setShowDropdown(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <aside className="hidden lg:flex w-64 flex-col glass-sidebar h-screen sticky top-0 animate-slide-in-left">
            <div className="flex flex-col h-full justify-between p-5">
                <div className="flex flex-col gap-8">
                    {/* logo */}
                    <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg h-10 w-10 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-500/25 animate-pulse-glow">
                            HR
                        </div>
                        <div>
                            <h1 className="text-white text-base font-semibold">HRMS Lite</h1>
                            <p className="text-blue-300/60 text-xs">Admin Portal</p>
                        </div>
                    </div>

                    {/* nav links */}
                    <nav className="flex flex-col gap-1">
                        {navItems.map(item => (
                            <button
                                key={item.id}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 w-full text-left ${currentPage === item.id
                                    ? 'nav-item-active text-blue-300'
                                    : 'text-slate-400 hover:text-blue-300 hover:bg-white/5'
                                    }`}
                                onClick={() => onNavigate(item.id)}
                            >
                                <span className={`material-symbols-outlined text-xl transition-colors duration-300 ${currentPage === item.id ? 'text-blue-400' : 'text-slate-500'}`}>
                                    {item.icon}
                                </span>
                                <span className="text-sm font-medium">{item.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>

                {/* user info with dropdown */}
                <div className="relative" ref={dropdownRef}>
                    {/* dropdown menu - positioned above */}
                    {showDropdown && (
                        <div className="absolute bottom-full left-0 right-0 mb-2 glass-dropdown z-50">
                            <div className="py-1">
                                {dropdownItems.map((item, idx) =>
                                    item.divider ? (
                                        <div key={idx} className="glass-dropdown-divider" />
                                    ) : (
                                        <button
                                            key={idx}
                                            className="glass-dropdown-item"
                                            onClick={() => { item.action(); setShowDropdown(false); }}
                                        >
                                            <span className={`material-symbols-outlined text-lg ${item.danger ? 'text-red-400' : ''}`}>
                                                {item.icon}
                                            </span>
                                            <span className={item.danger ? 'text-red-400' : ''}>{item.label}</span>
                                        </button>
                                    )
                                )}
                            </div>
                        </div>
                    )}

                    {/* clickable user card */}
                    <button
                        className="flex items-center gap-3 p-3 rounded-xl glass-card w-full text-left group"
                        onClick={() => setShowDropdown(!showDropdown)}
                    >
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-medium text-sm shadow-lg shadow-blue-500/20">
                            AK
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">Akash Khandari</p>
                            <p className="text-xs text-blue-300/50 truncate">Admin Portal</p>
                        </div>
                        <span className={`material-symbols-outlined text-blue-400/40 text-lg transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`}>
                            expand_more
                        </span>
                    </button>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
