import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart, MessageCircle, Eye, User, TrendingUp } from "lucide-react";
import { type BlogWithDetails } from "@shared/schema";

export default function Trending() {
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

  const { data: trendingBlogs = [], isLoading } = useQuery<BlogWithDetails[]>({
    queryKey: ["/api/blogs/trending?limit=20"],
    retry: false,
  });

  const { data: likedBlogs = {} } = useQuery<Record<string, { liked: boolean }>>({
    queryKey: ["/api/blogs", "trending", "likes"],
    queryFn: async () => {
      if (!trendingBlogs.length) return {};
      
      const likeStatuses = await Promise.all(
        trendingBlogs.map(async (blog: BlogWithDetails) => {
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
    enabled: trendingBlogs.length > 0,
    retry: false,
  });

  const likeMutation = useMutation({
    mutationFn: async (blogId: string) => {
      await apiRequest("POST", `/api/blogs/${blogId}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blogs/trending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/blogs", "trending", "likes"] });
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

  const handleLike = (blogId: string) => {
    likeMutation.mutate(blogId);
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getTrendingScore = (blog: BlogWithDetails) => {
    return (blog.likes || 0) + (blog.views || 0) + blog.commentsCount;
  };

  if (authLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 data-testid="text-trending-title" className="text-3xl font-bold text-foreground flex items-center gap-2">
            <TrendingUp className="w-8 h-8 text-primary" />
            Trending Articles
          </h1>
          <p data-testid="text-trending-description" className="text-muted-foreground mt-2">
            Discover the most popular content in the developer community
          </p>
        </div>
        
        {/* Trending Filters */}
        <div className="flex flex-wrap gap-4 mb-8">
          <Button data-testid="button-filter-week" className="bg-primary text-primary-foreground">
            This Week
          </Button>
          <Button data-testid="button-filter-month" variant="secondary">
            This Month
          </Button>
          <Button data-testid="button-filter-all" variant="secondary">
            All Time
          </Button>
        </div>
        
        {isLoading ? (
          <div className="space-y-6">
            {[...Array(5)].map((_, i) => (
              <Card key={i} className="p-6">
                <div className="flex items-start gap-6">
                  <Skeleton className="w-12 h-12 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : trendingBlogs.length === 0 ? (
          <div data-testid="text-no-trending" className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              No trending articles available yet.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {trendingBlogs.map((blog: BlogWithDetails, index: number) => (
              <Card key={blog.id} data-testid={`card-trending-blog-${blog.id}`} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start gap-6">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center">
                        <span data-testid={`text-ranking-${blog.id}`} className="text-accent font-bold text-xl">
                          {index + 1}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1">
                      <h2 data-testid={`text-trending-title-${blog.id}`} className="text-2xl font-bold text-foreground mb-3 hover:text-primary cursor-pointer transition-colors">
                        {blog.title}
                      </h2>
                      <p data-testid={`text-trending-excerpt-${blog.id}`} className="text-muted-foreground mb-4 line-clamp-3">
                        {blog.excerpt || blog.content.substring(0, 200) + '...'}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <Avatar className="w-8 h-8">
                              <AvatarImage src={blog.author.profileImageUrl || undefined} />
                              <AvatarFallback>
                                {blog.author.firstName?.[0] || blog.author.email?.[0] || <User className="w-4 h-4" />}
                              </AvatarFallback>
                            </Avatar>
                            <span data-testid={`text-trending-author-${blog.id}`} className="text-sm font-medium">
                              {blog.author.firstName && blog.author.lastName 
                                ? `${blog.author.firstName} ${blog.author.lastName}`
                                : blog.author.email
                              }
                            </span>
                          </div>
                          <span data-testid={`text-trending-date-${blog.id}`} className="text-sm text-muted-foreground">
                            {formatDate(blog.createdAt)}
                          </span>
                        </div>
                        <div className="flex items-center gap-6 text-muted-foreground">
                          <Button
                            data-testid={`button-like-trending-${blog.id}`}
                            variant="ghost"
                            size="sm"
                            onClick={() => handleLike(blog.id)}
                            className={`p-1 h-auto ${likedBlogs[blog.id]?.liked ? 'text-red-500' : ''}`}
                          >
                            <Heart className={`w-4 h-4 mr-1 ${likedBlogs[blog.id]?.liked ? 'fill-current' : ''}`} />
                            {blog.likes}
                          </Button>
                          <div data-testid={`text-trending-comments-${blog.id}`} className="flex items-center gap-1">
                            <MessageCircle className="w-4 h-4" />
                            {blog.commentsCount}
                          </div>
                          <div data-testid={`text-trending-views-${blog.id}`} className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            {blog.views}
                          </div>
                          <div data-testid={`text-trending-score-${blog.id}`} className="flex items-center gap-1 font-medium">
                            <TrendingUp className="w-4 h-4" />
                            {getTrendingScore(blog)}
                          </div>
                        </div>
                      </div>
                      {blog.tags && blog.tags.length > 0 && (
                        <div className="flex gap-2 mt-4">
                          {blog.tags.map((tag: string, tagIndex: number) => (
                            <Badge key={tagIndex} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
