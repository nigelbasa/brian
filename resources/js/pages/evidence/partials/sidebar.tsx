import {
    Upload,
    FileUp,
    Shield,
    Blocks,
    CheckCircle2,
    AlertCircle,
    File,
    X,
} from 'lucide-react';

const SidebarUploads = () => {
    return (
        <>
            {' '}
            {/* Sidebar Info */}
            <div className="space-y-6">
                {/* Security Notice */}
                <div className="card-elevated rounded-xl border border-border p-5">
                    <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                            <Shield className="h-5 w-5 text-primary" />
                        </div>
                        <h3 className="font-semibold text-foreground">
                            Security
                        </h3>
                    </div>
                    <div className="space-y-3 text-sm">
                        <div className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                            <span className="text-muted-foreground">
                                Files are encrypted using AES-256
                            </span>
                        </div>
                        <div className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                            <span className="text-muted-foreground">
                                SHA-256 hash computed for integrity
                            </span>
                        </div>
                        <div className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                            <span className="text-muted-foreground">
                                Hash recorded on blockchain
                            </span>
                        </div>
                    </div>
                </div>

                {/* Blockchain Info */}
                <div className="card-elevated rounded-xl border border-border p-5">
                    <div className="mb-4 flex items-center gap-3">
                        <div className="blockchain-glow flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                            <Blocks className="h-5 w-5 text-primary" />
                        </div>
                        <h3 className="font-semibold text-foreground">
                            Blockchain
                        </h3>
                    </div>
                    <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">
                                Network
                            </span>
                            <span className="font-mono text-foreground">
                                NDFA Private
                            </span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">
                                Current Block
                            </span>
                            <span className="font-mono text-foreground">
                                #18,234,567
                            </span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">
                                Status
                            </span>
                            <span className="flex items-center gap-1 font-medium text-primary">
                                <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                                Connected
                            </span>
                        </div>
                    </div>
                </div>

                {/* Warning */}
                <div className="border-pending/30 bg-pending/5 rounded-xl border p-4">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="text-pending h-5 w-5 flex-shrink-0" />
                        <div>
                            <p className="text-pending text-sm font-medium">
                                Important Notice
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Once uploaded, evidence cannot be modified or
                                deleted. All actions are permanently recorded on
                                the blockchain.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default SidebarUploads;
