import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/Navigation";
import BlogCard from "@/components/BlogCard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search as SearchIcon } from "lucide-react";
import { type BlogWithDetails } from "@shared/schema";

const POPULAR_TAGS = [
  "React", "Node.js", "TypeScript", "Python", "DevOps", 
  "JavaScript", "Docker", "AWS", "Machine Learning", "Vue.js"
];

export default function Search() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: searchResults = [], isLoading: searchLoading } = useQuery<BlogWithDetails[]>({
    queryKey: [`/api/blogs/search?q=${activeQuery}&limit=20`],
    enabled: !!activeQuery,
    retry: false,
  });

  const { data: likedBlogs = {} } = useQuery<Record<string, { liked: boolean }>>({
    queryKey: ["/api/blogs", "search", "likes", activeQuery],
    queryFn: async () => {
      if (!searchResults.length) return {};
      
      const likeStatuses = await Promise.all(
        searchResults.map(async (blog: BlogWithDetails) => {
          try {
            const response = await fetch(`/api/blogs/${blog.id}/like`, {
              credentials: "include",
            });
            if (response.ok) {
              const data = await response.json();
              return [blog.id, data];
            }
            return [blog.id, { liked: false }];
          } catch {
            return [blog.id, { liked: false }];
          }
        })
      );
      
      return Object.fromEntries(likeStatuses);
    },
    enabled: searchResults.length > 0,
    retry: false,
  });

  const likeMutation = useMutation({
    mutationFn: async (blogId: string) => {
      await apiRequest("POST", `/api/blogs/${blogId}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blogs/search"] });
      queryClient.invalidateQueries({ queryKey: ["/api/blogs", "search", "likes"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update like status",
        variant: "destructive",
      });
    },
  });

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setActiveQuery(searchQuery.trim());
    }
  };

  const handleTagSearch = (tag: string) => {
    setSearchQuery(tag);
    setActiveQuery(tag);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleLike = (blogId: string) => {
    likeMutation.mutate(blogId);
  };

  if (authLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 data-testid="text-search-title" className="text-3xl font-bold text-foreground">
            Search Articles
          </h1>
          <p data-testid="text-search-description" className="text-muted-foreground mt-2">
            Find articles on topics you're interested in
          </p>
        </div>
        
        {/* Search Bar */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex gap-4 mb-4">
              <div className="flex-1">
                <Input
                  data-testid="input-search-query"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Search for articles, topics, or authors..."
                  className="px-4 py-3 text-base"
                />
              </div>
              <Button
                data-testid="button-search"
                onClick={handleSearch}
                className="bg-primary text-primary-foreground hover:bg-primary/90 px-6"
              >
                <SearchIcon className="w-4 h-4 mr-2" />
                Search
              </Button>
            </div>
            
            {/* Popular Tags */}
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-sm text-muted-foreground mr-2">Popular tags:</span>
              {POPULAR_TAGS.map((tag) => (
                <Button
                  key={tag}
                  data-testid={`button-tag-${tag.toLowerCase()}`}
                  variant="outline"
                  size="sm"
                  onClick={() => handleTagSearch(tag)}
                  className="text-xs"
                >
                  {tag}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
        
        {/* Search Results */}
        {activeQuery && (
          <div>
            <div data-testid="text-search-results-info" className="text-muted-foreground mb-6">
              {searchLoading ? (
                "Searching..."
              ) : (
                `Showing ${searchResults.length} results for "${activeQuery}"`
              )}
            </div>
            
            {searchLoading ? (
              <div className="space-y-6">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="p-6">
                    <div className="space-y-2">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  </Card>
                ))}
              </div>
            ) : searchResults.length === 0 ? (
              <div data-testid="text-no-search-results" className="text-center py-12">
                <p className="text-muted-foreground text-lg">
                  No articles found for "{activeQuery}"
                </p>
                <p className="text-muted-foreground mt-2">
                  Try searching with different keywords or browse popular tags above.
                </p>
              </div>
            ) : (
              <div className="grid lg:grid-cols-2 gap-6">
                {searchResults.map((blog: BlogWithDetails) => (
                  <BlogCard
                    key={blog.id}
                    blog={blog}
                    onLike={handleLike}
                    isLiked={likedBlogs[blog.id]?.liked || false}
                  />
                ))}
              </div>
            )}
          </div>
        )}
        
        {/* Default state when no search performed */}
        {!activeQuery && (
          <div data-testid="text-search-default" className="text-center py-12">
            <SearchIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Start Your Search
            </h3>
            <p className="text-muted-foreground">
              Enter keywords or click on popular tags to find relevant articles.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
