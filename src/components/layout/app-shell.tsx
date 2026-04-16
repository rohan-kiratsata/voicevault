'use client';

import { useState } from 'react';
import { Sidebar } from './sidebar';
import { VoiceProfileDialog } from '@/components/vault/voice-profile-dialog';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background">
      <Sidebar onAddProfile={() => setProfileDialogOpen(true)} />

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-14 items-center justify-between border-b border-border px-6">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight">
              <span className="text-primary">Voice</span>Vault
            </h1>
            <span className="text-xs text-muted-foreground px-2 py-0.5 bg-secondary">
              BETA
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            AI Slop Detection & Voice Matching
          </p>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </main>

      <VoiceProfileDialog
        open={profileDialogOpen}
        onOpenChange={setProfileDialogOpen}
      />
    </div>
  );
}
