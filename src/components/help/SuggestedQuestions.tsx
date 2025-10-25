import { Button } from "@/components/ui/button";
import { List, Mail, Lightbulb, Bell, Users, TrendingUp } from "lucide-react";

interface SuggestedQuestion {
  id: number;
  text: string;
  icon: string;
}

interface SuggestedQuestionsProps {
  onQuestionClick: (text: string) => void;
  suggestions?: SuggestedQuestion[];
}

const defaultSuggestions: SuggestedQuestion[] = [
  { id: 1, text: "List my subscriptions", icon: "List" },
  { id: 2, text: "Connect Gmail", icon: "Mail" },
  { id: 3, text: "Show me savings tips", icon: "Lightbulb" },
  { id: 4, text: "Set up renewal alerts", icon: "Bell" },
  { id: 5, text: "Invite team members", icon: "Users" },
  { id: 6, text: "View spending trends", icon: "TrendingUp" },
];

const iconMap: Record<string, any> = {
  List,
  Mail,
  Lightbulb,
  Bell,
  Users,
  TrendingUp,
};

export const SuggestedQuestions = ({ onQuestionClick, suggestions = defaultSuggestions }: SuggestedQuestionsProps) => {
  return (
    <div className="flex flex-wrap gap-2 p-4 bg-muted/50 rounded-lg">
      <p className="w-full text-xs text-muted-foreground mb-2">Suggested questions:</p>
      {suggestions.slice(0, 4).map((suggestion) => {
        const Icon = iconMap[suggestion.icon];
        return (
          <Button
            key={suggestion.id}
            variant="outline"
            size="sm"
            onClick={() => onQuestionClick(suggestion.text)}
            className="text-xs"
          >
            {Icon && <Icon className="w-3 h-3 mr-1" />}
            {suggestion.text}
          </Button>
        );
      })}
    </div>
  );
};
