import { Head, router, useForm } from '@inertiajs/react';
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
    Users,
    Search,
    UserPlus,
    Shield,
    CheckCircle2,
    XCircle,
    Clock,
    Mail,
    Phone,
    ArrowUpDown,
    MoreVertical,
    Edit,
    Trash2,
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
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Role {
    id: number;
    name: string;
    display_name: string;
}

interface UserItem {
    id: number;
    name: string;
    national_id: string | null;
    email: string;
    phone: string | null;
    department: string | null;
    status: 'active' | 'inactive' | 'suspended';
    initials: string;
    role_name: string;
    is_online: boolean;
    last_seen_at: string | null;
    created_at: string;
    roles: Role[];
}

interface PaginatedUsers {
    data: UserItem[];
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
    from: number;
    to: number;
}

interface Stats {
    total: number;
    active: number;
    suspended: number;
    online: number;
}

interface Filters {
    search: string;
    status: string;
    department: string;
}

interface Props {
    users: PaginatedUsers;
    stats: Stats;
    departments: string[];
    filters: Filters;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const statusConfig = {
    active: {
        label: 'Active',
        className:
            'border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400',
    },
    inactive: {
        label: 'Inactive',
        className: 'border-border bg-muted text-muted-foreground',
    },
    suspended: {
        label: 'Suspended',
        className:
            'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
    },
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'User Management', href: '/users' },
];

// ── User Form Component ───────────────────────────────────────────────────────

function UserForm({ user, onClose }: { user?: UserItem; onClose: () => void }) {
    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: user?.name ?? '',
        national_id: user?.national_id ?? '',
        email: user?.email ?? '',
        phone: user?.phone ?? '',
        department: user?.department ?? '',
        status: user?.status ?? 'active',
        role: user?.roles?.[0]?.name ?? '',
        password: '',
    });

    const submit = () => {
        if (user) {
            put(`/users/${user.id}`, {
                onSuccess: () => {
                    reset();
                    onClose();
                },
            });
        } else {
            post('/users', {
                onSuccess: () => {
                    reset();
                    onClose();
                },
            });
        }
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                    <label className="text-sm font-medium text-foreground">
                        Full Name *
                    </label>
                    <Input
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder="John Smith"
                    />
                    {errors.name && (
                        <p className="text-xs text-red-500">{errors.name}</p>
                    )}
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-medium text-foreground">
                        National ID
                    </label>
                    <Input
                        value={data.national_id}
                        onChange={(e) => setData('national_id', e.target.value)}
                        placeholder="ID Number"
                    />
                    {errors.national_id && (
                        <p className="text-xs text-red-500">
                            {errors.national_id}
                        </p>
                    )}
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-medium text-foreground">
                        Email *
                    </label>
                    <Input
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="user@ndfa.gov"
                    />
                    {errors.email && (
                        <p className="text-xs text-red-500">{errors.email}</p>
                    )}
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-medium text-foreground">
                        Phone
                    </label>
                    <Input
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        placeholder="+1 234 567 890"
                    />
                    {errors.phone && (
                        <p className="text-xs text-red-500">{errors.phone}</p>
                    )}
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-medium text-foreground">
                        Department
                    </label>
                    <Input
                        value={data.department}
                        onChange={(e) => setData('department', e.target.value)}
                        placeholder="Digital Forensics"
                    />
                    {errors.department && (
                        <p className="text-xs text-red-500">
                            {errors.department}
                        </p>
                    )}
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-medium text-foreground">
                        Role *
                    </label>
                    <Select
                        value={data.role}
                        onValueChange={(v) => setData('role', v)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="investigator">
                                Investigator
                            </SelectItem>
                            <SelectItem value="forensic_analyst">
                                Forensic Analyst
                            </SelectItem>
                            <SelectItem value="legal_counsel">
                                Legal Counsel
                            </SelectItem>
                        </SelectContent>
                    </Select>
                    {errors.role && (
                        <p className="text-xs text-red-500">{errors.role}</p>
                    )}
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-medium text-foreground">
                        Status *
                    </label>
                    <Select
                        value={data.status}
                        onValueChange={(v) => setData('status', v as any)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                            <SelectItem value="suspended">Suspended</SelectItem>
                        </SelectContent>
                    </Select>
                    {errors.status && (
                        <p className="text-xs text-red-500">{errors.status}</p>
                    )}
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-medium text-foreground">
                        {user
                            ? 'New Password (leave blank to keep)'
                            : 'Password *'}
                    </label>
                    <Input
                        type="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder="••••••••"
                    />
                    {errors.password && (
                        <p className="text-xs text-red-500">
                            {errors.password}
                        </p>
                    )}
                </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={onClose}>
                    Cancel
                </Button>
                <Button onClick={submit} disabled={processing}>
                    {processing
                        ? 'Saving...'
                        : user
                          ? 'Update User'
                          : 'Create User'}
                </Button>
            </div>
        </div>
    );
}

// ── Columns ───────────────────────────────────────────────────────────────────

function buildColumns(onEdit: (user: UserItem) => void): ColumnDef<UserItem>[] {
    return [
        {
            accessorKey: 'name',
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                >
                    User <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                const user = row.original;
                return (
                    <div className="flex items-center gap-3">
                        <div className="relative flex h-10 w-10 items-center justify-center rounded-full border border-primary/30 bg-gradient-to-br from-primary/20 to-primary/10">
                            <span className="text-sm font-semibold text-primary">
                                {user.initials}
                            </span>
                            {user.is_online && (
                                <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-green-500" />
                            )}
                        </div>
                        <div>
                            <p className="font-medium text-foreground">
                                {user.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {user.national_id ?? '—'}
                            </p>
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: 'role_name',
            header: 'Role & Department',
            cell: ({ row }) => (
                <div>
                    <p className="text-sm text-foreground capitalize">
                        {row.original.role_name.replace('_', ' ')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {row.original.department ?? '—'}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'email',
            header: 'Contact',
            cell: ({ row }) => (
                <div className="space-y-1">
                    <p className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Mail className="h-3 w-3" /> {row.original.email}
                    </p>
                    <p className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Phone className="h-3 w-3" />{' '}
                        {row.original.phone ?? '—'}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => {
                const s =
                    statusConfig[row.original.status] ?? statusConfig.inactive;
                return (
                    <span
                        className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
                            s.className,
                        )}
                    >
                        {s.label}
                    </span>
                );
            },
        },
        {
            id: 'actions',
            enableHiding: false,
            cell: ({ row }) => (
                <div className="flex items-center justify-end gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(row.original)}
                    >
                        <Edit className="mr-1.5 h-3.5 w-3.5" /> Edit
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-600"
                        onClick={() => {
                            if (confirm(`Delete ${row.original.name}?`)) {
                                router.delete(`/users/${row.original.id}`, {
                                    preserveScroll: true,
                                });
                            }
                        }}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            ),
        },
    ];
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function UserManagement({
    users,
    stats,
    departments,
    filters = { search: '', status: 'all', department: 'all' },
}: Props) {
    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [columnFilters, setColumnFilters] =
        React.useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] =
        React.useState<VisibilityState>({});
    const [searchValue, setSearchValue] = React.useState(filters.search);
    const [status, setStatus] = React.useState(filters.status || 'all');
    const [department, setDepartment] = React.useState(
        filters.department || 'all',
    );
    const [pagination, setPagination] = React.useState<PaginationState>({
        pageIndex: 0,
        pageSize: users.per_page,
    });
    const [createOpen, setCreateOpen] = React.useState(false);
    const [editUser, setEditUser] = React.useState<UserItem | null>(null);

    const debounceRef = React.useRef<NodeJS.Timeout>();

    React.useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            router.get(
                '/users',
                { search: searchValue, status, department, page: 1 },
                {
                    preserveState: true,
                    preserveScroll: true,
                    only: ['users', 'filters'],
                },
            );
            setPagination((p) => ({ ...p, pageIndex: 0 }));
        }, 500);
        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, [searchValue]);

    const applyFilter = (key: string, value: string) => {
        router.get(
            '/users',
            { search: searchValue, status, department, [key]: value, page: 1 },
            {
                preserveState: true,
                preserveScroll: true,
                only: ['users', 'filters'],
            },
        );
    };

    const handlePageChange = (page: number) => {
        router.get(
            '/users',
            { search: searchValue, status, department, page },
            { preserveState: true, preserveScroll: true, only: ['users'] },
        );
    };

    const columns = buildColumns((user) => setEditUser(user));

    const table = useReactTable({
        data: users.data,
        columns,
        pageCount: users.last_page,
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
            <Head title="User Management" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                                <Users className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-foreground">
                                    User Management
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    Manage system users and their access levels
                                </p>
                            </div>
                        </div>
                        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <UserPlus className="mr-2 h-4 w-4" /> Add
                                    User
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                    <DialogTitle>Create New User</DialogTitle>
                                </DialogHeader>
                                <UserForm
                                    onClose={() => setCreateOpen(false)}
                                />
                            </DialogContent>
                        </Dialog>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        {[
                            {
                                label: 'Total Users',
                                value: stats.total,
                                icon: Users,
                                color: 'text-primary',
                            },
                            {
                                label: 'Active',
                                value: stats.active,
                                icon: CheckCircle2,
                                color: 'text-green-600',
                            },
                            {
                                label: 'Online Now',
                                value: stats.online,
                                icon: Clock,
                                color: 'text-blue-600',
                            },
                            {
                                label: 'Suspended',
                                value: stats.suspended,
                                icon: XCircle,
                                color: 'text-red-600',
                            },
                        ].map((stat) => (
                            <div
                                key={stat.label}
                                className="card-elevated rounded-xl border border-border p-4"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            {stat.label}
                                        </p>
                                        <p className="mt-1 text-2xl font-bold text-foreground">
                                            {stat.value}
                                        </p>
                                    </div>
                                    <stat.icon
                                        className={cn('h-8 w-8', stat.color)}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Search & Filters */}
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div className="relative w-full md:w-1/3">
                            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                placeholder="Search users..."
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <Select
                                value={status}
                                onValueChange={(v) => {
                                    setStatus(v);
                                    applyFilter('status', v);
                                }}
                            >
                                <SelectTrigger className="w-[140px] bg-muted/50">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Status
                                    </SelectItem>
                                    <SelectItem value="active">
                                        Active
                                    </SelectItem>
                                    <SelectItem value="inactive">
                                        Inactive
                                    </SelectItem>
                                    <SelectItem value="suspended">
                                        Suspended
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <Select
                                value={department}
                                onValueChange={(v) => {
                                    setDepartment(v);
                                    applyFilter('department', v);
                                }}
                            >
                                <SelectTrigger className="w-[160px] bg-muted/50">
                                    <SelectValue placeholder="Department" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Departments
                                    </SelectItem>
                                    {departments.map((d) => (
                                        <SelectItem key={d} value={d}>
                                            {d}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                {table.getHeaderGroups().map((hg) => (
                                    <TableRow key={hg.id}>
                                        {hg.headers.map((h) => (
                                            <TableHead key={h.id}>
                                                {h.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                          h.column.columnDef
                                                              .header,
                                                          h.getContext(),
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
                                            No users found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-between px-1 py-2">
                        <div className="text-sm text-muted-foreground">
                            Showing{' '}
                            {users.data.length > 0
                                ? (users.current_page - 1) * users.per_page + 1
                                : 0}{' '}
                            to{' '}
                            {Math.min(
                                users.current_page * users.per_page,
                                users.total,
                            )}{' '}
                            of {users.total} users
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    handlePageChange(users.current_page - 1)
                                }
                                disabled={users.current_page === 1}
                            >
                                Previous
                            </Button>
                            <span className="text-sm">
                                Page {users.current_page} of {users.last_page}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    handlePageChange(users.current_page + 1)
                                }
                                disabled={
                                    users.current_page === users.last_page
                                }
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Dialog */}
            <Dialog
                open={!!editUser}
                onOpenChange={(open) => !open && setEditUser(null)}
            >
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Edit User — {editUser?.name}</DialogTitle>
                    </DialogHeader>
                    {editUser && (
                        <UserForm
                            user={editUser}
                            onClose={() => setEditUser(null)}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
