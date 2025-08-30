import {
  users,
  blogs,
  comments,
  likes,
  type User,
  type UpsertUser,
  type Blog,
  type BlogWithAuthor,
  type BlogWithDetails,
  type InsertBlog,
  type Comment,
  type CommentWithAuthor,
  type InsertComment,
  type InsertLike,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, sql, and, ilike, or } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Blog operations
  getBlogs(status?: string, limit?: number): Promise<BlogWithDetails[]>;
  getBlog(id: string): Promise<BlogWithAuthor | undefined>;
  getBlogsByAuthor(authorId: string): Promise<BlogWithDetails[]>;
  createBlog(blog: InsertBlog): Promise<Blog>;
  updateBlog(id: string, updates: Partial<InsertBlog>): Promise<Blog | undefined>;
  deleteBlog(id: string): Promise<boolean>;
  updateBlogStatus(id: string, status: string): Promise<Blog | undefined>;
  incrementBlogViews(id: string): Promise<void>;
  getTrendingBlogs(limit?: number): Promise<BlogWithDetails[]>;
  searchBlogs(query: string, limit?: number): Promise<BlogWithDetails[]>;
  
  // Comment operations
  getCommentsByBlog(blogId: string): Promise<CommentWithAuthor[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  deleteComment(id: string): Promise<boolean>;
  
  // Like operations
  toggleLike(blogId: string, userId: string): Promise<boolean>;
  isLikedByUser(blogId: string, userId: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Blog operations
  async getBlogs(status?: string, limit = 50): Promise<BlogWithDetails[]> {
    const query = db
      .select({
        id: blogs.id,
        title: blogs.title,
        content: blogs.content,
        excerpt: blogs.excerpt,
        tags: blogs.tags,
        status: blogs.status,
        authorId: blogs.authorId,
        likes: blogs.likes,
        views: blogs.views,
        createdAt: blogs.createdAt,
        updatedAt: blogs.updatedAt,
        author: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          isAdmin: users.isAdmin,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        },
        commentsCount: sql<number>`cast(count(${comments.id}) as int)`,
      })
      .from(blogs)
      .leftJoin(users, eq(blogs.authorId, users.id))
      .leftJoin(comments, eq(blogs.id, comments.blogId))
      .groupBy(blogs.id, users.id)
      .orderBy(desc(blogs.createdAt))
      .limit(limit);

    if (status) {
      query.where(eq(blogs.status, status as any));
    }

    const result = await query;
    return result.filter(blog => blog.author) as BlogWithDetails[];
  }

  async getBlog(id: string): Promise<BlogWithAuthor | undefined> {
    const [blog] = await db
      .select({
        id: blogs.id,
        title: blogs.title,
        content: blogs.content,
        excerpt: blogs.excerpt,
        tags: blogs.tags,
        status: blogs.status,
        authorId: blogs.authorId,
        likes: blogs.likes,
        views: blogs.views,
        createdAt: blogs.createdAt,
        updatedAt: blogs.updatedAt,
        author: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          isAdmin: users.isAdmin,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        },
      })
      .from(blogs)
      .leftJoin(users, eq(blogs.authorId, users.id))
      .where(eq(blogs.id, id));

    return blog && blog.author ? blog : undefined;
  }

  async getBlogsByAuthor(authorId: string): Promise<BlogWithDetails[]> {
    return await db
      .select({
        id: blogs.id,
        title: blogs.title,
        content: blogs.content,
        excerpt: blogs.excerpt,
        tags: blogs.tags,
        status: blogs.status,
        authorId: blogs.authorId,
        likes: blogs.likes,
        views: blogs.views,
        createdAt: blogs.createdAt,
        updatedAt: blogs.updatedAt,
        author: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          isAdmin: users.isAdmin,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        },
        commentsCount: sql<number>`cast(count(${comments.id}) as int)`,
      })
      .from(blogs)
      .leftJoin(users, eq(blogs.authorId, users.id))
      .leftJoin(comments, eq(blogs.id, comments.blogId))
      .where(eq(blogs.authorId, authorId))
      .groupBy(blogs.id, users.id)
      .orderBy(desc(blogs.createdAt));
  }

  async createBlog(blog: InsertBlog): Promise<Blog> {
    const [newBlog] = await db.insert(blogs).values(blog).returning();
    return newBlog;
  }

  async updateBlog(id: string, updates: Partial<InsertBlog>): Promise<Blog | undefined> {
    const [updatedBlog] = await db
      .update(blogs)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(blogs.id, id))
      .returning();
    return updatedBlog;
  }

  async deleteBlog(id: string): Promise<boolean> {
    const result = await db.delete(blogs).where(eq(blogs.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async updateBlogStatus(id: string, status: string): Promise<Blog | undefined> {
    const [updatedBlog] = await db
      .update(blogs)
      .set({ status: status as any, updatedAt: new Date() })
      .where(eq(blogs.id, id))
      .returning();
    return updatedBlog;
  }

  async incrementBlogViews(id: string): Promise<void> {
    await db
      .update(blogs)
      .set({ views: sql`${blogs.views} + 1` })
      .where(eq(blogs.id, id));
  }

  async getTrendingBlogs(limit = 10): Promise<BlogWithDetails[]> {
    return await db
      .select({
        id: blogs.id,
        title: blogs.title,
        content: blogs.content,
        excerpt: blogs.excerpt,
        tags: blogs.tags,
        status: blogs.status,
        authorId: blogs.authorId,
        likes: blogs.likes,
        views: blogs.views,
        createdAt: blogs.createdAt,
        updatedAt: blogs.updatedAt,
        author: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          isAdmin: users.isAdmin,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        },
        commentsCount: sql<number>`cast(count(${comments.id}) as int)`,
      })
      .from(blogs)
      .leftJoin(users, eq(blogs.authorId, users.id))
      .leftJoin(comments, eq(blogs.id, comments.blogId))
      .where(eq(blogs.status, 'approved'))
      .groupBy(blogs.id, users.id)
      .orderBy(desc(sql`${blogs.likes} + ${blogs.views} + count(${comments.id})`))
      .limit(limit);
  }

  async searchBlogs(query: string, limit = 20): Promise<BlogWithDetails[]> {
    return await db
      .select({
        id: blogs.id,
        title: blogs.title,
        content: blogs.content,
        excerpt: blogs.excerpt,
        tags: blogs.tags,
        status: blogs.status,
        authorId: blogs.authorId,
        likes: blogs.likes,
        views: blogs.views,
        createdAt: blogs.createdAt,
        updatedAt: blogs.updatedAt,
        author: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          isAdmin: users.isAdmin,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        },
        commentsCount: sql<number>`cast(count(${comments.id}) as int)`,
      })
      .from(blogs)
      .leftJoin(users, eq(blogs.authorId, users.id))
      .leftJoin(comments, eq(blogs.id, comments.blogId))
      .where(
        and(
          eq(blogs.status, 'approved'),
          or(
            ilike(blogs.title, `%${query}%`),
            ilike(blogs.content, `%${query}%`),
            sql`${blogs.tags}::text ilike ${`%${query}%`}`
          )
        )
      )
      .groupBy(blogs.id, users.id)
      .orderBy(desc(blogs.createdAt))
      .limit(limit);
  }

  // Comment operations
  async getCommentsByBlog(blogId: string): Promise<CommentWithAuthor[]> {
    return await db
      .select({
        id: comments.id,
        content: comments.content,
        blogId: comments.blogId,
        authorId: comments.authorId,
        createdAt: comments.createdAt,
        author: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          isAdmin: users.isAdmin,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        },
      })
      .from(comments)
      .leftJoin(users, eq(comments.authorId, users.id))
      .where(eq(comments.blogId, blogId))
      .orderBy(asc(comments.createdAt));
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    return newComment;
  }

  async deleteComment(id: string): Promise<boolean> {
    const result = await db.delete(comments).where(eq(comments.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Like operations
  async toggleLike(blogId: string, userId: string): Promise<boolean> {
    const existingLike = await db
      .select()
      .from(likes)
      .where(and(eq(likes.blogId, blogId), eq(likes.userId, userId)))
      .limit(1);

    if (existingLike.length > 0) {
      // Unlike
      await db
        .delete(likes)
        .where(and(eq(likes.blogId, blogId), eq(likes.userId, userId)));
      await db
        .update(blogs)
        .set({ likes: sql`${blogs.likes} - 1` })
        .where(eq(blogs.id, blogId));
      return false;
    } else {
      // Like
      await db.insert(likes).values({ blogId, userId });
      await db
        .update(blogs)
        .set({ likes: sql`${blogs.likes} + 1` })
        .where(eq(blogs.id, blogId));
      return true;
    }
  }

  async isLikedByUser(blogId: string, userId: string): Promise<boolean> {
    const like = await db
      .select()
      .from(likes)
      .where(and(eq(likes.blogId, blogId), eq(likes.userId, userId)))
      .limit(1);
    return like.length > 0;
  }
}

export const storage = new DatabaseStorage();
