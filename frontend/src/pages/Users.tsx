import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import axios from 'axios';
import api from '../api/client';
import type { ApiResponse, Role, User } from '../types';
import { useAuth } from '../context/AuthContext';

interface FormState {
    name: string;
    email: string;
    password: string;
    role: Role;
    status: number;
}

const emptyForm: FormState = { name: '', email: '', password: '', role: 'viewer', status: 1 };

export default function Users() {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<User | null>(null);
    const [form, setForm] = useState<FormState>(emptyForm);
    const [error, setError] = useState('');

    function loadUsers() {
        setLoading(true);
        api
            .get<ApiResponse<{ users: User[] }>>('/users.php')
            .then((res) => setUsers(res.data.data.users))
            .finally(() => setLoading(false));
    }

    useEffect(loadUsers, []);

    function openCreate() {
        setEditing(null);
        setForm(emptyForm);
        setError('');
        setModalOpen(true);
    }

    function openEdit(u: User) {
        setEditing(u);
        setForm({ name: u.name, email: u.email, password: '', role: u.role, status: u.status ?? 1 });
        setError('');
        setModalOpen(true);
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError('');
        try {
            if (editing) {
                const payload: Partial<FormState> = { ...form };
                if (!payload.password) delete payload.password;
                await api.put(`/user.php?id=${editing.id}`, payload);
            } else {
                await api.post('/users.php', form);
            }
            setModalOpen(false);
            loadUsers();
        } catch (err) {
            const message = axios.isAxiosError(err) ? err.response?.data?.message : null;
            setError(message || 'Could not save user.');
        }
    }

    async function handleDelete(id: number) {
        if (!confirm('Delete this user?')) return;
        await api.delete(`/user.php?id=${id}`);
        loadUsers();
    }

    return (
        <div className="p-6 sm:p-8 max-w-5xl">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">Users</h1>
                    <p className="text-sm text-slate-500 mt-0.5">Manage who can access Pulseboard and at what role.</p>
                </div>
                <button onClick={openCreate} className="btn-primary text-sm !px-4 !py-2"><Plus size={15} /> Add User</button>
            </div>

            <div className="card overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide">
                        <tr>
                            <th className="text-left px-4 py-3">Name</th>
                            <th className="text-left px-4 py-3">Email</th>
                            <th className="text-left px-4 py-3">Role</th>
                            <th className="text-left px-4 py-3">Status</th>
                            <th className="px-4 py-3"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {users.map((u) => (
                            <tr key={u.id} className="hover:bg-slate-50">
                                <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
                                <td className="px-4 py-3 text-slate-600">{u.email}</td>
                                <td className="px-4 py-3">
                                    <span className="text-xs font-bold uppercase px-2 py-1 rounded-full bg-accent-500/10 text-accent-600">{u.role}</span>
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`text-xs font-bold uppercase px-2 py-1 rounded-full ${u.status ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                        {u.status ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right whitespace-nowrap">
                                    <button onClick={() => openEdit(u)} className="p-1.5 text-slate-400 hover:text-accent-600"><Pencil size={15} /></button>
                                    {u.id !== currentUser?.id && (
                                        <button onClick={() => handleDelete(u.id)} className="p-1.5 text-slate-400 hover:text-red-500"><Trash2 size={15} /></button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!loading && users.length === 0 && <p className="text-center text-slate-400 py-10 text-sm">No users yet.</p>}
            </div>

            {modalOpen && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md">
                        <div className="flex items-center justify-between p-5 border-b border-slate-100">
                            <h2 className="font-bold text-slate-900">{editing ? 'Edit User' : 'New User'}</h2>
                            <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700"><X size={18} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-5 space-y-3">
                            {error && <div className="text-sm bg-red-50 text-red-600 rounded-lg px-3 py-2">{error}</div>}
                            <input required placeholder="Full Name" className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                            <input required type="email" placeholder="Email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                            <input
                                type="password"
                                placeholder={editing ? 'New password (leave blank to keep current)' : 'Password'}
                                className="input-field"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                required={!editing}
                            />
                            <div className="grid grid-cols-2 gap-3">
                                <select className="input-field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
                                    <option value="viewer">Viewer</option>
                                    <option value="editor">Editor</option>
                                    <option value="admin">Admin</option>
                                </select>
                                <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: Number(e.target.value) })}>
                                    <option value={1}>Active</option>
                                    <option value={0}>Inactive</option>
                                </select>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
                                <button type="submit" className="btn-primary">Save User</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
