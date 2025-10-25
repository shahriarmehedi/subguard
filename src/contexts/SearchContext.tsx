import { createContext, useContext, useState, ReactNode } from 'react';

interface SearchContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  recentSearches: string[];
  addRecentSearch: (query: string) => void;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export const useSearchContext = () => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearchContext must be used within a SearchProvider');
  }
  return context;
};

export const SearchProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const addRecentSearch = (query: string) => {
    if (!query.trim() || recentSearches.includes(query)) return;
    setRecentSearches(prev => [query, ...prev.slice(0, 4)]);
  };

  return (
    <SearchContext.Provider 
      value={{
        isOpen,
        setIsOpen,
        searchQuery,
        setSearchQuery,
        recentSearches,
        addRecentSearch,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};