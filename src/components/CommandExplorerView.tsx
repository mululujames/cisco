import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  MessageSquarePlus,
  Search,
} from 'lucide-react';
import { CISCO_COMMANDS } from '../data/ciscoCommands';
import type { CiscoCommandEntry, CommandCategory } from '../types/cisco';
import { CliCodeBlock } from './MarkdownRenderer';

const CATEGORIES: CommandCategory[] = [
  'Toutes',
  'Diagnostic',
  'Interfaces',
  'VLAN & Switching',
  'Routage',
  'Sécurité',
  'Système',
];

interface CommandExplorerViewProps {
  onAskAssistant: (prompt: string) => void;
}

export function CommandExplorerView({
  onAskAssistant,
}: CommandExplorerViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<CommandCategory>('Toutes');
  const [selectedId, setSelectedId] = useState<string>(CISCO_COMMANDS[0].id);

  const filteredCommands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CISCO_COMMANDS.filter((item) => {
      const matchesCategory =
        selectedCategory === 'Toutes' || item.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        item.command.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.roleSummary.toLowerCase().includes(q) ||
        item.cliMode.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  const activeCommand: CiscoCommandEntry | undefined =
    filteredCommands.find((c) => c.id === selectedId) ?? filteredCommands[0];

  const renderRiskIndicator = (entry: CiscoCommandEntry) => {
    if (entry.riskLevel === 'critique') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400">
          <AlertOctagon className="h-3.5 w-3.5" />
          <span>{entry.riskLabel}</span>
        </span>
      );
    }
    if (entry.riskLevel === 'attention') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
          <AlertTriangle className="h-3.5 w-3.5" />
          <span>{entry.riskLabel}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5" />
        <span>{entry.riskLabel}</span>
      </span>
    );
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Barre de recherche et filtres */}
      <div className="border-b border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-900 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une commande (ex. ospf, vlan, ssh, show)..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-950">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Corps split-pane */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Liste gauche */}
        <div className="overflow-y-auto border-b border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60 lg:col-span-4 lg:border-r lg:border-b-0">
          <div className="mb-2 flex items-center justify-between px-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Fiches disponibles</span>
            <span className="tabular-nums">{filteredCommands.length}</span>
          </div>

          {filteredCommands.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white p-5 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                Aucune commande correspondante
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Interrogez directement l’Assistant Expert pour cette recherche.
              </p>
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() =>
                    onAskAssistant(
                      `Explique la commande Cisco : ${searchQuery.trim()}`
                    )
                  }
                  className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-sky-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-800 whitespace-nowrap shrink-0"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  <span>Demander à l’assistant</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-1.5">
              {filteredCommands.map((item) => {
                const isSelected = activeCommand?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full rounded-lg border px-3.5 py-3 text-left transition-colors ${
                      isSelected
                        ? 'border-sky-600 bg-white dark:border-sky-500 dark:bg-slate-900'
                        : 'border-slate-200 bg-white/70 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700 dark:hover:bg-slate-900'
                    }`}
                  >
                    <div className="truncate font-mono text-xs font-semibold text-sky-800 dark:text-sky-300">
                      {item.command}
                    </div>
                    <div className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.title}
                    </div>
                    <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      {renderRiskIndicator(item)}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Fiche détaillée droite */}
        <div className="overflow-y-auto bg-white p-5 dark:bg-slate-900 sm:p-7 lg:col-span-8">
          {activeCommand ? (
            <div className="mx-auto max-w-3xl space-y-6">
              {/* En-tête de fiche selon la règle 1 */}
              <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{activeCommand.category}</span>
                    <span aria-hidden="true">·</span>
                    {renderRiskIndicator(activeCommand)}
                  </div>
                  <h2 className="font-mono text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
                    Commande : {activeCommand.command}
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeCommand.roleSummary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onAskAssistant(
                      `Explique en détail et donne des cas pratiques avancés pour la commande : ${activeCommand.command}`
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" />
                  <span>Approfondir avec l’assistant</span>
                </button>
              </div>

              {/* Mode requis et Syntaxe */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Mode CLI requis
                  </h3>
                  <p className="mt-1.5 font-mono text-sm font-medium text-slate-900 dark:text-slate-100">
                    {activeCommand.cliMode}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Syntaxe générale
                  </h3>
                  <p className="mt-1.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100">
                    {activeCommand.syntax}
                  </p>
                </div>
              </div>

              {/* Exemple concret + résultat attendu */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Exemple réaliste
                </h3>
                <CliCodeBlock code={activeCommand.example} language="cisco ios" />
                <h4 className="mt-3 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Résultat attendu
                </h4>
                <CliCodeBlock
                  code={activeCommand.expectedOutput}
                  language="sortie cli"
                />
              </div>

              {/* Paramètres importants */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Paramètres et colonnes clés
                </h3>
                <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {activeCommand.parameters.map((param) => (
                    <div
                      key={param.name}
                      className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3 sm:gap-4"
                    >
                      <div className="font-mono text-xs font-semibold text-sky-800 dark:text-sky-300">
                        {param.name}
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-300 sm:col-span-2">
                        {param.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Équivalents no / default */}
              <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Commandes « no » et « default »
                </h3>
                {(activeCommand.noCommand || activeCommand.defaultCommand) && (
                  <div className="space-y-1 font-mono text-xs text-slate-800 dark:text-slate-200">
                    {activeCommand.noCommand && (
                      <p>
                        <span className="text-slate-500">Annulation :</span>{' '}
                        {activeCommand.noCommand}
                      </p>
                    )}
                    {activeCommand.defaultCommand && (
                      <p>
                        <span className="text-slate-500">Défaut :</span>{' '}
                        {activeCommand.defaultCommand}
                      </p>
                    )}
                  </div>
                )}
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {activeCommand.negationNote}
                </p>
              </div>

              {/* Vérification et sauvegarde */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Commandes de vérification
                  </h3>
                  <ul className="mt-2 space-y-1.5">
                    {activeCommand.verificationCommands.map((cmd) => (
                      <li
                        key={cmd}
                        className="font-mono text-xs text-sky-800 dark:text-sky-300"
                      >
                        # {cmd}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Sauvegarde de la configuration
                  </h3>
                  <p className="mt-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                    {activeCommand.saveCommand}
                  </p>
                </div>
              </div>

              {/* Précautions, risques et plateforme */}
              <div className="space-y-3 rounded-lg border border-amber-200 bg-amber-50/50 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
                <h3 className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                  Précautions, risques et compatibilité IOS
                </h3>
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
                  {activeCommand.precautions.map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ul>
                <p className="border-t border-amber-200/80 pt-2.5 text-xs leading-relaxed text-slate-600 dark:border-amber-900/40 dark:text-slate-400">
                  <strong className="font-semibold text-slate-800 dark:text-slate-200">
                    Modèle / IOS / Licence :
                  </strong>{' '}
                  {activeCommand.platformNotes}
                </p>
              </div>

              {/* Configuration complète commentée si disponible */}
              {activeCommand.fullConfigExample && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Exemple de configuration complète commentée
                  </h3>
                  <CliCodeBlock
                    code={activeCommand.fullConfigExample}
                    language="cisco ios config"
                  />
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
