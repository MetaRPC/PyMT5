# Votre premier projet en 10 minutes (Python)

> **Démarrage rapide pratique** - Construisez un script PyMT5 petit mais complet : se connecter, lire une cotation, trader avec dimensionnement par risque, et faire un rapport.

---

## Étape 0 : Obtenez votre clé d'API

Pour vous connecter aux endpoints MetaRPC (`mt5.mrpc.pro:443`), obtenez votre clé d'API :

1. Inscrivez-vous gratuitement sur [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Générez votre token d'API dans votre tableau de bord sur [https://mrpc.pro/my](https://mrpc.pro/my).
3. Gardez le token à portée de main — fournissez-le via la variable d'environnement `MRPC_API_KEY` (ou passez la valeur littérale `TRIAL` pour un premier aperçu sans clé).

Définissez la variable dans votre shell avant d'exécuter le script :

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Vous avez aussi besoin d'un compte **démo** MT5 (login / mot de passe / serveur, p. ex. `MetaQuotes-Demo`) — consultez [MT5 pour les débutants](MT5_For_Beginners.md) pour en créer un.

---

## Étape 1 : Préparez votre projet

Le SDK à trois couches (`MT5Account` → `MT5Service` → `MT5Sugar`) est livré avec le dépôt, alors clonez-le et installez le client de bas niveau :

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Créez `main.py` à la racine du dépôt. Chaque appel est asynchrone, donc tout le script s'exécute à l'intérieur de `asyncio.run(...)`.

---

## Étape 2 : Connexion

PyMT5 est organisé en **trois couches** que vous pouvez combiner librement — le bas niveau `MT5Account` (gRPC brut), le niveau intermédiaire `MT5Service` (objets typés), et le haut niveau `MT5Sugar` (helpers d'une ligne). Ce projet pilote la couche conviviale **Sugar**, qui enveloppe les deux autres :

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Construit le client de bas niveau (l'id de session est généré et attaché automatiquement).
    account = MT5Account(
        user=591129415,                  # votre login MT5
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # l'adresse de la passerelle MetaRPC
    )

    # On l'enveloppe dans Service + Sugar, avec un symbole par défaut pour chaque helper.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Connexion par nom de broker/cluster (utilise les identifiants ci-dessus).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("connecté ?", sugar.is_connected())
```

> Vous préférez ne pas coder les secrets en dur ? Lisez `user` / `password` depuis des variables d'environnement, et passez votre clé d'API via `MRPC_API_KEY` (ou `TRIAL` pour un test rapide sans clé). Consultez [Premiers pas → Clé d'API](GETTING_STARTED.md).

---

## Étape 3 : Observez le marché

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` renvoie un `PriceInfo` avec `.bid`, `.ask`, `.spread` (ask − bid, en unités de prix) et `.time`.

---

## Étape 4 : Tradez avec dimensionnement par risque

Laissez le SDK dimensionner la position pour vous — risquez 1 % du balance sur un stop de 20 pips, avec un objectif de 40 pips :

```python
    # Dimensionne un trade : risque 1 % du balance sur un stop de 20 pips.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Vérification préalable avant d'envoyer quoi que ce soit au broker.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # BUY au marché avec SL/TP exprimés en pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"ouvert #{ticket} avec {lots} lots")
```

`can_open_position()` renvoie un tuple `(can_open, reason)` ; `buy_market_with_pips()` renvoie le **ticket de la position**.

---

## Étape 5 : Gérez et faites un rapport

```python
    print("positions ouvertes :", await sugar.count_open_positions())
    print("P/L flottant :", await sugar.get_total_profit())

    # On range tout après la démo — on ferme tout ce qu'on a ouvert.
    await sugar.close_all_positions()

    # Résumé quotidien, directement depuis l'historique des positions.
    stats = await sugar.get_daily_stats()
    print(f"aujourd'hui : {stats.deals_count} deals, net {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` renvoie combien de positions elle a fermées ; `get_daily_stats()` renvoie un `DailyStats` avec `.deals_count`, `.profit`, `.volume`, `.commission` et `.swap`.

---

## Étape 6 : Exécutez-le

```bash
python main.py
```

Vous devriez voir l'indicateur de connexion, la cotation en direct, le ticket ouvert et le résumé quotidien, p. ex. :

```
connecté ? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
ouvert #123456789 avec 0.5 lots
positions ouvertes : 1
P/L flottant : -0.17
aujourd'hui : 1 deals, net -0.02
```

---

## 🚀 Où aller ensuite

Félicitations ! Vous avez construit une boucle complète connecter → cotation → trader → rapport. Ensuite :

- Streamez les prix en direct → **[Streaming gRPC](GRPC_STREAM_MANAGEMENT.md)**.
- Boucles de stratégie → **[Aperçu des stratégies](../Strategies/Strategies.Master.Overview.md)**.
- Chaque helper → **[API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 méthodes + 7 propriétés).
- API complète du terminal → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 méthodes).
