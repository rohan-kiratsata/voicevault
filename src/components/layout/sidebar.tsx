'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, User, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useProfileStore } from '@/stores/profile-store';
import { cn } from '@/lib/utils';

interface SidebarProps {
  onAddProfile: () => void;
}

export function Sidebar({ onAddProfile }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { profiles, selectedProfileId, selectProfile, deleteProfile } = useProfileStore();

  return (
    <aside
      className={cn(
        'flex flex-col border-r border-border bg-card transition-all duration-300',
        collapsed ? 'w-16' : 'w-72'
      )}
    >
      {/* Header */}
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        {!collapsed && (
          <h2 className="text-sm font-semibold tracking-wide text-muted-foreground">
            CLIENT VAULT
          </h2>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="h-8 w-8"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Profile List */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {profiles.length === 0 ? (
            <div className={cn('text-center py-8', collapsed && 'hidden')}>
              <p className="text-sm text-muted-foreground">No profiles yet</p>
            </div>
          ) : (
            <div className="space-y-1">
              {profiles.map((profile) => (
                <div
                  key={profile.id}
                  className={cn(
                    'group flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors',
                    selectedProfileId === profile.id
                      ? 'bg-primary/10 text-primary'
                      : 'hover:bg-secondary'
                  )}
                  onClick={() => selectProfile(
                    selectedProfileId === profile.id ? null : profile.id
                  )}
                >
                  <div
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center',
                      selectedProfileId === profile.id
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-secondary-foreground'
                    )}
                  >
                    <User className="h-4 w-4" />
                  </div>

                  {!collapsed && (
                    <>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {profile.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {profile.sampleTexts.length} sample{profile.sampleTexts.length !== 1 ? 's' : ''}
                        </p>
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteProfile(profile.id);
                        }}
                      >
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </Button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Add Profile Button */}
      <div className="border-t border-border p-2">
        <Button
          onClick={onAddProfile}
          className={cn(
            'w-full gap-2',
            collapsed && 'px-0'
          )}
          variant="outline"
        >
          <Plus className="h-4 w-4" />
          {!collapsed && 'Add Client'}
        </Button>
      </div>
    </aside>
  );
}
