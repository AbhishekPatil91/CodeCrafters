import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { type User as UserType } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Edit, Trash2, User } from "lucide-react";
import { type BlogWithDetails } from "@shared/schema";

export default function Profile() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const typedUser = user as UserType | undefined;
  const { toast } = useToast();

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

  const { data: userBlogs = [], isLoading } = useQuery<BlogWithDetails[]>({
    queryKey: ["/api/users", typedUser?.id, "blogs"],
    enabled: !!typedUser?.id,
    retry: false,
  });

  const formatDate = (date: Date | string | null) => {
    return new Date(date || new Date()).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-orange-100 text-orange-700';
      case 'rejected':
        return 'bg-red-100 text-red-700';
      case 'draft':
        return 'bg-gray-100 text-gray-700';
      case 'hidden':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const publishedBlogs = userBlogs.filter(blog => blog.status === 'approved');
  const draftBlogs = userBlogs.filter(blog => blog.status === 'draft');
  const pendingBlogs = userBlogs.filter(blog => blog.status === 'pending');

  if (authLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="overflow-hidden">
          {/* Profile Header */}
          <div className="bg-gradient-to-r from-primary/10 to-accent/10 px-6 py-8">
            <div className="flex items-center gap-6">
              <Avatar className="w-24 h-24">
                <AvatarImage src={typedUser?.profileImageUrl || undefined} />
                <AvatarFallback className="text-2xl">
                  {typedUser?.firstName?.[0] || typedUser?.email?.[0] || <User className="w-8 h-8" />}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 data-testid="text-profile-name" className="text-3xl font-bold text-foreground">
                  {typedUser?.firstName && typedUser?.lastName 
                    ? `${typedUser.firstName} ${typedUser.lastName}`
                    : typedUser?.email || 'Anonymous User'
                  }
                </h1>
                <p data-testid="text-profile-email" className="text-muted-foreground mt-1">
                  {typedUser?.email}
                </p>
                <p data-testid="text-profile-stats" className="text-sm text-muted-foreground mt-2">
                  Joined {typedUser?.createdAt ? formatDate(typedUser.createdAt) : 'Recently'} • {userBlogs.length} articles
                </p>
              </div>
            </div>
          </div>
          
          <CardContent className="px-6 py-6">
            <Tabs defaultValue="published" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger data-testid="tab-published" value="published">
                  Published Articles ({publishedBlogs.length})
                </TabsTrigger>
                <TabsTrigger data-testid="tab-drafts" value="drafts">
                  Drafts ({draftBlogs.length})
                </TabsTrigger>
                <TabsTrigger data-testid="tab-pending" value="pending">
                  Pending Review ({pendingBlogs.length})
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="published" className="mt-6">
                {isLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="p-4 border border-border rounded-lg">
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-full mb-2" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                    ))}
                  </div>
                ) : publishedBlogs.length === 0 ? (
                  <div data-testid="text-no-published" className="text-center py-8">
                    <p className="text-muted-foreground">No published articles yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {publishedBlogs.map((blog) => (
                      <div key={blog.id} data-testid={`card-published-blog-${blog.id}`} className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                        <div className="flex-1">
                          <h3 data-testid={`text-blog-title-${blog.id}`} className="font-semibold text-foreground mb-1">
                            {blog.title}
                          </h3>
                          <p data-testid={`text-blog-stats-${blog.id}`} className="text-sm text-muted-foreground mb-2">
                            Published {formatDate(blog.createdAt)} • {blog.likes} likes • {blog.commentsCount} comments • {blog.views} views
                          </p>
                          {blog.tags && blog.tags.length > 0 && (
                            <div className="flex gap-2">
                              {blog.tags.map((tag, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button data-testid={`button-edit-${blog.id}`} variant="ghost" size="sm" title="Edit">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button data-testid={`button-delete-${blog.id}`} variant="ghost" size="sm" title="Delete" className="text-destructive hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="drafts" className="mt-6">
                {draftBlogs.length === 0 ? (
                  <div data-testid="text-no-drafts" className="text-center py-8">
                    <p className="text-muted-foreground">No drafts saved.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {draftBlogs.map((blog) => (
                      <div key={blog.id} data-testid={`card-draft-blog-${blog.id}`} className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                        <div className="flex-1">
                          <h3 data-testid={`text-draft-title-${blog.id}`} className="font-semibold text-foreground mb-1">
                            {blog.title}
                          </h3>
                          <p data-testid={`text-draft-date-${blog.id}`} className="text-sm text-muted-foreground mb-2">
                            Last updated {formatDate(blog.updatedAt || blog.createdAt)}
                          </p>
                          <Badge className={getStatusColor(blog.status)}>
                            {blog.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button data-testid={`button-edit-draft-${blog.id}`} variant="ghost" size="sm" title="Edit">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button data-testid={`button-delete-draft-${blog.id}`} variant="ghost" size="sm" title="Delete" className="text-destructive hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="pending" className="mt-6">
                {pendingBlogs.length === 0 ? (
                  <div data-testid="text-no-pending" className="text-center py-8">
                    <p className="text-muted-foreground">No articles pending review.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingBlogs.map((blog) => (
                      <div key={blog.id} data-testid={`card-pending-blog-${blog.id}`} className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                        <div className="flex-1">
                          <h3 data-testid={`text-pending-title-${blog.id}`} className="font-semibold text-foreground mb-1">
                            {blog.title}
                          </h3>
                          <p data-testid={`text-pending-date-${blog.id}`} className="text-sm text-muted-foreground mb-2">
                            Submitted {formatDate(blog.createdAt)}
                          </p>
                          <Badge className={getStatusColor(blog.status)}>
                            {blog.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button data-testid={`button-edit-pending-${blog.id}`} variant="ghost" size="sm" title="Edit">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
