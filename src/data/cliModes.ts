export interface CliModeNode {
  id: string;
  name: string;
  prompt: string;
  level: string;
  entryCommand: string;
  exitCommand: string;
  purpose: string;
  typicalCommands: string[];
  riskNote: string;
}

export const CLI_MODES: CliModeNode[] = [
  {
    id: 'user-exec',
    name: 'Mode Utilisateur (User EXEC)',
    prompt: 'Router>',
    level: 'Niveau 1 — Consultation limitée',
    entryCommand: 'Connexion console, SSH ou Telnet initiale',
    exitCommand: 'exit ou logout',
    purpose:
      'Permet des tests réseau basiques et la consultation de quelques commandes « show » non sensibles. Aucune modification de configuration possible.',
    typicalCommands: [
      'ping 192.168.1.1',
      'traceroute 8.8.8.8',
      'show ip interface brief',
      'enable',
    ],
    riskNote: 'Aucun risque de modification sur l’équipement.',
  },
  {
    id: 'priv-exec',
    name: 'Mode Privilégié (Privileged EXEC)',
    prompt: 'Router#',
    level: 'Niveau 15 — Diagnostic complet & administration',
    entryCommand: 'enable (depuis Router>)',
    exitCommand: 'disable (revient à >) ou exit',
    purpose:
      'Donne accès à toutes les commandes « show », « debug », « copy », « reload » et permet d’entrer dans le mode de configuration globale.',
    typicalCommands: [
      'show running-config',
      'show ip route',
      'copy running-config startup-config',
      'configure terminal',
    ],
    riskNote:
      'Certaines commandes (« reload », « erase », « debug all ») ont un impact immédiat sur le service.',
  },
  {
    id: 'global-config',
    name: 'Configuration Globale',
    prompt: 'Router(config)#',
    level: 'Paramètres généraux de l’équipement',
    entryCommand: 'configure terminal (ou conf t, depuis Router#)',
    exitCommand: 'end ou Ctrl+Z (revient à #) | exit (revient à #)',
    purpose:
      'Modifie les paramètres globaux (nom d’hôte, routes statiques, SSH, mots de passe) et sert de porte d’entrée vers les sous-modes spécialisés.',
    typicalCommands: [
      'hostname SW-COEUR',
      'ip route 0.0.0.0 0.0.0.0 192.168.1.1',
      'username admin privilege 15 secret ...',
      'interface GigabitEthernet0/0',
    ],
    riskNote:
      'Toute commande validée par Entrée s’applique immédiatement dans la running-config en RAM.',
  },
  {
    id: 'interface-config',
    name: 'Configuration d’Interface',
    prompt: 'Router(config-if)#',
    level: 'Sous-mode port physique, SVI ou sous-interface',
    entryCommand: 'interface <type> <numéro> (depuis (config)#)',
    exitCommand: 'exit (revient à (config)#) | end ou Ctrl+Z (revient à #)',
    purpose:
      'Configure une interface précise : adresse IP, activation (« no shutdown »), description, mode access/trunk, VLAN ou ACL.',
    typicalCommands: [
      'ip address 192.168.10.1 255.255.255.0',
      'no shutdown',
      'switchport mode access',
      'switchport access vlan 10',
    ],
    riskNote:
      'Une erreur de VLAN, d’IP ou un « shutdown » sur le port d’uplink coupe immédiatement le trafic ou votre session SSH.',
  },
  {
    id: 'line-config',
    name: 'Configuration de Ligne',
    prompt: 'Router(config-line)#',
    level: 'Sous-mode console, AUX ou VTY (SSH/Telnet)',
    entryCommand: 'line console 0 ou line vty 0 15 (depuis (config)#)',
    exitCommand: 'exit (revient à (config)#) | end ou Ctrl+Z (revient à #)',
    purpose:
      'Contrôle l’accès administrateur : protocole autorisé (SSH), authentification locale/AAA, délai d’inactivité et filtrage par ACL.',
    typicalCommands: [
      'login local',
      'transport input ssh',
      'exec-timeout 10 0',
      'logging synchronous',
    ],
    riskNote:
      'Activer « login local » sans avoir créé de compte « username » ou bloquer SSH verrouille tout accès distant.',
  },
  {
    id: 'router-config',
    name: 'Configuration de Routage',
    prompt: 'Router(config-router)#',
    level: 'Sous-mode protocole dynamique (OSPF, EIGRP, BGP)',
    entryCommand: 'router ospf 1 / router eigrp 100 / router bgp 65001',
    exitCommand: 'exit (revient à (config)#) | end ou Ctrl+Z (revient à #)',
    purpose:
      'Définit le Router-ID, les réseaux annoncés, les interfaces passives et les relations de voisinage dynamique.',
    typicalCommands: [
      'router-id 1.1.1.1',
      'network 10.0.0.0 0.0.0.255 area 0',
      'passive-interface default',
      'redistribute static',
    ],
    riskNote:
      'Une erreur de wildcard mask ou de redistribution peut provoquer des boucles de routage ou des pertes de connectivité.',
  },
  {
    id: 'vlan-config',
    name: 'Configuration de VLAN',
    prompt: 'Switch(config-vlan)#',
    level: 'Sous-mode base VLAN (Switch Catalyst)',
    entryCommand: 'vlan <id> (depuis Switch(config)#)',
    exitCommand: 'exit (valide et revient à (config)#)',
    purpose:
      'Crée ou modifie un VLAN dans la base vlan.dat et lui attribue un nom explicite.',
    typicalCommands: ['name UTILISATEURS', 'state active', 'exit'],
    riskNote:
      'Sur certains anciens IOS, la création du VLAN n’est prise en compte qu’après avoir tapé « exit ».',
  },
];

export interface AnalyzerSample {
  id: string;
  label: string;
  mode: 'debug_config' | 'explain_output';
  description: string;
  content: string;
}

export const ANALYZER_SAMPLES: AnalyzerSample[] = [
  {
    id: 'sample-config-trunk-ssh',
    label: 'Switch : Trunk + SSH avec erreurs critiques',
    mode: 'debug_config',
    description:
      'Contient un écrasement de VLAN sur trunk, un accès Telnet non sécurisé et un mot de passe faible.',
    content: `hostname Switch
enable password cisco
!
interface GigabitEthernet0/1
 switchport mode access
 switchport access vlan 10
!
interface GigabitEthernet0/24
 switchport mode trunk
 switchport trunk allowed vlan 20
!
line vty 0 4
 password admin
 login
 transport input telnet`,
  },
  {
    id: 'sample-config-ospf',
    label: 'Routeur : Interface IP & OSPF mal configurés',
    mode: 'debug_config',
    description:
      'Erreur classique de masque wildcard OSPF et interface restée administrativement coupée.',
    content: `interface GigabitEthernet0/0
 ip address 192.168.10.1 255.255.255.0
!
router ospf 1
 network 192.168.10.0 255.255.255.0 area 0
 network 10.0.0.0 0.0.0.252 area 0`,
  },
  {
    id: 'sample-output-sh-ip-int',
    label: 'Sortie : show ip interface brief',
    mode: 'explain_output',
    description:
      'Diagnostic d’états up/up, administratively down et up/down sur un routeur ISR.',
    content: `Router# show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0/0   192.168.1.1     YES manual up                    up
GigabitEthernet0/0/1   10.10.10.1      YES manual up                    down
GigabitEthernet0/0/2   unassigned      YES unset  administratively down down
Vlan10                 172.16.10.1     YES manual up                    up`,
  },
  {
    id: 'sample-output-sh-ip-route',
    label: 'Sortie : show ip route',
    mode: 'explain_output',
    description:
      'Lecture des codes C, L, S*, O et des distances administratives/métriques.',
    content: `Gateway of last resort is 198.51.100.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 198.51.100.1
      10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks
C        10.0.0.0/30 is directly connected, GigabitEthernet0/0/1
L        10.0.0.1/32 is directly connected, GigabitEthernet0/0/1
O     172.16.20.0/24 [110/11] via 10.0.0.2, 00:42:18, GigabitEthernet0/0/1`,
  },
];

export const QUICK_ASSISTANT_PROMPTS: { label: string; prompt: string }[] = [
  {
    label: 'show ip interface brief',
    prompt: 'Explique la commande show ip interface brief',
  },
  {
    label: 'Créer un VLAN 10',
    prompt: 'Comment créer un VLAN 10 sur un switch Cisco ?',
  },
  {
    label: 'IP sur une interface',
    prompt: 'Comment configurer une adresse IP sur une interface ?',
  },
  {
    label: 'Configurer SSH',
    prompt: 'Comment configurer SSH plutôt que Telnet ?',
  },
  {
    label: 'Route statique',
    prompt: 'Comment configurer une route statique ?',
  },
  {
    label: 'Configurer OSPF',
    prompt: 'Comment configurer OSPF sur un routeur Cisco ?',
  },
  {
    label: 'Sécuriser les accès',
    prompt: 'Comment sécuriser les mots de passe et l’accès administrateur ?',
  },
  {
    label: 'Commandes show clés',
    prompt:
      'Quelle commande affiche la table de routage, les interfaces, les VLAN ou les voisins CDP ?',
  },
];
