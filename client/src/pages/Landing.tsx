import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PenTool, TrendingUp, Search, Users } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="text-2xl font-bold text-primary">Devnovate</div>
            <Button data-testid="button-login-nav" variant="ghost" asChild>
              <a href="/api/login">Login</a>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/5 via-accent/5 to-background py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 data-testid="text-hero-title" className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            Share Your <span className="text-primary">Developer</span> Journey
          </h1>
          <p data-testid="text-hero-description" className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Join Devnovate's community of developers sharing insights, tutorials, and experiences. Write, read, and grow together.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button data-testid="button-start-writing" size="lg" asChild>
              <a href="/api/login">Start Writing</a>
            </Button>
            <Button data-testid="button-explore-blogs" variant="outline" size="lg" asChild>
              <a href="/api/login">Explore Blogs</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 data-testid="text-features-title" className="text-3xl font-bold text-foreground mb-4">
              Why Choose Devnovate?
            </h2>
            <p data-testid="text-features-description" className="text-muted-foreground max-w-2xl mx-auto">
              A platform built by developers, for developers. Share knowledge, discover trending content, and grow your network.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card data-testid="card-feature-writing">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <PenTool className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Easy Writing</h3>
                <p className="text-muted-foreground text-sm">
                  Intuitive editor with Markdown support for seamless content creation.
                </p>
              </CardContent>
            </Card>
            
            <Card data-testid="card-feature-trending">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Trending Content</h3>
                <p className="text-muted-foreground text-sm">
                  Discover the most popular articles based on community engagement.
                </p>
              </CardContent>
            </Card>
            
            <Card data-testid="card-feature-search">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Search className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Smart Search</h3>
                <p className="text-muted-foreground text-sm">
                  Find exactly what you're looking for with advanced search and filtering.
                </p>
              </CardContent>
            </Card>
            
            <Card data-testid="card-feature-community">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Quality Community</h3>
                <p className="text-muted-foreground text-sm">
                  Curated content with admin review ensures high-quality discussions.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 data-testid="text-cta-title" className="text-3xl font-bold text-foreground mb-4">
            Ready to Share Your Knowledge?
          </h2>
          <p data-testid="text-cta-description" className="text-muted-foreground mb-8">
            Join thousands of developers already sharing their insights and experiences.
          </p>
          <Button data-testid="button-get-started" size="lg" asChild>
            <a href="/api/login">Get Started Today</a>
          </Button>
        </div>
      </section>
    </div>
  );
}
