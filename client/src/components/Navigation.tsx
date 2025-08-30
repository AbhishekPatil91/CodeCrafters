import { useAuth } from "@/hooks/useAuth";
import { type User as UserType } from "@shared/schema";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PenTool, User, Settings } from "lucide-react";

export default function Navigation() {
  const { user, isAuthenticated } = useAuth();
  const typedUser = user as UserType | undefined;
  const [location] = useLocation();

  const NavLink = ({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) => {
    const isActive = location === href;
    return (
      <Link href={href}>
        <span className={`px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
          isActive 
            ? "text-foreground" 
            : "text-muted-foreground hover:text-primary"
        } ${className}`}>
          {children}
        </span>
      </Link>
    );
  };

  return (
    <nav className="border-b border-border bg-background sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link href="/">
              <span className="text-2xl font-bold text-primary cursor-pointer">Devnovate</span>
            </Link>
            {isAuthenticated && (
              <div className="hidden md:block">
                <div className="ml-10 flex items-baseline space-x-4">
                  <NavLink href="/">Home</NavLink>
                  <NavLink href="/trending">Trending</NavLink>
                  <NavLink href="/search">Search</NavLink>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <Link href="/create">
                  <Button data-testid="button-create-blog" className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <PenTool className="w-4 h-4 mr-2" />
                    Write
                  </Button>
                </Link>
                
                {typedUser?.isAdmin && (
                  <Link href="/admin">
                    <Button data-testid="button-admin-dashboard" variant="outline" size="sm">
                      Admin
                    </Button>
                  </Link>
                )}
                
                <Link href="/profile">
                  <div className="cursor-pointer">
                    <Avatar data-testid="avatar-profile" className="h-8 w-8">
                      <AvatarImage src={typedUser?.profileImageUrl || undefined} />
                      <AvatarFallback>
                        {typedUser?.firstName?.[0] || typedUser?.email?.[0] || <User className="w-4 h-4" />}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </Link>
                
                <Button data-testid="button-logout" variant="ghost" asChild>
                  <a href="/api/logout">Logout</a>
                </Button>
              </>
            ) : (
              <Button data-testid="button-login" variant="ghost" asChild>
                <a href="/api/login">Login</a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
