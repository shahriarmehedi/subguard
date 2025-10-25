import React from 'react';
import { ForumCategory } from '@/hooks/useForumData';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import * as Icons from 'lucide-react';
import { cn } from '@/lib/utils';

interface ForumCategoriesSidebarProps {
  categories: ForumCategory[];
  selectedCategory?: string;
  onSelectCategory: (categoryId: string | undefined) => void;
  loading?: boolean;
}

const ForumCategoriesSidebar: React.FC<ForumCategoriesSidebarProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  loading,
}) => {
  const getIcon = (iconName: string | null) => {
    if (!iconName) return Icons.MessageSquare;
    const Icon = Icons[iconName as keyof typeof Icons] as React.ComponentType<{ className?: string }>;
    return Icon || Icons.MessageSquare;
  };

  if (loading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border p-4">
      <h2 className="font-semibold mb-3">Categories</h2>
      <div className="space-y-1">
        <Button
          variant={!selectedCategory ? 'secondary' : 'ghost'}
          className={cn(
            'w-full justify-start',
            !selectedCategory && 'bg-secondary'
          )}
          onClick={() => onSelectCategory(undefined)}
        >
          <Icons.Grid3x3 className="h-4 w-4 mr-2" />
          All Categories
        </Button>

        {categories.map((category) => {
          const Icon = getIcon(category.icon);
          return (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? 'secondary' : 'ghost'}
              className={cn(
                'w-full justify-start',
                selectedCategory === category.id && 'bg-secondary'
              )}
              onClick={() => onSelectCategory(category.id)}
            >
              <Icon className="h-4 w-4 mr-2" />
              <span className="flex-1 text-left truncate">{category.name}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
};

export default ForumCategoriesSidebar;
