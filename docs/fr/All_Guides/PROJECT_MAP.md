# 🗺️ Carte du projet PyMT5

> Tout le projet sous forme d'un arbre annoté, avec des liens. **Les liens pointent vers les *aperçus* de section, jamais vers des pages de méthodes individuelles** — ouvrez un aperçu pour explorer ses méthodes en détail.

---

## 🧱 Les trois couches

PyMT5 est bâti en trois couches découplées. Votre code peut entrer à n'importe quel niveau.

| Couche | Source | Rôle | Aperçu |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Commodité au-dessus de Service : dimensionnement basé sur le risque, normalisation du prix/volume, helpers de décalage en points, close/cancel par lots. | [Aperçu MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Facade typée : signatures propres qui renvoient des données Python prêtes (pas de proto brut). Ce que la plupart du code utilise. | [Aperçu MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | gRPC de bas niveau : request/reply proto, connect/session, reconnexion automatique, streaming. Tout le reste s'appuie dessus. | [Aperçu MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 Arbre du dépôt

- **`PyMT5/`** — racine du dépôt (projet d'exemples/démo ; le SDK lui-même est le paquet importable `pymt5`)
  - **`src/pymt5/`** — le paquet que vous `import`ez
    - `mt5_service.py` — source de la **couche 2** → [Aperçu MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — source de la **couche 3** → [Aperçu MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — couche gRPC de bas niveau
    - `mt5_account.py` — source de la **couche 1** → [Aperçu MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, helpers de connexion et de retry
    - `*_pb2.py` / `*_pb2_grpc.py` — stubs gRPC / protobuf générés (le contrat brut)
  - **`examples/`** — démos exécutables (le menu numéroté), lancées depuis `main.py`
    - `main.py` — menu interactif / runner CLI → [Premiers pas](GETTING_STARTED.md)
    - **`0_common/`** — helpers partagés (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (vos identifiants MT5) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [Aperçu MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [Aperçu MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [Aperçu MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Aperçu des stratégies](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — ce site de documentation (voir la carte ci-dessous)
  - **`tests/`** — tests unitaires
  - `mkdocs.yml` — config du site docs · `.github/workflows/` — CI

---

## 📚 Arbre de documentation

- **`docs/`**
  - [Accueil](../index.md) — page d'accueil
  - **`All_Guides/`** — les guides (Premiers pas, Votre premier projet, Glossaire, Sync vs Async, Streaming gRPC, ENUMs, Codes de retour, …) ; parcourez-les dans la navigation de gauche ou sur le [site de documentation](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — docs gRPC de bas niveau → [aperçu](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(pages par méthode à l'intérieur)*
  - **`MT5Service/`** — docs de la facade typée → [aperçu](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(pages par méthode à l'intérieur)*
  - **`MT5Sugar/`** — docs de l'API de commodité → [aperçu](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(pages par méthode à l'intérieur)*
  - **`Strategies/`** — les cinq orchestrateurs → [aperçu](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(pages par stratégie à l'intérieur)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — ressources et thème

> Les dossiers `MT5Account/`, `MT5Service/`, `MT5Sugar/` et `Strategies/` contiennent les pages par méthode / par stratégie. Par conception, cette carte ne lie que leurs **aperçus** — chaque aperçu est l'index de ses propres pages de détail.

---

## 🎯 Quelle couche utiliser ?

- **La plupart des applications de trading → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Le dimensionnement par risque et l'auto-normalisation vous protègent des rejets off-quote et de volume invalide.
- **Exécution personnalisée → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Des appels typés quand vous gérez vous-même votre dimensionnement/normalisation.
- **Contrôle au niveau du protocole → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Structures proto brutes et streams.
