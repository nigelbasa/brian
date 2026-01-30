import { History, User, FileUp, Eye, Lock, Unlock } from "lucide-react";
import { cn } from "@/lib/utils";

const auditEvents = [
  {
    id: 1,
    action: "Evidence Accessed",
    icon: Eye,
    user: "Det. John Smith",
    target: "EVD-2024-0892",
    timestamp: "Today, 2:34 PM",
    color: "text-accent",
  },
  {
    id: 2,
    action: "New Evidence Uploaded",
    icon: FileUp,
    user: "Analyst Mary Jones",
    target: "EVD-2024-0893",
    timestamp: "Today, 1:15 PM",
    color: "text-primary",
  },
  {
    id: 3,
    action: "Access Granted",
    icon: Unlock,
    user: "Admin",
    target: "Legal Team - Case #4521",
    timestamp: "Today, 11:42 AM",
    color: "text-verified",
  },
  {
    id: 4,
    action: "Evidence Locked",
    icon: Lock,
    user: "System",
    target: "EVD-2024-0889",
    timestamp: "Today, 10:30 AM",
    color: "text-pending",
  },
  {
    id: 5,
    action: "User Login",
    icon: User,
    user: "Det. Sarah Williams",
    target: "Session #89234",
    timestamp: "Today, 9:15 AM",
    color: "text-muted-foreground",
  },
];

export function AuditTimeline() {
  return (
    <div className="card-elevated rounded-xl border border-border animate-fade-up">
      <div className="p-5 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-audit/10 flex items-center justify-center">
            <History className="w-5 h-5 text-audit" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Audit Timeline</h3>
            <p className="text-xs text-muted-foreground">Complete activity trail</p>
          </div>
        </div>
        <button className="text-xs font-medium text-primary hover:text-primary/80 transition-colors">
          Export Log →
        </button>
      </div>

      <div className="p-4">
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-4 top-2 bottom-2 w-px bg-border" />

          <div className="space-y-4">
            {auditEvents.map((event) => {
              const Icon = event.icon;

              return (
                <div key={event.id} className="flex items-start gap-4 relative">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center bg-muted border-2 border-background z-10",
                    event.color
                  )}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0 pt-1">
                    <p className="text-sm font-medium text-foreground">{event.action}</p>
                    <p className="text-xs text-muted-foreground">
                      by <span className="text-foreground">{event.user}</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Target: <span className="font-mono">{event.target}</span>
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap pt-1">
                    {event.timestamp}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
