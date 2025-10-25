import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X, ChevronUp, ChevronDown } from "lucide-react";

interface Message {
  id: string;
  content: string;
  role: string;
}

interface ChatSearchBarProps {
  messages: Message[];
  onResultSelect: (messageId: string) => void;
}

export const ChatSearchBar = ({ messages, onResultSelect }: ChatSearchBarProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentResultIndex, setCurrentResultIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    
    const query = searchQuery.toLowerCase();
    return messages.filter(msg => 
      msg.content.toLowerCase().includes(query)
    );
  }, [searchQuery, messages]);

  const handleClear = () => {
    setSearchQuery("");
    setCurrentResultIndex(0);
  };

  const handleNext = () => {
    if (searchResults.length > 0) {
      const nextIndex = (currentResultIndex + 1) % searchResults.length;
      setCurrentResultIndex(nextIndex);
      onResultSelect(searchResults[nextIndex].id);
    }
  };

  const handlePrev = () => {
    if (searchResults.length > 0) {
      const prevIndex = currentResultIndex === 0 ? searchResults.length - 1 : currentResultIndex - 1;
      setCurrentResultIndex(prevIndex);
      onResultSelect(searchResults[prevIndex].id);
    }
  };

  if (!isOpen) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(true)}
      >
        <Search className="w-4 h-4" />
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
      <Search className="w-4 h-4 text-muted-foreground" />
      <Input
        value={searchQuery}
        onChange={(e) => {
          setSearchQuery(e.target.value);
          setCurrentResultIndex(0);
        }}
        placeholder="Search messages..."
        className="flex-1 h-8"
        autoFocus
      />
      {searchResults.length > 0 && (
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {currentResultIndex + 1} of {searchResults.length}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={handlePrev}
            disabled={searchResults.length === 0}
          >
            <ChevronUp className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleNext}
            disabled={searchResults.length === 0}
          >
            <ChevronDown className="w-4 h-4" />
          </Button>
        </div>
      )}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          handleClear();
          setIsOpen(false);
        }}
      >
        <X className="w-4 h-4" />
      </Button>
    </div>
  );
};
