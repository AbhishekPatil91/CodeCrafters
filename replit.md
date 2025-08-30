# Overview

Devnovate is a full-stack developer blogging platform built with React, Node.js, and PostgreSQL. The application allows developers to create, share, and discover technical content with features like user authentication via Replit Auth, blog creation with rich text editing, content moderation, trending algorithms, and social interactions through likes and comments.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client uses React with TypeScript and is built using Vite as the bundler. The UI is constructed with shadcn/ui components built on top of Radix UI primitives, providing a consistent design system. State management is handled through TanStack Query for server state and React hooks for local state. Routing is implemented using Wouter for client-side navigation.

The component structure follows a modular approach with reusable UI components in `/components/ui/`, feature-specific components like `BlogCard` and `BlogEditor`, and page-level components for different routes. The styling uses Tailwind CSS with custom CSS variables for theming support.

## Backend Architecture
The server is built with Express.js using TypeScript in ESM format. The application follows a layered architecture with clear separation between routes, business logic, and data access. The main entry point sets up middleware for JSON parsing, request logging, and error handling.

Authentication is handled through Replit's OpenID Connect implementation with session management using PostgreSQL-backed sessions. The storage layer implements an interface-based design pattern allowing for potential future database swaps while maintaining consistent API contracts.

API routes are organized by feature (auth, blogs, comments, likes) with proper middleware for authentication and authorization. Admin functionality is separated with role-based access control.

## Data Storage
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The database schema includes tables for users, blogs, comments, likes, and sessions (required for Replit Auth).

Blog posts support a status-based workflow (draft, pending, approved, rejected, hidden) enabling content moderation. The schema includes support for tagging, view tracking, and hierarchical relationships between blogs and comments.

Neon Database is used as the PostgreSQL provider with connection pooling for optimal performance. Database migrations are managed through Drizzle Kit.

## Authentication and Authorization
The system uses Replit's OAuth 2.0 / OpenID Connect for authentication, which handles user registration and login automatically. User sessions are stored in PostgreSQL with configurable TTL and secure cookie settings.

Role-based access control is implemented with admin users having additional permissions for content moderation. Protected routes use middleware to verify authentication status and redirect unauthorized users appropriately.

## External Dependencies

- **Replit Auth**: OAuth 2.0 / OpenID Connect authentication provider
- **Neon Database**: Managed PostgreSQL hosting service
- **Radix UI**: Headless UI component library for accessibility
- **Tailwind CSS**: Utility-first CSS framework
- **TanStack Query**: Server state management and caching
- **Drizzle ORM**: Type-safe SQL query builder and ORM
- **Vite**: Frontend build tool and development server
- **shadcn/ui**: Pre-built component library built on Radix UI