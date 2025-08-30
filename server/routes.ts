import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertBlogSchema, insertCommentSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Blog routes
  app.get('/api/blogs', async (req, res) => {
    try {
      const { status, limit } = req.query;
      const blogs = await storage.getBlogs(
        status as string, 
        limit ? parseInt(limit as string) : undefined
      );
      res.json(blogs);
    } catch (error) {
      console.error("Error fetching blogs:", error);
      res.status(500).json({ message: "Failed to fetch blogs" });
    }
  });

  app.get('/api/blogs/trending', async (req, res) => {
    try {
      const { limit } = req.query;
      const blogs = await storage.getTrendingBlogs(
        limit ? parseInt(limit as string) : undefined
      );
      res.json(blogs);
    } catch (error) {
      console.error("Error fetching trending blogs:", error);
      res.status(500).json({ message: "Failed to fetch trending blogs" });
    }
  });

  app.get('/api/blogs/search', async (req, res) => {
    try {
      const { q, limit } = req.query;
      if (!q) {
        return res.status(400).json({ message: "Query parameter is required" });
      }
      const blogs = await storage.searchBlogs(
        q as string, 
        limit ? parseInt(limit as string) : undefined
      );
      res.json(blogs);
    } catch (error) {
      console.error("Error searching blogs:", error);
      res.status(500).json({ message: "Failed to search blogs" });
    }
  });

  app.get('/api/blogs/:id', async (req, res) => {
    try {
      const blog = await storage.getBlog(req.params.id);
      if (!blog) {
        return res.status(404).json({ message: "Blog not found" });
      }
      // Increment view count
      await storage.incrementBlogViews(req.params.id);
      res.json(blog);
    } catch (error) {
      console.error("Error fetching blog:", error);
      res.status(500).json({ message: "Failed to fetch blog" });
    }
  });

  app.post('/api/blogs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const blogData = insertBlogSchema.parse({
        ...req.body,
        authorId: userId,
        status: 'pending', // All new blogs need approval
      });

      const blog = await storage.createBlog(blogData);
      res.status(201).json(blog);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid blog data", errors: error.errors });
      }
      console.error("Error creating blog:", error);
      res.status(500).json({ message: "Failed to create blog" });
    }
  });

  app.patch('/api/blogs/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const blog = await storage.getBlog(req.params.id);

      if (!blog) {
        return res.status(404).json({ message: "Blog not found" });
      }

      // Only author or admin can update
      if (blog.authorId !== userId && !user?.isAdmin) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const updates = insertBlogSchema.partial().parse(req.body);
      const updatedBlog = await storage.updateBlog(req.params.id, updates);
      res.json(updatedBlog);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid blog data", errors: error.errors });
      }
      console.error("Error updating blog:", error);
      res.status(500).json({ message: "Failed to update blog" });
    }
  });

  app.delete('/api/blogs/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const blog = await storage.getBlog(req.params.id);

      if (!blog) {
        return res.status(404).json({ message: "Blog not found" });
      }

      // Only author or admin can delete
      if (blog.authorId !== userId && !user?.isAdmin) {
        return res.status(403).json({ message: "Not authorized" });
      }

      await storage.deleteBlog(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting blog:", error);
      res.status(500).json({ message: "Failed to delete blog" });
    }
  });

  // Admin routes
  app.patch('/api/admin/blogs/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { status } = req.body;
      if (!['approved', 'rejected', 'hidden'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const updatedBlog = await storage.updateBlogStatus(req.params.id, status);
      res.json(updatedBlog);
    } catch (error) {
      console.error("Error updating blog status:", error);
      res.status(500).json({ message: "Failed to update blog status" });
    }
  });

  // User blogs
  app.get('/api/users/:id/blogs', async (req, res) => {
    try {
      const blogs = await storage.getBlogsByAuthor(req.params.id);
      res.json(blogs);
    } catch (error) {
      console.error("Error fetching user blogs:", error);
      res.status(500).json({ message: "Failed to fetch user blogs" });
    }
  });

  // Comment routes
  app.get('/api/blogs/:id/comments', async (req, res) => {
    try {
      const comments = await storage.getCommentsByBlog(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post('/api/blogs/:id/comments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const commentData = insertCommentSchema.parse({
        content: req.body.content,
        blogId: req.params.id,
        authorId: userId,
      });

      const comment = await storage.createComment(commentData);
      res.status(201).json(comment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid comment data", errors: error.errors });
      }
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // Like routes
  app.post('/api/blogs/:id/like', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const liked = await storage.toggleLike(req.params.id, userId);
      res.json({ liked });
    } catch (error) {
      console.error("Error toggling like:", error);
      res.status(500).json({ message: "Failed to toggle like" });
    }
  });

  app.get('/api/blogs/:id/like', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const liked = await storage.isLikedByUser(req.params.id, userId);
      res.json({ liked });
    } catch (error) {
      console.error("Error checking like status:", error);
      res.status(500).json({ message: "Failed to check like status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
