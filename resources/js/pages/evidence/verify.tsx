import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Shield,
    CheckCircle2,
    XCircle,
    FileText,
    Blocks,
    Clock,
    User,
    Hash,
    Calendar,
    Loader2,
    Copy,
    Search,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { BreadcrumbItem } from '@/types';

// ── Types ─────────────────────────────────────────────────────────────────────

interface FileRecord {
    original_name: string;
    mime_type: string;
    size: number;
    sha256_hash: string;
}

interface EvidenceResult {
    id: number;
    evidence_number: string;
    case_number: string;
    title: string;
    category_label: string;
    collected_date: string;
    collected_location: string;
    collected_by: string;
    files: FileRecord[];
    primary_hash: string | null;
    is_on_chain: boolean;
    status: string;
    blockchain_tx_hash: string | null;
    blockchain_registered_at: string | null;
    uploader?: { id: number; name: string };
    created_at: string;
}

interface Receipt {
    block_number: number;
    block_hash: string;
    gas_used: number;
    status: 'success' | 'failed';
}

interface VerifyResult {
    found: boolean;
    verified: boolean;
    receipt?: Receipt | null;
    evidence?: EvidenceResult;
}

interface Props {
    query: string;
    result: VerifyResult | null;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const formatBytes = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
};

const formatDate = (d: string) => new Date(d).toLocaleString();

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Evidence Vault', href: '/evidence-vault' },
    { title: 'Verify Evidence', href: '/evidence-verify' },
];

// ── Component ─────────────────────────────────────────────────────────────────

export default function VerifyEvidence({ query: initialQuery, result }: Props) {
    const [query, setQuery] = useState(initialQuery ?? '');
    const [loading, setLoading] = useState(false);

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast.success(`${label} copied to clipboard`);
    };

    const handleVerify = () => {
        if (!query.trim()) return;
        setLoading(true);
        router.get(
            '/evidence-verify',
            { query: query.trim() },
            {
                preserveState: true,
                preserveScroll: true,
                only: ['result', 'query'],
                onFinish: () => setLoading(false),
            },
        );
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleVerify();
    };

    const ev = result?.evidence;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Verify Evidence" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="space-y-6">
                    <div className="mx-auto max-w-4xl space-y-6">
                        {/* ── Header ── */}
                        <div className="space-y-4 text-center">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10">
                                <Shield className="h-10 w-10 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-foreground">
                                    Verify Evidence
                                </h1>
                                <p className="mt-2 text-muted-foreground">
                                    Enter an evidence ID or SHA-256 hash to
                                    verify its authenticity on the blockchain
                                </p>
                            </div>
                        </div>

                        {/* ── Search Box ── */}
                        <div className="card-elevated rounded-2xl border border-border p-8">
                            <div className="flex gap-4">
                                <div className="relative flex-1">
                                    <Hash className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        placeholder="Enter Evidence ID (EVD-XXXX-XXXX) or SHA-256 hash"
                                        value={query}
                                        onChange={(e) =>
                                            setQuery(e.target.value)
                                        }
                                        onKeyDown={handleKeyDown}
                                        className="h-14 bg-muted/50 pl-12 font-mono text-base"
                                        disabled={loading}
                                    />
                                </div>
                                <Button
                                    onClick={handleVerify}
                                    disabled={loading || !query.trim()}
                                    className="h-14 px-8"
                                >
                                    {loading ? (
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    ) : (
                                        <Shield className="mr-2 h-5 w-5" />
                                    )}
                                    {loading ? 'Verifying...' : 'Verify'}
                                </Button>
                            </div>
                            <p className="mt-4 text-center text-xs text-muted-foreground">
                                Example: EVD-CR-001-0001 or a 64-character
                                SHA-256 hex hash
                            </p>
                        </div>

                        {/* ── Result ── */}
                        {result && (
                            <div
                                className={cn(
                                    'rounded-2xl border p-8',
                                    !result.found
                                        ? 'border-muted bg-muted/10'
                                        : result.verified
                                          ? 'border-green-500/30 bg-green-500/5'
                                          : 'border-red-500/30 bg-red-500/5',
                                )}
                            >
                                {/* Status header */}
                                <div className="mb-8 flex flex-col items-center text-center">
                                    {!result.found ? (
                                        <>
                                            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                                                <Search className="h-10 w-10 text-muted-foreground" />
                                            </div>
                                            <h2 className="text-2xl font-bold text-foreground">
                                                Not Found
                                            </h2>
                                            <p className="mt-2 text-muted-foreground">
                                                No evidence record matches the
                                                given ID or hash.
                                            </p>
                                        </>
                                    ) : result.verified ? (
                                        <>
                                            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-500/20">
                                                <CheckCircle2 className="h-10 w-10 text-green-600" />
                                            </div>
                                            <h2 className="text-2xl font-bold text-green-700 dark:text-green-400">
                                                Evidence Verified
                                            </h2>
                                            <p className="mt-2 text-muted-foreground">
                                                This evidence has been
                                                authenticated on the blockchain
                                            </p>
                                        </>
                                    ) : (
                                        <>
                                            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-red-500/20">
                                                <XCircle className="h-10 w-10 text-red-600" />
                                            </div>
                                            <h2 className="text-2xl font-bold text-red-700 dark:text-red-400">
                                                Verification Failed
                                            </h2>
                                            <p className="mt-2 text-muted-foreground">
                                                Record found in database but not
                                                confirmed on the blockchain.
                                            </p>
                                        </>
                                    )}
                                </div>

                                {/* Details — shown when record is found */}
                                {result.found && ev && (
                                    <>
                                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                            {/* Evidence Details */}
                                            <div className="space-y-4">
                                                <h3 className="flex items-center gap-2 font-semibold text-foreground">
                                                    <FileText className="h-4 w-4 text-primary" />
                                                    Evidence Details
                                                </h3>
                                                <div className="space-y-3 text-sm">
                                                    {[
                                                        {
                                                            label: 'Evidence ID',
                                                            value: ev.evidence_number,
                                                        },
                                                        {
                                                            label: 'Case Number',
                                                            value: ev.case_number,
                                                        },
                                                        {
                                                            label: 'Title',
                                                            value: ev.title,
                                                        },
                                                        {
                                                            label: 'Category',
                                                            value: ev.category_label,
                                                        },
                                                        {
                                                            label: 'Files',
                                                            value: `${ev.files.length} file${ev.files.length !== 1 ? 's' : ''}`,
                                                        },
                                                        {
                                                            label: 'Total Size',
                                                            value: formatBytes(
                                                                ev.files.reduce(
                                                                    (a, f) =>
                                                                        a +
                                                                        f.size,
                                                                    0,
                                                                ),
                                                            ),
                                                        },
                                                    ].map(
                                                        ({ label, value }) => (
                                                            <div
                                                                key={label}
                                                                className="flex justify-between"
                                                            >
                                                                <span className="text-muted-foreground">
                                                                    {label}
                                                                </span>
                                                                <span className="font-medium text-foreground">
                                                                    {value}
                                                                </span>
                                                            </div>
                                                        ),
                                                    )}
                                                </div>
                                            </div>

                                            {/* Blockchain Record */}
                                            <div className="space-y-4">
                                                <h3 className="flex items-center gap-2 font-semibold text-foreground">
                                                    <Blocks className="h-4 w-4 text-primary" />
                                                    Blockchain Record
                                                </h3>
                                                <div className="space-y-3 text-sm">
                                                    <div className="flex justify-between">
                                                        <span className="text-muted-foreground">
                                                            Status
                                                        </span>
                                                        <span
                                                            className={cn(
                                                                'font-semibold',
                                                                result.verified
                                                                    ? 'text-green-600 dark:text-green-400'
                                                                    : 'text-red-600 dark:text-red-400',
                                                            )}
                                                        >
                                                            {result.verified
                                                                ? 'On-Chain ✓'
                                                                : 'Not Confirmed'}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-muted-foreground">
                                                            Network
                                                        </span>
                                                        <span className="text-foreground">
                                                            NDFA Private Chain
                                                        </span>
                                                    </div>
                                                    {result.receipt && (
                                                        <>
                                                            <div className="flex justify-between">
                                                                <span className="text-muted-foreground">
                                                                    Block Number
                                                                </span>
                                                                <span className="font-mono text-foreground">
                                                                    #
                                                                    {result.receipt.block_number.toLocaleString()}
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between">
                                                                <span className="text-muted-foreground">
                                                                    Gas Used
                                                                </span>
                                                                <span className="font-mono text-foreground">
                                                                    {result.receipt.gas_used.toLocaleString()}
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between">
                                                                <span className="text-muted-foreground">
                                                                    Tx Status
                                                                </span>
                                                                <span className="font-semibold text-green-600 capitalize dark:text-green-400">
                                                                    {
                                                                        result
                                                                            .receipt
                                                                            .status
                                                                    }
                                                                </span>
                                                            </div>
                                                        </>
                                                    )}
                                                    {ev.blockchain_registered_at && (
                                                        <div className="flex justify-between">
                                                            <span className="text-muted-foreground">
                                                                Registered
                                                            </span>
                                                            <span className="text-foreground">
                                                                {formatDate(
                                                                    ev.blockchain_registered_at,
                                                                )}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Chain of Custody */}
                                            <div className="space-y-4">
                                                <h3 className="flex items-center gap-2 font-semibold text-foreground">
                                                    <User className="h-4 w-4 text-primary" />
                                                    Chain of Custody
                                                </h3>
                                                <div className="space-y-3 text-sm">
                                                    <div className="flex justify-between">
                                                        <span className="text-muted-foreground">
                                                            Collected By
                                                        </span>
                                                        <span className="text-foreground">
                                                            {ev.collected_by}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-muted-foreground">
                                                            Uploaded By
                                                        </span>
                                                        <span className="text-foreground">
                                                            {ev.uploader
                                                                ?.name ??
                                                                `User #${ev.id}`}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-muted-foreground">
                                                            Location
                                                        </span>
                                                        <span className="text-foreground">
                                                            {
                                                                ev.collected_location
                                                            }
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Timeline */}
                                            <div className="space-y-4">
                                                <h3 className="flex items-center gap-2 font-semibold text-foreground">
                                                    <Calendar className="h-4 w-4 text-primary" />
                                                    Timeline
                                                </h3>
                                                <div className="space-y-3 text-sm">
                                                    <div className="flex justify-between">
                                                        <span className="text-muted-foreground">
                                                            Collected On
                                                        </span>
                                                        <span className="text-foreground">
                                                            {formatDate(
                                                                ev.collected_date,
                                                            )}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-muted-foreground">
                                                            Uploaded At
                                                        </span>
                                                        <span className="text-foreground">
                                                            {formatDate(
                                                                ev.created_at,
                                                            )}
                                                        </span>
                                                    </div>
                                                    {ev.blockchain_registered_at && (
                                                        <div className="flex justify-between">
                                                            <span className="text-muted-foreground">
                                                                On-Chain Since
                                                            </span>
                                                            <span className="text-foreground">
                                                                {formatDate(
                                                                    ev.blockchain_registered_at,
                                                                )}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* File hashes */}
                                        {ev.files.length > 0 && (
                                            <div className="mt-6 space-y-3">
                                                <h3 className="flex items-center gap-2 font-semibold text-foreground">
                                                    <Hash className="h-4 w-4 text-primary" />
                                                    File Hashes
                                                </h3>
                                                {ev.files.map((file, i) => (
                                                    <div
                                                        key={i}
                                                        className="rounded-lg border border-border/50 bg-muted/30 p-3"
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <p className="text-sm font-medium text-foreground">
                                                                {
                                                                    file.original_name
                                                                }
                                                            </p>
                                                            <span className="text-xs text-muted-foreground">
                                                                {formatBytes(
                                                                    file.size,
                                                                )}
                                                            </span>
                                                        </div>
                                                        <div className="mt-2 flex items-center gap-2">
                                                            <code className="flex-1 font-mono text-[10px] break-all text-muted-foreground">
                                                                {
                                                                    file.sha256_hash
                                                                }
                                                            </code>
                                                            <button
                                                                onClick={() =>
                                                                    copyToClipboard(
                                                                        file.sha256_hash,
                                                                        'Hash',
                                                                    )
                                                                }
                                                                className="flex-shrink-0 text-muted-foreground hover:text-foreground"
                                                            >
                                                                <Copy className="h-3 w-3" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Tx hash footer */}
                                        {ev.blockchain_tx_hash && (
                                            <div className="mt-6 border-t border-border pt-6">
                                                <p className="mb-1 text-xs text-muted-foreground">
                                                    Transaction Hash
                                                </p>
                                                <div className="flex items-center gap-2">
                                                    <code className="flex-1 font-mono text-xs break-all text-foreground">
                                                        {ev.blockchain_tx_hash}
                                                    </code>
                                                    <button
                                                        onClick={() =>
                                                            copyToClipboard(
                                                                ev.blockchain_tx_hash!,
                                                                'Transaction hash',
                                                            )
                                                        }
                                                        className="flex-shrink-0 text-muted-foreground hover:text-foreground"
                                                    >
                                                        <Copy className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        )}

                        {/* ── How to verify guide (shown before any search) ── */}
                        {!result && !loading && (
                            <div className="card-elevated rounded-xl border border-border p-6">
                                <h3 className="mb-4 font-semibold text-foreground">
                                    How to verify
                                </h3>
                                <div className="space-y-3 text-sm text-muted-foreground">
                                    {[
                                        {
                                            step: 1,
                                            text: (
                                                <>
                                                    Enter the{' '}
                                                    <strong className="text-foreground">
                                                        Evidence ID
                                                    </strong>{' '}
                                                    (e.g. EVD-CR-001-0001) to
                                                    look up a specific record.
                                                </>
                                            ),
                                        },
                                        {
                                            step: 2,
                                            text: (
                                                <>
                                                    Or enter a{' '}
                                                    <strong className="text-foreground">
                                                        SHA-256 hash
                                                    </strong>{' '}
                                                    (64 hex characters) to find
                                                    evidence by file hash.
                                                </>
                                            ),
                                        },
                                        {
                                            step: 3,
                                            text: (
                                                <>
                                                    The system queries both the{' '}
                                                    <strong className="text-foreground">
                                                        database
                                                    </strong>{' '}
                                                    and the{' '}
                                                    <strong className="text-foreground">
                                                        blockchain
                                                    </strong>{' '}
                                                    to confirm integrity.
                                                </>
                                            ),
                                        },
                                    ].map(({ step, text }) => (
                                        <div
                                            key={step}
                                            className="flex items-start gap-3"
                                        >
                                            <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                                {step}
                                            </span>
                                            <p>{text}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
