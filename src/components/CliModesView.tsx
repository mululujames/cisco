import React, { useState } from 'react';
import { AlertOctagon, ArrowRight, HardDrive, ShieldAlert } from 'lucide-react';
import { CLI_MODES } from '../data/cliModes';
import { CliCodeBlock } from './MarkdownRenderer';

export function CliModesView() {
  const [selectedModeId, setSelectedModeId] = useState<string>(CLI_MODES[0].id);

  const activeMode =
    CLI_MODES.find((m) => m.id === selectedModeId) ?? CLI_MODES[0];

  return (
    <div className="h-full overflow-y-auto px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Intro */}
        <div className="space-y-1.5 border-b border-slate-200 pb-4 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
            Hiérarchie des modes CLI, sauvegarde et précautions critiques
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Sur Cisco IOS et IOS-XE, chaque commande n’est acceptée que dans son mode
            CLI dédié. Sélectionnez un niveau ci-dessous pour voir comment y entrer,
            en sortir et quelles commandes y exécuter.
          </p>
        </div>

        {/* Sélecteur interactif de modes */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-1.5 lg:col-span-5">
            {CLI_MODES.map((node, index) => {
              const isSelected = node.id === activeMode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedModeId(node.id)}
                  className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors ${
                    isSelected
                      ? 'border-sky-600 bg-white dark:border-sky-500 dark:bg-slate-900'
                      : 'border-slate-200 bg-white/70 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="min-w-0 pr-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="tabular-nums font-medium">
                        0{index + 1}.
                      </span>
                      <span className="truncate">{node.level}</span>
                    </div>
                    <div className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {node.name}
                    </div>
                  </div>
                  <code className="rounded bg-slate-950 px-2.5 py-1 font-mono text-xs text-sky-300 whitespace-nowrap shrink-0">
                    {node.prompt}
                  </code>
                </button>
              );
            })}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {activeMode.level}
                </p>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {activeMode.name}
                </h3>
              </div>
              <code className="rounded bg-slate-950 px-3 py-1.5 font-mono text-sm font-semibold text-sky-300">
                {activeMode.prompt}
              </code>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {activeMode.purpose}
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Comment entrer
                </span>
                <p className="mt-1 font-mono text-xs text-slate-900 dark:text-slate-100">
                  {activeMode.entryCommand}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Comment sortir
                </span>
                <p className="mt-1 font-mono text-xs text-slate-900 dark:text-slate-100">
                  {activeMode.exitCommand}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Exemples de commandes autorisées dans ce mode
              </span>
              <CliCodeBlock
                code={activeMode.typicalCommands.join('\n')}
                language={activeMode.prompt}
              />
            </div>

            <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/50 p-3.5 text-xs leading-relaxed text-slate-700 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-slate-300">
              <strong className="font-semibold text-amber-900 dark:text-amber-300">
                Point de vigilance :
              </strong>{' '}
              {activeMode.riskNote}
            </div>
          </div>
        </div>

        {/* Sauvegarde & Filet de sécurité distant */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <HardDrive className="h-4 w-4 text-sky-700 dark:text-sky-400" />
              <h3 className="text-sm font-bold">
                Sauvegarder sans perdre ses modifications
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Les modifications saisies en mode <code className="font-mono">(config)#</code>{' '}
              vont uniquement dans la <strong>running-config</strong> (RAM). En cas de
              coupure électrique, tout est perdu tant que vous ne copiez pas vers la
              NVRAM (<code className="font-mono">startup-config</code>).
            </p>
            <CliCodeBlock
              code={`! Méthode standard IOS / IOS-XE / NX-OS
Router# copy running-config startup-config

! Raccourci classique sur IOS / IOS-XE
Router# write memory

! Vérifier les écarts avant redémarrage
Router# show archive config differences`}
              language="sauvegarde"
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <h3 className="text-sm font-bold">
                Intervention distante : le réflexe « reload in »
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Avant de modifier une ACL, un trunk ou une IP d’administration à distance,
              programmez un redémarrage automatique. Si vous perdez la main, le routeur
              repartira sur l’ancienne configuration sauvegardée.
            </p>
            <CliCodeBlock
              code={`! 1. Programmer un reboot de secours dans 10 minutes
Router# reload in 10

! 2. Effectuer les changements et tester l'accès SSH
! 3. Si tout fonctionne, annuler le reboot puis sauvegarder :
Router# reload cancel
Router# copy running-config startup-config`}
              language="sécurité distante"
            />
          </div>
        </div>

        {/* Tableau des commandes à risque */}
        <div className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
            <AlertOctagon className="h-4 w-4 text-red-600 dark:text-red-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Commandes destructives ou à haut risque d’interruption
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Commande</th>
                  <th className="px-5 py-3 font-semibold">Risque principal</th>
                  <th className="px-5 py-3 font-semibold">Bonne pratique</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-3 font-mono font-medium text-red-700 dark:text-red-400">
                    switchport trunk allowed vlan 20
                  </td>
                  <td className="px-5 py-3 text-slate-700 dark:text-slate-300">
                    Écrase tous les autres VLAN du trunk (perte de gestion/voix).
                  </td>
                  <td className="px-5 py-3 text-slate-600 dark:text-slate-400">
                    Toujours utiliser <code className="font-mono">add</code> :{' '}
                    <code className="font-mono">switchport trunk allowed vlan add 20</code>
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-3 font-mono font-medium text-red-700 dark:text-red-400">
                    erase startup-config / write erase
                  </td>
                  <td className="px-5 py-3 text-slate-700 dark:text-slate-300">
                    Efface la configuration sauvegardée au prochain redémarrage.
                  </td>
                  <td className="px-5 py-3 text-slate-600 dark:text-slate-400">
                    Exporter d’abord <code className="font-mono">show running-config</code>{' '}
                    en lieu sûr.
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-3 font-mono font-medium text-red-700 dark:text-red-400">
                    debug all
                  </td>
                  <td className="px-5 py-3 text-slate-700 dark:text-slate-300">
                    Peut saturer le CPU à 100 % et bloquer le plan de contrôle.
                  </td>
                  <td className="px-5 py-3 text-slate-600 dark:text-slate-400">
                    Utiliser un debug ciblé avec ACL et garder{' '}
                    <code className="font-mono">undebug all</code> prêt.
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-3 font-mono font-medium text-red-700 dark:text-red-400">
                    reload
                  </td>
                  <td className="px-5 py-3 text-slate-700 dark:text-slate-300">
                    Interruption totale du trafic pendant le redémarrage (2 à 8 min).
                  </td>
                  <td className="px-5 py-3 text-slate-600 dark:text-slate-400">
                    Planifier en fenêtre de maintenance et vérifier{' '}
                    <code className="font-mono">show reload</code>.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Astuce raccourci clavier IOS */}
        <div className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 px-5 py-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <ArrowRight className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" />
            <span>
              Depuis n’importe quel sous-mode <code className="font-mono">(config-if)#</code>,
              tapez <code className="font-mono">do show ip int brief</code> pour
              consulter sans quitter votre mode actuel.
            </span>
          </div>
          <span className="font-mono text-slate-500 whitespace-nowrap shrink-0">
            Ctrl+Z = retour à #
          </span>
        </div>
      </div>
    </div>
  );
}
