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
import SidebarUploads from './partials/sidebar';
import CreateEvidenceFormUpdate from './partials/create-evidence-form-update';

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
                            {/*  <CreateEvidenceForm /> */}
                            <CreateEvidenceFormUpdate />
                        </div>

                        {/* Sidebar Info */}
                        <SidebarUploads />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
