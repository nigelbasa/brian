import { Head, router } from '@inertiajs/react';
import {
    ColumnDef,
    ColumnFiltersState,
    PaginationState,
    SortingState,
    VisibilityState,
    flexRender,
    getCoreRowModel,
    useReactTable,
} from '@tanstack/react-table';
import {
    History,
    Search,
    User,
    FileUp,
    Eye,
    Lock,
    Unlock,
    LogIn,
    LogOut,
    Shield,
    Blocks,
    Edit,
    Trash2,
    ArrowUpDown,
} from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';

// ── Types ─────────────────────────────────────────────────────────────────────

interface AuditLogItem {
    id: number;
    action: string;
    action_type: string;
    target: string | null;
    target_type: string | null;
    details: string | null;
    ip_address: string | null;
    created_at: string;
    user: { id: number; name: string; email: string } | null;
}

interface PaginatedLogs {
    data: AuditLogItem[];
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
    from: number;
    to: number;
}

interface Stats {
    total_events: number;
    today_events: number;
    access_events: number;
    security_events: number;
    failed_attempts: number;
}

interface Filters {
    search: string;
    action_type: string;
    date_range: string;
}

interface Props {
    logs: PaginatedLogs;
    stats: Stats;
    filters: Filters;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const actionTypeConfig: Record<string, { icon: any; color: string }> = {
    create: { icon: FileUp, color: 'text-primary bg-primary/10' },
    access: { icon: Eye, color: 'text-blue-600 bg-blue-500/10' },
    update: { icon: Edit, color: 'text-yellow-600 bg-yellow-500/10' },
    delete: { icon: Trash2, color: 'text-red-600 bg-red-500/10' },
    auth: { icon: LogIn, color: 'text-muted-foreground bg-muted' },
    permission: { icon: Unlock, color: 'text-purple-600 bg-purple-500/10' },
    security: { icon: Lock, color: 'text-orange-600 bg-orange-500/10' },
    blockchain: { icon: Blocks, color: 'text-green-600 bg-green-500/10' },
};

const formatDate = (d: string) => new Date(d).toLocaleString();

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Audit Trail', href: '/audit-trail' },
];

// ── Columns ───────────────────────────────────────────────────────────────────

const columns: ColumnDef<AuditLogItem>[] = [
    {
        accessorKey: 'created_at',
        header: ({ column }) => (
            <Button
                variant="ghost"
                onClick={() =>
                    column.toggleSorting(column.getIsSorted() === 'asc')
                }
            >
                Timestamp
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        ),
        cell: ({ row }) => (
            <span className="font-mono text-sm text-foreground">
                {formatDate(row.getValue('created_at'))}
            </span>
        ),
    },
    {
        accessorKey: 'action',
        header: 'Action',
        cell: ({ row }) => {
            const config =
                actionTypeConfig[row.original.action_type] ??
                actionTypeConfig.access;
            const Icon = config.icon;
            return (
                <span
                    className={cn(
                        'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium',
                        config.color,
                    )}
                >
                    <Icon className="h-3.5 w-3.5" />
                    {row.getValue('action')}
                </span>
            );
        },
    },
    {
        accessorKey: 'user',
        header: 'User',
        cell: ({ row }) => {
            const user = row.original.user;
            return (
                <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                        <User className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-foreground">
                            {user?.name ?? 'System'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {user?.email ?? 'automated'}
                        </p>
                    </div>
                </div>
            );
        },
    },
    {
        accessorKey: 'target',
        header: 'Target',
        cell: ({ row }) => (
            <div>
                <p className="font-mono text-sm text-foreground">
                    {row.original.target ?? '—'}
                </p>
                <p className="text-xs text-muted-foreground">
                    {row.original.target_type ?? ''}
                </p>
            </div>
        ),
    },
    {
        accessorKey: 'details',
        header: 'Details',
        cell: ({ row }) => (
            <p className="max-w-xs truncate text-sm text-muted-foreground">
                {row.getValue('details') ?? '—'}
            </p>
        ),
    },
    {
        accessorKey: 'ip_address',
        header: 'IP Address',
        cell: ({ row }) => (
            <span className="font-mono text-sm text-muted-foreground">
                {row.getValue('ip_address') ?? '—'}
            </span>
        ),
    },
];

// ── Component ─────────────────────────────────────────────────────────────────

export default function AuditTrail({
    logs,
    stats,
    filters = { search: '', action_type: 'all', date_range: 'all' },
}: Props) {
    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [columnFilters, setColumnFilters] =
        React.useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] =
        React.useState<VisibilityState>({});

    const searchParams = new URLSearchParams(window.location.search);
    const initialSearch = searchParams.get('search') || '';
    const initialPage = parseInt(searchParams.get('page') || '1');

    const [searchValue, setSearchValue] = React.useState(initialSearch);
    const [actionType, setActionType] = React.useState(
        filters.action_type || 'all',
    );
    const [dateRange, setDateRange] = React.useState(
        filters.date_range || 'all',
    );
    const [pagination, setPagination] = React.useState<PaginationState>({
        pageIndex: initialPage - 1,
        pageSize: logs.per_page,
    });

    const debounceRef = React.useRef<NodeJS.Timeout>();

    // Debounced search — same pattern as evidence index
    React.useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current);

        debounceRef.current = setTimeout(() => {
            router.get(
                window.location.pathname,
                {
                    search: searchValue,
                    action_type: actionType,
                    date_range: dateRange,
                    page: 1,
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                    only: ['logs', 'filters'],
                },
            );
            setPagination((prev) => ({ ...prev, pageIndex: 0 }));
        }, 500);

        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, [searchValue]);

    // Instant filter for selects
    const applySelectFilter = (key: string, value: string) => {
        router.get(
            window.location.pathname,
            {
                search: searchValue,
                action_type: actionType,
                date_range: dateRange,
                [key]: value,
                page: 1,
            },
            {
                preserveState: true,
                preserveScroll: true,
                only: ['logs', 'filters'],
            },
        );
    };

    const handlePageChange = (newPage: number) => {
        router.get(
            window.location.pathname,
            {
                search: searchValue,
                action_type: actionType,
                date_range: dateRange,
                page: newPage,
            },
            { preserveState: true, preserveScroll: true, only: ['logs'] },
        );
    };

    const table = useReactTable({
        data: logs.data,
        columns,
        pageCount: logs.last_page,
        state: { sorting, columnFilters, columnVisibility, pagination },
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        manualPagination: true,
        manualFiltering: true,
        manualSorting: true,
    });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Audit Trail" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                                <History className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-foreground">
                                    Audit Trail
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    Complete activity log for compliance and
                                    forensics
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        {[
                            {
                                label: 'Total Events',
                                value: stats.total_events.toLocaleString(),
                                sub: `+${stats.today_events} today`,
                            },
                            {
                                label: 'Access Events',
                                value: stats.access_events.toLocaleString(),
                                sub: `${stats.total_events > 0 ? Math.round((stats.access_events / stats.total_events) * 100) : 0}%`,
                            },
                            {
                                label: 'Security Events',
                                value: stats.security_events.toLocaleString(),
                                sub: 'flagged events',
                            },
                            {
                                label: 'Failed Attempts',
                                value: stats.failed_attempts.toLocaleString(),
                                sub: 'requires attention',
                            },
                        ].map((stat) => (
                            <div
                                key={stat.label}
                                className="card-elevated rounded-xl border border-border p-4"
                            >
                                <p className="text-sm text-muted-foreground">
                                    {stat.label}
                                </p>
                                <p className="mt-1 text-2xl font-bold text-foreground">
                                    {stat.value}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {stat.sub}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Search & Filters — same layout as evidence index */}
                    <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
                        <div className="flex w-full items-center gap-2 lg:w-1/3">
                            <div className="relative flex-1">
                                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Search by user, action, or target..."
                                    value={searchValue}
                                    onChange={(e) =>
                                        setSearchValue(e.target.value)
                                    }
                                    className="pl-9"
                                />
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Select
                                value={actionType}
                                onValueChange={(v) => {
                                    setActionType(v);
                                    applySelectFilter('action_type', v);
                                }}
                            >
                                <SelectTrigger className="w-[150px] bg-muted/50">
                                    <SelectValue placeholder="Action Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Actions
                                    </SelectItem>
                                    <SelectItem value="create">
                                        Create
                                    </SelectItem>
                                    <SelectItem value="access">
                                        Access
                                    </SelectItem>
                                    <SelectItem value="update">
                                        Update
                                    </SelectItem>
                                    <SelectItem value="delete">
                                        Delete
                                    </SelectItem>
                                    <SelectItem value="auth">
                                        Authentication
                                    </SelectItem>
                                    <SelectItem value="permission">
                                        Permission
                                    </SelectItem>
                                    <SelectItem value="security">
                                        Security
                                    </SelectItem>
                                    <SelectItem value="blockchain">
                                        Blockchain
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <Select
                                value={dateRange}
                                onValueChange={(v) => {
                                    setDateRange(v);
                                    applySelectFilter('date_range', v);
                                }}
                            >
                                <SelectTrigger className="w-[150px] bg-muted/50">
                                    <SelectValue placeholder="Date Range" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Time
                                    </SelectItem>
                                    <SelectItem value="today">Today</SelectItem>
                                    <SelectItem value="week">
                                        Last 7 days
                                    </SelectItem>
                                    <SelectItem value="month">
                                        Last 30 days
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => (
                                            <TableHead key={header.id}>
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                          header.column
                                                              .columnDef.header,
                                                          header.getContext(),
                                                      )}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableHeader>
                            <TableBody>
                                {table.getRowModel().rows?.length ? (
                                    table.getRowModel().rows.map((row) => (
                                        <TableRow
                                            key={row.id}
                                            className="hover:bg-muted/20"
                                        >
                                            {row
                                                .getVisibleCells()
                                                .map((cell) => (
                                                    <TableCell key={cell.id}>
                                                        {flexRender(
                                                            cell.column
                                                                .columnDef.cell,
                                                            cell.getContext(),
                                                        )}
                                                    </TableCell>
                                                ))}
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={columns.length}
                                            className="h-24 text-center text-muted-foreground"
                                        >
                                            No audit logs found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination — same pattern as evidence index */}
                    <div className="flex items-center justify-between px-1 py-2">
                        <div className="text-sm text-muted-foreground">
                            Showing{' '}
                            {logs.data.length > 0
                                ? (logs.current_page - 1) * logs.per_page + 1
                                : 0}{' '}
                            to{' '}
                            {Math.min(
                                logs.current_page * logs.per_page,
                                logs.total,
                            )}{' '}
                            of {logs.total.toLocaleString()} results
                        </div>
                        <div className="flex items-center space-x-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    handlePageChange(logs.current_page - 1)
                                }
                                disabled={logs.current_page === 1}
                            >
                                Previous
                            </Button>
                            <div className="text-sm">
                                Page {logs.current_page} of {logs.last_page}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    handlePageChange(logs.current_page + 1)
                                }
                                disabled={logs.current_page === logs.last_page}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
