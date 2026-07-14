import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/');
        } catch (err) {
            const message = axios.isAxiosError(err) ? err.response?.data?.message : null;
            setError(message || 'Login failed.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-ink-850 px-4">
            <div className="w-full max-w-sm">
                <div className="text-center mb-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-400 to-accent-600 text-ink-900 flex items-center justify-center mx-auto">
                        <Activity size={20} strokeWidth={2.5} />
                    </div>
                    <h1 className="text-xl font-extrabold text-white mt-3">Pulseboard</h1>
                    <p className="text-sm text-slate-400 mt-1">Sign in to your analytics dashboard</p>
                </div>

                <form onSubmit={handleSubmit} className="card p-6 space-y-4">
                    {error && <div className="text-sm bg-red-50 text-red-600 rounded-lg px-3 py-2">{error}</div>}
                    <div>
                        <label className="text-sm font-semibold text-slate-700">Email</label>
                        <input required type="email" className="input-field mt-1" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div>
                        <label className="text-sm font-semibold text-slate-700">Password</label>
                        <input required type="password" className="input-field mt-1" value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    <button type="submit" disabled={loading} className="btn-primary w-full">
                        {loading ? 'Signing in…' : 'Sign In'}
                    </button>
                    <p className="text-xs text-slate-400 text-center">Use the admin account created during install, or an account an admin created for you.</p>
                </form>
            </div>
        </div>
    );
}
