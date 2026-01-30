import { Head } from '@inertiajs/react';

import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Blocks,
    Search,
    ArrowUpRight,
    ArrowDownRight,
    RefreshCw,
    ExternalLink,
    Copy,
    CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/blockchain',
    },
];

const blocks = [
    {
        number: 18234567,
        hash: '0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
        prevHash:
            '0x3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b',
        timestamp: '2024-01-15 12:45:32',
        transactions: 3,
        size: '2.4 KB',
    },
    {
        number: 18234566,
        hash: '0x3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b',
        prevHash:
            '0x8c14e45fceea167a5a36dedd4bea2543a347c66df5eb5a71b7df5c37bbc6f9f7',
        timestamp: '2024-01-15 12:32:18',
        transactions: 5,
        size: '4.1 KB',
    },
    {
        number: 18234565,
        hash: '0x8c14e45fceea167a5a36dedd4bea2543a347c66df5eb5a71b7df5c37bbc6f9f7',
        prevHash:
            '0x1a2b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890',
        timestamp: '2024-01-15 11:58:45',
        transactions: 2,
        size: '1.8 KB',
    },
];

const transactions = [
    {
        id: 'TX-8923847',
        type: 'upload',
        from: '0x742d35Cc6634C0532925a3b844Bc9e7595f....',
        to: '0x8c14e45fceea167a5a36dedd4bea2543a347...',
        evidenceId: 'EVD-2024-0892',
        timestamp: '12:45:32',
        status: 'confirmed',
        confirmations: 1234,
    },
    {
        id: 'TX-8923846',
        type: 'verify',
        from: '0x8c14e45fceea167a5a36dedd4bea2543a347...',
        to: 'Contract',
        evidenceId: 'EVD-2024-0891',
        timestamp: '12:32:18',
        status: 'confirmed',
        confirmations: 1256,
    },
    {
        id: 'TX-8923845',
        type: 'transfer',
        from: '0x1a2b3c4d5e6f7890abcdef1234567890abcd...',
        to: '0x9876543210fedcba9876543210fedcba9876...',
        evidenceId: 'EVD-2024-0890',
        timestamp: '11:58:45',
        status: 'confirmed',
        confirmations: 1289,
    },
];

const typeConfig = {
    upload: {
        icon: ArrowUpRight,
        label: 'Upload',
        color: 'text-primary bg-primary/10',
    },
    verify: {
        icon: RefreshCw,
        label: 'Verify',
        color: 'text-accent bg-accent/10',
    },
    transfer: {
        icon: ArrowDownRight,
        label: 'Transfer',
        color: 'text-audit bg-audit/10',
    },
};

export default function BlockchainLedger() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="blockchain-glow flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                                <Blocks className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-foreground">
                                    Blockchain Ledger
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    Immutable record of all evidence
                                    transactions
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/10 px-4 py-2">
                                <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                                <span className="text-sm font-medium text-primary">
                                    Live
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    Block #18,234,567
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                        {[
                            { label: 'Total Blocks', value: '18,234,567' },
                            {
                                label: 'Total Transactions',
                                value: '45,892,341',
                            },
                            { label: 'Evidence Recorded', value: '2,847' },
                            { label: 'Network Nodes', value: '12' },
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
                            </div>
                        ))}
                    </div>

                    {/* Search */}
                    <div className="card-elevated rounded-xl border border-border p-4">
                        <div className="relative">
                            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                placeholder="Search by block number, transaction ID, or hash..."
                                className="bg-muted/50 pl-9 font-mono"
                            />
                        </div>
                    </div>

                    {/* Blocks */}
                    <div className="space-y-4">
                        <h2 className="flex items-center gap-2 font-semibold text-foreground">
                            <Blocks className="h-5 w-5 text-primary" />
                            Recent Blocks
                        </h2>
                        <div className="space-y-3">
                            {blocks.map((block) => (
                                <div
                                    key={block.number}
                                    className="card-elevated cursor-pointer rounded-xl border border-border p-5 transition-colors hover:border-primary/30"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                                                <Blocks className="h-7 w-7 text-primary" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-foreground">
                                                        Block #
                                                        {block.number.toLocaleString()}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {block.timestamp}
                                                    </span>
                                                </div>
                                                <div className="mt-2 space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-16 text-xs text-muted-foreground">
                                                            Hash:
                                                        </span>
                                                        <span className="hash-display flex items-center gap-1 text-xs">
                                                            {block.hash.slice(
                                                                0,
                                                                30,
                                                            )}
                                                            ...
                                                            <Copy className="h-3 w-3 cursor-pointer hover:text-foreground" />
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-16 text-xs text-muted-foreground">
                                                            Prev:
                                                        </span>
                                                        <span className="hash-display text-xs">
                                                            {block.prevHash.slice(
                                                                0,
                                                                30,
                                                            )}
                                                            ...
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-medium text-foreground">
                                                {block.transactions}{' '}
                                                transactions
                                            </div>
                                            <div className="mt-1 text-xs text-muted-foreground">
                                                {block.size}
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="mt-2"
                                            >
                                                <ExternalLink className="mr-1 h-4 w-4" />
                                                View
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Transactions */}
                    <div className="space-y-4">
                        <h2 className="flex items-center gap-2 font-semibold text-foreground">
                            <RefreshCw className="h-5 w-5 text-accent" />
                            Recent Transactions
                        </h2>
                        <div className="card-elevated overflow-hidden rounded-xl border border-border">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-border bg-muted/30">
                                        <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                            Transaction ID
                                        </th>
                                        <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                            Type
                                        </th>
                                        <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                            Evidence
                                        </th>
                                        <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                            From / To
                                        </th>
                                        <th className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {transactions.map((tx) => {
                                        const config =
                                            typeConfig[
                                                tx.type as keyof typeof typeConfig
                                            ];
                                        const Icon = config.icon;

                                        return (
                                            <tr
                                                key={tx.id}
                                                className="transition-colors hover:bg-muted/20"
                                            >
                                                <td className="p-4">
                                                    <span className="font-mono text-sm text-foreground">
                                                        {tx.id}
                                                    </span>
                                                    <p className="text-xs text-muted-foreground">
                                                        {tx.timestamp}
                                                    </p>
                                                </td>
                                                <td className="p-4">
                                                    <span
                                                        className={cn(
                                                            'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium',
                                                            config.color,
                                                        )}
                                                    >
                                                        <Icon className="h-3.5 w-3.5" />
                                                        {config.label}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    <span className="font-mono text-sm text-foreground">
                                                        {tx.evidenceId}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    <div className="space-y-1">
                                                        <p className="text-xs text-muted-foreground">
                                                            From:{' '}
                                                            <span className="font-mono">
                                                                {tx.from}
                                                            </span>
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            To:{' '}
                                                            <span className="font-mono">
                                                                {tx.to}
                                                            </span>
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex items-center gap-2">
                                                        <CheckCircle2 className="h-4 w-4 text-primary" />
                                                        <div>
                                                            <p className="text-sm font-medium text-primary">
                                                                Confirmed
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {tx.confirmations.toLocaleString()}{' '}
                                                                confirmations
                                                            </p>
                                                        </div>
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
            </div>
        </AppLayout>
    );
}
