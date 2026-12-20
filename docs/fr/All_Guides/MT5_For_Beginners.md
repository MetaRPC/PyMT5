# MT5 pour les débutants : vos premiers pas dans le trading

Bienvenue ! Ce guide est conçu pour les grands débutants qui n'ont jamais travaillé avec MetaTrader 5 ni fait de trading. Nous allons vous accompagner à travers tout ce que vous devez savoir pour démarrer.

---

## Qu'est-ce que MetaTrader 5 (MT5) ?

**MetaTrader 5** est une plateforme de trading puissante utilisée par des millions de traders dans le monde. Elle vous permet de :

- Trader le forex, les actions, les matières premières et les cryptomonnaies
- Analyser les marchés avec des graphiques et des indicateurs
- Exécuter des stratégies de trading automatisées
- Surveiller vos positions en temps réel

Voyez MT5 comme votre « cockpit » pour accéder aux marchés financiers. PyMT5 vous permet de piloter ce cockpit par programmation avec Python.

---

## Compte démo vs compte réel : démarrez en sécurité

### Pourquoi commencer avec un compte démo ?

Un **compte démo** est un compte d'entraînement sans risque avec de l'argent virtuel. Nous vous **recommandons fortement** de commencer en démo pour plusieurs raisons :

- ✅ **Zéro risque** - entraînez-vous avec des fonds virtuels (généralement 10 000 $ - 100 000 $)
- ✅ **Conditions de marché réelles** - prix en direct et comportement du marché
- ✅ **Apprenez la plateforme** - comprenez comment MT5 fonctionne avant de risquer de l'argent réel
- ✅ **Testez votre code** - parfait pour développer et tester vos applications PyMT5

### Compte réel

Un **compte réel** utilise votre argent réel. Ne passez au trading réel que lorsque vous :

- Comprenez comment MT5 fonctionne
- Avez testé vos stratégies à fond en démo
- Êtes conscient des risques encourus

---

## Démarrage rapide : créer un compte démo

Vous pouvez obtenir un compte démo MT5 de deux façons — **instantanément pour 1 $** via l'Explorer MetaRPC, ou **gratuitement** en en créant un dans le terminal MT5 (la voie pas à pas ci-dessous).

### ⚡ Le plus rapide — un clic sur mrpc.pro (1 $)

Le **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (un bac à sable d'API en direct) crée un compte démo instantanément — sans installer de terminal :

1. Ouvrez le **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (connectez-vous d'abord). Votre **clé d'API** est déjà affichée en haut (*Active* · **Copy key**).
2. Le **serveur** démo **est fixé à `MetaQuotes-Demo`**. Cliquez sur **Open demo account ($1)**. Le **1 $ est débité de votre balance MetaRPC** (le compte qui détient votre clé d'API) — *pas* d'un broker.
3. La démo est créée **instantanément** avec un **login / mot de passe / serveur** prêts — vous pouvez même lancer de vrais appels d'API directement sur cette page (la clé est attachée automatiquement).

Copiez les **login / mot de passe / serveur** de la démo et passez directement à [Premiers pas](GETTING_STARTED.md) pour vous connecter depuis Python.

### 🖥️ Gratuit — créer une démo dans le terminal MT5

La voie sans frais : créez un compte démo MetaQuotes directement via l'application terminal MT5. Le reste de cette section vous guide pas à pas.

### Étape 1️⃣ : Téléchargez et installez le terminal MT5

1. Rendez-vous sur le site officiel de MetaTrader : [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. Téléchargez la version pour votre système d'exploitation (Windows/Mac/Linux)

3. Installez l'application

---

### Étape 2️⃣ : Lancez MT5 et localisez le panneau Navigateur

Quand vous ouvrez l'application MetaTrader 5, une fenêtre contextuelle s'affiche généralement vous proposant de :

- Vous inscrire à la communauté MQL

- Ouvrir un nouveau compte ou vous connecter à un compte existant

Si cette fenêtre n'apparaît pas automatiquement, vous devez trouver le panneau **Navigateur**.

![Emplacement du panneau Navigateur](../../Guide_Images/1.%20NAV.png)


**Trouver le panneau Navigateur :**

Le panneau **Navigateur** se situe généralement sur le **côté gauche** de l'écran, sous le panneau **Observation du marché**.

**À l'intérieur du panneau Navigateur**, vous verrez plusieurs sections :

- Comptes
- Abonnements
- Indicateurs
- Expert Advisors
- Et d'autres

---

### Étape 3️⃣ : Ouvrir un nouveau compte démo

1. Dans le panneau **Navigateur**, trouvez la section **Comptes**
2. **Clic droit** sur « Comptes »
3. Sélectionnez **« Ouvrir un compte »** dans le menu contextuel

Cela ouvrira le panneau de recherche de serveurs de brokers.

---

### Étape 4️⃣ : Sélectionnez le serveur démo MetaQuotes

Dans la fenêtre de recherche de broker, vous verrez une liste des serveurs MT5 disponibles.

**Pour votre premier compte démo, nous utiliserons l'option la plus simple :**

- Cherchez **« MetaQuotes-Demo »** ou **« MetaQuotes Ltd »** dans la liste
- C'est le serveur démo standard fourni par les développeurs de MetaTrader
- Si vous ne le voyez pas immédiatement, utilisez le champ de recherche en haut pour le trouver

**Sélectionnez le serveur MetaQuotes** et cliquez sur **Suivant**.

![Sélection du serveur MetaQuotes](../../Guide_Images/2.%20META.png)

---

### Étape 5️⃣ : Sélection du type de compte

À l'écran suivant, vous aurez des options :

- **Ouvrir un nouveau compte démo** (option du haut)
- Vous connecter à un compte existant (démo ou réel)

**Sélectionnez « Ouvrir un nouveau compte démo »** et cliquez sur **Suivant**.

![Ouvrir un nouveau compte démo](../../Guide_Images/3.%20OPEN.png)


---

### Étape 6️⃣ : Remplissez vos informations personnelles

Vous verrez maintenant un formulaire demandant vos coordonnées :

- **Prénom** : votre prénom
- **Nom** : votre nom de famille
- **Email** : votre adresse e-mail
- **Téléphone** : facultatif (peut être ignoré pour une démo)
- **Type de compte** : choisissez les paramètres de compte que vous préférez
- **Dépôt** : montant virtuel (p. ex. 10 000 $)
- **Effet de levier** : 1:100 est un bon point de départ
- **Devise** : USD, EUR, etc.

**Cochez la case** pour accepter les conditions générales, puis cliquez sur **Suivant**.

![Formulaire d'informations personnelles](../../Guide_Images/4.%20creator.png)

---

### Étape 7️⃣ : Enregistrez les identifiants de votre compte

MT5 va maintenant créer votre compte démo et afficher vos identifiants :

**Identifiants importants affichés :**

- **Login** : votre numéro de compte (p. ex. 591129415)
- **Mot de passe** : votre mot de passe maître pour trader
- **Mot de passe investisseur** : mot de passe en lecture seule (pour la surveillance)
- **Serveur** : nom du serveur (p. ex. « MetaQuotes-Demo »)

**⚠️ ABSOLUMENT ESSENTIEL** : **Enregistrez ces identifiants immédiatement !** Vous en aurez besoin pour :

- Vous reconnecter à MT5
- Configurer PyMT5 dans `examples/0_common/settings.json`

Cliquez sur **Terminer** pour achever la création du compte.

![Identifiants du compte](../../Guide_Images/5.%20OKK.png)

---

### Étape 8️⃣ : Configurez PyMT5 avec vos identifiants

Maintenant que vous avez un compte démo MT5, vous devez configurer PyMT5 pour vous y connecter.

1. Ouvrez votre projet PyMT5
2. Naviguez vers **`examples/0_common/settings.json`**
3. Renseignez les identifiants que vous venez d'enregistrer :


```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

**Notes importantes :**

- **user** : remplacez par votre numéro de login
- **password** : remplacez par votre mot de passe
- **mt_cluster** : utilisez le nom exact du serveur affiché dans MT5 (p. ex. « MetaQuotes-Demo »)
- **host, port, grpc_server** : fournis par l'équipe MetaRPC (laissez tels quels)
- **api_key** : votre clé MetaRPC ; `"TRIAL"` fonctionne pour un essai (ou définissez `MRPC_API_KEY` à la place)

---

### Étape 9️⃣ : Vérifiez la connexion MT5

De retour dans le terminal MT5 :

1. MT5 devrait vous connecter automatiquement à votre nouveau compte démo
2. Vérifiez le **coin inférieur droit** de la fenêtre du terminal - vous devriez voir :
   - **Un indicateur de connexion vert** (signifie connecté au serveur)
   - **Le balance de votre compte** (p. ex. 10 000 $)

**Vous êtes maintenant prêt à tester !**

---

### Étape 🔟 : Commencez à tester PyMT5

Avec votre compte démo MT5 créé et `settings.json` configuré, vous pouvez commencer à exécuter des exemples :

```bash
# Allez dans le dossier examples
cd examples

# Lancez votre premier exemple
python main.py 1

# Ou lancez en mode interactif
python main.py
```

Lorsque des opérations de trading ont lieu, le balance de votre compte démo augmentera ou diminuera en conséquence. **Expérimentez librement** - c'est de l'argent virtuel, donc il n'y a aucun risque !

Tous les trades exécutés par PyMT5 apparaîtront dans votre terminal MT5 en temps réel.

---

## 💡 Concepts fondamentaux du trading

Avant d'automatiser quoi que ce soit, voici les quelques idées qui font que le reste de la doc prend tout son sens.

### Les mots de l'argent

| Terme | En une ligne |
| ---- | ----------- |
| **Balance** | Votre argent réglé (aucun trade ouvert compté). |
| **Equity** | Le balance **plus** le profit/perte des trades que vous avez ouverts en ce moment. |
| **Margin** | L'argent « réservé » pendant qu'un trade est ouvert. |
| **Free margin** | Ce qu'il reste pour ouvrir de nouveaux trades. |

Quand vous ouvrez un trade, l'equity bouge tick par tick. Quand vous le fermez, le résultat se fond dans le balance. Dans PyMT5, ce sont `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` et `sugar.get_free_margin()`.

### Acheter et vendre

* **Buy** (position longue) — vous profitez si le prix **monte**.
* **Sell** (position courte) — vous profitez si le prix **baisse**.

Vous tradez en **lots** (volume). `0.01` est un micro lot — la plus petite taille typique, parfaite pour apprendre.

Deux façons d'entrer :

* **Ordre au marché** — exécuté **maintenant** au prix courant (`sugar.buy_market` / `sugar.sell_market`).
* **Ordre en attente** — attend un prix. Un **LIMIT** attend un meilleur prix ; un **STOP** attend une cassure (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Protéger un trade

* **Stop-Loss (SL)** — ferme automatiquement si le prix va contre vous d'une certaine ampleur. Plafonne la perte.
* **Take-Profit (TP)** — ferme automatiquement une fois votre objectif atteint.

Définissez-les comme des prix, ou laissez le SDK les calculer à partir de distances en **pips** :

```python
# stop de 20 pips, objectif de 40 pips, dimensionné automatiquement (risque 1 % du balance)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Ordres, positions, deals

Cela désoriente les nouveaux venus, alors retenez :

* Un **ordre** est l'*instruction*.
* Une **position** est le *trade ouvert* qui en résulte.
* Un **deal** est chaque *exécution* (fill) qui construit une position.

Sur MT5, ce sont des choses **séparées** (contrairement à MT4). Un BUY au marché exécuté vous donne une **position**, identifiée par un **ticket** — le numéro que `buy_market()` renvoie et que `close_position(ticket)` prend.

---

## 🧩 Comprendre les types de mot de passe MT5

MT5 utilise **deux types de mots de passe** pour la sécurité et la flexibilité :

### Mot de passe maître (mot de passe principal)

- **Accès complet** à votre compte de trading
- Peut ouvrir/fermer des trades, déposer/retirer des fonds, changer les paramètres
- **C'est le mot de passe que vous avez créé** lors de l'enregistrement du compte
- Utilisez ce mot de passe pour :
  - Trader (y compris les applications PyMT5)
  - Changer les paramètres du compte
  - Retirer des fonds (comptes réels)

### Mot de passe investisseur (mot de passe en lecture seule)

- **Accès en consultation seule** à votre compte
- Peut voir les trades, le balance, l'historique - **mais ne peut pas trader**
- Utile pour :
  - Partager vos performances de trading avec d'autres (investisseurs, amis)
  - Surveiller votre compte sans risque
  - Outils d'audit et d'analyse

**Comment obtenir votre mot de passe investisseur :**

1. Dans MT5, allez dans **Outils → Options**
2. Sélectionnez l'onglet **Serveur**
3. Cliquez sur **Modifier** à côté de « Mot de passe investisseur »
4. Définissez un nouveau mot de passe investisseur

---

## Choisir un broker (facultatif)

Bien que vous puissiez utiliser le serveur démo MetaQuotes pour vous entraîner, vous voudrez peut-être choisir un broker spécifique pour :

- Trader en réel plus tard
- De meilleures conditions démo (spreads, instruments)
- Un support régional spécifique

### Brokers MT5 populaires :

**Note** : ceci n'est pas un conseil financier. Faites toujours vos propres recherches avant de choisir un broker.

- **IC Markets** - Populaire pour le forex et les faibles spreads
- **Pepperstone** - Bien régulé, adapté aux débutants
- **OANDA** - Solide réputation, accepte les clients américains
- **XM** - Ouverture de compte facile, nombreux types de comptes
- **RoboForex** - Bon pour le trading automatisé
- **FxPro** - Excellentes conditions de trading démo (utilisé dans les exemples PyMT5)

### Ce qu'il faut regarder :

- ✅ **Régulation** - Vérifiez s'il est régulé par la FCA, l'ASIC, la CySEC, etc.

- ✅ **Support MT5** - Assurez-vous qu'ils offrent MT5 (pas seulement MT4).

- ✅ **Compte démo** - Démo gratuite sans expiration (bien que les comptes démo durent généralement 30 jours, puis deviennent inactifs).

- ✅ **Bons spreads** - Des spreads plus faibles = des coûts de trading plus faibles.

- ✅ **Support client** - Un support réactif dans votre langue.

---

## Et ensuite ?

Maintenant que vous avez un compte démo et comprenez les bases, vous êtes prêt pour :

### 1. Configurer PyMT5

Suivez notre guide principal de démarrage pour connecter PyMT5 à votre compte MT5 :

👉 **[Premiers pas avec PyMT5](GETTING_STARTED.md)**

### 2. Comprendre l'architecture de l'API

PyMT5 est construit en **trois niveaux**, du bas niveau au haut niveau. Vous pouvez choisir par où commencer selon vos besoins :

#### Niveau 1 : MT5Account (fondation gRPC de bas niveau)
👉 **[Aperçu de MT5Account](../MT5Account/MT5Account.Master.Overview.md)**

- **Appels gRPC directs** au terminal MT5
- **Fondation de tout** - tous les autres niveaux l'utilisent en interne
- Contrôle et flexibilité maximaux
- Idéal pour : les utilisateurs avancés qui ont besoin d'un contrôle fin

#### Niveau 2 : MT5Service (wrappers pratiques)
👉 **[Aperçu de MT5Service](../MT5Service/MT5Service.Overview.md)**

- **Méthodes wrapper** par-dessus les appels gRPC de MT5Account
- Gestion d'erreurs et parsing des réponses simplifiés
- Plus facile à manipuler que le gRPC brut
- Idéal pour : la plupart des scénarios de trading courants

#### Niveau 3 : MT5Sugar (helpers de haut niveau)
👉 **[Aperçu de l'API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Sucre syntaxique** et méthodes de commodité
- Opérations chaînables, valeurs par défaut intelligentes
- Le plus intuitif et le plus adapté aux débutants
- Idéal pour : le prototypage rapide et les stratégies simples

---

## Rappels importants

### 🛡️ Sécurité

- **Ne partagez jamais votre mot de passe maître** avec qui que ce soit
- Utilisez le mot de passe investisseur pour les outils de surveillance/analyse
- Gardez vos identifiants en sécurité (utilisez des gestionnaires de mots de passe)

### 📊 Gestion du risque

- Les comptes démo sont **sans risque**, mais prenez de bonnes habitudes :
  - Utilisez toujours un Stop Loss
  - Ne risquez pas plus de 1-2 % par trade
  - Comprenez les calculs de dimensionnement des positions

### 🧪 Tests

- Testez tout votre code PyMT5 **d'abord en démo**
- Validez les stratégies sur des semaines/mois, pas des jours
- Le paper trading (démo) ne garantit pas les résultats en réel

### 📚 Formation

- Le trading a une courbe d'apprentissage abrupte
- Concentrez-vous sur apprendre, pas sur gagner
- Envisagez des cours, des livres et des communautés

---

## Commandes Python utiles

### Installation

```bash
# Installez le paquet PyMT5 avec toutes ses dépendances
pip install MetaRpcMT5
```

### Exécuter les exemples

```bash
# Allez d'abord dans le dossier examples
cd examples

# Option 1 : lancez un exemple précis par son numéro
python main.py 1

# Option 2 : menu interactif
python main.py

# Option 3 : lancez directement un fichier d'exemple
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Vérifier l'environnement

```bash
# Vérifiez la version de Python (requiert 3.8+)
python --version
```

---

**Prêt à commencer à coder ?** Rendez-vous sur [Premiers pas](GETTING_STARTED.md) pour connecter PyMT5 à votre compte MT5 !

**Bonne chance dans votre parcours de trading ! 🚀**
