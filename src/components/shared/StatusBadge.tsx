import { Badge } from "@/components/ui/badge";

const STATUS_MAP: Record<
  string,
  { label: string; variant: "cyan" | "orange" | "green" | "muted" | "danger" | "default" }
> = {
  confirmed: { label: "Confirmed", variant: "cyan" },
  active: { label: "Active", variant: "green" },
  approved: { label: "Approved", variant: "green" },
  completed: { label: "Completed", variant: "green" },
  delivered: { label: "Delivered", variant: "green" },
  settled: { label: "Settled", variant: "green" },
  paid: { label: "Paid", variant: "green" },
  in_progress: { label: "In Progress", variant: "orange" },
  packed: { label: "Packed", variant: "orange" },
  out_for_delivery: { label: "Out for Delivery", variant: "cyan" },
  placed: { label: "Placed", variant: "cyan" },
  pending: { label: "Pending", variant: "orange" },
  submitted: { label: "Pending Review", variant: "orange" },
  pending_approval: { label: "Pending Admin Approval", variant: "orange" },
  correction_requested: { label: "Correction Requested", variant: "danger" },
  rescheduled: { label: "Rescheduled", variant: "cyan" },
  cancelled: { label: "Cancelled", variant: "muted" },
  suspended: { label: "Suspended", variant: "danger" },
  rejected: { label: "Rejected", variant: "danger" },
  flagged: { label: "Flagged", variant: "danger" },
  refunded: { label: "Refunded", variant: "muted" },
  draft: { label: "Draft", variant: "muted" },
};

export function StatusBadge({ status }: { status: string }) {
  const entry = STATUS_MAP[status] || {
    label: status.replace(/_/g, " "),
    variant: "muted" as const,
  };
  return <Badge variant={entry.variant}>{entry.label}</Badge>;
}

