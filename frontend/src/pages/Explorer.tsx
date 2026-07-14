import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import api from '../api/client';
import type { ApiResponse, PaginatedEvents } from '../types';

const EVENT_TYPES = ['pageview', 'signup', 'login', 'purchase', 'upgrade', 'churn'];
const SOURCES = ['organic', 'referral', 'paid', 'direct', 'social'];
const DEVICES = ['desktop', 'mobile', 'tablet'];

function money(n: number | string) {
    return '৳' + Number(n).toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export default function Explorer() {
    const [data, setData] = useState<PaginatedEvents | null>(null);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);
    const [filters, setFilters] = useState({ event_type: '', source: '', device: '', date_from: '', date_to: '' });
    const [page, setPage] = useState(1);

    useEffect(() => {
        setLoading(true);
        const params = { ...filters, page };
        api
            .get<ApiResponse<PaginatedEvents>>('/events.php', { params })
            .then((res) => setData(res.data.data))
            .finally(() => setLoading(false));
    }, [filters, page]);

    function updateFilter(key: string, value: string) {
        setFilters((f) => ({ ...f, [key]: value }));
        setPage(1);
    }

    async function handleExport() {
        setExporting(true);
        try {
            const res = await api.get('/events_export.php', { params: filters, responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.download = 'events_export.csv';
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } finally {
            setExporting(false);
        }
    }

    return (
        <div className="p-6 sm:p-8 max-w-7xl">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">Data Explorer</h1>
                    <p className="text-sm text-slate-500 mt-0.5">Filter and export raw event data.</p>
                </div>
                <button onClick={handleExport} disabled={exporting} className="btn-outline">
                    <Download size={15} /> {exporting ? 'Exporting…' : 'Export CSV'}
                </button>
            </div>

            <div className="card p-4 mb-5 flex flex-wrap gap-3">
                <select className="input-field !w-auto" value={filters.event_type} onChange={(e) => updateFilter('event_type', e.target.value)}>
                    <option value="">All Event Types</option>
                    {EVENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <select className="input-field !w-auto" value={filters.source} onChange={(e) => updateFilter('source', e.target.value)}>
                    <option value="">All Sources</option>
                    {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <select className="input-field !w-auto" value={filters.device} onChange={(e) => updateFilter('device', e.target.value)}>
                    <option value="">All Devices</option>
                    {DEVICES.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <input type="date" className="input-field !w-auto" value={filters.date_from} onChange={(e) => updateFilter('date_from', e.target.value)} />
                <input type="date" className="input-field !w-auto" value={filters.date_to} onChange={(e) => updateFilter('date_to', e.target.value)} />
            </div>

            <div className="card overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide">
                        <tr>
                            <th className="text-left px-4 py-3">Event</th>
                            <th className="text-left px-4 py-3">Source</th>
                            <th className="text-left px-4 py-3">Device</th>
                            <th className="text-left px-4 py-3">Meta</th>
                            <th className="text-right px-4 py-3">Revenue</th>
                            <th className="text-right px-4 py-3">Timestamp</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {data?.events.map((e) => (
                            <tr key={e.id} className="hover:bg-slate-50">
                                <td className="px-4 py-3 font-medium text-slate-900 capitalize">{e.event_type}</td>
                                <td className="px-4 py-3 text-slate-600 capitalize">{e.source}</td>
                                <td className="px-4 py-3 text-slate-600 capitalize">{e.device}</td>
                                <td className="px-4 py-3 text-slate-500">{e.meta || '—'}</td>
                                <td className="px-4 py-3 text-right font-semibold text-slate-900">{Number(e.revenue) > 0 ? money(e.revenue) : '—'}</td>
                                <td className="px-4 py-3 text-right text-slate-400 text-xs whitespace-nowrap">{new Date(e.created_at).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!loading && data?.events.length === 0 && <p className="text-center text-slate-400 py-10 text-sm">No events match these filters.</p>}
            </div>

            {data && data.pages > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm text-slate-500">
                    <span>{data.total.toLocaleString()} total events</span>
                    <div className="flex gap-1.5">
                        {Array.from({ length: data.pages }, (_, i) => i + 1)
                            .slice(Math.max(0, page - 3), page + 2)
                            .map((p) => (
                                <button
                                    key={p}
                                    onClick={() => setPage(p)}
                                    className={`w-8 h-8 rounded-lg text-xs font-semibold ${
                                        p === page ? 'bg-accent-500 text-ink-900' : 'bg-white border border-slate-200 hover:bg-slate-50'
                                    }`}
                                >
                                    {p}
                                </button>
                            ))}
                    </div>
                </div>
            )}
        </div>
    );
}
