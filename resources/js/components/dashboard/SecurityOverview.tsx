import { Shield, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const securityMetrics = [
  {
    label: "Evidence Integrity",
    value: 98.7,
    status: "excellent",
  },
  {
    label: "Access Compliance",
    value: 100,
    status: "excellent",
  },
  {
    label: "Blockchain Sync",
    value: 99.9,
    status: "excellent",
  },
  {
    label: "Pending Reviews",
    value: 3,
    status: "warning",
    isCount: true,
  },
];

const statusConfig = {
  excellent: { color: "bg-primary", icon: CheckCircle2 },
  warning: { color: "bg-pending", icon: AlertTriangle },
  critical: { color: "bg-compromised", icon: XCircle },
};

export function SecurityOverview() {
  return (
    <div className="card-elevated rounded-xl border border-border animate-fade-up">
      <div className="p-5 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Security Overview</h3>
            <p className="text-xs text-muted-foreground">System health & compliance</p>
          </div>
        </div>
        <span className="px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded-lg border border-primary/20">
          All Systems Nominal
        </span>
      </div>

      <div className="p-5 space-y-4">
        {securityMetrics.map((metric) => {
          const config = statusConfig[metric.status as keyof typeof statusConfig];

          return (
            <div key={metric.label} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{metric.label}</span>
                <span className={cn(
                  "text-sm font-semibold",
                  metric.status === "excellent" && "text-primary",
                  metric.status === "warning" && "text-pending",
                  metric.status === "critical" && "text-compromised"
                )}>
                  {metric.isCount ? metric.value : `${metric.value}%`}
                </span>
              </div>
              {!metric.isCount && (
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={cn("h-full rounded-full transition-all duration-500", config.color)}
                    style={{ width: `${metric.value}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
