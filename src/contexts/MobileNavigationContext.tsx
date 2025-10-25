import React, { createContext, useContext, useState, ReactNode } from 'react';

interface MobileNavigationContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  toggle: () => void;
}

const MobileNavigationContext = createContext<MobileNavigationContextType | undefined>(undefined);

export const useMobileNavigation = () => {
  const context = useContext(MobileNavigationContext);
  if (context === undefined) {
    throw new Error('useMobileNavigation must be used within a MobileNavigationProvider');
  }
  return context;
};

interface MobileNavigationProviderProps {
  children: ReactNode;
}

export const MobileNavigationProvider: React.FC<MobileNavigationProviderProps> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => {
    setIsOpen(prev => {
      const newState = !prev;
      console.debug('MobileNavigation toggle:', { from: prev, to: newState });
      return newState;
    });
  };

  // Defensive state management
  const safeSetIsOpen = (open: boolean) => {
    console.debug('MobileNavigation safeSetIsOpen:', open);
    setIsOpen(open);
  };

  return (
    <MobileNavigationContext.Provider value={{ isOpen, setIsOpen: safeSetIsOpen, toggle }}>
      {children}
    </MobileNavigationContext.Provider>
  );
};