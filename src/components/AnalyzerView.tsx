import React, { useRef, useState } from 'react';
import { AlertTriangle, Play, RotateCcw, Square } from 'lucide-react';
import { ANALYZER_SAMPLES } from '../data/cliModes';
import { streamCiscoAssistant } from '../lib/askCisco';
import type { DeviceContext } from '../types/cisco';
import { MarkdownRenderer } from './MarkdownRenderer';

interface AnalyzerViewProps {
  deviceContext: DeviceContext;
}

export function AnalyzerView({ deviceContext }: AnalyzerViewProps) {
  const [mode, setMode] = useState<'debug_config' | 'explain_output'>(
    'debug_config'
  );
  const [sourceText, setSourceText] = useState<string>(
    ANALYZER_SAMPLES[0].content
  );
  const [resultText, setResultText] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const visibleSamples = ANALYZER_SAMPLES.filter((s) => s.mode === mode);

  const handleModeChange = (nextMode: 'debug_config' | 'explain_output') => {
    setMode(nextMode);
    const firstSample = ANALYZER_SAMPLES.find((s) => s.mode === nextMode);
    if (firstSample) {
      setSourceText(firstSample.content);
    }
    setResultText('');
    setErrorMsg(null);
  };

  const handleAnalyze = async () => {
    const trimmed = sourceText.trim();
    if (!trimmed || isAnalyzing) return;

    setIsAnalyzing(true);
    setResultText('');
    setErrorMsg(null);

    const controller = new AbortController();
    abortRef.current = controller;

    const prompt =
      mode === 'debug_config'
        ? `Corrige cette configuration :\n\`\`\`ios\n${trimmed}\n\`\`\``
        : `Explique cette sortie de commande :\n\`\`\`text\n${trimmed}\n\`\`\``;

    try {
      await streamCiscoAssistant({
        messages: [{ role: 'user', content: prompt }],
        deviceContext,
        taskMode: mode,
        signal: controller.signal,
        onChunk: (delta) => {
          setResultText((prev) => prev + delta);
        },
      });
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        setErrorMsg(
          error instanceof Error
            ? error.message
            : 'Erreur lors de l’analyse.'
        );
      }
    } finally {
      setIsAnalyzing(false);
      abortRef.current = null;
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* En-tête de sélection de mode */}
      <div className="border-b border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-900 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {mode === 'debug_config'
                ? 'Audit et correction de configuration Cisco'
                : 'Analyse détaillée d’une sortie CLI'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {mode === 'debug_config'
                ? 'Collez un extrait de running-config pour détecter les erreurs de syntaxe, masques, VLAN ou sécurité.'
                : 'Collez la sortie d’une commande show pour obtenir une lecture colonne par colonne et les diagnostics associés.'}
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => handleModeChange('debug_config')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'debug_config'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Corriger une configuration
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('explain_output')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'explain_output'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Expliquer une sortie CLI
            </button>
          </div>
        </div>
      </div>

      {/* Corps en 2 colonnes */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-2">
        {/* Colonne gauche : éditeur + exemples */}
        <div className="flex flex-col border-b border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60 sm:p-6 lg:border-r lg:border-b-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Exemples rapides
            </span>
            <button
              type="button"
              onClick={() => {
                setSourceText('');
                setResultText('');
                setErrorMsg(null);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Vider le champ</span>
            </button>
          </div>

          <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {visibleSamples.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setSourceText(sample.content);
                  setErrorMsg(null);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left transition-colors hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-600"
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {sample.label}
                </div>
                <div className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {sample.description}
                </div>
              </button>
            ))}
          </div>

          <textarea
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            spellCheck={false}
            placeholder={
              mode === 'debug_config'
                ? 'Collez ici votre configuration Cisco IOS (ex. interface, vlan, router ospf, line vty)...'
                : 'Collez ici la sortie complète de votre commande (ex. show ip interface brief, show ip route, show cdp neighbors)...'
            }
            className="min-h-[260px] flex-1 resize-none rounded-lg border border-slate-300 bg-slate-950 p-4 font-mono text-[13px] leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none dark:border-slate-700"
          />

          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {sourceText.split('\n').filter(Boolean).length} ligne(s) saisie(s)
            </span>

            {isAnalyzing ? (
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 whitespace-nowrap shrink-0"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Arrêter l’analyse</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleAnalyze()}
                disabled={!sourceText.trim()}
                className="inline-flex items-center gap-1.5 rounded-md bg-sky-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-sky-600 dark:hover:bg-sky-500 whitespace-nowrap shrink-0"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>
                  {mode === 'debug_config'
                    ? 'Corriger la configuration'
                    : 'Expliquer la sortie'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Colonne droite : résultat d'analyse */}
        <div className="overflow-y-auto bg-white p-5 dark:bg-slate-900 sm:p-6">
          {errorMsg ? (
            <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{errorMsg}</p>
            </div>
          ) : resultText ? (
            <div className="space-y-2">
              <div className="border-b border-slate-200 pb-2 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                Rapport d’analyse Cisco Command Helper
              </div>
              <MarkdownRenderer content={resultText} />
            </div>
          ) : isAnalyzing ? (
            <div className="space-y-3 py-2">
              <div className="h-4 w-56 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3.5 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-3.5 w-11/12 animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-3.5 w-3/4 animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
            </div>
          ) : (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 p-6 text-center dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Prêt pour l’analyse
              </p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Choisissez un exemple rapide ou collez votre propre bloc à gauche,
                puis lancez l’analyse pour obtenir les corrections commentées et les
                commandes de vérification.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
