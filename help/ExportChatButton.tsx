import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { exportChatToPDF } from "@/lib/pdfExport";

interface Message {
  id: string;
  role: string;
  content: string;
  created_at: string;
}

interface ExportChatButtonProps {
  messages: Message[];
  chatId: string | null;
  disabled?: boolean;
}

export const ExportChatButton = ({ messages, chatId, disabled }: ExportChatButtonProps) => {
  const { toast } = useToast();

  const handleExport = () => {
    try {
      exportChatToPDF(messages, chatId || 'unknown');
      toast({
        title: "Chat exported",
        description: "Your chat history has been downloaded as PDF.",
      });
    } catch (error) {
      console.error('Error exporting chat:', error);
      toast({
        title: "Export failed",
        description: "Failed to export chat. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleExport}
      disabled={disabled || messages.length === 0}
    >
      <Download className="w-4 h-4 mr-2" />
      Export PDF
    </Button>
  );
};
