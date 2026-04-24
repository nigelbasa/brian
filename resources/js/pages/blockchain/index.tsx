import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Blocks,
    Search,
    ArrowUpRight,
    RefreshCw,
    Copy,
    CheckCircle2,
    Link as LinkIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { BreadcrumbItem } from '@/types';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Block {
    number: number;
    hash: string;
    parent_hash: string;
    timestamp: string;
    transactions: number;
    gas_used: number;
    gas_limit: number;
}

interface Transaction {
    tx_hash: string;
    evidence_number: string;
    case_number: string;
    title: string;
    from: string;
    to: string;
    status: string;
    blockchain_registered_at: string | null;
    uploader: string;
}

interface Stats {
    latest_block: number;
    total_transactions: number;
    evidence_recorded: number;
    contract_address: string;
    network: string;
    chain_id: string;
}

interface Props {
    blocks: Block[];
    transactions: Transaction[];
    stats: Stats;
    search: string;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Blockchain Ledger', href: '/blockchain' },
];

const formatDate = (d: string) => new Date(d).toLocaleString();

export default function BlockchainLedger({
    blocks,
    transactions,
    stats,
    search: initialSearch,
}: Props) {
    const [search, setSearch] = useState(initialSearch);
    const debounceRef = useState<ReturnType<typeof setTimeout> | null>(null);

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast.success(`${label} copied`);
    };

    const handleSearch = (value: string) => {
        setSearch(value);
        if (debounceRef[0]) clearTimeout(debounceRef[0]);
        const timeout = setTimeout(() => {
            router.get(
                '/blockchain',
                { search: value },
                {
                    preserveState: true,
                    preserveScroll: true,
                    only: ['transactions', 'search'],
                },
            );
        }, 500);
        debounceRef[1](timeout as any);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Blockchain Ledger" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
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
                        <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/10 px-4 py-2">
                            <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                            <span className="text-sm font-medium text-primary">
                                Live
                            </span>
                            <span className="text-xs text-muted-foreground">
                                Block #{stats.latest_block.toLocaleString()}
                            </span>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        {[
                            {
                                label: 'Latest Block',
                                value: `#${stats.latest_block.toLocaleString()}`,
                            },
                            {
                                label: 'Total Transactions',
                                value: stats.total_transactions.toLocaleString(),
                            },
                            {
                                label: 'Evidence Recorded',
                                value: stats.evidence_recorded.toLocaleString(),
                            },
                            { label: 'Chain ID', value: stats.chain_id },
                        ].map((stat) => (
                            <div
                                key={stat.label}
                                className="card-elevated rounded-xl border border-border p-4"
                            >
                                <p className="text-sm text-muted-foreground">
                                    {stat.label}
                                </p>
                                <p className="mt-1 font-mono text-2xl font-bold text-foreground">
                                    {stat.value}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Contract Info */}
                    <div className="card-elevated rounded-xl border border-border p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Smart Contract Address
                                </p>
                                <code className="font-mono text-sm text-foreground">
                                    {stats.contract_address}
                                </code>
                            </div>
                            <button
                                onClick={() =>
                                    copyToClipboard(
                                        stats.contract_address,
                                        'Contract address',
                                    )
                                }
                                className="text-muted-foreground hover:text-foreground"
                            >
                                <Copy className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="card-elevated rounded-xl border border-border p-4">
                        <div className="relative">
                            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                placeholder="Search by tx hash, evidence #, or case #..."
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="bg-muted/50 pl-9 font-mono"
                            />
                        </div>
                    </div>

                    {/* Recent Blocks */}
                    {blocks.length > 0 && (
                        <div className="space-y-4">
                            <h2 className="flex items-center gap-2 font-semibold text-foreground">
                                <Blocks className="h-5 w-5 text-primary" />
                                Recent Blocks
                            </h2>
                            <div className="space-y-3">
                                {blocks.map((block) => (
                                    <div
                                        key={block.number}
                                        className="card-elevated rounded-xl border border-border p-5 transition-colors hover:border-primary/30"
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
                                                            <span className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
                                                                {block.hash.slice(
                                                                    0,
                                                                    30,
                                                                )}
                                                                ...
                                                                <button
                                                                    onClick={() =>
                                                                        copyToClipboard(
                                                                            block.hash,
                                                                            'Block hash',
                                                                        )
                                                                    }
                                                                >
                                                                    <Copy className="h-3 w-3 cursor-pointer hover:text-foreground" />
                                                                </button>
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="w-16 text-xs text-muted-foreground">
                                                                Parent:
                                                            </span>
                                                            <span className="font-mono text-xs text-muted-foreground">
                                                                {block.parent_hash.slice(
                                                                    0,
                                                                    30,
                                                                )}
                                                                ...
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex-shrink-0 text-right">
                                                <div className="text-sm font-medium text-foreground">
                                                    {block.transactions} txns
                                                </div>
                                                <div className="mt-1 text-xs text-muted-foreground">
                                                    Gas:{' '}
                                                    {block.gas_used.toLocaleString()}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Recent Transactions */}
                    <div className="space-y-4">
                        <h2 className="flex items-center gap-2 font-semibold text-foreground">
                            <RefreshCw className="h-5 w-5 text-primary" />
                            Evidence Transactions
                        </h2>
                        <div className="card-elevated overflow-hidden rounded-xl border border-border">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-border bg-muted/30">
                                        {[
                                            'Transaction Hash',
                                            'Evidence',
                                            'Uploader',
                                            'Contract',
                                            'Registered',
                                            'Status',
                                        ].map((h) => (
                                            <th
                                                key={h}
                                                className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase"
                                            >
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {transactions.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="p-8 text-center text-sm text-muted-foreground"
                                            >
                                                No blockchain transactions
                                                found.
                                            </td>
                                        </tr>
                                    )}
                                    {transactions.map((tx) => (
                                        <tr
                                            key={tx.tx_hash}
                                            className="transition-colors hover:bg-muted/20"
                                        >
                                            <td className="p-4">
                                                <div className="flex items-center gap-1">
                                                    <span className="font-mono text-xs text-foreground">
                                                        {tx.tx_hash.slice(
                                                            0,
                                                            12,
                                                        )}
                                                        ...
                                                        {tx.tx_hash.slice(-6)}
                                                    </span>
                                                    <button
                                                        onClick={() =>
                                                            copyToClipboard(
                                                                tx.tx_hash,
                                                                'Transaction hash',
                                                            )
                                                        }
                                                        className="text-muted-foreground hover:text-foreground"
                                                    >
                                                        <Copy className="h-3 w-3" />
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <p className="font-mono text-sm text-foreground">
                                                    {tx.evidence_number}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    Case {tx.case_number}
                                                </p>
                                            </td>
                                            <td className="p-4">
                                                <span className="text-sm text-foreground">
                                                    {tx.uploader}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-1">
                                                    <span className="font-mono text-xs text-muted-foreground">
                                                        {tx.to.slice(0, 10)}...
                                                    </span>
                                                    <LinkIcon className="h-3 w-3 text-muted-foreground" />
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <span className="text-xs text-muted-foreground">
                                                    {tx.blockchain_registered_at
                                                        ? formatDate(
                                                              tx.blockchain_registered_at,
                                                          )
                                                        : '—'}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-1.5">
                                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                                    <span className="text-sm font-medium text-green-600 dark:text-green-400">
                                                        Confirmed
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
