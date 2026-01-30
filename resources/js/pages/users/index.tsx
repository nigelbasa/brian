import { Head } from '@inertiajs/react';

import AppLayout from '@/layouts/app-layout';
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
    Users,
    Search,
    UserPlus,
    MoreVertical,
    Shield,
    CheckCircle2,
    XCircle,
    Clock,
    Mail,
    Phone,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/blockchain',
    },
];

const users = [
    {
        id: 1,
        name: 'John Smith',
        email: 'john.smith@ndfa.gov',
        phone: '+1 234 567 890',
        role: 'Senior Investigator',
        department: 'Field Operations',
        clearance: 4,
        status: 'active',
        lastActive: '2 minutes ago',
        avatar: 'JS',
    },
    {
        id: 2,
        name: 'Mary Jones',
        email: 'mary.jones@ndfa.gov',
        phone: '+1 234 567 891',
        role: 'Forensic Analyst',
        department: 'Digital Forensics',
        clearance: 3,
        status: 'active',
        lastActive: '15 minutes ago',
        avatar: 'MJ',
    },
    {
        id: 3,
        name: 'Sarah Williams',
        email: 'sarah.williams@ndfa.gov',
        phone: '+1 234 567 892',
        role: 'Legal Counsel',
        department: 'Legal',
        clearance: 4,
        status: 'active',
        lastActive: '1 hour ago',
        avatar: 'SW',
    },
    {
        id: 4,
        name: 'Mike Johnson',
        email: 'mike.johnson@ndfa.gov',
        phone: '+1 234 567 893',
        role: 'Detective',
        department: 'Field Operations',
        clearance: 2,
        status: 'inactive',
        lastActive: '3 days ago',
        avatar: 'MJ',
    },
    {
        id: 5,
        name: 'Admin User',
        email: 'admin@ndfa.gov',
        phone: '+1 234 567 894',
        role: 'System Administrator',
        department: 'IT',
        clearance: 5,
        status: 'active',
        lastActive: 'Just now',
        avatar: 'AU',
    },
    {
        id: 6,
        name: 'Temp Contractor',
        email: 'temp@contractor.com',
        phone: '+1 234 567 895',
        role: 'Contractor',
        department: 'External',
        clearance: 1,
        status: 'suspended',
        lastActive: '1 week ago',
        avatar: 'TC',
    },
];

const statusConfig = {
    active: { label: 'Active', className: 'status-verified' },
    inactive: {
        label: 'Inactive',
        className: 'text-muted-foreground bg-muted border-border',
    },
    suspended: { label: 'Suspended', className: 'status-compromised' },
};

const clearanceColors = [
    '',
    'bg-muted text-muted-foreground',
    'bg-accent/20 text-accent',
    'bg-evidence/20 text-evidence',
    'bg-primary/20 text-primary',
    'bg-audit/20 text-audit',
];

export default function UserManagement() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-accent/20 bg-accent/10">
                                <Users className="h-6 w-6 text-accent" />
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
                        <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                            <UserPlus className="mr-2 h-4 w-4" />
                            Add User
                        </Button>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                        {[
                            {
                                label: 'Total Users',
                                value: '156',
                                icon: Users,
                                color: 'text-accent',
                            },
                            {
                                label: 'Active Now',
                                value: '23',
                                icon: CheckCircle2,
                                color: 'text-primary',
                            },
                            {
                                label: 'Pending Approval',
                                value: '5',
                                icon: Clock,
                                color: 'text-pending',
                            },
                            {
                                label: 'Suspended',
                                value: '2',
                                icon: XCircle,
                                color: 'text-destructive',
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

                    {/* Filters */}
                    <div className="card-elevated rounded-xl border border-border p-4">
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="relative min-w-[200px] flex-1">
                                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Search users..."
                                    className="bg-muted/50 pl-9"
                                />
                            </div>
                            <Select>
                                <SelectTrigger className="w-[150px] bg-muted/50">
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
                            <Select>
                                <SelectTrigger className="w-[180px] bg-muted/50">
                                    <SelectValue placeholder="Department" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Departments
                                    </SelectItem>
                                    <SelectItem value="field">
                                        Field Operations
                                    </SelectItem>
                                    <SelectItem value="forensics">
                                        Digital Forensics
                                    </SelectItem>
                                    <SelectItem value="legal">Legal</SelectItem>
                                    <SelectItem value="it">IT</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select>
                                <SelectTrigger className="w-[150px] bg-muted/50">
                                    <SelectValue placeholder="Clearance" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Levels
                                    </SelectItem>
                                    <SelectItem value="1">Level 1</SelectItem>
                                    <SelectItem value="2">Level 2</SelectItem>
                                    <SelectItem value="3">Level 3</SelectItem>
                                    <SelectItem value="4">Level 4</SelectItem>
                                    <SelectItem value="5">Level 5</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Users Table */}
                    <div className="card-elevated overflow-hidden rounded-xl border border-border">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-border bg-muted/30">
                                    <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                        User
                                    </th>
                                    <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                        Role & Department
                                    </th>
                                    <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                        Contact
                                    </th>
                                    <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                        Clearance
                                    </th>
                                    <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                        Status
                                    </th>
                                    <th className="p-4 text-right text-xs font-semibold text-muted-foreground uppercase">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {users.map((user) => {
                                    const status =
                                        statusConfig[
                                            user.status as keyof typeof statusConfig
                                        ];

                                    return (
                                        <tr
                                            key={user.id}
                                            className="transition-colors hover:bg-muted/20"
                                        >
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/30 bg-gradient-to-br from-primary/20 to-accent/20">
                                                        <span className="text-sm font-semibold text-primary">
                                                            {user.avatar}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-foreground">
                                                            {user.name}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {user.lastActive}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <p className="text-sm text-foreground">
                                                    {user.role}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {user.department}
                                                </p>
                                            </td>
                                            <td className="p-4">
                                                <div className="space-y-1">
                                                    <p className="flex items-center gap-1 text-sm text-muted-foreground">
                                                        <Mail className="h-3 w-3" />
                                                        {user.email}
                                                    </p>
                                                    <p className="flex items-center gap-1 text-sm text-muted-foreground">
                                                        <Phone className="h-3 w-3" />
                                                        {user.phone}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium',
                                                        clearanceColors[
                                                            user.clearance
                                                        ],
                                                    )}
                                                >
                                                    <Shield className="h-3.5 w-3.5" />
                                                    Level {user.clearance}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
                                                        status.className,
                                                    )}
                                                >
                                                    {status.label}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                    >
                                                        Edit
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8"
                                                    >
                                                        <MoreVertical className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
