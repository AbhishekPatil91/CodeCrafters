import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { type User as UserType } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, X, Eye, Clock, Users, Calendar } from "lucide-react";
import { type BlogWithDetails } from "@shared/schema";

export default function AdminDashboard() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const typedUser = user as UserType | undefined;
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Redirect to home if not authenticated or not admin
  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !typedUser?.isAdmin)) {
      toast({
        title: "Unauthorized",
        description: typedUser ? "Admin access required" : "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = typedUser ? "/" : "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, user, toast]);

  const { data: pendingBlogs = [], isLoading: pendingLoading } = useQuery<BlogWithDetails[]>({
    queryKey: ["/api/blogs?status=pending"],
    enabled: !!typedUser?.isAdmin,
    retry: false,
  });

  const { data: allBlogs = [], isLoading: allBlogsLoading } = useQuery<BlogWithDetails[]>({
    queryKey: ["/api/blogs", "all"],
    enabled: !!typedUser?.isAdmin,
    retry: false,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ blogId, status }: { blogId: string; status: string }) => {
      await apiRequest("PATCH", `/api/admin/blogs/${blogId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blogs"] });
      toast({
        title: "Success",
        description: "Blog status updated successfully",
      });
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
        description: "Failed to update blog status",
        variant: "destructive",
      });
    },
  });

  const handleApprove = (blogId: string) => {
    updateStatusMutation.mutate({ blogId, status: "approved" });
  };

  const handleReject = (blogId: string) => {
    updateStatusMutation.mutate({ blogId, status: "rejected" });
  };

  const handleHide = (blogId: string) => {
    updateStatusMutation.mutate({ blogId, status: "hidden" });
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const approvedBlogs = allBlogs.filter(blog => blog.status === 'approved');
  const thisMonthBlogs = allBlogs.filter(blog => {
    const blogDate = new Date(blog.createdAt || new Date());
    const now = new Date();
    return blogDate.getMonth() === now.getMonth() && blogDate.getFullYear() === now.getFullYear();
  });

  if (authLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 data-testid="text-admin-title" className="text-3xl font-bold text-foreground">
            Admin Dashboard
          </h1>
          <p data-testid="text-admin-description" className="text-muted-foreground mt-2">
            Manage blog submissions and published content
          </p>
        </div>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card data-testid="card-stat-pending">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Review</p>
                  <p data-testid="text-pending-count" className="text-2xl font-bold text-foreground">
                    {pendingBlogs.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card data-testid="card-stat-published">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Published</p>
                  <p data-testid="text-published-count" className="text-2xl font-bold text-foreground">
                    {approvedBlogs.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center">
                  <Check className="w-6 h-6 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card data-testid="card-stat-users">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Blogs</p>
                  <p data-testid="text-total-count" className="text-2xl font-bold text-foreground">
                    {allBlogs.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card data-testid="card-stat-month">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">This Month</p>
                  <p data-testid="text-month-count" className="text-2xl font-bold text-foreground">
                    {thisMonthBlogs.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Pending Submissions */}
        <Card>
          <CardHeader className="border-b border-border">
            <CardTitle data-testid="text-pending-submissions">Pending Submissions</CardTitle>
          </CardHeader>
          
          <CardContent className="p-0">
            {pendingLoading ? (
              <div className="divide-y divide-border">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="p-6">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2 mb-2" />
                    <Skeleton className="h-16 w-full mb-4" />
                    <div className="flex gap-2">
                      <Skeleton className="h-8 w-20" />
                      <Skeleton className="h-8 w-20" />
                    </div>
                  </div>
                ))}
              </div>
            ) : pendingBlogs.length === 0 ? (
              <div data-testid="text-no-pending-submissions" className="p-6 text-center">
                <p className="text-muted-foreground">No pending submissions</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {pendingBlogs.map((blog: BlogWithDetails) => (
                  <div key={blog.id} data-testid={`card-pending-submission-${blog.id}`} className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 data-testid={`text-submission-title-${blog.id}`} className="text-lg font-semibold text-foreground mb-2">
                          {blog.title}
                        </h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                          <span data-testid={`text-submission-author-${blog.id}`}>
                            By {blog.author.firstName && blog.author.lastName 
                              ? `${blog.author.firstName} ${blog.author.lastName}`
                              : blog.author.email
                            }
                          </span>
                          <span data-testid={`text-submission-date-${blog.id}`}>
                            Submitted {formatDate(blog.createdAt)}
                          </span>
                          <Badge className="bg-orange-100 text-orange-700 text-xs">
                            Pending
                          </Badge>
                        </div>
                        <p data-testid={`text-submission-excerpt-${blog.id}`} className="text-muted-foreground mb-4 line-clamp-3">
                          {blog.excerpt || blog.content.substring(0, 200) + '...'}
                        </p>
                        {blog.tags && blog.tags.length > 0 && (
                          <div className="flex gap-2">
                            {blog.tags.map((tag: string, index: number) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 ml-6">
                        <Button
                          data-testid={`button-approve-${blog.id}`}
                          onClick={() => handleApprove(blog.id)}
                          disabled={updateStatusMutation.isPending}
                          className="bg-accent text-accent-foreground hover:bg-accent/90"
                        >
                          <Check className="w-4 h-4 mr-2" />
                          Approve
                        </Button>
                        <Button
                          data-testid={`button-reject-${blog.id}`}
                          onClick={() => handleReject(blog.id)}
                          disabled={updateStatusMutation.isPending}
                          variant="destructive"
                        >
                          <X className="w-4 h-4 mr-2" />
                          Reject
                        </Button>
                        <Button
                          data-testid={`button-preview-${blog.id}`}
                          variant="outline"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Preview
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
