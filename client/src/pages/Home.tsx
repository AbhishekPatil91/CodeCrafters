import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/Navigation";
import BlogCard from "@/components/BlogCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { type BlogWithDetails } from "@shared/schema";

export default function Home() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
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

  const { data: blogs = [], isLoading } = useQuery<BlogWithDetails[]>({
    queryKey: ["/api/blogs?status=approved&limit=10"],
    retry: false,
  });

  const { data: likedBlogs = {} } = useQuery<Record<string, { liked: boolean }>>({
    queryKey: ["/api/blogs", "likes"],
    queryFn: async () => {
      if (!blogs.length) return {};
      
      const likeStatuses = await Promise.all(
        blogs.map(async (blog: BlogWithDetails) => {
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
    enabled: blogs.length > 0,
    retry: false,
  });

  const likeMutation = useMutation({
    mutationFn: async (blogId: string) => {
      await apiRequest("POST", `/api/blogs/${blogId}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blogs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/blogs", "likes"] });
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

  if (authLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/5 via-accent/5 to-background py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 data-testid="text-home-title" className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            Welcome to <span className="text-primary">Devnovate</span>
          </h1>
          <p data-testid="text-home-description" className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Discover the latest insights, tutorials, and experiences from our developer community.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/create">
              <Button data-testid="button-start-writing-home" size="lg">
                Start Writing
              </Button>
            </Link>
            <Link href="/trending">
              <Button data-testid="button-explore-trending" variant="outline" size="lg">
                Explore Trending
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Latest Blogs */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <h2 data-testid="text-latest-articles" className="text-3xl font-bold text-foreground">
              Latest Articles
            </h2>
            <Link href="/search">
              <Button data-testid="button-view-all" variant="outline">
                View all →
              </Button>
            </Link>
          </div>
          
          {isLoading ? (
            <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-48 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ))}
            </div>
          ) : blogs.length === 0 ? (
            <div data-testid="text-no-blogs" className="text-center py-12">
              <p className="text-muted-foreground text-lg">
                No blogs available yet. Be the first to share your knowledge!
              </p>
              <Link href="/create">
                <Button data-testid="button-create-first-blog" className="mt-4">
                  Create First Blog
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-8">
              {blogs.map((blog: BlogWithDetails) => (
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
      </section>
    </div>
  );
}
