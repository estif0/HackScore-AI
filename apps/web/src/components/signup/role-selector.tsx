import { Card } from "@/components/ui/card";
import { Users, Briefcase, Award } from "lucide-react";

interface RoleSelectorProps {
  selectedRole: string | null;
  onRoleSelect: (roleId: string) => void;
}

const roles = [
  {
    id: "hacker",
    label: "Hackathon Participant",
    description: "Submit and evaluate your projects",
    icon: Users,
  },
  {
    id: "organizer",
    label: "Event Organizer",
    description: "Manage and judge hackathons",
    icon: Briefcase,
  },
  {
    id: "mentor",
    label: "Mentor / Judge",
    description: "Provide feedback and guidance",
    icon: Award,
  },
];

export function RoleSelector({ selectedRole, onRoleSelect }: RoleSelectorProps) {
  return (
    <div className="space-y-4 mb-8">
      <div>
        <p className="text-sm font-medium text-muted-foreground mb-4">
          What best describes your role?
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-1 gap-3">
        {roles.map((role) => (
          <button
            key={role.id}
            onClick={() => onRoleSelect(role.id)}
            className={`relative p-4 rounded-lg border-2 transition-all ${
              selectedRole === role.id
                ? "border-emerald-500 bg-emerald-500/5"
                : "border-border bg-card hover:bg-secondary/50"
            }`}
          >
            <div className="space-y-2 text-left">
              <div className="flex items-center gap-2">
                <role.icon
                  className={`h-5 w-5 ${
                    selectedRole === role.id
                      ? "text-emerald-500"
                      : "text-muted-foreground"
                  }`}
                />
                <span
                  className={`font-medium ${
                    selectedRole === role.id
                      ? "text-foreground"
                      : "text-foreground"
                  }`}
                >
                  {role.label}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{role.description}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
