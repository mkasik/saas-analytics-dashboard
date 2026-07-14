export type Role = 'admin' | 'editor' | 'viewer';

export interface User {
    id: number;
    name: string;
    email: string;
    role: Role;
    status?: number;
    created_at?: string;
}

export interface EventRow {
    id: number;
    event_type: string;
    source: string;
    device: string;
    revenue: number | string;
    meta: string | null;
    created_at: string;
}

export interface TimelinePoint {
    day: string;
    events: number;
    revenue: number | string;
}

export interface BreakdownItem {
    count: number;
    source?: string;
    device?: string;
}

export interface TopEventType {
    event_type: string;
    count: number;
    revenue: number | string;
}

export interface StatsOverview {
    totalSignups: number;
    totalPurchases: number;
    totalRevenue: number;
    monthRevenue: number;
    activeToday: number;
    conversionRate: number;
    timeline: TimelinePoint[];
    bySource: BreakdownItem[];
    byDevice: BreakdownItem[];
    topEventTypes: TopEventType[];
    recentEvents: EventRow[];
}

export interface PaginatedEvents {
    events: EventRow[];
    page: number;
    pages: number;
    total: number;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}
