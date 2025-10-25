import React, { useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { useCategories, useThreads } from '@/hooks/useForumData';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Plus } from 'lucide-react';
import ForumCategoriesSidebar from '@/components/forum/ForumCategoriesSidebar';
import ThreadCard from '@/components/forum/ThreadCard';
import CreateThreadDialog from '@/components/forum/CreateThreadDialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useAnalytics } from '@/hooks/useAnalytics';

const Forum = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { trackFeatureUsage } = useAnalytics();

  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const { data: threadsData, isLoading: threadsLoading } = useThreads(selectedCategory, searchQuery, page);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
    if (value.length > 2) {
      trackFeatureUsage('community_forum', 'search', { query: value });
    }
  };

  const handleCategorySelect = (categoryId: string | undefined) => {
    setSelectedCategory(categoryId);
    setPage(1);
    if (categoryId) {
      trackFeatureUsage('community_forum', 'category_filter', { category_id: categoryId });
    }
  };

  const handleCreateThread = () => {
    setIsCreateDialogOpen(true);
    trackFeatureUsage('community_forum', 'create_thread_clicked');
  };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Categories Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <ForumCategoriesSidebar
              categories={categories || []}
              selectedCategory={selectedCategory}
              onSelectCategory={handleCategorySelect}
              loading={categoriesLoading}
            />
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-2">Community Forum</h1>
              <p className="text-muted-foreground">
                Connect with other users, share tips, and get help from the community
              </p>
            </div>

            {/* Search and Create */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search threads..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button onClick={handleCreateThread}>
                <Plus className="h-4 w-4 mr-2" />
                New Thread
              </Button>
            </div>

            {/* Threads List */}
            <div className="space-y-4">
              {threadsLoading ? (
                <>
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-32 w-full" />
                  ))}
                </>
              ) : threadsData?.threads && threadsData.threads.length > 0 ? (
                <>
                  {threadsData.threads.map((thread) => (
                    <ThreadCard key={thread.id} thread={thread} />
                  ))}
                  
                  {/* Pagination */}
                  {threadsData.count > 20 && (
                    <div className="flex justify-center gap-2 pt-4">
                      <Button
                        variant="outline"
                        disabled={page === 1}
                        onClick={() => setPage(page - 1)}
                      >
                        Previous
                      </Button>
                      <span className="px-4 py-2 text-sm text-muted-foreground">
                        Page {page} of {Math.ceil(threadsData.count / 20)}
                      </span>
                      <Button
                        variant="outline"
                        disabled={page >= Math.ceil(threadsData.count / 20)}
                        onClick={() => setPage(page + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">
                    {searchQuery ? 'No threads found matching your search' : 'No threads yet'}
                  </p>
                  <Button onClick={handleCreateThread}>
                    <Plus className="h-4 w-4 mr-2" />
                    Start the first discussion
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <CreateThreadDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        categories={categories || []}
      />
    </DashboardLayout>
  );
};

export default Forum;
