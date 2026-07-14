import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
    label: string;
    value: string | number;
    icon: LucideIcon;
    accent?: 'teal' | 'blue' | 'amber' | 'rose';
    hint?: string;
}

const ACCENTS: Record<string, string> = {
    teal: 'text-accent-600 bg-accent-500/10',
    blue: 'text-blue-600 bg-blue-50',
    amber: 'text-amber-600 bg-amber-50',
    rose: 'text-rose-600 bg-rose-50',
};

export default function StatCard({ label, value, icon: Icon, accent = 'teal', hint }: StatCardProps) {
    return (
        <div className="card p-5">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${ACCENTS[accent]}`}>
                <Icon size={17} />
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-3">{label}</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{value}</p>
            {hint && <p className="text-[11px] text-slate-400 mt-1">{hint}</p>}
        </div>
    );
}
