import { FileBox, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

const recentEvidence = [
  {
    id: "EVD-2024-0892",
    name: "Financial_Records_Q4.pdf",
    type: "Document",
    status: "verified",
    uploadedBy: "John Doe",
    timestamp: "2 hours ago",
    hash: "0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
  },
  {
    id: "EVD-2024-0891",
    name: "CCTV_Footage_Lobby.mp4",
    type: "Video",
    status: "pending",
    uploadedBy: "Jane Smith",
    timestamp: "4 hours ago",
    hash: "0x3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b",
  },
  {
    id: "EVD-2024-0890",
    name: "Email_Correspondence.eml",
    type: "Email",
    status: "verified",
    uploadedBy: "Mike Johnson",
    timestamp: "6 hours ago",
    hash: "0x8c14e45fceea167a5a36dedd4bea2543a347c66df5eb5a71b7df5c37bbc6f9f7",
  },
  {
    id: "EVD-2024-0889",
    name: "Device_Image_iPhone12.dd",
    type: "Disk Image",
    status: "compromised",
    uploadedBy: "Sarah Williams",
    timestamp: "8 hours ago",
    hash: "0x1a2b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890",
  },
];

const statusConfig = {
  verified: {
    icon: CheckCircle2,
    label: "Verified",
    className: "status-verified",
  },
  pending: {
    icon: Clock,
    label: "Pending",
    className: "status-pending",
  },
  compromised: {
    icon: AlertTriangle,
    label: "Compromised",
    className: "status-compromised",
  },
};

export function RecentEvidence() {
  return (
    <div className="card-elevated rounded-xl border border-border animate-fade-up">
      <div className="p-5 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-evidence/10 flex items-center justify-center">
            <FileBox className="w-5 h-5 text-evidence" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Recent Evidence</h3>
            <p className="text-xs text-muted-foreground">Latest uploads and verifications</p>
          </div>
        </div>
        <button className="text-xs font-medium text-primary hover:text-primary/80 transition-colors">
          View All →
        </button>
      </div>

      <div className="divide-y divide-border">
        {recentEvidence.map((evidence) => {
          const status = statusConfig[evidence.status as keyof typeof statusConfig];
          const StatusIcon = status.icon;

          return (
            <div
              key={evidence.id}
              className="p-4 hover:bg-muted/30 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-muted-foreground">
                      {evidence.id}
                    </span>
                    <span className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border",
                      status.className
                    )}>
                      <StatusIcon className="w-3 h-3" />
                      {status.label}
                    </span>
                  </div>
                  <p className="font-medium text-foreground truncate">{evidence.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {evidence.type} • Uploaded by {evidence.uploadedBy}
                  </p>
                  <p className="hash-display mt-2 truncate">{evidence.hash}</p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {evidence.timestamp}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
