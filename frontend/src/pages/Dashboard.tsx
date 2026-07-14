import { useCallback, useEffect, useRef, useState } from 'react';
import { DollarSign, UserPlus, TrendingUp, Zap, RadioTower } from 'lucide-react';
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
} from 'recharts';
import api from '../api/client';
import type { ApiResponse, StatsOverview } from '../types';
import StatCard from '../components/StatCard';

const SOURCE_COLORS = ['#14b8a6', '#6366f1', '#f59e0b', '#ef4444', '#0ea5e9'];
const DEVICE_COLORS = ['#0d9488', '#94a3b8', '#f59e0b'];
const REFRESH_MS = 15000;

function money(n: number | string) {
    return '৳' + Number(n).toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export default function Dashboard() {
    const [stats, setStats] = useState<StatsOverview | null>(null);
    const [live, setLive] = useState(true);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const intervalRef = useRef<number | null>(null);

    const loadStats = useCallback(() => {
        api.get<ApiResponse<StatsOverview>>('/stats.php').then((res) => {
            setStats(res.data.data);
            setLastUpdated(new Date());
        });
    }, []);

    useEffect(() => {
        loadStats();
    }, [loadStats]);

    useEffect(() => {
        if (live) {
            intervalRef.current = window.setInterval(loadStats, REFRESH_MS);
        }
        return () => {
            if (intervalRef.current) window.clearInterval(intervalRef.current);
        };
    }, [live, loadStats]);

    if (!stats) {
        return <div className="p-8 text-center text-slate-400">Loading dashboard…</div>;
    }

    const timelineData = stats.timeline.map((t) => ({
        day: new Date(t.day).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        events: t.events,
        revenue: Number(t.revenue),
    }));

    return (
        <div className="p-6 sm:p-8 max-w-7xl">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">Overview</h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : ''}
                    </p>
                </div>
                <button
                    onClick={() => setLive((v) => !v)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wide ${
                        live ? 'bg-accent-500/10 text-accent-600' : 'bg-slate-100 text-slate-400'
                    }`}
                >
                    <RadioTower size={13} className={live ? 'animate-pulse' : ''} />
                    {live ? 'Live' : 'Paused'}
                </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard label="Total Revenue" value={money(stats.totalRevenue)} icon={DollarSign} accent="teal" />
                <StatCard label="Revenue This Month" value={money(stats.monthRevenue)} icon={TrendingUp} accent="blue" />
                <StatCard label="Signups" value={stats.totalSignups.toLocaleString()} icon={UserPlus} accent="amber" hint={`${stats.conversionRate}% converted to paid`} />
                <StatCard label="Active Today" value={stats.activeToday.toLocaleString()} icon={Zap} accent="rose" />
            </div>

            <div className="card p-5 mb-6">
                <h2 className="font-bold text-slate-900 mb-1">Events & Revenue — Last 30 Days</h2>
                <p className="text-xs text-slate-400 mb-4">{live ? `Auto-refreshing every ${REFRESH_MS / 1000}s` : 'Live updates paused'}</p>
                <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={timelineData}>
                        <defs>
                            <linearGradient id="eventsFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.35} />
                                <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12, border: '1px solid #e2e8f0' }} />
                        <Area type="monotone" dataKey="events" stroke="#0d9488" strokeWidth={2} fill="url(#eventsFill)" name="Events" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <div className="grid lg:grid-cols-3 gap-6 mb-6">
                <div className="card p-5">
                    <h2 className="font-bold text-slate-900 mb-4">Traffic by Source</h2>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie data={stats.bySource} dataKey="count" nameKey="source" innerRadius={45} outerRadius={75} paddingAngle={2}>
                                {stats.bySource.map((_, i) => (
                                    <Cell key={i} fill={SOURCE_COLORS[i % SOURCE_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 mt-2">
                        {stats.bySource.map((s, i) => (
                            <div key={s.source} className="flex items-center gap-1.5 text-xs text-slate-600">
                                <span className="w-2 h-2 rounded-full" style={{ background: SOURCE_COLORS[i % SOURCE_COLORS.length] }} />
                                {s.source} <span className="text-slate-400">({s.count})</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card p-5">
                    <h2 className="font-bold text-slate-900 mb-4">Device Breakdown</h2>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie data={stats.byDevice} dataKey="count" nameKey="device" innerRadius={45} outerRadius={75} paddingAngle={2}>
                                {stats.byDevice.map((_, i) => (
                                    <Cell key={i} fill={DEVICE_COLORS[i % DEVICE_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 mt-2">
                        {stats.byDevice.map((d, i) => (
                            <div key={d.device} className="flex items-center gap-1.5 text-xs text-slate-600">
                                <span className="w-2 h-2 rounded-full" style={{ background: DEVICE_COLORS[i % DEVICE_COLORS.length] }} />
                                {d.device} <span className="text-slate-400">({d.count})</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card p-5">
                    <h2 className="font-bold text-slate-900 mb-4">Top Event Types</h2>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={stats.topEventTypes} layout="vertical" margin={{ left: 10 }}>
                            <XAxis type="number" hide />
                            <YAxis dataKey="event_type" type="category" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} width={70} />
                            <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                            <Bar dataKey="count" fill="#14b8a6" radius={[0, 6, 6, 0]} barSize={16} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="card">
                <div className="p-4 border-b border-slate-100">
                    <h2 className="font-bold text-slate-900">Recent Activity</h2>
                </div>
                <div className="divide-y divide-slate-100">
                    {stats.recentEvents.map((e) => (
                        <div key={e.id} className="flex items-center justify-between px-5 py-3 text-sm">
                            <div className="flex items-center gap-3">
                                <span className="font-semibold text-slate-900 capitalize">{e.event_type}</span>
                                <span className="text-xs text-slate-400">via {e.source} · {e.device}</span>
                                {e.meta && <span className="text-xs text-slate-400">· {e.meta}</span>}
                            </div>
                            <div className="flex items-center gap-4">
                                {Number(e.revenue) > 0 && <span className="font-semibold text-accent-600">{money(e.revenue)}</span>}
                                <span className="text-xs text-slate-400 whitespace-nowrap">{new Date(e.created_at).toLocaleString()}</span>
                            </div>
                        </div>
                    ))}
                    {stats.recentEvents.length === 0 && <p className="p-5 text-sm text-slate-400">No events recorded yet.</p>}
                </div>
            </div>
        </div>
    );
}
