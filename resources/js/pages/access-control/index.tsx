import { Head, router, useForm } from '@inertiajs/react';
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
    CheckCircle2,
    XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import type { BreadcrumbItem } from '@/types';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Permission {
    id: number;
    name: string;
    display_name: string;
}

interface Role {
    id: number;
    name: string;
    display_name: string;
    description: string | null;
    users_count: number;
    permissions: string[];
}

interface Props {
    roles: Role[];
    permissions: Permission[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const roleColors: Record<string, string> = {
    admin: 'bg-purple-500/10 border-purple-500/30 text-purple-600 dark:text-purple-400',
    investigator: 'bg-primary/10 border-primary/30 text-primary',
    forensic_analyst:
        'bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400',
    legal_counsel:
        'bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400',
};

const permissionIcons: Record<string, any> = {
    'evidence-read': Eye,
    'evidence-create': Upload,
    'evidence-update': Edit,
    'evidence-delete': Trash2,
    'verify-read': CheckCircle2,
    'users-read': Users,
    'users-create': Users,
    'users-update': Users,
    'users-delete': Trash2,
    'profile-read': Eye,
    'profile-update': Edit,
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Access Control', href: '/access-control' },
];

// ── Permission Toggle Row ─────────────────────────────────────────────────────

function PermissionRow({
    permission,
    roles,
}: {
    permission: Permission;
    roles: Role[];
}) {
    const Icon = permissionIcons[permission.name] ?? Shield;

    const toggle = (role: Role, currentlyHas: boolean) => {
        const newPermissions = currentlyHas
            ? role.permissions.filter((p) => p !== permission.name)
            : [...role.permissions, permission.name];

        router.put(
            `/access-control/roles/${role.id}/permissions`,
            { permissions: newPermissions },
            { preserveScroll: true },
        );
    };

    return (
        <tr className="transition-colors hover:bg-muted/20">
            <td className="sticky left-0 bg-card p-4">
                <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">
                        {permission.display_name}
                    </span>
                </div>
            </td>
            {roles.map((role) => {
                const has = role.permissions.includes(permission.name);
                return (
                    <td key={role.id} className="p-4 text-center">
                        <button
                            onClick={() => toggle(role, has)}
                            className="mx-auto block"
                        >
                            {has ? (
                                <CheckCircle2 className="mx-auto h-5 w-5 text-primary" />
                            ) : (
                                <XCircle className="mx-auto h-5 w-5 text-muted-foreground/30 transition-colors hover:text-muted-foreground/60" />
                            )}
                        </button>
                    </td>
                );
            })}
        </tr>
    );
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function AccessControl({ roles, permissions }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Access Control" />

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
                    </div>

                    {/* Roles Grid */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {roles.map((role) => {
                            const colorClass =
                                roleColors[role.name] ??
                                'bg-muted border-border text-muted-foreground';
                            const [bg, border, text] = colorClass.split(' ');
                            return (
                                <div
                                    key={role.id}
                                    className={cn(
                                        'card-elevated rounded-xl border p-5 transition-all hover:border-primary/50',
                                        border,
                                    )}
                                >
                                    <div className="flex items-start justify-between">
                                        <div
                                            className={cn(
                                                'flex h-12 w-12 items-center justify-center rounded-xl',
                                                bg,
                                            )}
                                        >
                                            <Shield
                                                className={cn('h-6 w-6', text)}
                                            />
                                        </div>
                                        <span className="text-xs font-medium text-muted-foreground">
                                            {role.permissions.length}{' '}
                                            permissions
                                        </span>
                                    </div>
                                    <div className="mt-4">
                                        <h3 className="font-semibold text-foreground">
                                            {role.display_name}
                                        </h3>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {role.description ??
                                                `Access role for ${role.display_name}`}
                                        </p>
                                    </div>
                                    <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                                        <span className="flex items-center gap-1 text-sm text-muted-foreground">
                                            <Users className="h-4 w-4" />
                                            {role.users_count} users
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Permissions Matrix */}
                    <div className="card-elevated overflow-hidden rounded-xl border border-border">
                        <div className="border-b border-border p-5">
                            <h2 className="flex items-center gap-2 font-semibold text-foreground">
                                <FileBox className="h-5 w-5 text-primary" />
                                Permissions Matrix
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Click any cell to toggle a permission for that
                                role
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
                                                {role.display_name}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {permissions.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={roles.length + 1}
                                                className="p-8 text-center text-sm text-muted-foreground"
                                            >
                                                No permissions found. Run{' '}
                                                <code>
                                                    php artisan laratrust:seeder
                                                </code>{' '}
                                                and{' '}
                                                <code>
                                                    php artisan db:seed
                                                    --class=LaratrustSeeder
                                                </code>
                                                .
                                            </td>
                                        </tr>
                                    )}
                                    {permissions.map((permission) => (
                                        <PermissionRow
                                            key={permission.id}
                                            permission={permission}
                                            roles={roles}
                                        />
                                    ))}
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
