import { Head } from '@inertiajs/react';

import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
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
    History,
    Search,
    Download,
    Filter,
    User,
    FileUp,
    Eye,
    Lock,
    Unlock,
    Trash2,
    Edit,
    LogIn,
    LogOut,
    Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/audit-trail',
    },
];

const auditLogs = [
    {
        id: 1,
        action: 'Evidence Accessed',
        actionType: 'access',
        icon: Eye,
        user: 'Det. John Smith',
        role: 'Senior Investigator',
        target: 'EVD-2024-0892',
        targetType: 'Evidence',
        ipAddress: '192.168.1.45',
        timestamp: '2024-01-15 14:34:21',
        details: 'Viewed evidence details and downloaded copy',
    },
    {
        id: 2,
        action: 'New Evidence Uploaded',
        actionType: 'create',
        icon: FileUp,
        user: 'Analyst Mary Jones',
        role: 'Forensic Analyst',
        target: 'EVD-2024-0893',
        targetType: 'Evidence',
        ipAddress: '192.168.1.78',
        timestamp: '2024-01-15 13:15:42',
        details: 'Uploaded new evidence file: Financial_Records_Q4.pdf',
    },
    {
        id: 3,
        action: 'Access Granted',
        actionType: 'permission',
        icon: Unlock,
        user: 'Admin User',
        role: 'System Administrator',
        target: 'Legal Team - Case #4521',
        targetType: 'Permission',
        ipAddress: '192.168.1.1',
        timestamp: '2024-01-15 11:42:33',
        details: 'Granted read access to Legal Department for case evidence',
    },
    {
        id: 4,
        action: 'Evidence Locked',
        actionType: 'security',
        icon: Lock,
        user: 'System',
        role: 'Automated Process',
        target: 'EVD-2024-0889',
        targetType: 'Evidence',
        ipAddress: '127.0.0.1',
        timestamp: '2024-01-15 10:30:15',
        details:
            'Evidence automatically locked due to integrity verification failure',
    },
    {
        id: 5,
        action: 'User Login',
        actionType: 'auth',
        icon: LogIn,
        user: 'Det. Sarah Williams',
        role: 'Detective',
        target: 'Session #89234',
        targetType: 'Session',
        ipAddress: '192.168.1.92',
        timestamp: '2024-01-15 09:15:08',
        details: 'Successful login from authorized workstation',
    },
    {
        id: 6,
        action: 'Access Revoked',
        actionType: 'permission',
        icon: Shield,
        user: 'Admin User',
        role: 'System Administrator',
        target: 'Temp Contractor #234',
        targetType: 'User',
        ipAddress: '192.168.1.1',
        timestamp: '2024-01-15 08:45:22',
        details: 'Revoked access for temporary contractor - contract ended',
    },
    {
        id: 7,
        action: 'User Logout',
        actionType: 'auth',
        icon: LogOut,
        user: 'Det. Mike Johnson',
        role: 'Detective',
        target: 'Session #89201',
        targetType: 'Session',
        ipAddress: '192.168.1.67',
        timestamp: '2024-01-15 08:00:00',
        details: 'Session ended normally',
    },
];

const actionColors = {
    access: 'text-accent bg-accent/10',
    create: 'text-primary bg-primary/10',
    permission: 'text-audit bg-audit/10',
    security: 'text-pending bg-pending/10',
    auth: 'text-muted-foreground bg-muted',
    delete: 'text-destructive bg-destructive/10',
};

export default function AuditTrail() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="bg-audit/10 border-audit/20 flex h-12 w-12 items-center justify-center rounded-xl border">
                                <History className="text-audit h-6 w-6" />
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
                        <Button variant="outline">
                            <Download className="mr-2 h-4 w-4" />
                            Export Logs
                        </Button>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                        {[
                            {
                                label: 'Total Events',
                                value: '156,892',
                                change: '+234 today',
                            },
                            {
                                label: 'Access Events',
                                value: '45,231',
                                change: '29%',
                            },
                            {
                                label: 'Security Events',
                                value: '1,234',
                                change: '0.8%',
                            },
                            {
                                label: 'Failed Attempts',
                                value: '23',
                                change: '0.01%',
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
                                    {stat.change}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Filters */}
                    <div className="card-elevated rounded-xl border border-border p-4">
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="relative min-w-[200px] flex-1">
                                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Search logs by user, action, or target..."
                                    className="bg-muted/50 pl-9"
                                />
                            </div>
                            <Select>
                                <SelectTrigger className="w-[150px] bg-muted/50">
                                    <SelectValue placeholder="Action Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Actions
                                    </SelectItem>
                                    <SelectItem value="access">
                                        Access
                                    </SelectItem>
                                    <SelectItem value="create">
                                        Create
                                    </SelectItem>
                                    <SelectItem value="permission">
                                        Permission
                                    </SelectItem>
                                    <SelectItem value="security">
                                        Security
                                    </SelectItem>
                                    <SelectItem value="auth">
                                        Authentication
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <Select>
                                <SelectTrigger className="w-[150px] bg-muted/50">
                                    <SelectValue placeholder="User" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Users
                                    </SelectItem>
                                    <SelectItem value="john">
                                        John Smith
                                    </SelectItem>
                                    <SelectItem value="mary">
                                        Mary Jones
                                    </SelectItem>
                                    <SelectItem value="sarah">
                                        Sarah Williams
                                    </SelectItem>
                                    <SelectItem value="system">
                                        System
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <Select>
                                <SelectTrigger className="w-[150px] bg-muted/50">
                                    <SelectValue placeholder="Date Range" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="today">Today</SelectItem>
                                    <SelectItem value="week">
                                        Last 7 days
                                    </SelectItem>
                                    <SelectItem value="month">
                                        Last 30 days
                                    </SelectItem>
                                    <SelectItem value="custom">
                                        Custom Range
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <Button variant="outline" size="icon">
                                <Filter className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Audit Log Table */}
                    <div className="card-elevated overflow-hidden rounded-xl border border-border">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-border bg-muted/30">
                                    <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                        Timestamp
                                    </th>
                                    <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                        Action
                                    </th>
                                    <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                        User
                                    </th>
                                    <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                        Target
                                    </th>
                                    <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                        Details
                                    </th>
                                    <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                        IP Address
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {auditLogs.map((log) => {
                                    const Icon = log.icon;
                                    const colorClass =
                                        actionColors[
                                            log.actionType as keyof typeof actionColors
                                        ];

                                    return (
                                        <tr
                                            key={log.id}
                                            className="transition-colors hover:bg-muted/20"
                                        >
                                            <td className="p-4">
                                                <span className="font-mono text-sm text-foreground">
                                                    {log.timestamp}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium',
                                                        colorClass,
                                                    )}
                                                >
                                                    <Icon className="h-3.5 w-3.5" />
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                                                        <User className="h-4 w-4 text-muted-foreground" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-foreground">
                                                            {log.user}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {log.role}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div>
                                                    <p className="font-mono text-sm text-foreground">
                                                        {log.target}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {log.targetType}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <p className="max-w-xs truncate text-sm text-muted-foreground">
                                                    {log.details}
                                                </p>
                                            </td>
                                            <td className="p-4">
                                                <span className="font-mono text-sm text-muted-foreground">
                                                    {log.ipAddress}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                            Showing 1-7 of 156,892 events
                        </p>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" disabled>
                                Previous
                            </Button>
                            <Button variant="outline" size="sm">
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
