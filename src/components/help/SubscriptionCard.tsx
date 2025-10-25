import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Edit, XCircle } from "lucide-react";
import { format } from "date-fns";

interface Subscription {
  id: string;
  name: string;
  cost: number;
  renewal_date: string;
  category: string;
  currency?: string;
}

interface SubscriptionCardProps {
  subscription: Subscription;
  onView?: (id: string) => void;
  onEdit?: (id: string) => void;
  onCancel?: (id: string) => void;
}

export const SubscriptionCard = ({ subscription, onView, onEdit, onCancel }: SubscriptionCardProps) => {
  const categoryColors: Record<string, string> = {
    entertainment: "bg-purple-500/20 text-purple-700 dark:text-purple-300",
    productivity: "bg-blue-500/20 text-blue-700 dark:text-blue-300",
    utilities: "bg-green-500/20 text-green-700 dark:text-green-300",
    communication: "bg-orange-500/20 text-orange-700 dark:text-orange-300",
    other: "bg-gray-500/20 text-gray-700 dark:text-gray-300",
  };

  return (
    <Card className="w-full">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="font-semibold text-base">{subscription.name}</h3>
            <p className="text-2xl font-bold text-primary mt-1">
              {subscription.currency || '$'}{subscription.cost.toFixed(2)}
              <span className="text-sm font-normal text-muted-foreground">/month</span>
            </p>
          </div>
          <Badge className={categoryColors[subscription.category.toLowerCase()] || categoryColors.other}>
            {subscription.category}
          </Badge>
        </div>
        
        <p className="text-sm text-muted-foreground mb-4">
          Renews on {format(new Date(subscription.renewal_date), 'MMM d, yyyy')}
        </p>

        <div className="flex gap-2">
          {onView && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onView(subscription.id)}
              className="flex-1"
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              View
            </Button>
          )}
          {onEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(subscription.id)}
              className="flex-1"
            >
              <Edit className="w-3 h-3 mr-1" />
              Edit
            </Button>
          )}
          {onCancel && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onCancel(subscription.id)}
              className="flex-1"
            >
              <XCircle className="w-3 h-3 mr-1" />
              Cancel
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
