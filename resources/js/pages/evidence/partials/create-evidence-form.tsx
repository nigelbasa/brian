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

const CreateEvidenceForm = () => {
    return (
        <div className="card-elevated space-y-4 rounded-xl border border-border p-6">
            <h3 className="font-semibold text-foreground">Evidence Metadata</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                    <Label>Case Number</Label>
                    <Input
                        placeholder="CASE-2024-XXXX"
                        className="bg-muted/50"
                    />
                </div>
                <div className="space-y-2">
                    <Label>Evidence Type</Label>
                    <Select>
                        <SelectTrigger className="bg-muted/50">
                            <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="document">Document</SelectItem>
                            <SelectItem value="video">Video</SelectItem>
                            <SelectItem value="image">Image</SelectItem>
                            <SelectItem value="disk">Disk Image</SelectItem>
                            <SelectItem value="email">Email</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label>Collection Date</Label>
                    <Input type="date" className="bg-muted/50" />
                </div>
                <div className="space-y-2">
                    <Label>Collected By</Label>
                    <Input placeholder="Officer name" className="bg-muted/50" />
                </div>
                <div className="space-y-2 md:col-span-2">
                    <Label>Description</Label>
                    <Textarea
                        placeholder="Describe the evidence and its relevance to the case..."
                        className="min-h-[100px] bg-muted/50"
                    />
                </div>
            </div>
        </div>
    );
};

export default CreateEvidenceForm;
