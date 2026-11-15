import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from '../ui/Header.js';
import { Sidebar } from '../ui/Sidebar.js';
import { BottomNav } from '../ui/BottomNav.js';
import { AIChatWidget } from '../ui/AIChatWidget.js';
import { AuthModal } from '../auth/AuthModal.js';
import { Bot, Sparkles } from 'lucide-react';

export const PortalLayout: React.FC = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 flex flex-col font-sans selection:bg-brand-500 selection:text-white">
      {/* 1. Fixed Top Navigation Bar */}
      <Header
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenVoiceAssistant={() => setIsAIChatOpen(true)}
      />

      {/* 2. Main Body with Sidebar + Content */}
      <div className="flex flex-1 overflow-hidden pt-16">
        {/* Fixed / Collapsible Left Sidebar */}
        <Sidebar onOpenVoiceAssistant={() => setIsAIChatOpen(true)} />

        {/* Independently Scrollable Main Content Area */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-10 custom-scrollbar">
          <Outlet />
        </main>
      </div>

      {/* 3. Mobile Bottom Navigation */}
      <BottomNav />

      {/* 4. Floating AI Voice Assistant Trigger (if not already opened) */}
      {!isAIChatOpen && (
        <button
          onClick={() => setIsAIChatOpen(true)}
          className="fixed bottom-20 md:bottom-8 right-6 z-40 flex items-center space-x-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-cyanAccent-500 to-brand-500 text-navy-950 font-bold shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-105 active:scale-95 transition-all group"
          title="Open MediVerse AI Voice Assistant"
        >
          <div className="relative">
            <Bot className="h-5 w-5 text-navy-950" />
            <Sparkles className="h-2.5 w-2.5 text-amber-300 absolute -top-1 -right-1 animate-ping" />
          </div>
          <span className="text-sm font-extrabold tracking-wide hidden sm:inline">Ask MediVerse AI</span>
        </button>
      )}

      {/* 5. Floating AI Chat & Voice Assistant Modal */}
      <AIChatWidget isOpen={isAIChatOpen} onClose={() => setIsAIChatOpen(false)} />

      {/* 6. Authentication & User Profile Modal */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};
