'use client';

import * as React from 'react';
import { useForm } from '@inertiajs/react';
import { Blocks, FileUp, X } from 'lucide-react';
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

const UploadEvidence = () => {
    const { data, setData, post, progress, processing, reset } = useForm({
        files: [] as File[],
        case_number: '',
        evidence_type: '',
        collected_at: '',
        collected_by: '',
        description: '',
    });

    const onFileReject = React.useCallback((file: File, message: string) => {
        toast.error(message, {
            description: `"${file.name.length > 20 ? `${file.name.slice(0, 20)}...` : file.name}" was rejected`,
        });
    }, []);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        if (data.files.length === 0) {
            toast.error('Please upload at least one evidence file.');
            return;
        }

        post(route('evidence-vault.store'), {
            forceFormData: true,
            onSuccess: () => {
                toast.success('Evidence uploaded and registered successfully.');
                reset();
            },
        });
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            {/* FILE UPLOAD */}
            <FileUpload
                multiple
                maxFiles={5}
                maxSize={5 * 1024 * 1024 * 1024} // adjust as needed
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
                            Supported formats: PDF, DOC, JPG, PNG, MP4, DD, E01,
                            RAW
                        </p>
                    </div>
                </FileUploadDropzone>

                <FileUploadList>
                    {data.files.map((file, index) => (
                        <FileUploadItem key={index} value={file}>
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
                    ))}
                </FileUploadList>
            </FileUpload>

            {/* METADATA */}
            <div className="card-elevated space-y-4 rounded-xl border border-border p-6">
                <h3 className="font-semibold">Evidence Metadata</h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label>Case Number</Label>
                        <Input
                            value={data.case_number}
                            onChange={(e) =>
                                setData('case_number', e.target.value)
                            }
                            placeholder="CASE-2024-XXXX"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Evidence Type</Label>
                        <Select
                            value={data.evidence_type}
                            onValueChange={(value) =>
                                setData('evidence_type', value)
                            }
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="document">
                                    Document
                                </SelectItem>
                                <SelectItem value="image">Image</SelectItem>
                                <SelectItem value="video">Video</SelectItem>
                                <SelectItem value="disk">Disk Image</SelectItem>
                                <SelectItem value="email">Email</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Collection Date</Label>
                        <Input
                            type="date"
                            value={data.collected_at}
                            onChange={(e) =>
                                setData('collected_at', e.target.value)
                            }
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Collected By</Label>
                        <Input
                            value={data.collected_by}
                            onChange={(e) =>
                                setData('collected_by', e.target.value)
                            }
                            placeholder="Officer name"
                        />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                        <Label>Description</Label>
                        <Textarea
                            value={data.description}
                            onChange={(e) =>
                                setData('description', e.target.value)
                            }
                            placeholder="Describe the evidence and its relevance to the case..."
                            className="min-h-[100px]"
                        />
                    </div>
                </div>
            </div>

            {/* PROGRESS */}
            {progress && (
                <div className="space-y-1">
                    <progress
                        value={progress.percentage}
                        max={100}
                        className="w-full"
                    />
                    <p className="text-xs text-muted-foreground">
                        Uploading… {progress.percentage}%
                    </p>
                </div>
            )}

            {/* ACTIONS */}
            <div className="flex justify-end gap-4">
                <Button type="button" variant="outline" onClick={() => reset()}>
                    Cancel
                </Button>

                <Button
                    type="submit"
                    disabled={processing}
                    className="bg-primary text-primary-foreground"
                >
                    <Blocks className="mr-2 h-4 w-4" />
                    Upload & Register on Blockchain
                </Button>
            </div>
        </form>
    );
};

export default UploadEvidence;
