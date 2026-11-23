# =============================================================
# Lance Mistral Vibe (CLI, mode non interactif) sur UN ticket, dans SON worktree.
# =============================================================
# Utilisé par l'intégrateur (Claude Code) pour déléguer un ticket à Mistral.
#
# Cadre de sécurité imposé à Mistral :
#   - il ne travaille QUE dans le worktree du ticket (--workdir) ;
#   - modifications de fichiers acceptées automatiquement (accept-edits) ;
#   - outils shell (bash/shell) et web (web_fetch/web_search) DÉSACTIVÉS :
#     Mistral ne fait aucun git, aucune commande, aucun accès réseau ;
#   - limites de durée et de coût.
# Le git (création de branche, commit, merge) reste à l'intégrateur.
#
# Prérequis : CLI installé (`uv tool install mistral-vibe`), clé API configurée.
#
# Exemple :
#   .\docs\reprise\outils\lancer-mistral.ps1 -Branche t-105-vitrine-publique `
#       -Consigne C:\chemin\consigne-T-105.md -Journal C:\chemin\T-105.log
# =============================================================
param(
    [Parameter(Mandatory)] [string] $Branche,      # ex. t-105-vitrine-publique
    [Parameter(Mandatory)] [string] $Consigne,     # fichier texte du prompt
    [Parameter(Mandatory)] [string] $Journal,      # fichier de sortie (réponse de Mistral)
    [string] $Base = 'docs/plan-reprise',
    [int]    $DureeMax = 1800,                     # secondes
    [double] $CoutMax = 3.0                        # dollars
)

$ErrorActionPreference = 'Stop'
$depot = Resolve-Path (Join-Path $PSScriptRoot '..\..\..')
$wt = Join-Path (Split-Path $depot -Parent) "csbkarate-wt\$Branche"
$vibe = Join-Path $env:USERPROFILE '.local\bin\vibe.exe'

if (-not (Test-Path $vibe)) { throw "CLI Mistral Vibe introuvable : $vibe" }

# Réservation du ticket = création de la branche (refus si elle existe déjà).
if (git -C $depot branch --list $Branche) { throw "La branche $Branche existe deja : ticket deja pris." }
git -C $depot worktree add $wt -b $Branche $Base | Out-Null

& $vibe --prompt-file $Consigne --workdir $wt --trust `
    --approval-policy accept-edits `
    --disabled-tools bash --disabled-tools shell `
    --disabled-tools web_fetch --disabled-tools web_search `
    --time-limit $DureeMax --max-price $CoutMax --output text 2>&1 |
    Where-Object { $_ -notmatch 'keyring' } | Out-File -FilePath $Journal -Encoding utf8

"Termine. Worktree : $wt - journal : $Journal"
