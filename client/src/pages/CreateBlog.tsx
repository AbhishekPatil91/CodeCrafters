import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import Navigation from "@/components/Navigation";
import BlogEditor from "@/components/BlogEditor";
import { type InsertBlog } from "@shared/schema";

export default function CreateBlog() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState<string[]>([]);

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

  const createBlogMutation = useMutation({
    mutationFn: async (blogData: Omit<InsertBlog, 'authorId'>) => {
      const response = await apiRequest("POST", "/api/blogs", blogData);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Your blog has been submitted for review!",
      });
      setLocation("/profile");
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
        description: "Failed to create blog post",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!title.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a title for your blog",
        variant: "destructive",
      });
      return;
    }

    if (!content.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter content for your blog",
        variant: "destructive",
      });
      return;
    }

    const excerpt = content.substring(0, 200) + (content.length > 200 ? "..." : "");

    createBlogMutation.mutate({
      title: title.trim(),
      content: content.trim(),
      excerpt,
      tags: tags.length > 0 ? tags : null,
      status: 'pending',
    });
  };

  const handleCancel = () => {
    setLocation("/");
  };

  if (authLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BlogEditor
          title={title}
          content={content}
          tags={tags}
          onTitleChange={setTitle}
          onContentChange={setContent}
          onTagsChange={setTags}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={createBlogMutation.isPending}
        />
      </div>
    </div>
  );
}
