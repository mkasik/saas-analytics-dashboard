import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Table2, Users, LogOut, Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'editor', 'viewer'] },
    { to: '/explorer', label: 'Explorer', icon: Table2, roles: ['admin', 'editor'] },
    { to: '/users', label: 'Users', icon: Users, roles: ['admin'] },
];

export default function Layout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate('/login');
    }

    if (!user) return null;

    return (
        <div className="min-h-screen flex bg-slate-50">
            <aside className="w-60 flex-shrink-0 bg-ink-850 text-slate-300 flex flex-col">
                <div className="flex items-center gap-2 px-5 h-16 border-b border-white/5">
                    <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-400 to-accent-600 text-ink-900 flex items-center justify-center">
                        <Activity size={16} strokeWidth={2.5} />
                    </span>
                    <span className="font-extrabold text-white tracking-tight">Pulseboard</span>
                </div>

                <nav className="flex-1 px-3 py-5 space-y-1">
                    {navItems
                        .filter((item) => item.roles.includes(user.role))
                        .map(({ to, label, icon: Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                end={to === '/'}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                                        isActive ? 'bg-white/10 text-white' : 'hover:bg-white/5 hover:text-white'
                                    }`
                                }
                            >
                                <Icon size={16} /> {label}
                            </NavLink>
                        ))}
                </nav>

                <div className="p-4 border-t border-white/5">
                    <div className="flex items-center gap-2.5 mb-3">
                        <div className="w-8 h-8 rounded-full bg-accent-500/20 text-accent-400 flex items-center justify-center text-xs font-bold">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                            <p className="text-[11px] uppercase tracking-wide text-slate-400">{user.role}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white transition"
                    >
                        <LogOut size={15} /> Sign out
                    </button>
                </div>
            </aside>

            <main className="flex-1 min-w-0 overflow-x-hidden">
                <Outlet />
            </main>
        </div>
    );
}
