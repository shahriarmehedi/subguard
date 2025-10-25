import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSubscriptionsData } from '@/hooks/useSubscriptionsData';
import { 
  Home, 
  CreditCard, 
  BellRing, 
  Bot, 
  FileChartColumn, 
  Users, 
  Plug, 
  HelpCircle, 
  Settings,
  Plus,
  Download,
  Calendar
} from 'lucide-react';
import { formatCurrency } from "@/lib/utils";

export interface SearchResult {
  id: string;
  title: string;
  subtitle?: string;
  category: 'Subscriptions' | 'Navigation' | 'Actions' | 'Help';
  icon: any;
  action: () => void;
  metadata?: any;
}

export const useGlobalSearch = (query: string) => {
  const navigate = useNavigate();
  const { subscriptions } = useSubscriptionsData();

  const navigationItems = [
    { id: 'dashboard', title: 'Dashboard', path: '/dashboard', icon: Home },
    { id: 'subscriptions', title: 'Subscriptions', path: '/subscriptions', icon: CreditCard },
    { id: 'renewal-alerts', title: 'Renewal Alerts', path: '/renewal-alerts', icon: BellRing },
    { id: 'ai-insights', title: 'AI Insights', path: '/ai-insights', icon: Bot },
    { id: 'reports', title: 'Reports', path: '/reports', icon: FileChartColumn },
    { id: 'team', title: 'Team', path: '/team', icon: Users },
    { id: 'billing', title: 'Billing', path: '/billing', icon: CreditCard },
    { id: 'integrations', title: 'Integrations', path: '/integrations', icon: Plug },
    { id: 'help', title: 'Get Help', path: '/help', icon: HelpCircle },
    { id: 'settings', title: 'Settings', path: '/settings', icon: Settings },
  ];

  const actionItems = [
    { 
      id: 'add-subscription', 
      title: 'Add Subscription', 
      icon: Plus,
      action: () => navigate('/subscriptions') 
    },
    { 
      id: 'export-subscriptions', 
      title: 'Export Subscriptions', 
      icon: Download,
      action: () => {
        // This would trigger the CSV export functionality
        console.log('Export subscriptions');
      }
    },
    { 
      id: 'view-renewals', 
      title: 'View Upcoming Renewals', 
      icon: Calendar,
      action: () => navigate('/renewal-alerts') 
    },
  ];

  const helpItems = [
    { 
      id: 'help-getting-started', 
      title: 'Getting Started', 
      subtitle: 'Learn the basics',
      icon: HelpCircle,
      action: () => navigate('/help')
    },
    { 
      id: 'help-cancellation', 
      title: 'Cancellation Guide', 
      subtitle: 'How to cancel subscriptions',
      icon: HelpCircle,
      action: () => navigate('/help')
    },
    { 
      id: 'help-integrations', 
      title: 'Connect Integrations', 
      subtitle: 'Automate subscription tracking',
      icon: Plug,
      action: () => navigate('/integrations')
    },
  ];

  const results = useMemo(() => {
    if (!query.trim()) {
      return [];
    }

    const searchTerms = query.toLowerCase().split(' ').filter(Boolean);
    const results: SearchResult[] = [];

    // Search subscriptions
    subscriptions.forEach(subscription => {
      const searchText = `${subscription.name} ${subscription.vendor} ${subscription.category}`.toLowerCase();
      const matches = searchTerms.every(term => searchText.includes(term));
      
      if (matches) {
        results.push({
          id: `subscription-${subscription.id}`,
          title: subscription.name,
          subtitle: `${subscription.vendor} • ${formatCurrency(subscription.cost)}/month`,
          category: 'Subscriptions',
          icon: CreditCard,
          action: () => navigate('/subscriptions'),
          metadata: subscription,
        });
      }
    });

    // Search navigation items
    navigationItems.forEach(item => {
      const matches = searchTerms.every(term => 
        item.title.toLowerCase().includes(term)
      );
      
      if (matches) {
        results.push({
          id: `nav-${item.id}`,
          title: item.title,
          category: 'Navigation',
          icon: item.icon,
          action: () => navigate(item.path),
        });
      }
    });

    // Search actions
    actionItems.forEach(item => {
      const matches = searchTerms.every(term => 
        item.title.toLowerCase().includes(term)
      );
      
      if (matches) {
        results.push({
          id: `action-${item.id}`,
          title: item.title,
          category: 'Actions',
          icon: item.icon,
          action: item.action,
        });
      }
    });

    // Search help items
    helpItems.forEach(item => {
      const searchText = `${item.title} ${item.subtitle || ''}`.toLowerCase();
      const matches = searchTerms.every(term => searchText.includes(term));
      
      if (matches) {
        results.push({
          id: `help-${item.id}`,
          title: item.title,
          subtitle: item.subtitle,
          category: 'Help',
          icon: item.icon,
          action: item.action,
        });
      }
    });

    // Sort results by category priority and relevance
    const categoryOrder = ['Subscriptions', 'Navigation', 'Actions', 'Help'];
    return results.sort((a, b) => {
      const categoryDiff = categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
      if (categoryDiff !== 0) return categoryDiff;
      return a.title.localeCompare(b.title);
    });
  }, [query, subscriptions, navigate]);

  const groupedResults = useMemo(() => {
    const groups: Record<string, SearchResult[]> = {};
    results.forEach(result => {
      if (!groups[result.category]) {
        groups[result.category] = [];
      }
      groups[result.category].push(result);
    });
    return groups;
  }, [results]);

  return { results, groupedResults, isSearching: false };
};