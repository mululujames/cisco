import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  FileSearch,
  Layers,
  Menu,
  MessageSquare,
  Moon,
  RotateCcw,
  Sun,
  X,
} from 'lucide-react';
import type {
  ChatMessage,
  DeviceContext,
  DeviceRole,
  IosPlatform,
  WorkspaceTab,
} from './types/cisco';
import { AssistantView } from './components/AssistantView';
import { CommandExplorerView } from './components/CommandExplorerView';
import { AnalyzerView } from './components/AnalyzerView';
import { CliModesView } from './components/CliModesView';

const NAV_ITEMS: {
  id: WorkspaceTab;
  label: string;
  breadcrumb: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'assistant',
    label: 'Assistant Expert',
    breadcrumb: 'Assistant Expert',
    icon: MessageSquare,
  },
  {
    id: 'explorer',
    label: 'Explorateur CLI',
    breadcrumb: 'Explorateur de commandes',
    icon: BookOpen,
  },
  {
    id: 'analyzer',
    label: 'Analyseur & Correcteur',
    breadcrumb: 'Analyseur & Correcteur',
    icon: FileSearch,
  },
  {
    id: 'modes',
    label: 'Modes CLI & Sauvegarde',
    breadcrumb: 'Modes CLI & Sauvegarde',
    icon: Layers,
  },
];

const DEFAULT_DEVICE_CONTEXT: DeviceContext = {
  role: 'non_specifie',
  platform: 'non_specifie',
  model: '',
  iosVersion: '',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('assistant');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [deviceContext, setDeviceContext] = useState<DeviceContext>(
    DEFAULT_DEVICE_CONTEXT
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const handleAskFromExplorer = (prompt: string) => {
    setPendingPrompt(prompt);
    setActiveTab('assistant');
    setMobileMenuOpen(false);
  };

  const currentNav =
    NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];

  const hasCustomContext =
    deviceContext.role !== 'non_specifie' ||
    deviceContext.platform !== 'non_specifie' ||
    deviceContext.model.trim() !== '' ||
    deviceContext.iosVersion.trim() !== '';

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-slate-900">
      <div>
        {/* Zone marque */}
        <div className="flex h-14 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setActiveTab('assistant');
              setMobileMenuOpen(false);
            }}
            className="text-left text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            Cisco Command Helper
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Fermer le menu"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation principale */}
        <nav
          aria-label="Navigation principale"
          className="space-y-1 px-3 py-4"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Panneau contexte équipement */}
      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Contexte équipement
          </span>
          {hasCustomContext && (
            <button
              type="button"
              onClick={() => setDeviceContext(DEFAULT_DEVICE_CONTEXT)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Réinitialiser</span>
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          <div>
            <label
              htmlFor="ctx-role"
              className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
            >
              Rôle réseau
            </label>
            <select
              id="ctx-role"
              value={deviceContext.role}
              onChange={(e) =>
                setDeviceContext((prev) => ({
                  ...prev,
                  role: e.target.value as DeviceRole,
                }))
              }
              className="w-full rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="non_specifie">Non spécifié</option>
              <option value="Routeur">Routeur</option>
              <option value="Switch L2">Switch L2</option>
              <option value="Switch L3">Switch L3</option>
              <option value="Firewall">Firewall</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="ctx-platform"
              className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
            >
              Plateforme
            </label>
            <select
              id="ctx-platform"
              value={deviceContext.platform}
              onChange={(e) =>
                setDeviceContext((prev) => ({
                  ...prev,
                  platform: e.target.value as IosPlatform,
                }))
              }
              className="w-full rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="non_specifie">IOS / IOS-XE (auto)</option>
              <option value="Cisco IOS">Cisco IOS</option>
              <option value="Cisco IOS-XE">Cisco IOS-XE</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label
                htmlFor="ctx-model"
                className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                Modèle
              </label>
              <input
                id="ctx-model"
                type="text"
                value={deviceContext.model}
                onChange={(e) =>
                  setDeviceContext((prev) => ({
                    ...prev,
                    model: e.target.value,
                  }))
                }
                placeholder="ex. C9200"
                className="w-full rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-600"
              />
            </div>

            <div>
              <label
                htmlFor="ctx-ios"
                className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                Version IOS
              </label>
              <input
                id="ctx-ios"
                type="text"
                value={deviceContext.iosVersion}
                onChange={(e) =>
                  setDeviceContext((prev) => ({
                    ...prev,
                    iosVersion: e.target.value,
                  }))
                }
                placeholder="ex. 17.9"
                className="w-full rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-600"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Sidebar Desktop */}
      <aside className="hidden w-[264px] shrink-0 border-r border-slate-200 dark:border-slate-800 lg:block">
        {sidebarContent}
      </aside>

      {/* Drawer Mobile */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 w-[272px] max-w-[85vw] border-r border-slate-200 dark:border-slate-800">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Zone principale */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barre supérieure (Top Bar Contract : Fil d'Ariane à gauche, action à droite) */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Ouvrir le menu"
              className="rounded-md p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-slate-400 dark:text-slate-500 sm:inline whitespace-nowrap shrink-0">
                Cisco Command Helper
              </span>
              <span
                aria-hidden="true"
                className="hidden text-slate-300 dark:text-slate-700 sm:inline"
              >
                /
              </span>
              <span className="truncate font-semibold text-slate-900 dark:text-white">
                {currentNav.breadcrumb}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={
                isDark ? 'Passer en mode clair' : 'Passer en mode sombre'
              }
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              {isDark ? (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  <span>Clair</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span>Sombre</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Contenu actif */}
        <main className="min-h-0 flex-1 overflow-hidden">
          {activeTab === 'assistant' && (
            <AssistantView
              deviceContext={deviceContext}
              pendingPrompt={pendingPrompt}
              onConsumePendingPrompt={() => setPendingPrompt(null)}
              messages={messages}
              setMessages={setMessages}
            />
          )}

          {activeTab === 'explorer' && (
            <CommandExplorerView onAskAssistant={handleAskFromExplorer} />
          )}

          {activeTab === 'analyzer' && (
            <AnalyzerView deviceContext={deviceContext} />
          )}

          {activeTab === 'modes' && <CliModesView />}
        </main>
      </div>
    </div>
  );
}
