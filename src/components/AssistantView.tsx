import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUp,
  RotateCcw,
  Square,
  Terminal,
} from 'lucide-react';
import type { ChatMessage, DeviceContext } from '../types/cisco';
import { QUICK_ASSISTANT_PROMPTS } from '../data/cliModes';
import { streamCiscoAssistant } from '../lib/askCisco';
import { MarkdownRenderer } from './MarkdownRenderer';

interface AssistantViewProps {
  deviceContext: DeviceContext;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

export function AssistantView({
  deviceContext,
  pendingPrompt,
  onConsumePendingPrompt,
  messages,
  setMessages,
}: AssistantViewProps) {
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isStreaming) return;

    const nowLabel = new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: nowLabel,
    };

    const assistantId = `assistant-${Date.now() + 1}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: nowLabel,
    };

    const historyForApi = [...messages, userMessage]
      .filter((m) => !m.isError)
      .map((m) => ({
        role: m.role,
        content: m.content,
      }));

    setMessages((prev) => [...prev, userMessage, assistantPlaceholder]);
    setInput('');
    setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      await streamCiscoAssistant({
        messages: historyForApi,
        deviceContext,
        taskMode: 'ask',
        signal: controller.signal,
        onChunk: (delta) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: m.content + delta } : m
            )
          );
        },
      });
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId && !m.content
              ? { ...m, content: 'Génération interrompue par l’utilisateur.' }
              : m
          )
        );
      } else {
        const errText =
          error instanceof Error
            ? error.message
            : 'Erreur inattendue lors de la requête.';
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: errText, isError: true }
              : m
          )
        );
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  useEffect(() => {
    if (pendingPrompt) {
      const prompt = pendingPrompt;
      onConsumePendingPrompt();
      void sendPrompt(prompt);
    }
  }, [pendingPrompt]);

  const handleStop = () => {
    abortControllerRef.current?.abort();
  };

  const handleReset = () => {
    if (isStreaming) {
      abortControllerRef.current?.abort();
    }
    setMessages([]);
    setInput('');
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendPrompt(input);
    }
  };

  const contextSummaryParts: string[] = [];
  if (deviceContext.role !== 'non_specifie') {
    contextSummaryParts.push(deviceContext.role);
  }
  if (deviceContext.platform !== 'non_specifie') {
    contextSummaryParts.push(deviceContext.platform);
  }
  if (deviceContext.model.trim()) {
    contextSummaryParts.push(deviceContext.model.trim());
  }
  if (deviceContext.iosVersion.trim()) {
    contextSummaryParts.push(`IOS ${deviceContext.iosVersion.trim()}`);
  }

  return (
    <div className="flex h-full flex-col">
      {/* Zone de conversation principale */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-4xl">
          {messages.length === 0 ? (
            <div className="space-y-8 py-4">
              <div className="space-y-3">
                <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                  Assistant Cisco IOS / IOS-XE · Réponses structurées en français
                </p>
                <h1 className="max-w-2xl text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl text-balance">
                  Trouvez, comprenez et vérifiez vos commandes Cisco en production
                </h1>
                <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
                  Chaque réponse précise le mode CLI exact, la syntaxe complète, un
                  exemple réaliste, les équivalents{' '}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                    no
                  </code>{' '}
                  /{' '}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                    default
                  </code>
                  , les risques de coupure et les commandes{' '}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                    show
                  </code>{' '}
                  de vérification.
                </p>
              </div>

              {/* Exemples de demandes */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-800">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Demandes fréquentes
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Cliquez pour lancer immédiatement
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {QUICK_ASSISTANT_PROMPTS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => void sendPrompt(item.prompt)}
                      className="group flex flex-col items-start gap-1 rounded-lg border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-sky-300 hover:bg-sky-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-700 dark:hover:bg-slate-800/80"
                    >
                      <span className="text-sm font-semibold text-slate-900 group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-sky-300">
                        {item.label}
                      </span>
                      <span className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                        {item.prompt}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Rappel méthodologique sobre */}
              <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-start gap-3">
                  <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-sky-700 dark:text-sky-400" />
                  <div className="space-y-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    <p className="font-medium text-slate-900 dark:text-slate-200">
                      Astuce de précision matérielle
                    </p>
                    <p>
                      Utilisez le panneau « Contexte équipement » dans la barre latérale
                      gauche pour indiquer votre modèle (ex. Catalyst 9200, ISR 4331),
                      rôle et version d’IOS. En cas de demande ambiguë, l’assistant vous
                      demandera ces éléments avant de recommander une commande sensible.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>Session active</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {messages.filter((m) => m.role === 'user').length} question(s)
                  </span>
                  {contextSummaryParts.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-sky-700 dark:text-sky-400">
                        {contextSummaryParts.join(' / ')}
                      </span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Nouvelle conversation</span>
                </button>
              </div>

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.role === 'user'
                      ? 'ml-auto max-w-2xl rounded-lg border border-sky-200 bg-sky-50/70 px-4 py-3 dark:border-sky-900/60 dark:bg-sky-950/30'
                      : msg.isError
                      ? 'rounded-lg border border-red-200 bg-red-50 px-4 py-3.5 dark:border-red-900/60 dark:bg-red-950/30'
                      : 'rounded-lg border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900'
                  }
                >
                  <div className="mb-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {msg.role === 'user' ? 'Vous' : 'Cisco Command Helper'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{msg.timestamp}</span>
                  </div>

                  {msg.isError ? (
                    <div className="flex items-start gap-2.5 text-sm text-red-700 dark:text-red-300">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <p>{msg.content}</p>
                    </div>
                  ) : msg.role === 'user' ? (
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                      {msg.content}
                    </p>
                  ) : msg.content ? (
                    <MarkdownRenderer content={msg.content} />
                  ) : (
                    <div className="space-y-2 py-1">
                      <div className="h-4 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                      <div className="h-3.5 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
                      <div className="h-3.5 w-4/5 animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
                    </div>
                  )}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </div>
      </div>

      {/* Zone de saisie fixe en bas */}
      <div className="border-t border-slate-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-col gap-2 rounded-lg border border-slate-300 bg-slate-50 p-2.5 focus-within:border-sky-600 focus-within:bg-white dark:border-slate-700 dark:bg-slate-950 dark:focus-within:border-sky-500 dark:focus-within:bg-slate-950">
            <textarea
              ref={textareaRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Posez une question sur une commande IOS, demandez une configuration ou collez un extrait CLI..."
              className="w-full resize-none bg-transparent px-1.5 py-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Entrée pour envoyer · Maj+Entrée pour nouvelle ligne
                {contextSummaryParts.length > 0
                  ? ` · Contexte : ${contextSummaryParts.join(' · ')}`
                  : ''}
              </span>

              {isStreaming ? (
                <button
                  type="button"
                  onClick={handleStop}
                  className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 whitespace-nowrap shrink-0"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>Arrêter</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void sendPrompt(input)}
                  disabled={!input.trim()}
                  className="inline-flex items-center gap-1.5 rounded-md bg-sky-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-sky-600 dark:hover:bg-sky-500 whitespace-nowrap shrink-0"
                >
                  <span>Envoyer</span>
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
