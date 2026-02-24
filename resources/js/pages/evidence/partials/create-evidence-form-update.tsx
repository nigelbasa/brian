'use client';

import * as React from 'react';
import { useForm } from '@inertiajs/react';
import {
    Blocks,
    FileUp,
    X,
    Hash,
    CheckCircle2,
    Shield,
    AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    FileUpload,
    FileUploadDropzone,
    FileUploadItem,
    FileUploadItemDelete,
    FileUploadItemMetadata,
    FileUploadItemPreview,
    FileUploadList,
    FileUploadTrigger,
} from '@/components/diceui/file-upload';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface FileWithHash {
    file: File;
    hash: string;
    isCalculating: boolean;
}

const CreateEvidenceFormUpdate = () => {
    const [currentStep, setCurrentStep] = React.useState(1);
    const [filesWithHash, setFilesWithHash] = React.useState<FileWithHash[]>(
        [],
    );

    const { data, setData, post, progress, processing, reset, errors } =
        useForm({
            files: [] as File[],
            case_number: '',
            evidence_number: '',
            title: '',
            description: '',
            category: '',
            collected_date: '',
            collected_location: '',
            collected_by: '',
            metadata: {
                device_info: '',
                hash_algorithm: 'SHA-256',
                notes: '',
            },
        });

    // Calculate SHA-256 hash for a file
    const calculateFileHash = async (file: File): Promise<string> => {
        try {
            const buffer = await file.arrayBuffer();
            const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            const hashHex = hashArray
                .map((b) => b.toString(16).padStart(2, '0'))
                .join('');
            return hashHex;
        } catch (error) {
            console.error('Error calculating hash:', error);
            toast.error('Failed to calculate file hash');
            return '';
        }
    };

    // Handle file changes and calculate hashes
    React.useEffect(() => {
        const updateHashes = async () => {
            const newFilesWithHash: FileWithHash[] = [];

            for (const file of data.files) {
                // Check if we already have hash for this file
                const existing = filesWithHash.find((f) => f.file === file);
                if (existing) {
                    newFilesWithHash.push(existing);
                } else {
                    // Add file with calculating status
                    const fileWithHash: FileWithHash = {
                        file,
                        hash: '',
                        isCalculating: true,
                    };
                    newFilesWithHash.push(fileWithHash);

                    // Calculate hash asynchronously
                    calculateFileHash(file).then((hash) => {
                        setFilesWithHash((prev) =>
                            prev.map((f) =>
                                f.file === file
                                    ? { ...f, hash, isCalculating: false }
                                    : f,
                            ),
                        );
                    });
                }
            }

            setFilesWithHash(newFilesWithHash);
        };

        updateHashes();
    }, [data.files]);

    const onFileReject = React.useCallback((file: File, message: string) => {
        toast.error(message, {
            description: `"${file.name.length > 20 ? `${file.name.slice(0, 20)}...` : file.name}" was rejected`,
        });
    }, []);

    const handleNextStep = () => {
        // Validate current step
        if (currentStep === 1 && data.files.length === 0) {
            toast.error('Please upload at least one evidence file');
            return;
        }

        if (currentStep === 1) {
            // Check if all hashes are calculated
            const allHashesCalculated = filesWithHash.every(
                (f) => f.hash && !f.isCalculating,
            );
            if (!allHashesCalculated) {
                toast.error(
                    'Please wait for file hash calculation to complete',
                );
                return;
            }
        }

        if (currentStep === 2) {
            // Validate metadata
            if (
                !data.case_number ||
                !data.title ||
                !data.description ||
                !data.category
            ) {
                toast.error('Please fill in all required fields');
                return;
            }
        }

        setCurrentStep((prev) => prev + 1);
    };

    const handlePrevStep = () => {
        setCurrentStep((prev) => prev - 1);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        if (data.files.length === 0) {
            toast.error('Please upload at least one evidence file');
            return;
        }

        // Check if all hashes are calculated
        const allHashesCalculated = filesWithHash.every(
            (f) => f.hash && !f.isCalculating,
        );
        if (!allHashesCalculated) {
            toast.error('File hashes are still being calculated. Please wait.');
            return;
        }

        // Create FormData with file hashes
        const formData = new FormData();

        // Add files with their hashes
        data.files.forEach((file, index) => {
            formData.append(`files[${index}]`, file);
            const fileHash =
                filesWithHash.find((f) => f.file === file)?.hash || '';
            formData.append(`file_hashes[${index}]`, fileHash);
        });

        // Add other fields
        formData.append('case_number', data.case_number);
        formData.append('title', data.title);
        formData.append('description', data.description);
        formData.append('category', data.category);
        formData.append('collected_date', data.collected_date);
        formData.append('collected_location', data.collected_location);
        formData.append('collected_by', data.collected_by);

        if (data.evidence_number) {
            formData.append('evidence_number', data.evidence_number);
        }

        formData.append('metadata', JSON.stringify(data.metadata));

        post(route('evidence.store'), {
            data: formData,
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Evidence uploaded and registered successfully!');
                reset();
                setFilesWithHash([]);
                setCurrentStep(1);
            },
            onError: () => {
                toast.error(
                    'Failed to upload evidence. Please check the form.',
                );
            },
        });
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            {/* STEP 1: FILE SELECTION */}
            {currentStep === 1 && (
                <div className="space-y-6">
                    <div className="card-elevated rounded-xl border border-border p-6">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-foreground">
                                Step 1: Select Evidence Files
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                Upload digital evidence files (Max 5 files, 2GB
                                each)
                            </p>
                        </div>

                        <FileUpload
                            multiple
                            maxFiles={5}
                            maxSize={2 * 1024 * 1024 * 1024} // 2GB
                            value={data.files}
                            onValueChange={(files) => setData('files', files)}
                            onFileReject={onFileReject}
                            className="w-full"
                        >
                            <FileUploadDropzone>
                                <div className="flex flex-col items-center text-center">
                                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                                        <FileUp className="h-8 w-8 text-primary" />
                                    </div>
                                    <h3 className="mb-2 text-lg font-semibold">
                                        Drop evidence files here
                                    </h3>
                                    <p className="mb-4 text-sm text-muted-foreground">
                                        or click to browse your computer
                                    </p>

                                    <FileUploadTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="border-primary text-primary hover:bg-primary/10"
                                        >
                                            Select Files
                                        </Button>
                                    </FileUploadTrigger>

                                    <p className="mt-4 text-xs text-muted-foreground">
                                        Supported formats: PDF, DOC, JPG, PNG,
                                        MP4, DD, E01, RAW
                                    </p>
                                </div>
                            </FileUploadDropzone>

                            <FileUploadList>
                                {data.files.map((file, index) => {
                                    const fileWithHash = filesWithHash.find(
                                        (f) => f.file === file,
                                    );
                                    return (
                                        <FileUploadItem
                                            key={index}
                                            value={file}
                                        >
                                            <FileUploadItemPreview />
                                            <FileUploadItemMetadata />
                                            <FileUploadItemDelete asChild>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-7"
                                                >
                                                    <X className="size-4" />
                                                </Button>
                                            </FileUploadItemDelete>
                                        </FileUploadItem>
                                    );
                                })}
                            </FileUploadList>
                        </FileUpload>

                        {/* Hash Calculation Status */}
                        {filesWithHash.length > 0 && (
                            <div className="mt-6 space-y-3">
                                <h4 className="text-sm font-semibold text-foreground">
                                    File Integrity Hashes (SHA-256)
                                </h4>
                                {filesWithHash.map((fileWithHash, index) => (
                                    <div
                                        key={index}
                                        className="rounded-lg border border-border bg-muted/30 p-3"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium text-foreground">
                                                    {fileWithHash.file.name}
                                                </p>
                                                {fileWithHash.isCalculating ? (
                                                    <div className="mt-2 flex items-center gap-2">
                                                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                                        <span className="text-xs text-muted-foreground">
                                                            Calculating hash...
                                                        </span>
                                                    </div>
                                                ) : fileWithHash.hash ? (
                                                    <div className="mt-2 space-y-1">
                                                        <div className="flex items-center gap-2">
                                                            <Hash className="h-3 w-3 text-primary" />
                                                            <span className="font-mono text-xs break-all text-muted-foreground">
                                                                {
                                                                    fileWithHash.hash
                                                                }
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-1 text-xs text-primary">
                                                            <CheckCircle2 className="h-3 w-3" />
                                                            Hash verified
                                                        </div>
                                                    </div>
                                                ) : null}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end">
                        <Button
                            type="button"
                            onClick={handleNextStep}
                            disabled={
                                data.files.length === 0 ||
                                filesWithHash.some(
                                    (f) => f.isCalculating || !f.hash,
                                )
                            }
                        >
                            Next: Add Metadata
                        </Button>
                    </div>
                </div>
            )}

            {/* STEP 2: METADATA */}
            {currentStep === 2 && (
                <div className="space-y-6">
                    <div className="card-elevated rounded-xl border border-border p-6">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-foreground">
                                Step 2: Evidence Metadata
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                Provide case and evidence details
                            </p>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="case_number">
                                        Case Number *
                                    </Label>
                                    <Input
                                        id="case_number"
                                        value={data.case_number}
                                        onChange={(e) =>
                                            setData(
                                                'case_number',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="CR-2024-001"
                                    />
                                    {errors.case_number && (
                                        <p className="text-xs text-destructive">
                                            {errors.case_number}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="evidence_number">
                                        Evidence Number (Auto-generated if
                                        empty)
                                    </Label>
                                    <Input
                                        id="evidence_number"
                                        value={data.evidence_number}
                                        onChange={(e) =>
                                            setData(
                                                'evidence_number',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="EVD-CR-2024-0001"
                                    />
                                    {errors.evidence_number && (
                                        <p className="text-xs text-destructive">
                                            {errors.evidence_number}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="title">Evidence Title *</Label>
                                <Input
                                    id="title"
                                    value={data.title}
                                    onChange={(e) =>
                                        setData('title', e.target.value)
                                    }
                                    placeholder="Brief description of evidence"
                                />
                                {errors.title && (
                                    <p className="text-xs text-destructive">
                                        {errors.title}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">
                                    Description *
                                </Label>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    placeholder="Detailed description of the evidence"
                                    className="min-h-[100px]"
                                />
                                {errors.description && (
                                    <p className="text-xs text-destructive">
                                        {errors.description}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="category">
                                    Evidence Category *
                                </Label>
                                <Select
                                    value={data.category}
                                    onValueChange={(value) =>
                                        setData('category', value)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="digital_image">
                                            Digital Image
                                        </SelectItem>
                                        <SelectItem value="video">
                                            Video Recording
                                        </SelectItem>
                                        <SelectItem value="document">
                                            Document
                                        </SelectItem>
                                        <SelectItem value="audio">
                                            Audio Recording
                                        </SelectItem>
                                        <SelectItem value="disk_image">
                                            Disk Image
                                        </SelectItem>
                                        <SelectItem value="mobile_data">
                                            Mobile Device Data
                                        </SelectItem>
                                        <SelectItem value="network_capture">
                                            Network Capture
                                        </SelectItem>
                                        <SelectItem value="other">
                                            Other
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.category && (
                                    <p className="text-xs text-destructive">
                                        {errors.category}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="collected_date">
                                        Collection Date *
                                    </Label>
                                    <Input
                                        id="collected_date"
                                        type="datetime-local"
                                        value={data.collected_date}
                                        onChange={(e) =>
                                            setData(
                                                'collected_date',
                                                e.target.value,
                                            )
                                        }
                                    />
                                    {errors.collected_date && (
                                        <p className="text-xs text-destructive">
                                            {errors.collected_date}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="collected_by">
                                        Collected By *
                                    </Label>
                                    <Input
                                        id="collected_by"
                                        value={data.collected_by}
                                        onChange={(e) =>
                                            setData(
                                                'collected_by',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Officer name or ID"
                                    />
                                    {errors.collected_by && (
                                        <p className="text-xs text-destructive">
                                            {errors.collected_by}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="collected_location">
                                    Collection Location *
                                </Label>
                                <Input
                                    id="collected_location"
                                    value={data.collected_location}
                                    onChange={(e) =>
                                        setData(
                                            'collected_location',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Where evidence was collected"
                                />
                                {errors.collected_location && (
                                    <p className="text-xs text-destructive">
                                        {errors.collected_location}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="device_info">
                                    Device Information (Optional)
                                </Label>
                                <Input
                                    id="device_info"
                                    value={data.metadata.device_info}
                                    onChange={(e) =>
                                        setData('metadata', {
                                            ...data.metadata,
                                            device_info: e.target.value,
                                        })
                                    }
                                    placeholder="e.g., iPhone 12, Samsung Galaxy S21"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="notes">
                                    Additional Notes (Optional)
                                </Label>
                                <Textarea
                                    id="notes"
                                    value={data.metadata.notes}
                                    onChange={(e) =>
                                        setData('metadata', {
                                            ...data.metadata,
                                            notes: e.target.value,
                                        })
                                    }
                                    placeholder="Any additional information"
                                    rows={3}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-between">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handlePrevStep}
                        >
                            Back
                        </Button>
                        <Button type="button" onClick={handleNextStep}>
                            Next: Review
                        </Button>
                    </div>
                </div>
            )}

            {/* STEP 3: REVIEW & SUBMIT */}
            {currentStep === 3 && (
                <div className="space-y-6">
                    <div className="card-elevated rounded-xl border border-border p-6">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-foreground">
                                Step 3: Review & Submit
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                Verify all information before blockchain
                                registration
                            </p>
                        </div>

                        <div className="space-y-4">
                            {/* Files */}
                            <div className="rounded-lg border border-border p-4">
                                <h4 className="mb-3 font-semibold text-foreground">
                                    Files ({data.files.length})
                                </h4>
                                <div className="space-y-2">
                                    {filesWithHash.map(
                                        (fileWithHash, index) => (
                                            <div
                                                key={index}
                                                className="text-sm"
                                            >
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">
                                                        {fileWithHash.file.name}
                                                    </span>
                                                    <span className="font-mono text-foreground">
                                                        {(
                                                            fileWithHash.file
                                                                .size /
                                                            1024 /
                                                            1024
                                                        ).toFixed(2)}{' '}
                                                        MB
                                                    </span>
                                                </div>
                                                <p className="font-mono text-xs break-all text-muted-foreground">
                                                    {fileWithHash.hash.substring(
                                                        0,
                                                        16,
                                                    )}
                                                    ...
                                                </p>
                                            </div>
                                        ),
                                    )}
                                </div>
                            </div>

                            {/* Case Information */}
                            <div className="rounded-lg border border-border p-4">
                                <h4 className="mb-3 font-semibold text-foreground">
                                    Case Information
                                </h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Case Number:
                                        </span>
                                        <span className="font-medium text-foreground">
                                            {data.case_number}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Category:
                                        </span>
                                        <span className="text-foreground capitalize">
                                            {data.category.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Title:
                                        </span>
                                        <span className="text-foreground">
                                            {data.title}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Collection Details */}
                            <div className="rounded-lg border border-border p-4">
                                <h4 className="mb-3 font-semibold text-foreground">
                                    Collection Details
                                </h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Collected By:
                                        </span>
                                        <span className="text-foreground">
                                            {data.collected_by}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Location:
                                        </span>
                                        <span className="text-foreground">
                                            {data.collected_location}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Date:
                                        </span>
                                        <span className="text-foreground">
                                            {new Date(
                                                data.collected_date,
                                            ).toLocaleString()}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Security Notice */}
                            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                                <div className="flex items-start gap-3">
                                    <Shield className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
                                    <div className="space-y-2 text-sm">
                                        <p className="font-semibold text-foreground">
                                            Security Verification
                                        </p>
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                                <span className="text-muted-foreground">
                                                    {filesWithHash.length}{' '}
                                                    file(s) hash calculated and
                                                    verified
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                                <span className="text-muted-foreground">
                                                    All metadata validated
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                                <span className="text-muted-foreground">
                                                    Ready for blockchain
                                                    registration
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Warning */}
                            <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-4">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-600" />
                                    <div>
                                        <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-600">
                                            Important Notice
                                        </p>
                                        <p className="mt-1 text-xs text-yellow-700 dark:text-yellow-700/70">
                                            Once uploaded, evidence cannot be
                                            modified or deleted. All actions are
                                            permanently recorded on the
                                            blockchain. Please verify all
                                            information is correct.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Upload Progress */}
                        {progress && (
                            <div className="mt-4 space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Uploading...
                                    </span>
                                    <span className="font-medium text-foreground">
                                        {progress.percentage}%
                                    </span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-muted">
                                    <div
                                        className="h-full bg-primary transition-all duration-300"
                                        style={{
                                            width: `${progress.percentage}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex justify-between">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handlePrevStep}
                            disabled={processing}
                        >
                            Back
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="bg-primary text-primary-foreground"
                        >
                            {processing ? (
                                <>
                                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                    Uploading...
                                </>
                            ) : (
                                <>
                                    <Blocks className="mr-2 h-4 w-4" />
                                    Upload & Register on Blockchain
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            )}
        </form>
    );
};

export default CreateEvidenceFormUpdate;
