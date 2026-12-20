# Premiers pas avec PyMT5

> **Configuration rapide et aperçu** - Commencez à automatiser votre trading avec PyMT5 (Python pour MetaTrader 5) en quelques minutes.

---

## 🎯 Qu'est-ce que PyMT5 ?

**PyMT5** est une bibliothèque cliente Python de niveau industriel et à typage sûr pour interagir avec les terminaux **MetaTrader 5** via **gRPC** haute performance. Elle élimine les wrappers DLL C++ complexes et offre un trading programmatique direct et fiable.

Elle est organisée en **trois couches** que vous pouvez combiner librement :

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — gRPC brut, protobuf en entrée/sortie, contrôle total.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — objets typés, arguments simples.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — helpers d'une ligne.

Consultez la [Carte du projet](PROJECT_MAP.md) pour voir comment elles s'articulent.

### 🌟 Avantages clés

-  **Débit élevé** : streaming gRPC natif pour des ticks de prix et une exécution d'ordres en moins d'une milliseconde.
-  **Architecture à trois couches** : gRPC de bas niveau (`MT5Account`), méthodes wrapper typées (`MT5Service`) et commodité de haut niveau (`MT5Sugar`).
-  **Connexion résiliente** : reconnexion automatique, backoff exponentiel et réparation transparente du canal.
-  **Couverture complète** : toute l'API du terminal MT5 — compte, données de marché, trading et streaming en temps réel — à travers les trois couches.

---

## 📦 Installation et téléchargements

Deux façons d'utiliser PyMT5 — prenez **notre projet prêt à l'emploi**, ou prenez **uniquement les stubs protobuf** et construisez votre propre client.

### 1 · Prenez notre projet (recommandé)

Tout ce que nous avons construit, au complet : les trois couches (`MT5Sugar` / `MT5Service` / `MT5Account`), les wrappers typés et les stubs générés — le tout câblé ensemble. Le SDK à trois couches est livré **avec le dépôt**, alors clonez-le et installez le client de bas niveau depuis `package/` :

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # installe MetaRpcMT5 (MT5Account + stubs protobuf)
python examples/read_account.py     # première exécution en lecture seule
```

Cela vous donne `MT5Account` (bas niveau) depuis le paquet `MetaRpcMT5` installé, **plus** `MT5Service` et `MT5Sugar` (les couches intermédiaire/haute dans `src/pymt5/`) et les `examples/` exécutables.

> 🎓 **Nouveau ici ? Commencez par le dépôt complet (le `git clone` ci-dessus).** C'est la meilleure porte d'entrée : vous obtenez les **trois couches** côte à côte (`MT5Account` → `MT5Service` → `MT5Sugar`) et des **exemples écrits sur chacune d'elles** que vous pouvez exécuter et lire. Apprenez d'abord le SDK de cette façon — ce n'est qu'une fois à l'aise que vous devriez envisager de construire le vôtre à partir des protos bruts (option 2 ci-dessous).

> Les deux orthographes d'import fonctionnent : `from MetaRpcMT5 import MT5Account` et `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Prenez uniquement les protos et construisez-le vous-même (gRPC brut)

**Pour un usage avancé — après avoir pris en main le SDK.** Sautez nos couches et dialoguez directement avec le gateway depuis les stubs générés. Les stubs sont livrés dans le dossier **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` et les helpers).

**Téléchargez uniquement le dossier `package/`** (pas tout le dépôt) — par exemple :

```bash
# A) le plus rapide — récupérer uniquement le sous-dossier (sans historique git)
npx degit MetaRPC/PyMT5/package package

# B) git pur — sparse-checkout de package/ uniquement
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Puis installez le runtime gRPC + protobuf à côté :

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

Les sources **`.proto`** brutes (pour régénérer les stubs pour un autre langage ou une autre version) sont sur le **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Les stubs ne sont pas autonomes — prenez le dossier `package/MetaRpcMT5/` entier, pas des fichiers isolés.** Chaque `*_pb2.py` importe de façon croisée ses voisins et le sous-dossier `helpers/`. Ce chemin vous donne du **gRPC brut sans le SDK à 3 couches** — consultez le [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 Clé d'API et authentification

Se connecter aux endpoints de production MetaRPC (`mt5.mrpc.pro:443`) requiert une clé d'API :

1. **Inscrivez-vous** : créez un compte gratuitement sur [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Générez la clé d'API** : dans le tableau de bord de votre MetaRPC Portal sur [https://mrpc.pro/my](https://mrpc.pro/my), allez dans **API Keys** pour générer et copier votre token d'API personnel.
3. **Configurez la connexion** : passez votre clé / token d'API avec l'adresse du serveur (`mt5.mrpc.pro:443`) dans vos paramètres de connexion — ou définissez la variable d'environnement `MRPC_API_KEY` au lieu de la coder en dur.

> 💡 **`TRIAL` / sans clé.** Pas encore de compte ? Passez la valeur littérale `TRIAL` comme clé pour vous connecter et jeter un premier coup d'œil. Votre propre clé — gratuite dès l'inscription — est pour l'usage normal.

Vous aurez aussi besoin d'un compte **démo** MT5 (login / mot de passe / serveur, p. ex. `MetaQuotes-Demo`) — consultez [MT5 pour les débutants](MT5_For_Beginners.md) pour en créer un (en un clic pour 1 $, ou gratuitement via le terminal MT5).

### 🆔 L'ID de session est automatique

Vous n'appelez jamais `GetId` et ne fournissez jamais d'en-tête `id`. À `Connect` / `ConnectEx`, le serveur génère un GUID de session du terminal (`terminalInstanceGuid`) et le SDK l'attache — avec votre `APIKey` — à chaque requête et stream ultérieur, automatiquement.

---

## 🔌 Se connecter et lire le compte

Le client de bas niveau suffit pour se connecter et lire :

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Solde : {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 Un premier trade (démo)

Enveloppez le compte dans **Sugar** pour trader en une ligne sur votre compte démo :

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # position démo minuscule
print("ouvert #", ticket)
await sugar.close_position(ticket)
```

Les helpers de trading lèvent une exception en cas de rejet du broker — enveloppez-les dans `try/except`. Consultez [Codes de retour et le modèle d'erreurs](RETURN_CODES_REFERENCE.md).

---

## 🪜 Descendre d'une couche

Sugar enveloppe Service, et Service enveloppe Account — recourez à une couche inférieure dès que vous avez besoin de quelque chose que la couche supérieure n'expose pas :

```python
service = sugar.service          # MT5Service — objets typés
account = service.get_account()  # MT5Account — protobuf brut

quote = await service.get_symbol_tick("EURUSD")   # tick typé → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # *Data protobuf brut
```

---

## 🗺️ Feuille de route de la documentation

Pour tirer le meilleur parti de PyMT5, suivez cet ordre de lecture suggéré :

1.  **[Votre premier projet](Your_First_Project.md)** - Construisez et exécutez un projet fonctionnel en 10 minutes.
2.  **[Carte du projet](PROJECT_MAP.md)** - Comprenez les 3 couches architecturales et le flux d'interaction.
3.  **[Glossaire](GLOSSARY.md)** - Terminologie essentielle de MetaTrader 5 et du trading algorithmique.
4.  **[MT5 pour les débutants](MT5_For_Beginners.md)** - Configuration pas à pas du terminal et guide du compte démo.
5.  **[Streaming gRPC](GRPC_STREAM_MANAGEMENT.md)** - Abonnez-vous aux ticks, trades, DOM et mises à jour de positions.
6.  **[Codes de retour](RETURN_CODES_REFERENCE.md)** - Référence complète des codes de retour du broker et du gateway.
7.  **[Écosystème SDK](SDK_Ecosystem.md)** - Comment PyMT5 s'associe au **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) pour répliquer les trades entre comptes.
