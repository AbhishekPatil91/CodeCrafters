import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageCircle, Eye, User } from "lucide-react";
import { type BlogWithDetails } from "@shared/schema";

interface BlogCardProps {
  blog: BlogWithDetails;
  onLike?: (blogId: string) => void;
  isLiked?: boolean;
  showActions?: boolean;
}

export default function BlogCard({ blog, onLike, isLiked, showActions = true }: BlogCardProps) {
  const formatDate = (date: Date | string | null) => {
    return new Date(date || new Date()).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getReadingTime = (content: string) => {
    const words = content.split(' ').length;
    const minutes = Math.ceil(words / 200);
    return `${minutes} min read`;
  };

  return (
    <Card data-testid={`card-blog-${blog.id}`} className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-3">
          {blog.tags?.map((tag, index) => (
            <Badge key={index} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
          <span className="text-muted-foreground text-sm ml-auto">
            {getReadingTime(blog.content)}
          </span>
        </div>
        
        <h3 data-testid={`text-blog-title-${blog.id}`} className="text-xl font-semibold text-foreground mb-2 hover:text-primary cursor-pointer transition-colors line-clamp-2">
          {blog.title}
        </h3>
        
        <p data-testid={`text-blog-excerpt-${blog.id}`} className="text-muted-foreground mb-4 line-clamp-3">
          {blog.excerpt || blog.content.substring(0, 150) + '...'}
        </p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Avatar className="w-8 h-8">
              <AvatarImage src={blog.author.profileImageUrl || undefined} />
              <AvatarFallback>
                {blog.author.firstName?.[0] || blog.author.email?.[0] || <User className="w-4 h-4" />}
              </AvatarFallback>
            </Avatar>
            <div>
              <p data-testid={`text-author-name-${blog.id}`} className="text-sm font-medium">
                {blog.author.firstName && blog.author.lastName 
                  ? `${blog.author.firstName} ${blog.author.lastName}`
                  : blog.author.email
                }
              </p>
              <p data-testid={`text-blog-date-${blog.id}`} className="text-xs text-muted-foreground">
                {formatDate(blog.createdAt)}
              </p>
            </div>
          </div>
          
          {showActions && (
            <div className="flex items-center gap-4 text-muted-foreground">
              <Button
                data-testid={`button-like-${blog.id}`}
                variant="ghost"
                size="sm"
                onClick={() => onLike?.(blog.id)}
                className={`p-1 h-auto ${isLiked ? 'text-red-500' : ''}`}
              >
                <Heart className={`w-4 h-4 mr-1 ${isLiked ? 'fill-current' : ''}`} />
                {blog.likes}
              </Button>
              
              <div data-testid={`text-comments-${blog.id}`} className="flex items-center gap-1 text-sm">
                <MessageCircle className="w-4 h-4" />
                {blog.commentsCount}
              </div>
              
              <div data-testid={`text-views-${blog.id}`} className="flex items-center gap-1 text-sm">
                <Eye className="w-4 h-4" />
                {blog.views}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
