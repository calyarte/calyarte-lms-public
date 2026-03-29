# Guide de Déploiement — CalyarteLMS

Déploiement complet de l'application sur une VM **Google Cloud Platform (Compute Engine)**
via **Docker + docker-compose**, automatisé avec **GitHub Actions**.

---

## Table des matières

1. [Vue d'ensemble de l'architecture](#1-vue-densemble-de-larchitecture)
2. [Prérequis](#2-prérequis)
3. [Étape 1 — Préparer le dépôt GitHub](#3-étape-1--préparer-le-dépôt-github)
4. [Étape 2 — Créer la VM sur GCP](#4-étape-2--créer-la-vm-sur-gcp)
5. [Étape 3 — Configurer la VM](#5-étape-3--configurer-la-vm)
6. [Étape 4 — Variables d'environnement](#6-étape-4--variables-denvironnement)
7. [Étape 5 — Premier déploiement manuel](#7-étape-5--premier-déploiement-manuel)
8. [Étape 6 — GitHub Actions (CI/CD)](#8-étape-6--github-actions-cicd)
9. [Étape 7 — Reverse proxy avec Nginx + HTTPS](#9-étape-7--reverse-proxy-avec-nginx--https)
10. [Opérations courantes](#10-opérations-courantes)
11. [Dépannage](#11-dépannage)

---

## 1. Vue d'ensemble de l'architecture

```
Développeur
    │
    │  git push → main
    ▼
GitHub Repository
    │
    │  GitHub Actions déclenché automatiquement
    │  ┌─────────────────────────────────────┐
    │  │  1. Build image Docker              │
    │  │  2. Push sur GitHub Container       │
    │  │     Registry (ghcr.io)              │
    │  │  3. SSH sur la VM GCP               │
    │  │  4. Pull nouvelle image             │
    │  │  5. docker compose up -d            │
    │  └─────────────────────────────────────┘
    ▼
VM GCP Compute Engine (Linux)
    │
    │  Docker Compose
    ├── Container lms_app  (Next.js :3000)
    │       │  au démarrage : prisma migrate deploy
    └── Container lms_postgres  (PostgreSQL :5432)
            │  Volume persistant postgres_data
```

**Flux d'une requête utilisateur :**
```
Internet → Nginx (port 80/443) → lms_app (port 3000 interne)
```

---

## 2. Prérequis

### Comptes nécessaires
- **Google Cloud Platform** — compte avec facturation activée (le niveau gratuit suffit pour commencer)
- **GitHub** — dépôt du projet (public ou privé)

### Outils à installer en local
- `git`
- `gcloud` CLI — [installation](https://cloud.google.com/sdk/docs/install)
- `ssh` (intégré sur macOS/Linux, Git Bash ou WSL sur Windows)

### Connaissances utiles
- Commandes Linux de base (`ls`, `cd`, `cat`, `nano`/`vim`)
- Notions de Docker (image, container, compose)
- Notions de GitHub (push, secrets)

---

## 3. Étape 1 — Préparer le dépôt GitHub

### 3.1 Pousser le code

Si le dépôt n'existe pas encore :

```bash
# Dans le dossier du projet
git init
git add .
git commit -m "initial commit"
gh repo create calyarte-lms --private --source=. --push
# ou via l'interface GitHub
```

### 3.2 S'assurer que .gitignore est correct

Le fichier `.gitignore` doit contenir **au minimum** :

```
.env
.env.prod
.env.local
node_modules/
.next/
```

> ⚠️ Ne jamais committer `.env.prod` — il contient les secrets de production.

---

## 4. Étape 2 — Créer la VM sur GCP

### 4.1 Créer un projet GCP

1. Aller sur [console.cloud.google.com](https://console.cloud.google.com)
2. Cliquer sur **"Nouveau projet"**
3. Nom : `calyarte-lms` (ou autre)
4. Noter l'**ID du projet** (ex: `calyarte-lms-123456`)

### 4.2 Activer l'API Compute Engine

```bash
gcloud config set project VOTRE_PROJECT_ID
gcloud services enable compute.googleapis.com
```

### 4.3 Créer la VM

Aller dans **Compute Engine → Instances de VM → Créer une instance**
ou via la CLI :

```bash
gcloud compute instances create lms-server \
  --project=VOTRE_PROJECT_ID \
  --zone=europe-west1-b \
  --machine-type=e2-medium \
  --image-family=ubuntu-2204-lts \
  --image-project=ubuntu-os-cloud \
  --boot-disk-size=20GB \
  --boot-disk-type=pd-standard \
  --tags=http-server,https-server
```

**Explication des paramètres :**
- `e2-medium` — 2 vCPU, 4 Go RAM. Suffisant pour une app Next.js + Postgres légère. Passer en `e2-standard-2` si besoin.
- `europe-west1-b` — Zone en Europe (Belgique). Choisir selon la localisation des utilisateurs.
- `ubuntu-2204-lts` — Ubuntu 22.04 LTS, stable et largement documenté.
- `20GB` — Espace disque. Augmenter si beaucoup de données.
- `tags=http-server,https-server` — Nécessaire pour les règles de pare-feu ci-dessous.

### 4.4 Réserver une IP externe statique

Par défaut l'IP externe change à chaque redémarrage. On la fixe :

```bash
gcloud compute addresses create lms-static-ip \
  --region=europe-west1

# Voir l'IP réservée
gcloud compute addresses describe lms-static-ip --region=europe-west1
# Noter l'adresse IP (ex: 34.77.xxx.xxx)

# Associer à la VM
gcloud compute instances delete-access-config lms-server \
  --access-config-name="External NAT" \
  --zone=europe-west1-b

gcloud compute instances add-access-config lms-server \
  --access-config-name="External NAT" \
  --address=34.77.xxx.xxx \
  --zone=europe-west1-b
```

### 4.5 Configurer le pare-feu

Autoriser le trafic HTTP (80) et HTTPS (443) :

```bash
# HTTP
gcloud compute firewall-rules create allow-http \
  --allow=tcp:80 \
  --target-tags=http-server \
  --description="Allow HTTP traffic"

# HTTPS
gcloud compute firewall-rules create allow-https \
  --allow=tcp:443 \
  --target-tags=https-server \
  --description="Allow HTTPS traffic"
```

> Le port 3000 de l'app Next.js n'est **pas** exposé directement à Internet.
> Seul Nginx (ports 80/443) est accessible depuis l'extérieur.

---

## 5. Étape 3 — Configurer la VM

### 5.1 Se connecter en SSH

```bash
gcloud compute ssh lms-server --zone=europe-west1-b
```

Toutes les commandes suivantes s'exécutent **sur la VM**.

### 5.2 Mettre à jour le système

```bash
sudo apt-get update && sudo apt-get upgrade -y
```

### 5.3 Installer Docker

```bash
# Dépendances
sudo apt-get install -y ca-certificates curl gnupg

# Clé GPG officielle Docker
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | \
  sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# Ajouter le dépôt Docker
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Installer Docker Engine + Compose plugin
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io \
  docker-buildx-plugin docker-compose-plugin

# Permettre d'utiliser Docker sans sudo
sudo usermod -aG docker $USER
newgrp docker

# Vérifier
docker --version        # Docker version 25.x.x
docker compose version  # Docker Compose version v2.x.x
```

### 5.4 Installer Git

```bash
sudo apt-get install -y git
```

### 5.5 Générer une paire de clés SSH pour GitHub Actions

Cette clé permettra à GitHub Actions de se connecter à la VM automatiquement :

```bash
# Sur la VM, générer la clé
ssh-keygen -t ed25519 -C "github-actions-deploy" -f ~/.ssh/deploy_key -N ""

# Afficher la clé PUBLIQUE (à ajouter dans authorized_keys de la VM)
cat ~/.ssh/deploy_key.pub

# L'ajouter aux clés autorisées
cat ~/.ssh/deploy_key.pub >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys

# Afficher la clé PRIVÉE (à copier dans GitHub Secrets)
cat ~/.ssh/deploy_key
```

> La clé **privée** (`deploy_key`) reste secrète — elle ira dans GitHub Secrets.
> La clé **publique** (`deploy_key.pub`) est sur la VM dans `authorized_keys`.

### 5.6 Cloner le dépôt

```bash
mkdir -p /home/$USER/apps
cd /home/$USER/apps
git clone https://github.com/VOTRE_USER/VOTRE_REPO.git lms
cd lms
```

---

## 6. Étape 4 — Variables d'environnement

### 6.1 Créer le fichier .env.prod sur la VM

```bash
cd /home/$USER/apps/lms
nano .env.prod
```

Contenu minimal :

```env
# Base de données — doit correspondre au docker-compose.yml
DATABASE_URL=postgresql://lms:lms@postgres:5432/lmsdb

# Better Auth — secret fort (min 32 caractères)
# Générer avec : openssl rand -hex 32
BETTER_AUTH_SECRET=REMPLACER_PAR_UN_SECRET_FORT_32_CHARS

# URL publique de l'application (avec https si configuré)
BETTER_AUTH_URL=http://34.77.xxx.xxx
# ou https://votre-domaine.com si vous avez un nom de domaine

# GitHub OAuth (si utilisé — depuis github.com/settings/developers)
GITHUB_CLIENT_ID=votre_github_client_id
GITHUB_CLIENT_SECRET=votre_github_client_secret

# Email OTP (si service SMTP configuré)
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_USER=votre@email.com
# SMTP_PASSWORD=votre_mot_de_passe_app
```

> Ce fichier ne doit **jamais** être dans git.
> Il est lu uniquement par `docker compose` via `env_file: .env.prod`.

### 6.2 Vérifier le docker-compose.yml

Le `docker-compose.yml` existant est déjà correct :
- `DATABASE_URL` hardcodée pour le réseau Docker interne (`postgres:5432`)
- Les autres secrets viennent de `.env.prod`

---

## 7. Étape 5 — Premier déploiement manuel

Ce premier déploiement se fait à la main pour valider que tout fonctionne avant d'automatiser.

### 7.1 Se connecter à ghcr.io (GitHub Container Registry)

GitHub Actions va pousser l'image Docker sur `ghcr.io`. La VM doit pouvoir la récupérer.

```bash
# Créer un Personal Access Token GitHub avec permission packages:read
# Sur github.com → Settings → Developer Settings → Personal Access Tokens → Classic
# Permissions nécessaires : read:packages

echo "VOTRE_GITHUB_TOKEN" | docker login ghcr.io -u VOTRE_GITHUB_USERNAME --password-stdin
```

### 7.2 Builder l'image en local (première fois seulement)

Si vous voulez tester avant de configurer GitHub Actions :

```bash
cd /home/$USER/apps/lms

# Builder l'image directement sur la VM
docker compose build

# Démarrer les services
docker compose up -d

# Voir les logs
docker compose logs -f
```

### 7.3 Appliquer les migrations et le seed

Le conteneur applique automatiquement `prisma migrate deploy` au démarrage.
Pour le seed (données initiales) :

```bash
# Attendre que l'app soit démarrée (30 secondes environ)
docker compose ps  # vérifier que le statut est "running"

# Exécuter le seed
docker compose exec app pnpm prisma db seed
```

### 7.4 Vérifier que l'app tourne

```bash
# Depuis la VM
curl http://localhost:3000

# Depuis votre navigateur
# http://34.77.xxx.xxx:3000
# (temporairement, avant la config Nginx)
```

> Si vous voyez la page d'accueil HTML, l'app fonctionne.

---

## 8. Étape 6 — GitHub Actions (CI/CD)

À chaque `git push` sur `main`, GitHub Actions va automatiquement :
1. Builder une nouvelle image Docker
2. La pousser sur GitHub Container Registry
3. Se connecter à la VM via SSH
4. Télécharger la nouvelle image
5. Redémarrer les containers

### 8.1 Configurer les Secrets GitHub

Aller dans votre dépôt GitHub → **Settings → Secrets and variables → Actions → New repository secret**

Créer les secrets suivants :

| Nom du secret         | Valeur                                                              |
|-----------------------|---------------------------------------------------------------------|
| `VM_HOST`             | IP statique de la VM (ex: `34.77.xxx.xxx`)                         |
| `VM_USER`             | Nom d'utilisateur sur la VM (ex: `ubuntu` ou votre nom d'utilisateur GCP) |
| `VM_SSH_KEY`          | Contenu complet de `~/.ssh/deploy_key` (clé privée, inclure les lignes `-----BEGIN...` et `-----END...`) |
| `VM_APP_PATH`         | Chemin du projet sur la VM (ex: `/home/ubuntu/apps/lms`)           |
| `GHCR_TOKEN`          | Personal Access Token GitHub avec permissions `write:packages`     |

> Pour obtenir `VM_USER` sur la VM : `whoami`
> Pour `VM_APP_PATH` : `pwd` depuis le dossier du projet

### 8.2 Créer le workflow GitHub Actions

Créer le fichier `.github/workflows/deploy.yml` :

```yaml
name: Deploy to GCP

on:
  push:
    branches:
      - main  # Déclenchement uniquement sur push vers main

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}  # ex: votre-user/calyarte-lms

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest  # Machine GitHub Actions (Ubuntu gratuit)

    permissions:
      contents: read
      packages: write  # Nécessaire pour pousser sur ghcr.io

    steps:
      # 1. Récupérer le code source
      - name: Checkout code
        uses: actions/checkout@v4

      # 2. Se connecter à GitHub Container Registry
      - name: Log in to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GHCR_TOKEN }}

      # 3. Extraire les métadonnées pour le tag de l'image
      #    Le tag sera : ghcr.io/votre-user/calyarte-lms:main
      - name: Extract Docker metadata
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
          tags: |
            type=ref,event=branch
            type=sha,prefix=sha-

      # 4. Configurer BuildKit pour des builds plus rapides (cache layers)
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      # 5. Builder et pousser l'image sur ghcr.io
      - name: Build and push Docker image
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          # Cache pour accélérer les builds suivants
          cache-from: type=gha
          cache-to: type=gha,mode=max

      # 6. Se connecter à la VM et déployer
      - name: Deploy to VM via SSH
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.VM_HOST }}
          username: ${{ secrets.VM_USER }}
          key: ${{ secrets.VM_SSH_KEY }}
          script: |
            cd ${{ secrets.VM_APP_PATH }}

            # Récupérer le dernier code (docker-compose.yml, etc.)
            git pull origin main

            # Se connecter au registry
            echo ${{ secrets.GHCR_TOKEN }} | docker login ghcr.io \
              -u ${{ github.actor }} --password-stdin

            # Télécharger la nouvelle image
            docker pull ghcr.io/${{ github.repository }}:main

            # Mettre à jour le docker-compose pour utiliser l'image distante
            # (au lieu de builder localement)
            export IMAGE_TAG=ghcr.io/${{ github.repository }}:main

            # Redémarrer avec la nouvelle image
            docker compose pull
            docker compose up -d --remove-orphans

            # Nettoyer les anciennes images non utilisées
            docker image prune -f

            echo "✅ Déploiement terminé"
```

### 8.3 Adapter docker-compose.yml pour l'image distante

Pour que la VM utilise l'image buildée par GitHub Actions plutôt que de rebuilder localement, modifier `docker-compose.yml` :

```yaml
services:
  app:
    image: ghcr.io/VOTRE_USER/VOTRE_REPO:main  # ← image distante
    # build: .  ← commenter ou supprimer cette ligne en prod
    container_name: lms_app
    restart: unless-stopped
    ...
```

> En développement, le `build: .` local reste utile.
> En production, on utilise l'image pré-buildée par GitHub Actions.

### 8.4 Tester le pipeline

```bash
# En local
git add .
git commit -m "add CI/CD workflow"
git push origin main
```

Aller dans **GitHub → Actions** pour surveiller l'exécution.
Chaque étape est visible en temps réel. Si une étape échoue, le log indique précisément le problème.

---

## 9. Étape 7 — Reverse proxy avec Nginx + HTTPS

L'application tourne sur le port 3000 en interne. Nginx reçoit le trafic web (80/443) et le redirige vers l'app.

### 9.1 Installer Nginx sur la VM

```bash
sudo apt-get install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

### 9.2 Configurer Nginx

```bash
sudo nano /etc/nginx/sites-available/lms
```

Configuration HTTP (sans HTTPS pour commencer) :

```nginx
server {
    listen 80;
    server_name 34.77.xxx.xxx;  # remplacer par votre IP ou domaine

    # Taille max des uploads (images, fichiers)
    client_max_body_size 50M;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;

        # Headers nécessaires pour Next.js
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Activer la configuration :

```bash
sudo ln -s /etc/nginx/sites-available/lms /etc/nginx/sites-enabled/
sudo nginx -t          # vérifier la syntaxe
sudo systemctl reload nginx
```

L'app est maintenant accessible sur `http://34.77.xxx.xxx` (port 80).

### 9.3 HTTPS avec Let's Encrypt (si vous avez un nom de domaine)

> Cette étape nécessite un **nom de domaine** pointant vers votre IP.
> Si vous n'avez pas de domaine, l'HTTP suffit pour commencer.

#### Pointer le domaine vers la VM

Chez votre registrar DNS, ajouter un enregistrement A :
```
Type : A
Nom  : @  (ou sous-domaine : lms)
Valeur : 34.77.xxx.xxx
TTL  : 3600
```

Attendre la propagation DNS (5 min à 48h selon le registrar).
Vérifier : `nslookup votre-domaine.com`

#### Installer Certbot

```bash
sudo apt-get install -y certbot python3-certbot-nginx

# Obtenir et installer le certificat automatiquement
sudo certbot --nginx -d votre-domaine.com

# Certbot modifie automatiquement la config Nginx pour HTTPS
# et configure le renouvellement automatique via cron
```

#### Mettre à jour BETTER_AUTH_URL dans .env.prod

```bash
nano /home/$USER/apps/lms/.env.prod
# Changer :
# BETTER_AUTH_URL=http://34.77.xxx.xxx
# En :
# BETTER_AUTH_URL=https://votre-domaine.com
```

Redémarrer l'app :

```bash
cd /home/$USER/apps/lms
docker compose up -d
```

---

## 10. Opérations courantes

### Voir les logs de l'app en temps réel

```bash
cd ~/apps/lms
docker compose logs -f app
```

### Voir les logs Postgres

```bash
docker compose logs -f postgres
```

### Redémarrer les services

```bash
# Redémarrer tout
docker compose restart

# Redémarrer uniquement l'app
docker compose restart app
```

### Arrêter et relancer proprement

```bash
docker compose down
docker compose up -d
```

> `down` arrête les containers mais **conserve les volumes** (données Postgres).
> Pour tout supprimer y compris les données : `docker compose down -v` (⚠️ irréversible)

### Appliquer une migration manuellement

Normalement, les migrations sont appliquées automatiquement au démarrage du container
(`CMD ["sh", "-c", "pnpm prisma migrate deploy && pnpm start"]`).

Pour forcer manuellement :

```bash
docker compose exec app pnpm prisma migrate deploy
```

### Ouvrir un shell Postgres

```bash
docker compose exec postgres psql -U lms -d lmsdb
```

Quelques commandes psql utiles :
```sql
\dt               -- lister toutes les tables
\d "user"         -- voir la structure de la table user
SELECT count(*) FROM "enrollment";
\q                -- quitter
```

### Sauvegarder la base de données

```bash
# Créer un dump
docker compose exec postgres pg_dump -U lms lmsdb > backup_$(date +%Y%m%d_%H%M).sql

# Copier le backup en local depuis votre machine
gcloud compute scp lms-server:~/apps/lms/backup_*.sql . --zone=europe-west1-b
```

### Restaurer un backup

```bash
# Copier le backup sur la VM
gcloud compute scp backup.sql lms-server:~/apps/lms/ --zone=europe-west1-b

# Sur la VM
docker compose exec -T postgres psql -U lms lmsdb < backup.sql
```

### Mise à jour manuelle (sans GitHub Actions)

```bash
cd ~/apps/lms
git pull origin main
docker compose build
docker compose up -d
```

### Exécuter le seed (données initiales)

```bash
docker compose exec app pnpm prisma db seed
```

> ⚠️ Le seed utilise `upsert`, donc il est sans danger de le relancer.

---

## 11. Dépannage

### L'app ne démarre pas — voir l'erreur

```bash
docker compose logs app
# Chercher les lignes "Error" ou la raison du crash
```

### Erreur "database connection refused"

L'app démarre avant que Postgres soit prêt. Le `depends_on` avec `healthcheck` devrait éviter ça.
Si ça arrive quand même :

```bash
docker compose ps         # vérifier l'état de postgres
docker compose restart app  # redémarrer l'app
```

### Erreur "relation does not exist" (table manquante)

Les migrations n'ont pas été appliquées :

```bash
docker compose exec app pnpm prisma migrate deploy
```

### L'image Docker n'est pas trouvée sur ghcr.io

Vérifier que le package est public sur GitHub ou que la VM est connectée :

```bash
echo $VOTRE_TOKEN | docker login ghcr.io -u VOTRE_USER --password-stdin
```

Sur GitHub → dépôt → **Packages** → votre image → **Package settings** → visibility : Public.

### Port 3000 inaccessible depuis l'extérieur

C'est normal et voulu. Le port 3000 n'est accessible qu'en interne (via Nginx).
Vérifier que Nginx tourne : `sudo systemctl status nginx`

### Le certificat SSL expire

Certbot renouvelle automatiquement. Pour forcer :

```bash
sudo certbot renew --force-renewal
sudo systemctl reload nginx
```

### Espace disque insuffisant sur la VM

```bash
df -h                    # voir l'espace utilisé
docker system prune -a   # supprimer images/containers inutilisés (⚠️ agressif)
docker image prune -f    # supprimer seulement les images orphelines
```

---

## Résumé des commandes clés

| Action                          | Commande                                          |
|---------------------------------|---------------------------------------------------|
| Se connecter à la VM            | `gcloud compute ssh lms-server --zone=europe-west1-b` |
| Voir les logs app               | `docker compose logs -f app`                      |
| Redémarrer l'app                | `docker compose restart app`                      |
| Appliquer les migrations        | `docker compose exec app pnpm prisma migrate deploy` |
| Seed (données initiales)        | `docker compose exec app pnpm prisma db seed`     |
| Ouvrir psql                     | `docker compose exec postgres psql -U lms lmsdb`  |
| Backup BDD                      | `docker compose exec postgres pg_dump -U lms lmsdb > backup.sql` |
| Déploiement manuel              | `git pull && docker compose build && docker compose up -d` |
| Statut des containers           | `docker compose ps`                               |
| Nettoyer les images Docker      | `docker image prune -f`                           |

---

*Dernière mise à jour : mars 2026*
