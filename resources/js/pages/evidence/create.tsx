import { Head } from '@inertiajs/react';
import { useState } from 'react';

import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

import { Button } from '@/components/ui/button';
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
import { cn } from '@/lib/utils';
import CreateEvidenceForm from './partials/create-evidence-form';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];
const uploadSteps = [
    { id: 1, title: 'File Selection', description: 'Choose evidence files' },
    { id: 2, title: 'Metadata', description: 'Add case information' },
    { id: 3, title: 'Verification', description: 'Hash & validate' },
    { id: 4, title: 'Blockchain', description: 'Record on ledger' },
];

export default function UploadEvidence() {
    const [currentStep, setCurrentStep] = useState(1);
    const [files, setFiles] = useState<File[]>([]);
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFiles = Array.from(e.dataTransfer.files);
        setFiles((prev) => [...prev, ...droppedFiles]);
    };

    const removeFile = (index: number) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center gap-3">
                        <div className="blockchain-glow flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                            <Upload className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">
                                Upload Evidence
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Securely upload and register evidence on the
                                blockchain
                            </p>
                        </div>
                    </div>

                    {/* Progress Steps */}
                    <div className="card-elevated rounded-xl border border-border p-6">
                        <div className="flex items-center justify-between">
                            {uploadSteps.map((step, index) => (
                                <div
                                    key={step.id}
                                    className="flex items-center"
                                >
                                    <div className="flex flex-col items-center">
                                        <div
                                            className={cn(
                                                'flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all',
                                                currentStep > step.id
                                                    ? 'border-primary bg-primary text-primary-foreground'
                                                    : currentStep === step.id
                                                      ? 'border-primary bg-primary/10 text-primary'
                                                      : 'border-border text-muted-foreground',
                                            )}
                                        >
                                            {currentStep > step.id ? (
                                                <CheckCircle2 className="h-5 w-5" />
                                            ) : (
                                                step.id
                                            )}
                                        </div>
                                        <div className="mt-2 text-center">
                                            <p
                                                className={cn(
                                                    'text-sm font-medium',
                                                    currentStep >= step.id
                                                        ? 'text-foreground'
                                                        : 'text-muted-foreground',
                                                )}
                                            >
                                                {step.title}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {step.description}
                                            </p>
                                        </div>
                                    </div>
                                    {index < uploadSteps.length - 1 && (
                                        <div
                                            className={cn(
                                                'mx-4 mt-[-24px] h-0.5 w-24',
                                                currentStep > step.id
                                                    ? 'bg-primary'
                                                    : 'bg-border',
                                            )}
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Upload Area */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            {/* Drop Zone */}
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={cn(
                                    'card-elevated cursor-pointer rounded-xl border-2 border-dashed p-12 text-center transition-all',
                                    isDragging
                                        ? 'border-primary bg-primary/5'
                                        : 'border-border hover:border-primary/50',
                                )}
                            >
                                <div className="flex flex-col items-center">
                                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                                        <FileUp className="h-8 w-8 text-primary" />
                                    </div>
                                    <h3 className="mb-2 text-lg font-semibold text-foreground">
                                        Drop evidence files here
                                    </h3>
                                    <p className="mb-4 text-sm text-muted-foreground">
                                        or click to browse your computer
                                    </p>
                                    <Button
                                        variant="outline"
                                        className="border-primary text-primary hover:bg-primary/10"
                                    >
                                        Select Files
                                    </Button>
                                    <p className="mt-4 text-xs text-muted-foreground">
                                        Supported formats: PDF, DOC, JPG, PNG,
                                        MP4, DD, E01, RAW
                                    </p>
                                </div>
                            </div>

                            {/* Selected Files */}
                            {files.length > 0 && (
                                <div className="card-elevated space-y-3 rounded-xl border border-border p-4">
                                    <h4 className="text-sm font-semibold text-foreground">
                                        Selected Files
                                    </h4>
                                    {files.map((file, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center justify-between rounded-lg bg-muted/30 p-3"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                                                    <File className="h-5 w-5 text-muted-foreground" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-foreground">
                                                        {file.name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {(
                                                            file.size /
                                                            1024 /
                                                            1024
                                                        ).toFixed(2)}{' '}
                                                        MB
                                                    </p>
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() =>
                                                    removeFile(index)
                                                }
                                                className="text-muted-foreground hover:text-destructive"
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Metadata Form */}
                            <CreateEvidenceForm />
                        </div>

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
                                            Once uploaded, evidence cannot be
                                            modified or deleted. All actions are
                                            permanently recorded on the
                                            blockchain.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-4">
                        <Button variant="outline">Cancel</Button>
                        <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                            <Blocks className="mr-2 h-4 w-4" />
                            Upload & Register on Blockchain
                        </Button>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
