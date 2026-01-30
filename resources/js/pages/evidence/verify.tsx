import { Head } from '@inertiajs/react';
import { useState } from 'react';

import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Search,
    Shield,
    CheckCircle2,
    XCircle,
    FileText,
    Blocks,
    Clock,
    User,
    Hash,
    Calendar,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Evidence Verification',
        href: '/evidence-verify',
    },
];

export default function VerifyEvidence() {
    const [searchQuery, setSearchQuery] = useState('');
    const [verificationResult, setVerificationResult] = useState<
        'verified' | 'failed' | null
    >(null);

    const handleVerify = () => {
        // Simulated verification
        setVerificationResult(Math.random() > 0.2 ? 'verified' : 'failed');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="space-y-6">
                    <div className="mx-auto max-w-4xl space-y-6">
                        {/* Header */}
                        <div className="space-y-4 text-center">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-accent/20 bg-accent/10">
                                <Search className="h-10 w-10 text-accent" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-foreground">
                                    Verify Evidence
                                </h1>
                                <p className="mt-2 text-muted-foreground">
                                    Enter an evidence ID or hash to verify its
                                    authenticity on the blockchain
                                </p>
                            </div>
                        </div>

                        {/* Search Box */}
                        <div className="card-elevated rounded-2xl border border-border p-8">
                            <div className="flex gap-4">
                                <div className="relative flex-1">
                                    <Hash className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        placeholder="Enter Evidence ID (EVD-XXXX-XXXX) or SHA-256 Hash"
                                        value={searchQuery}
                                        onChange={(e) =>
                                            setSearchQuery(e.target.value)
                                        }
                                        className="h-14 bg-muted/50 pl-12 font-mono text-lg"
                                    />
                                </div>
                                <Button
                                    onClick={handleVerify}
                                    className="h-14 bg-accent px-8 text-accent-foreground hover:bg-accent/90"
                                >
                                    <Shield className="mr-2 h-5 w-5" />
                                    Verify
                                </Button>
                            </div>
                            <p className="mt-4 text-center text-xs text-muted-foreground">
                                Example: EVD-2024-0892 or
                                0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069
                            </p>
                        </div>

                        {/* Verification Result */}
                        {verificationResult && (
                            <div
                                className={cn(
                                    'animate-scale-in rounded-2xl border p-8',
                                    verificationResult === 'verified'
                                        ? 'border-primary/30 bg-primary/5'
                                        : 'border-destructive/30 bg-destructive/5',
                                )}
                            >
                                <div className="mb-8 flex flex-col items-center text-center">
                                    {verificationResult === 'verified' ? (
                                        <>
                                            <div className="blockchain-glow mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/20">
                                                <CheckCircle2 className="h-10 w-10 text-primary" />
                                            </div>
                                            <h2 className="text-2xl font-bold text-primary">
                                                Evidence Verified
                                            </h2>
                                            <p className="mt-2 text-muted-foreground">
                                                This evidence has been
                                                authenticated on the blockchain
                                            </p>
                                        </>
                                    ) : (
                                        <>
                                            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-destructive/20">
                                                <XCircle className="h-10 w-10 text-destructive" />
                                            </div>
                                            <h2 className="text-2xl font-bold text-destructive">
                                                Verification Failed
                                            </h2>
                                            <p className="mt-2 text-muted-foreground">
                                                This evidence could not be
                                                verified. It may have been
                                                tampered with.
                                            </p>
                                        </>
                                    )}
                                </div>

                                {verificationResult === 'verified' && (
                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                        <div className="space-y-4">
                                            <h3 className="flex items-center gap-2 font-semibold text-foreground">
                                                <FileText className="h-4 w-4 text-primary" />
                                                Evidence Details
                                            </h3>
                                            <div className="space-y-3 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">
                                                        Evidence ID
                                                    </span>
                                                    <span className="font-mono text-foreground">
                                                        EVD-2024-0892
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">
                                                        File Name
                                                    </span>
                                                    <span className="text-foreground">
                                                        Financial_Records_Q4.pdf
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">
                                                        Type
                                                    </span>
                                                    <span className="text-foreground">
                                                        Document
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">
                                                        Size
                                                    </span>
                                                    <span className="text-foreground">
                                                        2.4 MB
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <h3 className="flex items-center gap-2 font-semibold text-foreground">
                                                <Blocks className="h-4 w-4 text-primary" />
                                                Blockchain Record
                                            </h3>
                                            <div className="space-y-3 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">
                                                        Block Number
                                                    </span>
                                                    <span className="font-mono text-foreground">
                                                        #18,234,567
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">
                                                        Transaction ID
                                                    </span>
                                                    <span className="font-mono text-xs text-foreground">
                                                        TX-8923847
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">
                                                        Confirmations
                                                    </span>
                                                    <span className="font-semibold text-primary">
                                                        1,234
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
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <h3 className="flex items-center gap-2 font-semibold text-foreground">
                                                <User className="h-4 w-4 text-primary" />
                                                Chain of Custody
                                            </h3>
                                            <div className="space-y-3 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">
                                                        Uploaded By
                                                    </span>
                                                    <span className="text-foreground">
                                                        John Doe
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">
                                                        Current Holder
                                                    </span>
                                                    <span className="text-foreground">
                                                        Legal Department
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">
                                                        Access Count
                                                    </span>
                                                    <span className="text-foreground">
                                                        12 times
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <h3 className="flex items-center gap-2 font-semibold text-foreground">
                                                <Calendar className="h-4 w-4 text-primary" />
                                                Timeline
                                            </h3>
                                            <div className="space-y-3 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">
                                                        Upload Date
                                                    </span>
                                                    <span className="text-foreground">
                                                        Jan 15, 2024
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">
                                                        Last Verified
                                                    </span>
                                                    <span className="text-foreground">
                                                        2 hours ago
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">
                                                        Last Accessed
                                                    </span>
                                                    <span className="text-foreground">
                                                        Today, 2:34 PM
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="mt-8 border-t border-border pt-6">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-1">
                                            <p className="text-xs text-muted-foreground">
                                                SHA-256 Hash
                                            </p>
                                            <p className="hash-display text-xs">
                                                0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069
                                            </p>
                                        </div>
                                        <Button variant="outline" size="sm">
                                            Download Report
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Recent Verifications */}
                        {!verificationResult && (
                            <div className="card-elevated rounded-xl border border-border p-6">
                                <h3 className="mb-4 font-semibold text-foreground">
                                    Recent Verifications
                                </h3>
                                <div className="space-y-3">
                                    {[
                                        {
                                            id: 'EVD-2024-0892',
                                            status: 'verified',
                                            time: '2 hours ago',
                                        },
                                        {
                                            id: 'EVD-2024-0890',
                                            status: 'verified',
                                            time: '5 hours ago',
                                        },
                                        {
                                            id: 'EVD-2024-0889',
                                            status: 'failed',
                                            time: '1 day ago',
                                        },
                                    ].map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between rounded-lg bg-muted/30 p-3"
                                        >
                                            <div className="flex items-center gap-3">
                                                {item.status === 'verified' ? (
                                                    <CheckCircle2 className="h-5 w-5 text-primary" />
                                                ) : (
                                                    <XCircle className="h-5 w-5 text-destructive" />
                                                )}
                                                <span className="font-mono text-sm text-foreground">
                                                    {item.id}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Clock className="h-4 w-4" />
                                                {item.time}
                                            </div>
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
