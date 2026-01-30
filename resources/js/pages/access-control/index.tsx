import { Head } from '@inertiajs/react';

import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
    Shield,
    Users,
    FileBox,
    Eye,
    Edit,
    Trash2,
    Download,
    Upload,
    Lock,
    Plus,
    CheckCircle2,
    XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/blockchain',
    },
];

const roles = [
    {
        id: 1,
        name: 'System Administrator',
        description: 'Full system access with all permissions',
        users: 2,
        clearance: 5,
        color: 'bg-audit/10 border-audit/30 text-audit',
    },
    {
        id: 2,
        name: 'Senior Investigator',
        description: 'Can manage evidence and view all records',
        users: 12,
        clearance: 4,
        color: 'bg-primary/10 border-primary/30 text-primary',
    },
    {
        id: 3,
        name: 'Forensic Analyst',
        description: 'Can analyze and process evidence',
        users: 25,
        clearance: 3,
        color: 'bg-evidence/10 border-evidence/30 text-evidence',
    },
    {
        id: 4,
        name: 'Legal Counsel',
        description: 'Read access to evidence for legal review',
        users: 8,
        clearance: 4,
        color: 'bg-accent/10 border-accent/30 text-accent',
    },
    {
        id: 5,
        name: 'Detective',
        description: 'Standard investigation access',
        users: 45,
        clearance: 2,
        color: 'bg-muted border-border text-muted-foreground',
    },
    {
        id: 6,
        name: 'Contractor',
        description: 'Limited temporary access',
        users: 5,
        clearance: 1,
        color: 'bg-pending/10 border-pending/30 text-pending',
    },
];

const permissions = [
    { id: 'view', label: 'View Evidence', icon: Eye },
    { id: 'upload', label: 'Upload Evidence', icon: Upload },
    { id: 'download', label: 'Download Evidence', icon: Download },
    { id: 'edit', label: 'Edit Metadata', icon: Edit },
    { id: 'delete', label: 'Delete Evidence', icon: Trash2 },
    { id: 'transfer', label: 'Transfer Custody', icon: Users },
    { id: 'verify', label: 'Verify Evidence', icon: CheckCircle2 },
    { id: 'lock', label: 'Lock/Unlock Evidence', icon: Lock },
];

const rolePermissions: Record<string, string[]> = {
    'System Administrator': [
        'view',
        'upload',
        'download',
        'edit',
        'delete',
        'transfer',
        'verify',
        'lock',
    ],
    'Senior Investigator': [
        'view',
        'upload',
        'download',
        'edit',
        'transfer',
        'verify',
    ],
    'Forensic Analyst': ['view', 'upload', 'download', 'edit', 'verify'],
    'Legal Counsel': ['view', 'download'],
    Detective: ['view', 'upload', 'download'],
    Contractor: ['view'],
};

export default function AccessControl() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                                <Shield className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-foreground">
                                    Access Control
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    Manage roles and permissions for evidence
                                    access
                                </p>
                            </div>
                        </div>
                        <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                            <Plus className="mr-2 h-4 w-4" />
                            Create Role
                        </Button>
                    </div>

                    {/* Roles Grid */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {roles.map((role) => (
                            <div
                                key={role.id}
                                className={cn(
                                    'card-elevated cursor-pointer rounded-xl border p-5 transition-all hover:border-primary/50',
                                    role.color.includes('border')
                                        ? role.color.split(' ')[1]
                                        : 'border-border',
                                )}
                            >
                                <div className="flex items-start justify-between">
                                    <div
                                        className={cn(
                                            'flex h-12 w-12 items-center justify-center rounded-xl',
                                            role.color.split(' ')[0],
                                        )}
                                    >
                                        <Shield
                                            className={cn(
                                                'h-6 w-6',
                                                role.color.split(' ')[2],
                                            )}
                                        />
                                    </div>
                                    <span className="text-xs font-medium text-muted-foreground">
                                        Clearance {role.clearance}
                                    </span>
                                </div>
                                <div className="mt-4">
                                    <h3 className="font-semibold text-foreground">
                                        {role.name}
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {role.description}
                                    </p>
                                </div>
                                <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                                        <Users className="h-4 w-4" />
                                        {role.users} users
                                    </span>
                                    <Button variant="ghost" size="sm">
                                        Edit
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Permissions Matrix */}
                    <div className="card-elevated overflow-hidden rounded-xl border border-border">
                        <div className="border-b border-border p-5">
                            <h2 className="flex items-center gap-2 font-semibold text-foreground">
                                <FileBox className="text-evidence h-5 w-5" />
                                Permissions Matrix
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Role-based access control for evidence
                                operations
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-border bg-muted/30">
                                        <th className="sticky left-0 bg-muted/30 p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                            Permission
                                        </th>
                                        {roles.map((role) => (
                                            <th
                                                key={role.id}
                                                className="min-w-[120px] p-4 text-center text-xs font-semibold text-muted-foreground uppercase"
                                            >
                                                {role.name
                                                    .split(' ')
                                                    .slice(0, 2)
                                                    .join(' ')}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {permissions.map((permission) => {
                                        const Icon = permission.icon;
                                        return (
                                            <tr
                                                key={permission.id}
                                                className="transition-colors hover:bg-muted/20"
                                            >
                                                <td className="sticky left-0 bg-card p-4">
                                                    <div className="flex items-center gap-2">
                                                        <Icon className="h-4 w-4 text-muted-foreground" />
                                                        <span className="text-sm text-foreground">
                                                            {permission.label}
                                                        </span>
                                                    </div>
                                                </td>
                                                {roles.map((role) => {
                                                    const hasPermission =
                                                        rolePermissions[
                                                            role.name
                                                        ]?.includes(
                                                            permission.id,
                                                        );
                                                    return (
                                                        <td
                                                            key={role.id}
                                                            className="p-4 text-center"
                                                        >
                                                            {hasPermission ? (
                                                                <CheckCircle2 className="mx-auto h-5 w-5 text-primary" />
                                                            ) : (
                                                                <XCircle className="mx-auto h-5 w-5 text-muted-foreground/30" />
                                                            )}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Security Settings */}
                    <div className="card-elevated rounded-xl border border-border p-6">
                        <h2 className="mb-6 flex items-center gap-2 font-semibold text-foreground">
                            <Lock className="h-5 w-5 text-primary" />
                            Security Settings
                        </h2>

                        <div className="space-y-6">
                            {[
                                {
                                    title: 'Two-Factor Authentication',
                                    description:
                                        'Require 2FA for all users accessing the system',
                                    enabled: true,
                                },
                                {
                                    title: 'Session Timeout',
                                    description:
                                        'Automatically log out users after 30 minutes of inactivity',
                                    enabled: true,
                                },
                                {
                                    title: 'IP Whitelisting',
                                    description:
                                        'Only allow access from approved IP addresses',
                                    enabled: false,
                                },
                                {
                                    title: 'Audit Logging',
                                    description:
                                        'Log all evidence access and modifications',
                                    enabled: true,
                                },
                                {
                                    title: 'Blockchain Verification',
                                    description:
                                        'Automatically verify evidence hash on every access',
                                    enabled: true,
                                },
                            ].map((setting) => (
                                <div
                                    key={setting.title}
                                    className="flex items-center justify-between border-b border-border py-3 last:border-0"
                                >
                                    <div>
                                        <p className="font-medium text-foreground">
                                            {setting.title}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {setting.description}
                                        </p>
                                    </div>
                                    <Switch defaultChecked={setting.enabled} />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
