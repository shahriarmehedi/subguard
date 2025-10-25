import { useEffect } from 'react';
import { Search, Command } from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Badge } from '@/components/ui/badge';
import { useSearchContext } from '@/contexts/SearchContext';
import { useGlobalSearch } from '@/hooks/useGlobalSearch';
import { LoadingSpinner } from '@/components/ui/loading-skeleton';

export const GlobalSearchDialog = () => {
  const { isOpen, setIsOpen, searchQuery, setSearchQuery, recentSearches, addRecentSearch } = useSearchContext();
  const { groupedResults, isSearching } = useGlobalSearch(searchQuery);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
      }
      
      // ESC to close
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [setIsOpen, isOpen, setSearchQuery]);

  const handleSelect = (callback: () => void, query?: string) => {
    callback();
    if (query) {
      addRecentSearch(query);
    }
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <CommandDialog open={isOpen} onOpenChange={setIsOpen}>
      <CommandInput 
        placeholder="Search subscriptions, navigate pages, or get help..."
        value={searchQuery}
        onValueChange={setSearchQuery}
        className="h-12 text-base"
      />
      <CommandList className="max-h-[400px]">
        {!searchQuery && recentSearches.length > 0 && (
          <CommandGroup heading="Recent Searches">
            {recentSearches.map((search) => (
              <CommandItem
                key={search}
                value={search}
                onSelect={() => setSearchQuery(search)}
                className="flex items-center gap-3 py-3 cursor-pointer"
              >
                <Search className="w-4 h-4 text-muted-foreground" />
                <span>{search}</span>
                <Badge variant="secondary" className="ml-auto text-xs">Recent</Badge>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {isSearching && searchQuery && (
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner size="sm" className="mr-2" />
            <span className="text-sm text-muted-foreground">Searching...</span>
          </div>
        )}

        {searchQuery && !isSearching && Object.keys(groupedResults).length === 0 && (
          <CommandEmpty>
            <div className="text-center py-6">
              <Search className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm">No results found for "{searchQuery}"</p>
              <p className="text-xs text-muted-foreground mt-1">
                Try searching for subscription names, vendors, or navigate to different pages
              </p>
            </div>
          </CommandEmpty>
        )}

        {!isSearching && Object.entries(groupedResults).map(([category, results]) => (
          <CommandGroup key={category} heading={category}>
            {results.map((result) => {
              const IconComponent = result.icon;
              return (
                <CommandItem
                  key={result.id}
                  value={result.title}
                  onSelect={() => handleSelect(result.action, result.title)}
                  className="flex items-center gap-3 py-3 cursor-pointer hover:bg-accent"
                >
                  <IconComponent className="w-4 h-4 text-muted-foreground" />
                  <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                    <span className="font-medium truncate">{result.title}</span>
                    {result.subtitle && (
                      <span className="text-sm text-muted-foreground truncate">{result.subtitle}</span>
                    )}
                  </div>
                  {category === 'Subscriptions' && result.metadata && (
                    <div className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(result.metadata.renewal_date).toLocaleDateString()}
                    </div>
                  )}
                  <Command className="w-3 h-3 text-muted-foreground/50" />
                </CommandItem>
              );
            })}
          </CommandGroup>
        ))}

        {!searchQuery && recentSearches.length === 0 && (
          <div className="p-6 text-center space-y-3">
            <Search className="w-10 h-10 text-muted-foreground mx-auto" />
            <div>
              <p className="text-sm font-medium">Global Search</p>
              <p className="text-xs text-muted-foreground mt-1">
                Search across subscriptions, navigate to pages, or find help articles
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <kbd className="px-2 py-1 bg-muted rounded text-xs">⌘K</kbd>
              <span>to open search</span>
            </div>
          </div>
        )}
      </CommandList>
    </CommandDialog>
  );
};