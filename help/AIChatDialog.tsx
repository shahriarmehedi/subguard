import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Loader2, Trash2, Mail } from "lucide-react";
import { MessageBubble } from "./MessageBubble";
import { useAIChatbot } from "@/hooks/useAIChatbot";
import { ContactEmailDialog } from "./ContactEmailDialog";
import { trackChatEvent } from "@/lib/monitoring";
import { VoiceInputButton } from "./VoiceInputButton";
import { SuggestedQuestions } from "./SuggestedQuestions";
import { ChatSearchBar } from "./ChatSearchBar";
import { ExportChatButton } from "./ExportChatButton";
import { getTranslation } from "@/lib/i18n";

interface AIChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AIChatDialog = ({ open, onOpenChange }: AIChatDialogProps) => {
  const [input, setInput] = useState("");
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedSearchResult, setSelectedSearchResult] = useState<string | null>(null);
  
  const { 
    messages, 
    isLoading, 
    isTyping, 
    sendMessage, 
    clearChat,
    submitFeedback,
    chatId,
    language
  } = useAIChatbot();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input;
    if (!textToSend.trim() || isLoading) return;
    
    setInput("");
    await sendMessage(textToSend);
  };

  const handleVoiceTranscript = (transcript: string) => {
    setInput(transcript);
  };

  const handleSuggestedQuestion = (question: string) => {
    handleSend(question);
  };

  const handleSearchResultSelect = (messageId: string) => {
    setSelectedSearchResult(messageId);
    // Scroll to selected message
    const element = document.getElementById(`message-${messageId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = async () => {
    await clearChat();
  };

  const handleEscalate = () => {
    trackChatEvent('escalated_to_email', { 
      chatId,
      messageCount: messages.length 
    });
    onOpenChange(false);
    setContactDialogOpen(true);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl h-[600px] flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-4 border-b space-y-2">
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <span className="text-2xl">🤖</span>
                AI Support Chat
              </DialogTitle>
              <ChatSearchBar 
                messages={messages} 
                onResultSelect={handleSearchResultSelect}
              />
            </div>
            <DialogDescription>
              Ask me anything about SubGuard! I can help you with subscriptions, features, and more.
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="flex-1 px-6 py-4" ref={scrollRef}>
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                <div className="text-4xl mb-4">💬</div>
                <p className="text-lg font-medium mb-2">{getTranslation('startConversation', language)}</p>
                <p className="text-sm">{getTranslation('startConversationDesc', language)}</p>
                <div className="mt-6 w-full max-w-md">
                  <SuggestedQuestions onQuestionClick={handleSuggestedQuestion} />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => (
                  <div key={message.id} id={`message-${message.id}`}>
                    <MessageBubble
                      messageId={message.id}
                      role={message.role}
                      content={message.content}
                      messageType={message.message_type}
                      metadata={message.metadata}
                      onFeedback={submitFeedback}
                    />
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex justify-start mb-4">
                    <div className="bg-muted rounded-lg px-4 py-3 flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm text-muted-foreground">{getTranslation('aiTyping', language)}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>

          <div className="px-6 py-4 border-t space-y-3">
            <div className="flex gap-2">
              <VoiceInputButton 
                onTranscript={handleVoiceTranscript}
                disabled={isLoading}
              />
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={getTranslation('askAnything', language)}
                disabled={isLoading}
                className="flex-1"
              />
              <Button 
                onClick={() => handleSend()} 
                disabled={!input.trim() || isLoading}
                size="icon"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>

            <DialogFooter className="flex-row justify-between sm:justify-between gap-2">
              <div className="flex gap-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handleClearChat}
                  disabled={messages.length === 0}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  {getTranslation('clearChat', language)}
                </Button>
                <ExportChatButton 
                  messages={messages}
                  chatId={chatId}
                  disabled={isLoading}
                />
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleEscalate}
              >
                <Mail className="w-4 h-4 mr-2" />
                {getTranslation('sendEmail', language)}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <ContactEmailDialog 
        open={contactDialogOpen} 
        onOpenChange={setContactDialogOpen} 
      />
    </>
  );
};
