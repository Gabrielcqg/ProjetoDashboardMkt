import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Edit, Trash2, Instagram, Linkedin, Clock, CheckCircle2, Circle } from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';

const platformIcons = {
  instagram: Instagram,
  tiktok: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43V7.83a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.26z"/>
    </svg>
  ),
  linkedin: Linkedin,
  facebook: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  ),
  twitter: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
    </svg>
  ),
  youtube: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  ),
};

interface EventDetailsDialogProps {
  event: any;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function EventDetailsDialog({ event, onOpenChange, onSuccess }: EventDetailsDialogProps) {
  const { userProfile } = useAuth();
  const [loading, setLoading] = useState(false);

  if (!event) return null;

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    setLoading(true);
    try {
      const table = event.type === 'post' ? 'scheduled_posts' : 'tasks';
      const { error } = await supabase
        .from(table)
        .delete()
        .eq('id', event.data.id);

      if (error) throw error;

      // Log activity
      await supabase
        .from('activities')
        .insert([{
          title: `Deleted ${event.type}`,
          description: `Deleted ${event.type}: ${event.data.title || event.data.content?.slice(0, 30)}`,
          activity_type: 'content_calendar_post',
          client_id: event.data.client_id,
          user_id: userProfile?.user_id,
          metadata: {
            type: event.type,
            item_id: event.data.id,
          },
        }]);

      toast({
        title: "Success",
        description: `${event.type === 'post' ? 'Post' : 'Task'} deleted successfully`,
      });

      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTaskComplete = async () => {
    if (event.type !== 'task') return;
    
    setLoading(true);
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ is_completed: !event.data.is_completed })
        .eq('id', event.data.id);

      if (error) throw error;

      // Log activity
      await supabase
        .from('activities')
        .insert([{
          title: `${event.data.is_completed ? 'Reopened' : 'Completed'} task`,
          description: `Task "${event.data.title}" was ${event.data.is_completed ? 'reopened' : 'marked as complete'}`,
          activity_type: 'content_calendar_post',
          client_id: event.data.client_id,
          user_id: userProfile?.user_id,
          metadata: {
            task_id: event.data.id,
            completed: !event.data.is_completed,
          },
        }]);

      toast({
        title: "Success",
        description: `Task ${event.data.is_completed ? 'reopened' : 'completed'}`,
      });

      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const renderPostDetails = () => {
    const post = event.data;
    const PlatformIcon = platformIcons[post.platform as keyof typeof platformIcons];
    
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          {PlatformIcon && <PlatformIcon />}
          <Badge variant="outline" className="capitalize">{post.platform}</Badge>
          <Badge variant="outline">{post.status || 'draft'}</Badge>
        </div>

        {post.title && (
          <div>
            <h4 className="font-medium text-sm text-muted-foreground mb-1">Title</h4>
            <p>{post.title}</p>
          </div>
        )}

        <div>
          <h4 className="font-medium text-sm text-muted-foreground mb-1">Content</h4>
          <p className="whitespace-pre-wrap">{post.content}</p>
        </div>

        {post.hashtags && post.hashtags.length > 0 && (
          <div>
            <h4 className="font-medium text-sm text-muted-foreground mb-1">Hashtags</h4>
            <div className="flex flex-wrap gap-1">
              {post.hashtags.map((tag: string, idx: number) => (
                <Badge key={idx} variant="secondary" className="text-xs">
                  #{tag}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {post.media_urls && post.media_urls.length > 0 && (
          <div>
            <h4 className="font-medium text-sm text-muted-foreground mb-1">Media</h4>
            <div className="space-y-1">
              {post.media_urls.map((url: string, idx: number) => (
                <a key={idx} href={url} target="_blank" rel="noopener noreferrer" 
                   className="text-primary hover:underline text-sm block truncate">
                  {url}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderTaskDetails = () => {
    const task = event.data;
    
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          {task.is_completed ? (
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          ) : (
            <Clock className="h-4 w-4 text-muted-foreground" />
          )}
          <Badge variant={task.priority === 'high' ? 'destructive' : task.priority === 'medium' ? 'default' : 'secondary'}>
            {task.priority}
          </Badge>
          <Badge variant={task.is_completed ? 'default' : 'outline'}>
            {task.is_completed ? 'Completed' : 'Pending'}
          </Badge>
        </div>

        {task.description && (
          <div>
            <h4 className="font-medium text-sm text-muted-foreground mb-1">Description</h4>
            <p className="whitespace-pre-wrap">{task.description}</p>
          </div>
        )}

        <Button
          variant={task.is_completed ? "outline" : "default"}
          size="sm"
          onClick={handleToggleTaskComplete}
          disabled={loading}
          className="w-full"
        >
          {task.is_completed ? (
            <>
              <Circle className="h-4 w-4 mr-2" />
              Mark as Incomplete
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Mark as Complete
            </>
          )}
        </Button>
      </div>
    );
  };

  return (
    <Dialog open={!!event} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{event.data.title || (event.type === 'post' ? 'Social Media Post' : 'Task')}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleDelete} disabled={loading}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Scheduled for {format(new Date(event.data.scheduled_date), 'PPP')}
                </div>
                <Badge variant="outline">
                  {event.type === 'post' ? 'Post' : 'Task'}
                </Badge>
              </div>

              <Separator />

              {event.type === 'post' ? renderPostDetails() : renderTaskDetails()}

              <Separator />

              <div className="text-xs text-muted-foreground">
                Created {format(new Date(event.data.created_at), 'PPp')}
                {event.data.updated_at !== event.data.created_at && (
                  <span> • Updated {format(new Date(event.data.updated_at), 'PPp')}</span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}