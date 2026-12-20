# Glossaire PyMT5

> Termes et concepts propres au projet. Ce glossaire couvre l'architecture de PyMT5, ses composants et la terminologie d'automatisation du trading utilisée dans tout le codebase.

---

## 🏗️ Termes d'architecture

### Architecture à trois couches

Motif de conception central de PyMT5, avec trois niveaux d'abstraction :

- **Couche 1 (MT5Account) :** communication gRPC de bas niveau avec le terminal MT5
- **Couche 2 (MT5Service) :** méthodes wrapper avec dataclasses et types Python
- **Couche 3 (MT5Sugar) :** méthodes de commodité de haut niveau avec motifs prêts à l'emploi

---

### MT5Account

**🔹 Couche 1 - API de bas niveau**

Couche de base offrant un accès direct au terminal MT5 via le protocole gRPC.

**Caractéristiques clés :**

- Appels gRPC bruts au terminal MT5
- Résilience de connexion intégrée avec reconnexion automatique
- Travaille avec des objets protobuf Request/Response
- Contrôle total, complexité maximale
- **43 méthodes async**, couvrant toutes les opérations MT5
- Renvoie des objets protobuf Data
- Reconnexion automatique avec backoff exponentiel
- Gestion de session avec suivi par UUID

**Quand l'utiliser :** utilisateurs avancés qui ont besoin d'un contrôle granulaire, d'intégrations personnalisées, pour construire des wrappers sur mesure.

**Emplacement :** `package/MetaRpcMT5/mt5_account.py` (~1900 lignes) — la classe exportée par `MetaRpcMT5`

**Documentation :** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Couche 2 - API de wrappers**

Couche intermédiaire offrant des signatures de méthode simplifiées sans la complexité du proto.

**Caractéristiques clés :**

- Renvoie des types Python propres (float, int, str, datetime)
- Désempaquette automatiquement les wrappers protobuf .data
- Convertit les Timestamp en objets datetime
- Conversion de types (proto vers primitives/dataclasses Python)
- Noms de méthode simplifiés
- Pas d'auto-normalisation (vous contrôlez la précision)
- **37 méthodes** pour les scénarios courants
- Objectif principal : couche de middleware architectural pour MT5Sugar

**Répartition de la valeur :**

- ✅ **11 méthodes à valeur ÉLEVÉE/TRÈS ÉLEVÉE** - Agrègent plusieurs appels RPC, désempaquetage protobuf complexe, conversions datetime

- ⚪ **25 méthodes à valeur NULLE/FAIBLE** - Passe-plat direct ou simple extraction d'un seul champ

**Quand l'utiliser :** construire des stratégies personnalisées qui nécessitent plus de contrôle que Sugar mais moins de complexité que MT5Account.

**Emplacement :** `src/pymt5/mt5_service.py` (1200+ lignes)

**Documentation :** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Couche 3 - API de commodité**

API de haut niveau pour les opérations de trading courantes.

**Caractéristiques clés :**

- Propriétés pour un accès instantané (`await sugar.balance`)
- Prise en charge du context manager (`async with MT5Sugar(service) as sugar`)
- Enums au lieu de nombres magiques (`Period.TODAY`, `OrderType.BUY`)
- Méthodes unifiées avec valeurs par défaut intelligentes
- Opérations d'une ligne
- Type hints partout
- API la plus simple, gère les cas limites
- **Meilleur point de départ** pour 95 % des cas d'usage
- **62 méthodes + 7 propriétés = 69 au total**

**Fonctionnalités clés :**

- `buy_market(symbol, volume)` - une ligne pour ouvrir une position
- `calculate_position_size(symbol, risk_percent, sl_pips)` - calcul automatique du volume par risque
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - ouvre avec SL/TP en pips
- `get_balance()`, `get_equity()` - méthodes async pour les informations du compte
- `close_all_positions()` - sortie d'urgence

**Quand l'utiliser :** développement rapide, prototypage, stratégies simples, scripts rapides.

**Emplacement :** `src/pymt5/mt5_sugar.py` (2100+ lignes)

**Documentation :** [Aperçu MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Concepts propres à Python

### Le motif Async/Await
Modèle de programmation asynchrone intégré à Python.

**Toutes les méthodes de PyMT5 sont async :**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Crée et connecte
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Doit utiliser 'await' pour toutes les opérations async
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Exécute la fonction async
asyncio.run(main())
```

**Pourquoi async ?**

- E/S non bloquantes pour les appels gRPC
- Meilleures performances pour plusieurs opérations
- Peut gérer efficacement les données en streaming
- Motif Python standard pour les opérations réseau

**Documentation :** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Conteneurs de données structurés de Python.

**MT5Service utilise des dataclasses pour des structures de données propres :**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Numéro de login du compte
    balance: float                                  # Balance du compte
    equity: float                                   # Equity (balance + P&L flottant)
    user_name: str                                  # Nom du client
    leverage: int                                   # Effet de levier du compte (p. ex. 100)
    trade_mode: Any                                 # Mode de trade (demo/real/contest)
    company_name: str                               # Nom de la société du broker
    currency: str                                   # Devise du dépôt
    server_time: Optional[datetime]                 # Heure du serveur
    utc_timezone_shift_minutes: int                 # Décalage de fuseau UTC
    credit: float                                   # Facilité de crédit
    margin: float                                   # Margin utilisé
    free_margin: float                              # Free margin
    margin_level: float                             # Margin level %
    profit: float                                   # P&L flottant

# Utilisation
summary = await service.get_account_summary()
print(f"Solde : {summary.balance}")  # Accès propre par attribut
print(f"Heure : {summary.server_time}")  # Déjà un objet datetime
```

**Avantages :**

- Type hints pour l'autocomplétion de l'IDE
- Accès propre par attribut (pas de clés de dict)
- __repr__ et __eq__ automatiques
- Immuable avec frozen=True

---

### Générateurs async
La façon de Python de streamer des données de manière asynchrone.

**Les méthodes de streaming renvoient des générateurs async :**
```python
# Le streaming renvoie un générateur async
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Heure : {tick.time}")

    # Peut break à tout moment
    if some_condition:
        break

# Nettoyage automatique à la sortie de la boucle
```

**Règles critiques :**

- Utilisez `async for` pour consommer les données
- Le générateur s'arrête automatiquement quand vous faites break
- Aucun nettoyage manuel nécessaire
- Peut utiliser `async with` pour un streaming délimité

**Exemple avec timeout :**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Timeout de traitement")
```

---

### ➕ Propriétés
Les attributs calculés de Python qui ressemblent à de simples champs.

**MT5Sugar utilise des propriétés pour un accès instantané :**

```python
# Propriétés - pas de parenthèses nécessaires !
balance = await sugar.balance       # Pas sugar.get_balance()
equity = await sugar.equity         # Pas sugar.get_equity()
margin = await sugar.margin         # Pas sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Toutes sont des propriétés async
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Avantages :**

- Syntaxe plus propre
- Ressemble à un accès par attribut
- Toujours async en coulisses
- Mieux adapté aux scripts rapides

---

### Gestionnaires de contexte
Le motif de Python pour le nettoyage automatique des ressources.

**MT5Sugar prend en charge async with :**
```python
# Crée la pile complète
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# Utilise sugar avec un context manager
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Nettoie une fois terminé
await account.disconnect()
```

**Pourquoi des context managers ?**

- Structure de code plus propre
- Motif Python standard
- Usage des ressources délimité

**Important : nettoyage manuel requis**

Appelez `await account.disconnect()` une fois terminé. Cela ferme la connexion gRPC persistante (`account.channel`) et libère les ressources :

- Ferme la connexion gRPC persistante
- Libère les ressources réseau
- Évite les fuites de connexion
- Évite les erreurs DEADLINE_EXCEEDED à la sortie

Sans `disconnect()`, la connexion reste ouverte et peut causer des fuites de ressources ou des erreurs à l'arrêt du programme.

**Motif recommandé avec un nettoyage correct :**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Travaillez ici
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Toujours nettoyer
```

---

## 📦 Concepts techniques

### Normalisation automatique
Ajustement automatique des paramètres de trading aux exigences du broker.

**Ce qui est normalisé :**

- **Volumes :** arrondis au volume step du broker (p. ex. 0.01 lot)
- **Prix :** arrondis à la tick size/aux digits du symbole (p. ex. 5 décimales pour EURUSD)
- **Stop Loss / Take Profit :** ajustés à la précision du symbole

**Où :** le terminal MT5 lui-même gère la normalisation (MT5Service et MT5Sugar en bénéficient tous deux)

**Exemple :**
```python
# Vous passez : volume=0.0234
# Le terminal normalise en : volume=0.02 (si le step du broker est 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Normalisation manuelle si nécessaire :**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Récupère le volume step
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Arrondit au step
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Résultat : 0.02

# Récupère les digits du symbole pour la normalisation du prix
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Arrondit le prix aux digits
price = 1.09876543
normalized_price = round(price, digits)
# Résultat : 1.09877 (pour un broker à 5 digits)
```

---

### Calcul de volume basé sur le risque

Calcule la taille de la position à partir d'un risque en dollars plutôt que d'une taille de lot fixe.

**Formule :** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Paramètres :**

- `risk_amount` - montant en dollars que vous êtes prêt à risquer (p. ex. 50 $)
- `stop_loss_pips` - distance jusqu'au SL en pips (p. ex. 20 pips)
- Résultat : taille de lot qui risque exactement 50 $ si le SL est touché

**Méthodes (MT5Sugar) :**

```python
# Calcule le volume pour un risque donné
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# risque de 2 % avec un SL de 50 pips

# Achat avec calcul basé sur le risque
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Cas d'usage :** gestion du risque cohérente sur tous les trades.

---

### Points vs Pips
**Point :** le plus petit mouvement de prix pour un symbole (1 tick).

**Pip :** unité forex traditionnelle (0.0001 pour la plupart des paires).

**Relation :**

- **Brokers à 5 digits :** 1 pip = 10 points (EURUSD : 1.10000 à 1.10010 = 1 pip)
- **Brokers à 3 digits :** 1 pip = 1 point (USDJPY : 110.00 à 110.01 = 1 pip)

**Dans PyMT5 :** toutes les API utilisent les **points** pour la cohérence.

**Conversion :**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Récupère la taille du point
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 pour un broker à 5 digits

# Convertit les pips en points
pips = 20
points = pips * 10  # Pour les paires à 5 digits
```

**Pourquoi les points ?** Universels pour tous les instruments (forex, métaux, indices, crypto).

---

### Méthodes basées sur les pips
Méthodes de commodité qui travaillent avec des pips au lieu de points, pour les traders forex.

**Méthodes (MT5Sugar) :**

```python
# Ordres au marché avec SL/TP en pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Ou utilisez l'alias :
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Ou utilisez l'alias :
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Ordres en attente avec SL/TP en pips (nécessite un prix absolu)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Avantages :**

- SL/TP spécifiés en pips (familier pour les traders forex)
- Conversion automatique en prix
- Moins d'erreurs que les calculs manuels

---

### Trailing Stop

Stop Loss dynamique qui suit le prix dans la direction du profit.

**Comment ça marche :**

1. La position s'ouvre avec un SL initial
2. Quand le profit atteint un seuil (p. ex. +40 pips)
3. Le SL passe au breakeven ou mieux
4. Le SL continue de suivre le prix à distance fixe
5. Verrouille le profit à mesure que le prix évolue favorablement

**Exemple d'implémentation :**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Récupère la position pour vérifier le profit
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollars
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # Pour 5 digits

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Ne déplace le SL que vers le haut (pour une position BUY)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Cas d'usage :** verrouiller le profit sur les marchés en tendance.

---

### Hedging
Ouvrir une position opposée pour verrouiller le niveau de profit/perte actuel.

**Comment ça marche :**

1. Position principale ouverte (p. ex. BUY EURUSD 0.1 lot)
2. Le prix évolue contre vous (-50 pips)
3. Hedge déclenché : SELL EURUSD 0.1 lot
4. Position nette = 0 (perte verrouillée à -50 pips)

**Objectif :**

- Verrouiller les pertes au lieu de fermer au stop-loss
- Protéger la position pendant la volatilité/les annonces
- Attendre une meilleure opportunité de sortie

**Implémentation :**
```python
# Position principale
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... le prix évolue contre vous ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Position nette = 0, perte verrouillée
```

**AVERTISSEMENT :** tous les brokers/réglementations n'autorisent pas le hedging. Les brokers américains ne prennent généralement pas en charge le hedging.

---

### Ordre en attente
Ordre qui s'exécute automatiquement quand le prix atteint un niveau spécifié.

**Types :**

- **BUY LIMIT :** acheter à un prix EN DESSOUS du cours actuel (anticipe un repli, puis une hausse)
- **SELL LIMIT :** vendre à un prix AU-DESSUS du cours actuel (anticipe un rallye, puis une baisse)
- **BUY STOP :** acheter à un prix AU-DESSUS du cours actuel (cassure haussière)
- **SELL STOP :** vendre à un prix EN DESSOUS du cours actuel (cassure baissière)

**Méthodes (MT5Sugar) :**

```python
# Buy limit sans SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit avec SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop sans SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop avec SL/TP (pas de méthode dédiée, utilisez sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 Termes gRPC et protocole

### gRPC

Framework RPC (Remote Procedure Call) haute performance utilisant HTTP/2.

**Dans PyMT5 :**

- La couche MT5Account envoie des requêtes gRPC au terminal MT5
- Le terminal exécute un serveur gRPC (configuré via le gateway)
- Motif Request/Response pour toutes les opérations
- Async/await pour des appels non bloquants

**Configuration de la connexion :**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**Documentation :** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - le format de sérialisation de données de Google, indépendant du langage.

**Dans PyMT5 :**

- Toutes les méthodes MT5Account utilisent protobuf Request/Response
- Générés à partir de fichiers .proto
- Sérialisation binaire efficace
- Structures de messages à typage sûr

**Exemple :**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Niveau MT5Account - désempaquette déjà la réponse protobuf en interne
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Renvoie : float (p. ex. 10000.0)
# NOTE : la méthode extrait en interne res.data.requested_value avant de renvoyer

# Niveau MT5Service - même résultat, juste un nom de méthode différent
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Renvoie : float (p. ex. 10000.0)
```

**MT5Account comme MT5Service renvoient des types Python propres (float, int, str), pas des objets protobuf.**

---

### ℹ️ Codes de retour

Codes de retour protobuf indiquant le succès/l'échec d'une opération.

**Codes courants :**

- **10009** = Succès (TRADE_RETCODE_DONE)
- **10008** = Ordre en attente placé (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Requête rejetée
- **10013** = Requête invalide
- **10014** = Volume invalide
- **10015** = Prix invalide
- **10016** = Stops invalides
- **10018** = Marché fermé
- **10019** = Fonds insuffisants
- **10031** = Pas de connexion au serveur de trade

**Vérifiez toujours returned_code dans les opérations de trading.**

**Exemple :**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Trade réussi ! Ticket : {result.order}")
elif result.returned_code == 10019:
    print("Fonds insuffisants")
else:
    print(f"Trade échoué : code {result.returned_code}")
```

**Documentation :** [Référence des codes de retour](RETURN_CODES_REFERENCE.md)

---

### 📡 Le motif de streaming
Flux de données en temps réel utilisant des générateurs async.

**Méthodes de streaming :**
```python
# Stream des ticks
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Nettoyage automatique

# Stream des événements de trade
async for trade_data in account.on_trade():
    print(f"Type : {trade_data.type}")
    if trade_data.event_data:
        print(f"Nouveaux ordres : {len(trade_data.event_data.new_orders)}")

# Stream du profit des positions (poll toutes les 500ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Règles critiques :**

- Utilisez `async for` pour consommer le stream
- Faites break pour arrêter le stream (nettoyage automatique)
- Aucun nettoyage manuel nécessaire
- Peut utiliser asyncio.timeout pour des limites de temps (Python 3.11+)

**Avec timeout :**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # 60 secondes max
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 et antérieur - utilisez asyncio.wait_for à la place
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Documentation :** [Gestion des streams gRPC](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Termes de trading

### Termes de trading de base

Concepts de trading fondamentaux que tout trader doit comprendre avant de travailler avec MT5.

| Terme | Description | Exemple / Détails |
|------|-------------|-------------------|
| **Bid** | Prix auquel le broker vous **achète** (vous **vendez** au Bid) | Bid EURUSD : 1.10000 |
| **Ask** | Prix auquel le broker vous **vend** (vous **achetez** à l'Ask) | Ask EURUSD : 1.10002 |
| **Spread** | Différence entre l'Ask et le Bid (commission du broker) | Ask 1.10002 - Bid 1.10000 = 2 pips de spread |
| **Long / Buy** | Ouvrir une position BUY (profit quand le prix monte) | Buy EURUSD à 1.10000, clôture à 1.10050 = +50 pips de profit |
| **Short / Sell** | Ouvrir une position SELL (profit quand le prix baisse) | Sell EURUSD à 1.10000, clôture à 1.09950 = +50 pips de profit |
| **Position** | Trade ouvert (BUY ou SELL) pouvant déboucher sur un profit ou une perte | BUY 0.1 lot EURUSD à 1.10000 (actuellement en profit +50 $) |
| **Order** | Commande pour ouvrir une position | Market Order (immédiat), Pending Order (à un prix précis) |
| **Market Order** | Ordre qui s'exécute immédiatement au prix actuel | BUY EURUSD au prix Ask actuel |
| **Pending Order** | Ordre qui se déclenche automatiquement quand le prix atteint un niveau | BUY LIMIT à 1.09950 (quand le prix descend à ce niveau) |
| **Lot / Volume** | Taille de la position (1 lot = 100 000 unités de la devise de base) | 0.01 lot = 1 000 unités (micro lot) |
| **Stop Loss (SL)** | Niveau de prix pour une sortie automatique limitant la perte | SL à 1.09950 limite la perte à 50 pips |
| **Take Profit (TP)** | Niveau de prix pour une sortie automatique prenant le profit | TP à 1.10050 verrouille 50 pips de profit |
| **Pip** | Unité standard de mouvement de prix (0.0001 pour la plupart du forex) | EURUSD : 1.10000 à 1.10001 = 1 pip |
| **Point** | Le plus petit mouvement de prix (1 tick) | Pour un broker à 5 digits : 1 pip = 10 points |
| **Leverage** | Capital emprunté au broker (p. ex. 1:100) | Avec 1:100, vous contrôlez 100 000 $ avec 1 000 $ de margin |
| **Margin** | Fonds bloqués en garantie des positions ouvertes | Ouvrir 1 lot EURUSD avec un levier 1:100 = 1 000 $ de margin |
| **Free Margin** | Fonds disponibles pour ouvrir de nouvelles positions | Balance 10 000 $ - Margin 1 000 $ = Free Margin 9 000 $ |
| **Balance** | Fonds du compte sans tenir compte des positions ouvertes | Dépôt initial + profit/perte des trades clôturés |
| **Equity** | Valeur actuelle du compte (Balance +/- profit/perte flottant) | Balance 10 000 $ + profit flottant 500 $ = Equity 10 500 $ |
| **Floating P/L** | Profit/perte non réalisé des positions ouvertes | Position actuellement en profit +50 $ (pas encore clôturée) |
| **Margin Level** | Ratio de l'Equity sur le Margin (%) | Equity 10 500 $ / Margin 1 000 $ = 1050 % |
| **Margin Call** | Avertissement quand le Margin Level passe sous un seuil | Le broker avertit à 100 % de Margin Level |
| **Stop Out** | Fermeture forcée des positions quand le Margin Level est critiquement bas | Le broker ferme les positions à 50 % de Margin Level |
| **Drawdown** | Baisse depuis le pic de balance/equity | Pic 11 000 $ à l'actuel 10 000 $ = 1 000 $ de drawdown (9,09 %) |
| **Slippage** | Différence entre le prix attendu et le prix exécuté | Demandé 1.10000, exécuté à 1.10003 = 3 pips de slippage |

**Critique pour l'usage de l'API :**

```python
# Récupère les prix
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Récupère l'état du compte
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Ouvre des positions
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Ferme des positions
await sugar.close_position(buy_ticket)

# Modifie SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Montant de risque
Montant en dollars que vous êtes prêt à risquer si le Stop Loss est touché.

**Exemple :** 50 $ de risque par trade signifie que si le SL est touché, vous perdez exactement 50 $.

**Utilisé dans :**

```python
# Calcule le volume pour un risque de 2 % avec un SL de 50 pips
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Ouvre avec calcul basé sur le risque
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Risque exactement 2 % du balance
```

---

### Breakeven
Déplacer le Stop Loss au prix d'entrée pour éliminer le risque.

**Exemple :**

- Entrée : BUY à 1.10000
- Le prix monte à 1.10050 (+50 pips de profit)
- Déplace le SL de 1.09950 à 1.10000 (breakeven)
- Désormais sans risque : pire cas = breakeven

**Implémentation :**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid Trading
Stratégie qui place plusieurs ordres en attente à intervalles égaux au-dessus et en dessous du prix actuel.

**Comment ça marche :**

1. Placer des ordres Buy Limit en dessous du prix actuel (p. ex. tous les 20 pips)
2. Placer des ordres Sell Limit au-dessus du prix actuel (p. ex. tous les 20 pips)
3. À mesure que le prix oscille, les ordres se déclenchent et se clôturent au TP
4. Fonctionne mieux sur les marchés en range

**Exemple :**
```
Prix : 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Implémentation :**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Convertit les pips en points

    # Buy Limit sous l'Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit au-dessus du Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**AVERTISSEMENT :** une forte volatilité peut déclencher de nombreux ordres, augmentant l'exposition.

---

### Scalping
Stratégie de trading rapide avec de petits profits (5-25 pips) et des stops serrés (10-20 pips).

**Caractéristiques :**

- Durées de conservation très courtes (secondes-minutes)
- Taux de réussite élevé, petit profit par trade
- Risk:Reward typiquement de 1:1 à 1:2
- Nécessite de faibles spreads

**Implémentation :**
```python
# Scalp avec SL de 10 pips, TP de 15 pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### Trading sur annonces
Placer des ordres des deux côtés du prix avant des événements d'actualité majeurs.

**Comment ça marche :**

1. Avant l'annonce : placer un Buy Stop au-dessus + un Sell Stop en dessous
2. L'annonce tombe : le prix casse dans une direction
3. Un ordre se déclenche, annulez l'autre
4. Capture le pic de volatilité

**Exemple :**
```
Prix actuel : 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
Annonce -> le prix bondit à 1.10050 -> le Buy Stop se déclenche -> annule le Sell Stop
```

**Implémentation :**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... attendez l'annonce ...

# NOTE : MT5Sugar n'a pas de méthode delete_order
# Pour annuler les ordres en attente, utilisez les méthodes de niveau MT5Service ou MT5Account
```

**AVERTISSEMENT :** le slippage pendant les annonces peut déclencher les deux ordres.

---

### Limites de volume
Restrictions du broker sur la taille des positions.

**Récupérer via :**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Utilisé pour :** la validation du volume.

**Validation :**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Arrondit au step
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Termes de configuration

### settings.json

Les exemples lisent leur configuration depuis **`examples/0_common/settings.json`** — du JSON brut chargé par `load_settings()` dans `examples/0_common/demo_helpers.py`. Il n'y a pas de couche `.env` / variable d'environnement dans ce projet.

**Champs :**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **Requis** (validés par `load_settings()`) : `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Optionnel :** `api_key` — se rabat sur la variable d'environnement `MRPC_API_KEY`, puis sur `"TRIAL"`.
- `host`, `port` et `test_volume` sont conservés à titre de référence mais ne sont **pas** lus par `load_settings()` / `create_and_connect_mt5()`.

`grpc_server` est l'adresse du gateway MetaRPC ; `mt_cluster` est le nom du serveur MT5 passé à `connect_by_server_name()`.

**Utilisation :**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # lit settings.json
account = await create_and_connect_mt5(config)  # construit MT5Account, puis connect_by_server_name(server_name=config["mt_cluster"])
```

**AVERTISSEMENT :** `settings.json` contient de vrais identifiants — gardez-le hors de git (ajoutez-le à `.gitignore`).

---

## Termes inter-composants

### Opérations par lots
Exécuter une action sur plusieurs positions/ordres à la fois.

**Méthodes (MT5Sugar) :**
```python
# Ferme toutes les positions
count = await sugar.close_all_positions()          # Toutes les positions
count = await sugar.close_all_positions("EURUSD")  # Par symbole uniquement
```

**Note :** pour supprimer les ordres en attente, utilisez les méthodes de niveau MT5Service ou MT5Account.

**Cas d'usage :** sorties d'urgence, nettoyage de fin de session, réinitialisation de stratégie.

---

### 📝 Requêtes d'historique
Récupérer les ordres et positions passés pour analyse.

**Méthodes (MT5Account) :**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Récupère l'historique des ordres
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Récupère l'historique des positions
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Cas d'usage :** analyse de performance, logs de trades, validation de stratégie.

---

### Projet éducatif

Les exemples et helpers de PyMT5 sont des supports éducatifs et des démonstrations d'API, PAS des systèmes de trading de production.

**Implications :**

- Étudier le code et les motifs (OUI)
- Modifier selon vos besoins (OUI)
- Tester sur des comptes démo (OUI)
- Utiliser comme modèles pour construire vos stratégies (OUI)
- Ne pas utiliser tel quel avec de l'argent réel (NON)
- Ne pas attendre une gestion du risque de niveau production (NON)
- Ne pas attendre une gestion d'erreurs correcte pour tous les cas limites (NON)

**Rappel :** ce sont des exemples éducatifs, pas des systèmes de production éprouvés.

---

## Motifs propres à Python

### Gestion des exceptions
Le mécanisme de gestion d'erreurs de Python pour les erreurs d'API.

**Exceptions personnalisées :**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Connexion échouée : {e}")
except ApiExceptionMT5 as e:
    print(f"Erreur API : {e}")
```

**Erreurs d'opération de trading :**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Position ouverte : ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar lève RuntimeError si returned_code != 10009
    print(f"Trade échoué : {e}")
except Exception as e:
    print(f"Erreur inattendue : {e}")
```

---

### Annotations de type
Le typage statique optionnel de Python pour un meilleur support de l'IDE.

**Tout le code PyMT5 utilise des type hints :**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Récupère le balance du compte."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Ouvre une position BUY au prix du marché.

    Returns:
        int: Numéro de ticket
    """
    pass
```

**Avantages :**

- Autocomplétion de l'IDE
- Vérification de type statique (mypy)
- Meilleure documentation
- Détecte les erreurs avant l'exécution

---

### 🧱 Enums
Les types d'énumération de Python pour les constantes nommées.

**PyMT5 utilise des enums au lieu de nombres magiques :**
```python
# Enums de MT5Sugar
from pymt5.mt5_sugar import OrderType, Period

# Enums protobuf
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Au lieu de nombres magiques
order_type = OrderType.BUY  # Pas 0
period = Period.TODAY       # Pas 0

# Propriétés du symbole
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Pas 1
)

# Propriétés du compte
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Pas 0
)
```

**Documentation :** [Référence d'usage des Enums](ENUMS_USAGE_REFERENCE.md)

---

## Voir aussi

- **[Aperçu général MT5Account](../MT5Account/MT5Account.Master.Overview.md)** - Référence complète de l'API de bas niveau
- **[Aperçu de l'API MT5Service](../MT5Service/MT5Service.Overview.md)** - API de wrappers de niveau intermédiaire
- **[Référence de l'API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** - API Sugar de haut niveau
- **[Gestion des streams gRPC](GRPC_STREAM_MANAGEMENT.md)** - Guide des abonnements de streaming
- **[Référence des codes de retour](RETURN_CODES_REFERENCE.md)** - Référence complète des codes de retour
- **[Guide du sandbox UserCode](USERCODE_SANDBOX_GUIDE.md)** - Comment écrire du code personnalisé
- **[Votre premier projet](Your_First_Project.md)** - Guide de configuration et de démarrage rapide
- **[Référence d'usage des Enums](ENUMS_USAGE_REFERENCE.md)** - Tous les enums disponibles
- **[Guide du Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)** - Explorer les types protobuf

---

« Tradez prudemment, codez proprement, et que vos fonctions async fassent toujours leur await avec grâce. »
