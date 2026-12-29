<#
  GUARDIAN pour Windows : protège tout l'ordinateur, en complément de l'extension.

  Proteger  (administrateur) :
    - DNS familial de Cloudflare (1.1.1.3) sur les cartes réseau de l'ordinateur :
      les sites pour adultes sont bloqués dans TOUS les navigateurs, même si
      l'extension GUARDIAN est retirée (comme le VPN de l'appli Android) ;
    - règles d'Edge, de Chrome et de Firefox : navigation privée interdite, pas de
      session invité ni de nouveau profil, recherche protégée et YouTube restreint
      forcés, DNS chiffré du navigateur coupé (pour qu'il passe par le DNS familial).
  Annuler   (administrateur) : remet exactement les réglages d'avant (sauvegardés).
  Verifier  : montre l'état, sans rien changer.

  Options : -Simulation (montre ce qui serait fait, sans rien changer)
            -SansPause  (ne pas attendre « Entrée » à la fin)

  Un enfant sur une session Windows standard (non administrateur) ne peut défaire
  aucun de ces réglages.
#>
param(
  [ValidateSet('Proteger', 'Annuler', 'Verifier')]
  [string]$Action = 'Verifier',
  [switch]$Simulation,
  [switch]$SansPause
)

$ErrorActionPreference = 'Stop'
$Version = '1.0.0'
$Dossier = Join-Path $env:ProgramData 'GUARDIAN'
$Sauvegarde = Join-Path $Dossier 'sauvegarde-windows.json'

# Cloudflare for Families : logiciels malveillants et contenus pour adultes bloqués.
$DnsFamilial = @('1.1.1.3', '1.0.0.3', '2606:4700:4700::1113', '2606:4700:4700::1003')

$Edge = 'HKLM:\SOFTWARE\Policies\Microsoft\Edge'
$Chrome = 'HKLM:\SOFTWARE\Policies\Google\Chrome'
$Firefox = 'HKLM:\SOFTWARE\Policies\Mozilla\Firefox'

$Regles = @(
  @{ Cle = $Edge; Nom = 'InPrivateModeAvailability'; Type = 'DWord'; Valeur = 1; Texte = 'Edge : navigation InPrivate interdite' }
  @{ Cle = $Edge; Nom = 'BrowserGuestModeEnabled'; Type = 'DWord'; Valeur = 0; Texte = 'Edge : pas de session invité' }
  @{ Cle = $Edge; Nom = 'BrowserAddProfileEnabled'; Type = 'DWord'; Valeur = 0; Texte = 'Edge : pas de nouveau profil' }
  @{ Cle = $Edge; Nom = 'ForceBingSafeSearch'; Type = 'DWord'; Valeur = 2; Texte = 'Edge : Bing en recherche protégée stricte' }
  @{ Cle = $Edge; Nom = 'ForceGoogleSafeSearch'; Type = 'DWord'; Valeur = 1; Texte = 'Edge : Google en recherche protégée' }
  @{ Cle = $Edge; Nom = 'ForceYouTubeRestrict'; Type = 'DWord'; Valeur = 2; Texte = 'Edge : YouTube en mode restreint strict' }
  @{ Cle = $Edge; Nom = 'DnsOverHttpsMode'; Type = 'String'; Valeur = 'off'; Texte = 'Edge : passe par le DNS familial' }
  @{ Cle = $Chrome; Nom = 'IncognitoModeAvailability'; Type = 'DWord'; Valeur = 1; Texte = 'Chrome : navigation privée interdite' }
  @{ Cle = $Chrome; Nom = 'BrowserGuestModeEnabled'; Type = 'DWord'; Valeur = 0; Texte = 'Chrome : pas de session invité' }
  @{ Cle = $Chrome; Nom = 'BrowserAddPersonEnabled'; Type = 'DWord'; Valeur = 0; Texte = 'Chrome : pas de nouveau profil' }
  @{ Cle = $Chrome; Nom = 'ForceGoogleSafeSearch'; Type = 'DWord'; Valeur = 1; Texte = 'Chrome : Google en recherche protégée' }
  @{ Cle = $Chrome; Nom = 'ForceYouTubeRestrict'; Type = 'DWord'; Valeur = 2; Texte = 'Chrome : YouTube en mode restreint strict' }
  @{ Cle = $Chrome; Nom = 'DnsOverHttpsMode'; Type = 'String'; Valeur = 'off'; Texte = 'Chrome : passe par le DNS familial' }
  @{ Cle = $Firefox; Nom = 'DisablePrivateBrowsing'; Type = 'DWord'; Valeur = 1; Texte = 'Firefox : navigation privée interdite' }
  @{ Cle = "$Firefox\DNSOverHTTPS"; Nom = 'Enabled'; Type = 'DWord'; Valeur = 0; Texte = 'Firefox : passe par le DNS familial' }
  @{ Cle = "$Firefox\DNSOverHTTPS"; Nom = 'Locked'; Type = 'DWord'; Valeur = 1; Texte = 'Firefox : réglage DNS verrouillé' }
)

# --- Outils ------------------------------------------------------------------------

function Ecrire([string]$Texte, [string]$Couleur = 'Gray') { Write-Host $Texte -ForegroundColor $Couleur }
function Titre([string]$Texte) { Write-Host ''; Write-Host $Texte -ForegroundColor Cyan }

function Est-Administrateur {
  $moi = [Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
  return $moi.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Fin {
  if (-not $SansPause) {
    Write-Host ''
    Read-Host 'Appuyez sur Entrée pour fermer' | Out-Null
  }
}

# Cartes réseau de l'ordinateur (Wi-Fi, Ethernet), même débranchées : le DNS reste
# en place quand l'ordinateur change de réseau Wi-Fi.
function Cartes { Get-NetAdapter -Physical | Sort-Object Name }

# DNS écrit à la main sur une carte (sinon : automatique, donné par la box ou le téléphone).
function Dns-Fixe($Carte, [string]$Famille) {
  $pile = if ($Famille -eq 'IPv6') { 'Tcpip6' } else { 'Tcpip' }
  $cle = "HKLM:\SYSTEM\CurrentControlSet\Services\$pile\Parameters\Interfaces\$($Carte.InterfaceGuid)"
  $valeur = (Get-ItemProperty -Path $cle -Name NameServer -ErrorAction SilentlyContinue).NameServer
  if ([string]::IsNullOrWhiteSpace($valeur)) { return @() }
  return @($valeur -split '[ ,]+' | Where-Object { $_ })
}

function Lire-Regle($Regle) {
  $prop = Get-ItemProperty -Path $Regle.Cle -Name $Regle.Nom -ErrorAction SilentlyContinue
  if ($null -eq $prop) { return $null }
  return $prop.($Regle.Nom)
}

function Teste-Blocage {
  # Un site pour adultes connu doit répondre 0.0.0.0 avec le DNS familial.
  try {
    $reponse = Resolve-DnsName -Name 'pornhub.com' -Type A -DnsOnly -QuickTimeout -ErrorAction Stop |
      Where-Object { $_.IPAddress } | Select-Object -First 1
    return ($reponse.IPAddress -eq '0.0.0.0')
  } catch {
    return $false
  }
}

function Comptes-Administrateurs {
  try {
    return @(Get-LocalGroupMember -SID 'S-1-5-32-544' -ErrorAction Stop | ForEach-Object { $_.Name })
  } catch {
    return @()
  }
}

# --- Vérifier ------------------------------------------------------------------------

function Verifier {
  Titre "GUARDIAN pour Windows $Version · état de cet ordinateur"

  Titre 'DNS familial'
  foreach ($carte in Cartes) {
    $serveurs = @((Get-DnsClientServerAddress -InterfaceIndex $carte.ifIndex -ErrorAction SilentlyContinue).ServerAddresses)
    $familial = ($serveurs | Where-Object { $DnsFamilial -contains $_ }).Count -gt 0
    $liste = if ($serveurs.Count) { $serveurs -join ', ' } else { 'aucun' }
    if ($familial) { Ecrire "  [OK] $($carte.Name) : $liste" 'Green' }
    else { Ecrire "  [--] $($carte.Name) : $liste" 'Yellow' }
  }
  if (Teste-Blocage) { Ecrire '  [OK] Test : un site pour adultes est bloqué (0.0.0.0).' 'Green' }
  else { Ecrire '  [--] Test : un site pour adultes n''est pas bloqué par le DNS (ou pas de connexion).' 'Yellow' }

  Titre 'Règles des navigateurs'
  foreach ($regle in $Regles) {
    $actuelle = Lire-Regle $regle
    if ("$actuelle" -eq "$($regle.Valeur)") { Ecrire "  [OK] $($regle.Texte)" 'Green' }
    else { Ecrire "  [--] $($regle.Texte)" 'Yellow' }
  }

  Titre 'Comptes administrateurs'
  $admins = Comptes-Administrateurs
  if ($admins.Count) {
    foreach ($nom in $admins) { Ecrire "  - $nom" }
    Ecrire '  Le compte Windows de l''enfant ne doit PAS être dans cette liste :' 'Yellow'
    Ecrire '  un administrateur peut défaire toutes ces protections.' 'Yellow'
  } else {
    Ecrire '  (liste non disponible sur cet ordinateur)'
  }

  $sauvegardeTexte = if (Test-Path $Sauvegarde) { "oui ($Sauvegarde)" } else { 'non' }
  Titre "Sauvegarde des réglages d'avant : $sauvegardeTexte"
}

# --- Protéger ---------------------------------------------------------------------------

function Proteger {
  Titre "GUARDIAN pour Windows $Version · protéger cet ordinateur"
  if ($Simulation) { Ecrire '  SIMULATION : rien ne sera changé.' 'Yellow' }

  # 1. Sauvegarde des réglages d'avant (une seule fois : la première est la bonne).
  if (Test-Path $Sauvegarde) {
    Ecrire "  Sauvegarde déjà faite le $((Get-Item $Sauvegarde).LastWriteTime) : elle est gardée."
  } else {
    $etat = [ordered]@{
      version = $Version
      date    = (Get-Date).ToString('s')
      cartes  = @(Cartes | ForEach-Object {
          [ordered]@{
            nom  = $_.Name
            guid = "$($_.InterfaceGuid)"
            ipv4 = @(Dns-Fixe $_ 'IPv4')
            ipv6 = @(Dns-Fixe $_ 'IPv6')
          }
        })
      regles  = @($Regles | ForEach-Object {
          $avant = Lire-Regle $_
          [ordered]@{ cle = $_.Cle; nom = $_.Nom; existait = ($null -ne $avant); valeur = $avant }
        })
    }
    if ($Simulation) {
      Ecrire "  Sauvegarderait les réglages actuels dans $Sauvegarde"
    } else {
      New-Item -ItemType Directory -Path $Dossier -Force | Out-Null
      $etat | ConvertTo-Json -Depth 6 | Set-Content -Path $Sauvegarde -Encoding UTF8
      Ecrire "  Réglages d'avant sauvegardés ($Sauvegarde)." 'Green'
    }
  }

  # 2. DNS familial sur chaque carte réseau.
  Titre 'DNS familial (Cloudflare for Families)'
  foreach ($carte in Cartes) {
    if ($Simulation) {
      Ecrire "  Mettrait $($DnsFamilial -join ', ') sur $($carte.Name)"
    } else {
      Set-DnsClientServerAddress -InterfaceIndex $carte.ifIndex -ServerAddresses $DnsFamilial
      Ecrire "  [OK] $($carte.Name)" 'Green'
    }
  }
  if (-not $Simulation) { Clear-DnsClientCache }

  # 3. Règles des navigateurs.
  Titre 'Règles des navigateurs (Edge, Chrome, Firefox)'
  foreach ($regle in $Regles) {
    if ($Simulation) {
      Ecrire "  Écrirait $($regle.Cle)\$($regle.Nom) = $($regle.Valeur) · $($regle.Texte)"
      continue
    }
    if (-not (Test-Path $regle.Cle)) { New-Item -Path $regle.Cle -Force | Out-Null }
    New-ItemProperty -Path $regle.Cle -Name $regle.Nom -PropertyType $regle.Type -Value $regle.Valeur -Force | Out-Null
    Ecrire "  [OK] $($regle.Texte)" 'Green'
  }

  if (-not $Simulation) {
    Titre 'Vérification'
    Start-Sleep -Seconds 2
    if (Teste-Blocage) { Ecrire '  [OK] Les sites pour adultes sont bloqués sur tout l''ordinateur.' 'Green' }
    else { Ecrire '  [!!] Le test de blocage n''a pas répondu (pas de connexion ?). Relancez « Vérifier » plus tard.' 'Yellow' }
    Write-Host ''
    Ecrire 'Fermez puis rouvrez Edge et Chrome pour appliquer leurs règles.' 'Cyan'
    Ecrire 'Edge et Chrome afficheront « géré par votre organisation » : c''est normal.' 'Cyan'
  }
}

# --- Annuler ---------------------------------------------------------------------------

function Annuler {
  Titre "GUARDIAN pour Windows $Version · annuler la protection"
  if ($Simulation) { Ecrire '  SIMULATION : rien ne sera changé.' 'Yellow' }
  if (-not (Test-Path $Sauvegarde)) {
    Ecrire '  Aucune sauvegarde : la protection n''a pas été mise par ce programme. Rien à annuler.' 'Yellow'
    return
  }
  $etat = Get-Content -Path $Sauvegarde -Raw -Encoding UTF8 | ConvertFrom-Json

  Titre 'DNS'
  foreach ($carte in Cartes) {
    $avant = $etat.cartes | Where-Object { $_.guid -eq "$($carte.InterfaceGuid)" } | Select-Object -First 1
    $fixes = @()
    if ($avant) { $fixes = @($avant.ipv4) + @($avant.ipv6) | Where-Object { $_ } }
    if ($Simulation) {
      $texte = if ($fixes.Count) { $fixes -join ', ' } else { 'automatique' }
      Ecrire "  Remettrait $($carte.Name) : $texte"
      continue
    }
    Set-DnsClientServerAddress -InterfaceIndex $carte.ifIndex -ResetServerAddresses
    if ($fixes.Count) {
      Set-DnsClientServerAddress -InterfaceIndex $carte.ifIndex -ServerAddresses $fixes
      Ecrire "  [OK] $($carte.Name) : $($fixes -join ', ')" 'Green'
    } else {
      Ecrire "  [OK] $($carte.Name) : automatique" 'Green'
    }
  }
  if (-not $Simulation) { Clear-DnsClientCache }

  Titre 'Règles des navigateurs'
  foreach ($regle in $etat.regles) {
    if ($Simulation) {
      $texte = if ($regle.existait) { "remettrait $($regle.valeur)" } else { 'supprimerait' }
      Ecrire "  $($regle.cle)\$($regle.nom) : $texte"
      continue
    }
    if ($regle.existait) {
      Set-ItemProperty -Path $regle.cle -Name $regle.nom -Value $regle.valeur
    } else {
      Remove-ItemProperty -Path $regle.cle -Name $regle.nom -ErrorAction SilentlyContinue
    }
  }
  if (-not $Simulation) {
    # Clés devenues vides : retirées, pour que les navigateurs ne se disent plus « gérés ».
    foreach ($cle in @("$Firefox\DNSOverHTTPS", $Firefox, $Edge, $Chrome)) {
      if ((Test-Path $cle) -and -not (Get-ChildItem $cle) -and -not (Get-Item $cle).Property) {
        Remove-Item -Path $cle -ErrorAction SilentlyContinue
      }
    }
    Remove-Item -Path $Sauvegarde -Force
    Ecrire '  [OK] Règles d''avant remises.' 'Green'
    Write-Host ''
    Ecrire 'Protection retirée. Fermez puis rouvrez les navigateurs.' 'Cyan'
  }
}

# --- Lancement -------------------------------------------------------------------------

if ($Action -ne 'Verifier' -and -not $Simulation -and -not (Est-Administrateur)) {
  # Windows demande l'accord de l'administrateur, puis relance ce programme.
  $arguments = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$PSCommandPath`"", '-Action', $Action)
  if ($SansPause) { $arguments += '-SansPause' }
  try {
    Start-Process -FilePath 'powershell.exe' -Verb RunAs -ArgumentList $arguments
  } catch {
    Ecrire 'Il faut accepter la demande de Windows (compte administrateur) pour continuer.' 'Yellow'
    Fin
  }
  exit
}

try {
  switch ($Action) {
    'Proteger' { Proteger }
    'Annuler' { Annuler }
    'Verifier' { Verifier }
  }
} catch {
  Write-Host ''
  Ecrire "Erreur : $($_.Exception.Message)" 'Red'
  Ecrire 'Rien n''a été perdu : relancez, ou utilisez « Annuler » pour revenir aux réglages d''avant.' 'Yellow'
}
Fin
