# GUARDIAN pour Windows

Ces fichiers renforcent la protection d'un ordinateur Windows où l'extension GUARDIAN est installée. Ils ferment les portes de sortie les plus simples pour un enfant.

## Ce que fait « Protéger cet ordinateur »

1. **DNS familial.** L'ordinateur passe par Cloudflare for Families (1.1.1.3 et 1.0.0.3). Les sites pour adultes sont bloqués **dans tous les navigateurs et toutes les applications**, même si l'extension est retirée.
2. **Règles des navigateurs** (Edge, Chrome et Firefox) :
   - la navigation privée est interdite ;
   - la session invité et la création d'un nouveau profil sont interdites ;
   - Google et Bing sont forcés en recherche protégée, et YouTube en mode restreint strict ;
   - le « DNS sécurisé » du navigateur est coupé, pour qu'il ne contourne pas le DNS familial.
3. **Sauvegarde.** Les réglages d'origine sont enregistrés dans `C:\ProgramData\GUARDIAN\sauvegarde-windows.json`. C'est ce fichier qui permet de tout annuler.

## Comment s'en servir

| Fichier | Rôle |
|---|---|
| `Proteger-cet-ordinateur.cmd` | Met la protection. Windows demande l'autorisation administrateur : répondre **Oui**. |
| `Verifier-la-protection.cmd` | Montre ce qui est en place. Ne change rien. |
| `Annuler-la-protection.cmd` | Remet l'ordinateur exactement comme avant. |

Il suffit de double-cliquer. Les trois fichiers doivent rester dans le même dossier que `guardian-windows.ps1`.

Après « Protéger », fermez puis rouvrez les navigateurs. Pour voir les règles appliquées, ouvrez `edge://policy` ou `chrome://policy`.

Pour une personne plus technique, l'essai à blanc montre ce qui serait changé sans rien toucher :

```
powershell -ExecutionPolicy Bypass -File guardian-windows.ps1 -Action Proteger -Simulation
```

## À savoir avant d'installer

- **Le compte de l'enfant doit être un compte standard, pas administrateur.** Sinon, l'enfant peut tout défaire. Le programme affiche la liste des administrateurs de l'ordinateur pour vous aider à vérifier.
- **Les règles s'appliquent à tous les comptes de l'ordinateur**, y compris celui du parent.
- Les navigateurs affichent « Géré par votre organisation ». C'est normal : c'est ainsi que Windows signale ces règles.
- Sur un ordinateur portable, le DNS familial reste actif sur tous les réseaux (maison, école, partage de connexion du téléphone).
- Si l'enfant retire l'extension, le parent reçoit une alerte dans l'espace parent. Le DNS familial continue de bloquer les sites pour adultes.

## Limites

- Un enfant qui a le mot de passe d'un compte administrateur peut annuler la protection.
- Un VPN ou un navigateur portable lancé depuis une clé USB peut contourner le DNS. Ces cas demandent un contrôle parental Windows plus poussé, par exemple Microsoft Family Safety.
- Forcer l'installation de l'extension ne sera possible qu'une fois l'extension publiée sur les boutiques Edge et Chrome.
