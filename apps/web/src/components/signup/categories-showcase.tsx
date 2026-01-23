import { Card } from "@/components/ui/card";
import { Lightbulb, Code, Target, Presentation, Rocket } from "lucide-react";

const categories = [
  {
    icon: Lightbulb,
    name: "Innovation",
    description: "Originality and creativity of your solution",
    color: "from-amber-500 to-orange-500",
    score: 8.5,
  },
  {
    icon: Code,
    name: "Technical",
    description: "Code quality and technical implementation",
    color: "from-blue-500 to-cyan-500",
    score: 7.8,
  },
  {
    icon: Target,
    name: "Impact",
    description: "Real-world applicability and value",
    color: "from-emerald-500 to-teal-500",
    score: 8.2,
  },
  {
    icon: Presentation,
    name: "Clarity",
    description: "Documentation and presentation quality",
    color: "from-pink-500 to-rose-500",
    score: 7.5,
  },
  {
    icon: Rocket,
    name: "Feasibility",
    description: "Scalability and implementation readiness",
    color: "from-indigo-500 to-purple-500",
    score: 8.0,
  },
];

export function CategoriesShowcase() {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-medium text-muted-foreground mb-4">
          How we evaluate your projects
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
        {categories.map((category, index) => (
          <Card
            key={index}
            className="p-4 bg-card border-border hover:border-accent/50 transition-all group cursor-default"
          >
            <div className="flex gap-4">
              <div
                className={`h-12 w-12 rounded-lg bg-gradient-to-br ${category.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}
              >
                <category.icon className="h-6 w-6 text-white" />
              </div>

              <div className="w-full space-y-2 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground text-sm">
                    {category.name}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {category.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm font-bold text-accent">
                    {category.score}/10
                  </span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
