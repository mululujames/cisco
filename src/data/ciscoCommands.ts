import type { CiscoCommandEntry } from '../types/cisco';

export const CISCO_COMMANDS: CiscoCommandEntry[] = [
  {
    id: 'show-ip-int-brief',
    command: 'show ip interface brief',
    title: 'Résumé des interfaces IP et de leur état',
    category: 'Diagnostic',
    roleSummary:
      'Affiche un tableau synthétique de toutes les interfaces réseau, de leur adresse IP configurée et de leur état physique et logique.',
    cliMode: 'Router> ou Router# (privilégié recommandé)',
    syntax: 'show ip interface brief [interface-type interface-number]',
    example: 'Router# show ip interface brief',
    expectedOutput: `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     192.168.10.1    YES manual up                    up
GigabitEthernet0/1     10.0.0.1        YES manual administratively down down
Serial0/0/0            unassigned      YES unset  down                  down`,
    parameters: [
      {
        name: 'OK?',
        description:
          'Indique si le matériel de l’interface est reconnu et fonctionnel (YES / NO).',
      },
      {
        name: 'Method',
        description:
          'Origine de l’adresse IP : manual (statique), DHCP, TFTP ou unset (aucune IP).',
      },
      {
        name: 'Status (couche 1)',
        description:
          'État physique du lien : up (câble/signal OK), down (pas de signal), ou administratively down (commande shutdown active).',
      },
      {
        name: 'Protocol (couche 2)',
        description:
          'État du protocole de liaison (Ethernet, PPP, HDLC) : doit être « up » pour que le trafic circule.',
      },
    ],
    negationNote:
      'Commande de lecture seule : il n’existe pas de forme « no » ni « default ».',
    verificationCommands: [
      'show interfaces GigabitEthernet0/0',
      'show ip interface GigabitEthernet0/0',
    ],
    saveCommand:
      'Aucune sauvegarde nécessaire (commande de consultation uniquement).',
    precautions: [
      'Une interface affichant « administratively down / down » nécessite la commande « no shutdown » en mode (config-if)#.',
      'Un état « up / down » signale souvent un problème de couche 2 (encapsulation incompatible, trunk mal négocié ou keepalive).',
    ],
    platformNotes:
      'Disponible universellement sur Cisco IOS, IOS-XE, routeurs ISR/ASR et switches Catalyst L2/L3 (abréviation courante : sh ip int br).',
    riskLevel: 'nominal',
    riskLabel: 'Lecture seule',
  },
  {
    id: 'vlan-creation',
    command: 'vlan <id> / switchport access vlan <id>',
    title: 'Créer un VLAN et affecter un port en mode accès',
    category: 'VLAN & Switching',
    roleSummary:
      'Crée un réseau local virtuel (VLAN) dans la base de données du switch puis assigne un port d’accès à ce VLAN.',
    cliMode: 'Switch(config)# puis Switch(config-vlan)# et Switch(config-if)#',
    syntax:
      'vlan <vlan-id> | name <nom-vlan> | switchport mode access | switchport access vlan <vlan-id>',
    example: `Switch(config)# vlan 10
Switch(config-vlan)# name COMPTA
Switch(config-vlan)# exit
Switch(config)# interface GigabitEthernet0/1
Switch(config-if)# switchport mode access
Switch(config-if)# switchport access vlan 10`,
    expectedOutput: `% Access VLAN does not exist. Creating vlan 10 (si créé automatiquement)
Port Gi0/1 désormais membre actif du VLAN 10 (COMPTA).`,
    parameters: [
      {
        name: '<vlan-id>',
        description:
          'Identifiant numérique du VLAN (1 à 4094 ; plage standard 2 à 1001, étendue 1006 à 4094).',
      },
      {
        name: 'name <nom-vlan>',
        description:
          'Libellé descriptif sans espace recommandé (ex. COMPTA, UTILISATEURS, VOIP).',
      },
      {
        name: 'switchport mode access',
        description:
          'Force le port en mode accès (désactive la négociation DTP trunk).',
      },
    ],
    noCommand: 'no vlan 10 (supprime le VLAN) | no switchport access vlan',
    defaultCommand: 'default interface GigabitEthernet0/1',
    negationNote:
      'Attention : supprimer un VLAN avec « no vlan 10 » rend immédiatement inactifs tous les ports qui y étaient rattachés jusqu’à réaffectation.',
    verificationCommands: [
      'show vlan brief',
      'show interfaces GigabitEthernet0/1 switchport',
    ],
    saveCommand: 'copy running-config startup-config (ou write memory)',
    precautions: [
      'Sur les anciens switchs en mode VTP Client, la création locale d’un VLAN est bloquée.',
      'Les VLAN étendus (1006–4094) exigent « vtp mode transparent » ou VTP v3.',
      'Ne pas laisser des ports inutilisés dans le VLAN 1 par défaut en production.',
    ],
    platformNotes:
      'Sur Catalyst IOS/IOS-XE, les VLAN 1 à 1005 sont stockés dans vlan.dat en flash (indépendant de startup-config en mode VTP Server/Client).',
    fullConfigExample: `! Création du VLAN 10 et configuration du port d'accès
configure terminal
!
vlan 10
 name COMPTA
 exit
!
interface GigabitEthernet0/1
 description Poste comptabilite
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast
 no shutdown
 end
copy running-config startup-config`,
    riskLevel: 'attention',
    riskLabel: 'Impact VLAN',
  },
  {
    id: 'ip-address-interface',
    command: 'ip address <adresse-ip> <masque>',
    title: 'Configurer une adresse IPv4 sur une interface',
    category: 'Interfaces',
    roleSummary:
      'Attribue une adresse IPv4 et un masque de sous-réseau à une interface routée ou à une SVI (interface VLAN), puis active le port.',
    cliMode: 'Router(config-if)# ou Switch(config-if)# (pour SVI)',
    syntax: 'ip address <adresse-ip> <masque-sous-reseau> [secondary]',
    example: `Router(config)# interface GigabitEthernet0/0
Router(config-if)# description Lien LAN Siege
Router(config-if)# ip address 192.168.10.1 255.255.255.0
Router(config-if)# no shutdown`,
    expectedOutput: `%LINK-3-UPDOWN: Interface GigabitEthernet0/0, changed state to up
%LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/0, changed state to up`,
    parameters: [
      {
        name: '<adresse-ip>',
        description: 'Adresse IPv4 hôte valide attribuée à l’interface.',
      },
      {
        name: '<masque-sous-reseau>',
        description:
          'Masque en notation décimale pointée (ex. 255.255.255.0 pour /24).',
      },
      {
        name: 'secondary',
        description:
          'Optionnel : ajoute une adresse IP secondaire sans écraser l’adresse principale.',
      },
    ],
    noCommand: 'no ip address (supprime l’IP) | shutdown (coupe l’interface)',
    defaultCommand: 'default ip address (retire la configuration IP)',
    negationNote:
      'Taper « no ip address » coupe immédiatement toute connectivité IP et les sessions SSH/Telnet passant par cette interface.',
    verificationCommands: [
      'show ip interface brief',
      'show interfaces GigabitEthernet0/0',
      'show running-config interface GigabitEthernet0/0',
    ],
    saveCommand: 'copy running-config startup-config',
    precautions: [
      'Sur un routeur, toutes les interfaces physiques sont « shutdown » par défaut : ne jamais oublier « no shutdown ».',
      'Sur un switch L2, une adresse IP se configure sur « interface vlan <id> » (SVI) et non sur un port L2, sauf port routé (« no switchport ») sur switch L3.',
      'Changer l’IP sur l’interface que vous utilisez en SSH entraîne la perte immédiate de votre session distante.',
    ],
    platformNotes:
      'Identique sur IOS et IOS-XE. La commande « no switchport » requiert un switch Catalyst L3 (ex. C9200/C9300, C3650/C3850).',
    fullConfigExample: `! Configuration d'une interface LAN sur routeur Cisco
configure terminal
!
interface GigabitEthernet0/0
 description Passerelle LAN Utilisateurs
 ip address 192.168.10.1 255.255.255.0
 no shutdown
 exit
!
end
copy running-config startup-config`,
    riskLevel: 'attention',
    riskLabel: 'Risque coupure',
  },
  {
    id: 'ssh-configuration',
    command: 'transport input ssh / crypto key generate rsa',
    title: 'Configurer SSH v2 et désactiver Telnet',
    category: 'Sécurité',
    roleSummary:
      'Active l’accès administrateur chiffré via SSH version 2 en générant une paire de clés RSA et en interdisant Telnet sur les lignes VTY.',
    cliMode: 'Router(config)# et Router(config-line)#',
    syntax:
      'hostname <nom> | ip domain-name <domaine> | crypto key generate rsa modulus 2048 | transport input ssh',
    example: `Router(config)# hostname R1-SIEGE
R1-SIEGE(config)# ip domain-name entreprise.local
R1-SIEGE(config)# username admin privilege 15 secret MotDePasseFort!
R1-SIEGE(config)# crypto key generate rsa modulus 2048
R1-SIEGE(config)# ip ssh version 2
R1-SIEGE(config)# line vty 0 4
R1-SIEGE(config-line)# login local
R1-SIEGE(config-line)# transport input ssh`,
    expectedOutput: `The name for the keys will be: R1-SIEGE.entreprise.local
% The key modulus size is 2048 bits
% Generating 2048 bit RSA keys, keys will be non-exportable...[OK]
*Mar 1 00:05:12: %SSH-5-ENABLED: SSH 1.99 has been enabled`,
    parameters: [
      {
        name: 'ip domain-name',
        description:
          'Obligatoire avant de générer les clés RSA (sert à nommer la clé).',
      },
      {
        name: 'modulus 2048',
        description:
          'Taille de clé recommandée (minimum 1024 bits pour SSH v2, 2048 recommandé).',
      },
      {
        name: 'login local',
        description:
          'Authentifie les connexions VTY avec la base locale « username ... secret ».',
      },
      {
        name: 'transport input ssh',
        description:
          'N’autorise que SSH sur les lignes distantes et bloque Telnet (en clair).',
      },
    ],
    noCommand: 'no ip ssh version 2 | transport input all | crypto key zeroize rsa',
    defaultCommand: 'default transport input (revient souvent à none ou all selon IOS)',
    negationNote:
      'Exécuter « crypto key zeroize rsa » supprime les clés et désactive immédiatement SSH.',
    verificationCommands: [
      'show ip ssh',
      'show ssh',
      'show running-config | section line vty',
    ],
    saveCommand: 'copy running-config startup-config',
    precautions: [
      'Vérifier la présence d’un compte « username ... secret » AVANT de passer « login local » et « transport input ssh », sous peine de verrouiller l’accès distant.',
      'Ne pas utiliser le nom d’hôte par défaut « Router » ou « Switch » pour générer les clés RSA.',
      'Sur IOS-XE récent, vérifier aussi les ACL éventuelles (« access-class ») appliquées aux lignes VTY.',
    ],
    platformNotes:
      'Exige une image IOS avec fonctionnalités cryptographiques (k9 / Security). Certaines anciennes plateformes utilisent « ip domain name » (avec espace) en IOS-XE.',
    fullConfigExample: `! Sécurisation complète de l'accès distant en SSH v2
configure terminal
!
hostname R1-SIEGE
ip domain-name entreprise.local
!
! Création du compte administrateur chiffré
username admin privilege 15 secret M0tDeP@sseComplexe!
!
! Génération des clés RSA 2048 bits et activation SSHv2
crypto key generate rsa general-keys modulus 2048
ip ssh version 2
ip ssh time-out 60
ip ssh authentication-retries 3
!
! Restriction des lignes VTY à SSH uniquement
line vty 0 15
 login local
 transport input ssh
 exec-timeout 10 0
 exit
!
end
copy running-config startup-config`,
    riskLevel: 'critique',
    riskLabel: 'Verrouillage possible',
  },
  {
    id: 'static-route',
    command: 'ip route <réseau> <masque> <next-hop | interface>',
    title: 'Configurer une route statique ou par défaut',
    category: 'Routage',
    roleSummary:
      'Ajoute manuellement un chemin vers un réseau distant (ou une route par défaut 0.0.0.0/0) dans la table de routage IPv4.',
    cliMode: 'Router(config)# ou Switch(config)# (switch L3 avec ip routing)',
    syntax:
      'ip route <prefixe-reseau> <masque> {<ip-prochain-saut> | <interface-sortie>} [distance-administrative] [name <libelle>]',
    example: `Router(config)# ip route 10.20.0.0 255.255.0.0 192.168.1.254 name Vers-Site-B
Router(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.1`,
    expectedOutput: `La route apparaît avec le code « S » (ou « S* » pour la route par défaut) dans « show ip route ».`,
    parameters: [
      {
        name: '<prefixe-reseau> <masque>',
        description:
          'Sous-réseau de destination. Utiliser 0.0.0.0 0.0.0.0 pour la route par défaut.',
      },
      {
        name: '<ip-prochain-saut>',
        description:
          'Adresse IP du routeur voisin (next-hop) vers lequel transférer les paquets.',
      },
      {
        name: 'distance-administrative',
        description:
          'Optionnel (1 par défaut) : augmenter (ex. 250) pour créer une route statique flottante de secours.',
      },
    ],
    noCommand: 'no ip route 10.20.0.0 255.255.0.0 192.168.1.254',
    defaultCommand: 'Aucune commande « default ip route » (utiliser « no ip route »)',
    negationNote:
      'La commande « no ip route » doit correspondre exactement au préfixe et au masque configurés.',
    verificationCommands: [
      'show ip route static',
      'show ip route 10.20.0.0',
      'ping 10.20.0.1',
    ],
    saveCommand: 'copy running-config startup-config',
    precautions: [
      'Sur un réseau Ethernet multi-accès, privilégier l’adresse IP du next-hop plutôt que l’interface de sortie seule (évite une explosion des requêtes Proxy ARP).',
      'Sur un switch L3 (Catalyst 3650/9300), le routage doit être activé avec « ip routing » en mode global ; sur un switch L2 pur, utiliser « ip default-gateway » pour la gestion.',
      'Une route statique n’est installée dans la table de routage que si le next-hop est joignable.',
    ],
    platformNotes:
      'Universel sur IOS et IOS-XE. Pour les VRF, ajouter « vrf <nom> » après « ip route ».',
    fullConfigExample: `! Routage statique vers site distant et passerelle par défaut
configure terminal
!
! Route statique principale vers le LAN du site B
ip route 10.20.0.0 255.255.0.0 192.168.1.254 name LAN-Site-B
!
! Route statique flottante de secours (AD = 200) via lien secondaire
ip route 10.20.0.0 255.255.0.0 192.168.2.254 200 name Secours-Site-B
!
! Route par défaut vers Internet
ip route 0.0.0.0 0.0.0.0 203.0.113.1
!
end
copy running-config startup-config`,
    riskLevel: 'attention',
    riskLabel: 'Impact routage',
  },
  {
    id: 'router-ospf',
    command: 'router ospf <process-id>',
    title: 'Configurer le routage dynamique OSPF',
    category: 'Routage',
    roleSummary:
      'Active le protocole de routage dynamique OSPF et déclare les réseaux ou interfaces participant à une aire (area) donnée.',
    cliMode: 'Router(config)# puis Router(config-router)#',
    syntax:
      'router ospf <id-processus> | router-id <ip> | network <reseau> <masque-generique> area <id-aire>',
    example: `Router(config)# router ospf 1
Router(config-router)# router-id 1.1.1.1
Router(config-router)# network 192.168.10.0 0.0.0.255 area 0
Router(config-router)# passive-interface GigabitEthernet0/0`,
    expectedOutput: `%OSPF-5-ADJCHG: Process 1, Nbr 2.2.2.2 on GigabitEthernet0/1 from LOADING to FULL, Loading Done`,
    parameters: [
      {
        name: '<id-processus>',
        description:
          'Numéro local au routeur (1 à 65535), n’a pas besoin d’être identique entre voisins.',
      },
      {
        name: '<masque-generique> (wildcard)',
        description:
          'Inverse du masque de sous-réseau : 0.0.0.255 correspond à /24 (255.255.255.0).',
      },
      {
        name: 'area <id-aire>',
        description:
          'Numéro d’aire OSPF (0 = aire backbone obligatoire pour l’interconnexion).',
      },
      {
        name: 'passive-interface',
        description:
          'Annonce le réseau LAN sans envoyer de paquets Hello OSPF vers les postes utilisateurs.',
      },
    ],
    noCommand: 'no router ospf 1 (supprime tout le processus OSPF)',
    defaultCommand: 'default router-id (dans config-router)',
    negationNote:
      'Exécuter « no router ospf 1 » fait tomber toutes les adjacences et efface les routes apprises via OSPF.',
    verificationCommands: [
      'show ip ospf neighbor',
      'show ip route ospf',
      'show ip ospf interface brief',
    ],
    saveCommand: 'copy running-config startup-config',
    precautions: [
      'Erreur classique : saisir un masque normal (255.255.255.0) au lieu d’un masque wildcard (0.0.0.255).',
      'Modifier le « router-id » à chaud nécessite « clear ip ospf process » (coupe brièvement les adjacences).',
      'Les timers Hello/Dead, le MTU et l’ID d’aire doivent correspondre entre voisins.',
    ],
    platformNotes:
      'Nécessite une licence IP Base / Network Essentials ou supérieure sur certains switches Catalyst. Alternative possible sur interface : « ip ospf 1 area 0 ».',
    fullConfigExample: `! Configuration OSPF mono-aire (Area 0) avec interfaces passives
configure terminal
!
router ospf 1
 router-id 1.1.1.1
 ! Annonce du LAN utilisateurs et du lien inter-routeurs
 network 192.168.10.0 0.0.0.255 area 0
 network 10.0.0.0 0.0.0.3 area 0
 ! Sécurisation du LAN : pas de Hello OSPF vers les PC
 passive-interface GigabitEthernet0/0
 exit
!
end
copy running-config startup-config`,
    riskLevel: 'attention',
    riskLabel: 'Impact routage',
  },
  {
    id: 'password-security',
    command: 'enable secret / service password-encryption',
    title: 'Sécuriser les mots de passe et l’accès console/VTY',
    category: 'Sécurité',
    roleSummary:
      'Protège le mode privilégié par un hachage robuste (scrypt/SHA256) et chiffre les mots de passe en clair stockés dans la configuration.',
    cliMode: 'Router(config)# et Router(config-line)#',
    syntax:
      'enable secret <mot-de-passe> | service password-encryption | security passwords min-length <n>',
    example: `Router(config)# enable secret AdminPrivil3ge!
Router(config)# service password-encryption
Router(config)# security passwords min-length 10
Router(config)# banner motd # Acces reserve aux administrateurs autorises #`,
    expectedOutput: `Dans « show running-config », le secret apparaît haché ($9$ ou $8$ ou $5$) et les anciens mots de passe type 0 passent en type 7.`,
    parameters: [
      {
        name: 'enable secret',
        description:
          'Remplace « enable password » (obsolète) par un hachage fort pour passer en mode #.',
      },
      {
        name: 'service password-encryption',
        description:
          'Masque (type 7) les mots de passe console/VTY dans la configuration affichée.',
      },
      {
        name: 'banner motd',
        description:
          'Affiche un avertissement légal avant l’invite de connexion.',
      },
    ],
    noCommand: 'no enable secret | no service password-encryption',
    defaultCommand: 'no service password-encryption (désactivé par défaut)',
    negationNote:
      'Désactiver « service password-encryption » n’annule pas le chiffrement des mots de passe déjà enregistrés en type 7, mais les nouveaux resteront en clair.',
    verificationCommands: [
      'show running-config | include enable|password|username',
    ],
    saveCommand: 'copy running-config startup-config',
    precautions: [
      'Attention au chiffrement Type 7 : il est facilement réversible ; privilégier toujours « secret » (MD5/SHA256/scrypt) pour « enable » et « username ».',
      'Ne pas oublier de tester la connexion dans une seconde session avant de fermer la session courante.',
    ],
    platformNotes:
      'Sur IOS 15.x et IOS-XE, préférer « enable algorithm-type scrypt secret <mdp> » (type 9) lorsque disponible.',
    riskLevel: 'attention',
    riskLabel: 'Accès admin',
  },
  {
    id: 'show-ip-route',
    command: 'show ip route',
    title: 'Afficher la table de routage IPv4',
    category: 'Diagnostic',
    roleSummary:
      'Affiche toutes les routes connues par l’équipement (connectées, locales, statiques, OSPF, EIGRP, BGP) ainsi que la passerelle de dernier recours.',
    cliMode: 'Router> ou Router#',
    syntax: 'show ip route [connected | static | ospf | eigrp | bgp | <adresse-ip>]',
    example: 'Router# show ip route',
    expectedOutput: `Gateway of last resort is 203.0.113.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 203.0.113.1
      192.168.10.0/24 is variably subnetted, 2 subnets, 2 masks
C        192.168.10.0/24 is directly connected, GigabitEthernet0/0
L        192.168.10.1/32 is directly connected, GigabitEthernet0/0
O     10.20.0.0/16 [110/2] via 10.0.0.2, 01:14:22, GigabitEthernet0/1`,
    parameters: [
      {
        name: 'C / L',
        description:
          'C = Réseau directement connecté ; L = Adresse IP locale de l’interface (/32).',
      },
      {
        name: 'S / S*',
        description: 'Route statique ; l’astérisque (*) indique une candidate par défaut.',
      },
      {
        name: 'O / D / B',
        description: 'O = OSPF, D = EIGRP, B = BGP.',
      },
      {
        name: '[110/2]',
        description:
          '[Distance Administrative / Métrique]. Plus la distance est basse, plus la source est prioritaire.',
      },
    ],
    negationNote: 'Commande de diagnostic en lecture seule.',
    verificationCommands: [
      'show ip route summary',
      'show ip cef',
    ],
    saveCommand: 'Aucune sauvegarde nécessaire.',
    precautions: [
      'Sur un switch L2 sans « ip routing », la table est vide ou minimale (utiliser « show ip default-gateway »).',
      'Si « Gateway of last resort is not set », aucun trafic vers des réseaux inconnus ne pourra sortir.',
    ],
    platformNotes:
      'Pour consulter une VRF spécifique, utiliser « show ip route vrf <nom-vrf> ».',
    riskLevel: 'nominal',
    riskLabel: 'Lecture seule',
  },
  {
    id: 'show-cdp-neighbors',
    command: 'show cdp neighbors [detail]',
    title: 'Découvrir les équipements Cisco directement connectés',
    category: 'Diagnostic',
    roleSummary:
      'Liste les équipements Cisco voisins détectés sur la couche 2 (nom d’hôte, port local, modèle, port distant et adresse IP avec « detail »).',
    cliMode: 'Router> ou Router#',
    syntax: 'show cdp neighbors [interface] [detail]',
    example: 'Switch# show cdp neighbors detail',
    expectedOutput: `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
SW-ETAGE-2       Gig 0/24          154              S I   WS-C2960X Gig 0/1
R1-SIEGE         Gig 0/1           139              R S I ISR4331   Gig 0/0/0`,
    parameters: [
      {
        name: 'Local Intrfce',
        description: 'Interface de votre équipement sur laquelle le voisin est branché.',
      },
      {
        name: 'Capability',
        description: 'R = Router, S = Switch, I = IGMP, H = Host, P = Phone.',
      },
      {
        name: 'Port ID',
        description: 'Port physique de l’équipement distant.',
      },
      {
        name: 'detail',
        description:
          'Affiche l’adresse IP de gestion, la version IOS et le VLAN natif du voisin.',
      },
    ],
    noCommand: 'no cdp run (global) | no cdp enable (par interface)',
    defaultCommand: 'cdp run (activé par défaut sur la plupart des IOS)',
    negationNote:
      'Désactiver CDP sur les ports exposés vers Internet/clients (« no cdp enable ») évite de divulguer le modèle et la version IOS.',
    verificationCommands: ['show cdp', 'show lldp neighbors'],
    saveCommand: 'Aucune sauvegarde nécessaire (sauf si modification de cdp run/enable).',
    precautions: [
      'CDP est propriétaire Cisco : pour détecter des équipements tiers (HP/Aruba, Juniper, Linux), activer LLDP (« lldp run ») et utiliser « show lldp neighbors ».',
    ],
    platformNotes: 'Standard sur IOS et IOS-XE. Activé par défaut.',
    riskLevel: 'nominal',
    riskLabel: 'Lecture seule',
  },
  {
    id: 'trunk-allowed-vlan',
    command: 'switchport trunk allowed vlan add <id>',
    title: 'Ajouter un VLAN sur un lien Trunk sans écraser les existants',
    category: 'VLAN & Switching',
    roleSummary:
      'Autorise un ou plusieurs VLAN supplémentaires sur une interface trunk 802.1Q sans couper les VLAN déjà en production.',
    cliMode: 'Switch(config-if)#',
    syntax: 'switchport trunk allowed vlan {add | remove | all | none} <vlan-list>',
    example: `Switch(config)# interface GigabitEthernet0/24
Switch(config-if)# switchport trunk allowed vlan add 20,30`,
    expectedOutput: `Les VLAN 20 et 30 s’ajoutent à la liste existante sans interruption du trafic des autres VLAN.`,
    parameters: [
      {
        name: 'add <vlan-list>',
        description:
          'Mot-clé indispensable pour ajouter des VLAN à la liste actuelle.',
      },
      {
        name: 'remove <vlan-list>',
        description: 'Retire proprement un VLAN précis du trunk.',
      },
    ],
    noCommand: 'no switchport trunk allowed vlan (réautorise tous les VLAN 1–4094)',
    defaultCommand: 'default switchport trunk allowed vlan',
    negationNote:
      'Oublier « add » remplace toute la liste existante par le seul VLAN saisi.',
    verificationCommands: [
      'show interfaces trunk',
      'show running-config interface GigabitEthernet0/24',
    ],
    saveCommand: 'copy running-config startup-config',
    precautions: [
      'RISQUE CRITIQUE : Taper « switchport trunk allowed vlan 20 » SANS le mot-clé « add » supprime immédiatement tous les autres VLAN (y compris le VLAN de gestion !) et peut isoler le switch à distance.',
      'Vérifier toujours la liste actuelle avec « show interfaces trunk » avant toute modification.',
    ],
    platformNotes: 'Identique sur Catalyst IOS et IOS-XE.',
    riskLevel: 'critique',
    riskLabel: 'Risque coupure majeure',
  },
  {
    id: 'copy-run-start',
    command: 'copy running-config startup-config',
    title: 'Sauvegarder la configuration active en NVRAM',
    category: 'Système',
    roleSummary:
      'Enregistre la configuration actuellement active en mémoire vive (RAM) vers la mémoire non volatile (NVRAM) afin qu’elle persiste après redémarrage.',
    cliMode: 'Router# ou Switch# (mode privilégié)',
    syntax: 'copy running-config startup-config (ou write memory)',
    example: `Router# copy running-config startup-config
Destination filename [startup-config]? [Appuyer sur Entrée]`,
    expectedOutput: `Building configuration...
[OK]`,
    parameters: [
      {
        name: 'running-config',
        description: 'Configuration en cours d’exécution dans la RAM.',
      },
      {
        name: 'startup-config',
        description: 'Fichier de configuration chargé au démarrage dans la NVRAM.',
      },
      {
        name: 'write memory (wr)',
        description:
          'Alias historique plus rapide ne demandant pas de confirmation de nom de fichier.',
      },
    ],
    negationNote:
      'Commande de sauvegarde : l’équivalent inverse destructif est « erase startup-config » (voir avertissements).',
    verificationCommands: [
      'show startup-config',
      'show archive config differences',
    ],
    saveCommand: 'C’est précisément la commande de sauvegarde finale.',
    precautions: [
      'Avant de sauvegarder à distance lors d’une modification risquée, utiliser « reload in 10 » comme filet de sécurité, tester la connectivité, puis annuler avec « reload cancel » avant de sauvegarder.',
      'Ne jamais sauvegarder une configuration contenant une erreur qui vient de couper un accès tant qu’elle n’est pas validée.',
    ],
    platformNotes:
      'Sur Cisco IOS et IOS-XE classiques, « copy running-config startup-config » et « write memory » sont pris en charge. Sur NX-OS, utiliser « copy running-config startup-config ».',
    riskLevel: 'nominal',
    riskLabel: 'Recommandée',
  },
  {
    id: 'erase-startup-config',
    command: 'erase startup-config',
    title: 'Effacer la configuration de démarrage (DANGER)',
    category: 'Système',
    roleSummary:
      'Supprime intégralement le fichier startup-config en NVRAM pour réinitialiser l’équipement aux paramètres d’usine au prochain redémarrage.',
    cliMode: 'Router# ou Switch# (mode privilégié)',
    syntax: 'erase startup-config (suivi généralement de reload)',
    example: `Switch# erase startup-config
Erasing the nvram filesystem will remove all configuration files! Continue? [confirm]`,
    expectedOutput: `[OK]
Erase of nvram: complete`,
    parameters: [
      {
        name: 'startup-config',
        description: 'Cible la configuration sauvegardée en NVRAM.',
      },
    ],
    negationNote:
      'Action irréversible une fois confirmée, à moins de resauvegarder la running-config tant que l’équipement n’a pas redémarré.',
    verificationCommands: ['show startup-config (doit indiquer "is not present")'],
    saveCommand:
      'Ne PAS exécuter copy run start si votre objectif est la remise à zéro.',
    precautions: [
      'COMMANDE DESTRUCTIVE : Entraîne la perte totale de la configuration sauvegardée (interfaces, routage, mots de passe, SSH) dès le prochain « reload ».',
      'Sur un switch, « erase startup-config » ne supprime PAS la base des VLAN : il faut aussi supprimer « delete flash:vlan.dat » si une remise à zéro complète est voulue.',
      'Toujours sauvegarder la configuration actuelle sur un serveur TFTP/SFTP ou en local avant d’exécuter cette commande.',
    ],
    platformNotes:
      'Sur IOS/IOS-XE, « write erase » est un synonyme de « erase startup-config ».',
    riskLevel: 'critique',
    riskLabel: 'Action destructive',
  },
];
