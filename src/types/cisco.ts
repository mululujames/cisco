export type DeviceRole =
  | 'non_specifie'
  | 'Routeur'
  | 'Switch L2'
  | 'Switch L3'
  | 'Firewall';

export type IosPlatform =
  | 'non_specifie'
  | 'Cisco IOS'
  | 'Cisco IOS-XE';

export interface DeviceContext {
  role: DeviceRole;
  platform: IosPlatform;
  model: string;
  iosVersion: string;
}

export type CommandCategory =
  | 'Toutes'
  | 'Diagnostic'
  | 'Interfaces'
  | 'VLAN & Switching'
  | 'Routage'
  | 'Sécurité'
  | 'Système';

export type RiskLevel = 'nominal' | 'attention' | 'critique';

export interface CommandParameter {
  name: string;
  description: string;
}

export interface CiscoCommandEntry {
  id: string;
  command: string;
  title: string;
  category: Exclude<CommandCategory, 'Toutes'>;
  roleSummary: string;
  cliMode: string;
  syntax: string;
  example: string;
  expectedOutput: string;
  parameters: CommandParameter[];
  noCommand?: string;
  defaultCommand?: string;
  negationNote: string;
  verificationCommands: string[];
  saveCommand: string;
  precautions: string[];
  platformNotes: string;
  fullConfigExample?: string;
  riskLevel: RiskLevel;
  riskLabel: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isError?: boolean;
}

export type WorkspaceTab = 'assistant' | 'explorer' | 'analyzer' | 'modes';
