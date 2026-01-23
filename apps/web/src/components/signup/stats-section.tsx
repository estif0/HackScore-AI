import { Card } from "@/components/ui/card";

const stats = [
  { label: "Projects Evaluated", value: "50K+" },
  { label: "Average Accuracy", value: "99%" },
  { label: "Evaluation Speed", value: "<30s" },
  { label: "Available 24/7", value: "Always" },
];

export function StatsSection() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map((stat, index) => (
        <Card
          key={index}
          className="p-4 bg-card border-border text-center hover:border-accent/50 transition-all"
        >
          <p className="text-2xl sm:text-3xl font-bold text-accent mb-1">
            {stat.value}
          </p>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {stat.label}
          </p>
        </Card>
      ))}
    </div>
  );
}
