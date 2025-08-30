import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Bold, Italic, Link as LinkIcon, Code, Image, X } from "lucide-react";

interface BlogEditorProps {
  title: string;
  content: string;
  tags: string[];
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  onTagsChange: (tags: string[]) => void;
  onSave?: () => void;
  onSubmit?: () => void;
  onCancel?: () => void;
  isSubmitting?: boolean;
}

export default function BlogEditor({
  title,
  content,
  tags,
  onTitleChange,
  onContentChange,
  onTagsChange,
  onSave,
  onSubmit,
  onCancel,
  isSubmitting
}: BlogEditorProps) {
  const [newTag, setNewTag] = useState("");

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      onTagsChange([...tags, newTag.trim()]);
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    onTagsChange(tags.filter(tag => tag !== tagToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="border-b border-border">
        <CardTitle>Create New Article</CardTitle>
        <p className="text-muted-foreground text-sm">
          Share your knowledge with the developer community
        </p>
      </CardHeader>
      
      <CardContent className="p-6 space-y-6">
        <div>
          <Label htmlFor="title" className="text-sm font-medium mb-2 block">
            Title
          </Label>
          <Input
            id="title"
            data-testid="input-blog-title"
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Enter your article title..."
            className="text-lg"
          />
        </div>
        
        <div>
          <Label className="text-sm font-medium mb-2 block">Tags</Label>
          <div className="flex flex-wrap gap-2 mb-2">
            {tags.map((tag, index) => (
              <Badge key={index} variant="secondary" className="flex items-center gap-1">
                {tag}
                <Button
                  data-testid={`button-remove-tag-${index}`}
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 hover:bg-destructive/20"
                  onClick={() => removeTag(tag)}
                >
                  <X className="w-3 h-3" />
                </Button>
              </Badge>
            ))}
          </div>
          <Input
            data-testid="input-blog-tags"
            type="text"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Add tags (press Enter to add)"
          />
        </div>
        
        <div>
          <Label className="text-sm font-medium mb-2 block">Content</Label>
          <div className="border border-input rounded-md">
            <div className="flex items-center gap-2 p-3 border-b border-border bg-muted/30">
              <Button
                data-testid="button-format-bold"
                type="button"
                variant="ghost"
                size="sm"
                className="p-2 h-auto"
                title="Bold"
              >
                <Bold className="w-4 h-4" />
              </Button>
              <Button
                data-testid="button-format-italic"
                type="button"
                variant="ghost"
                size="sm"
                className="p-2 h-auto"
                title="Italic"
              >
                <Italic className="w-4 h-4" />
              </Button>
              <Button
                data-testid="button-format-link"
                type="button"
                variant="ghost"
                size="sm"
                className="p-2 h-auto"
                title="Link"
              >
                <LinkIcon className="w-4 h-4" />
              </Button>
              <Button
                data-testid="button-format-code"
                type="button"
                variant="ghost"
                size="sm"
                className="p-2 h-auto"
                title="Code"
              >
                <Code className="w-4 h-4" />
              </Button>
              <Button
                data-testid="button-format-image"
                type="button"
                variant="ghost"
                size="sm"
                className="p-2 h-auto"
                title="Image"
              >
                <Image className="w-4 h-4" />
              </Button>
            </div>
            <Textarea
              data-testid="textarea-blog-content"
              value={content}
              onChange={(e) => onContentChange(e.target.value)}
              className="min-h-96 border-0 resize-none focus-visible:ring-0 focus-visible:ring-offset-0"
              placeholder="Write your article content here... You can use Markdown formatting."
            />
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="flex items-center gap-4">
            <Button
              data-testid="button-cancel"
              type="button"
              variant="outline"
              onClick={onCancel}
            >
              Cancel
            </Button>
            {onSave && (
              <Button
                data-testid="button-save-draft"
                type="button"
                variant="secondary"
                onClick={onSave}
              >
                Save Draft
              </Button>
            )}
          </div>
          <Button
            data-testid="button-submit-review"
            type="submit"
            onClick={onSubmit}
            disabled={isSubmitting}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isSubmitting ? "Submitting..." : "Submit for Review"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
