type BadgeVariant = "matching" | "confirmed" | "waiting" | "coming-soon" | "live" | "rep";

const variants: Record<BadgeVariant, string> = {
  matching:     "bg-blue-100 text-blue-700",
  confirmed:    "bg-green-100 text-green-700",
  waiting:      "bg-gray-100 text-gray-500",
  "coming-soon": "bg-orange-50 text-orange-500",
  live:         "bg-orange-50 text-orange-500",
  rep:          "bg-yellow-100 text-yellow-700",
};

interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
}

export function Badge({ variant, children }: BadgeProps) {
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${variants[variant]}`}>
      {children}
    </span>
  );
}
