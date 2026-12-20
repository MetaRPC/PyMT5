# MT5Service - Vue d'ensemble de l'API de niveau intermédiaire

---

## ⚠️ Point essentiel à comprendre

**MT5Service est un middleware architectural** : il se situe entre MT5Account (gRPC protobuf) et MT5Sugar (logique métier).

### Architecture à trois couches :

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HAUT                                        │
│ Logique métier, modèles prêts, opérations en 1 ligne     │
└────────────────────┬─────────────────────────────────────┘
                     │  utilise les méthodes de Service
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MOYEN   ← vous êtes ici                   │
│ Déballe les protobuf en dataclasses                      │
│ (certaines méthodes ajoutent de la valeur, d'autres non) │
└────────────────────┬─────────────────────────────────────┘
                     │  appelle les méthodes de Account
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  BAS                                       │
│ Appels gRPC directs, renvoie des objets Data protobuf    │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### Évaluation réelle de la valeur

**Toutes les méthodes de MT5Service n'apportent pas la même valeur :**

- ✅ **Valeur ÉLEVÉE/TRÈS ÉLEVÉE** - Déballage complexe de protobuf + conversion en dataclasses

- ⚪ **Valeur MOYENNE/FAIBLE** - Extraction simple de champs protobuf

- ⚪ **Valeur NULLE** - Passage direct (`return await account.method()` ou `yield data`)

**Idée clé :** MT5Service existe avant tout pour **les besoins architecturaux de MT5Sugar**. Pour un usage direct, évaluez la valeur réelle du traitement de chaque méthode.

---

## Navigation rapide - Aperçu des sections

### [1. Account Information](./1.%20Account_Information.md)

**4 méthodes** - Solde/équité/marge/levier du compte

- ✅ 1 de valeur ÉLEVÉE : `get_account_summary()` - agrège 5 appels RPC + conversion datetime

- ⚪ 3 de valeur NULLE : simples wrappers de passage direct pour la cohérence architecturale

### [2. Symbol Information](./2.%20Symbol_Information.md)

**13 méthodes** - Propriétés des symboles, cotations, conditions de négociation

- ✅ 9 méthodes apportent de la valeur - MT5Account renvoie des Data protobuf à déballer (de TRÈS ÉLEVÉE à FAIBLE)
- ⚪ 4 méthodes de valeur NULLE - Passage direct pour la cohérence architecturale

### [3. Positions & Orders](./3.%20Positions_Orders.md)

**5 méthodes** - Positions ouvertes, ordres en attente, historique

- ✅ 1 de valeur MOYENNE : `get_opened_tickets()` - convertit protobuf repeated → listes Python

- ⚪ 1 de valeur FAIBLE : déballage simple

- ⚪ 3 de valeur NULLE : passage direct

### [4. Market Depth](./4.%20Market_Depth.md)

**3 méthodes** - Cotations de niveau II, carnet d'ordres (DOM)

- ✅ 1 de valeur ÉLEVÉE : `get_market_depth()` - convertit protobuf repeated → List[BookInfo]

- ⚪ 2 de valeur MOYENNE : déballage simple de booléens

### [5. Trading Operations](./5.%20Trading_Operations.md)

**6 méthodes** - Exécution d'ordres, calculs de marge

- ✅ 1 de valeur TRÈS ÉLEVÉE : `check_order()` - extrait une structure protobuf profondément imbriquée

- ✅ 2 de valeur ÉLEVÉE : `place_order()`, `modify_order()` - aplatissent 10 champs → dataclass

- ⚪ 3 de valeur FAIBLE : extraction simple d'un seul champ

### [6. Streaming Methods](./6.%20Streaming_Methods.md)

**5 générateurs asynchrones** - Ticks, opérations, profits en temps réel

- ✅ 1 de valeur ÉLEVÉE : `stream_ticks()` - conversion datetime + création de dataclass

- ⚪ 4 de valeur NULLE : passage direct (`yield data`)

---

## Les 36 méthodes - Regroupées par valeur

### ✅ Méthodes à utiliser directement

**Valeur TRÈS ÉLEVÉE** (1 méthode) :

- `check_order()` - Extrait `mql_trade_check_result`, profondément imbriqué → OrderCheckResult

**Valeur ÉLEVÉE** (7 méthodes) :

- `get_account_summary()` - Agrège 5 appels RPC + conversion datetime
- `get_symbol_params_many()` - Agrège 17 champs + déballe une liste protobuf
- `get_symbol_tick()` - Horodatage Unix → datetime + déballe 8 champs
- `get_symbol_session_quote()` - 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` - 2x protobuf Timestamp → datetime
- `place_order()` - Aplatit 10 champs protobuf → dataclass OrderResult
- `modify_order()` - Aplatit 10 champs protobuf → dataclass OrderResult
- `get_market_depth()` - Convertit protobuf repeated → dataclass List[BookInfo]
- `stream_ticks()` - Convertit protobuf Timestamp → datetime + dataclass SymbolTick

**Valeur MOYENNE** (3 méthodes) :

- `get_symbol_margin_rate()` - Déballe protobuf + crée une dataclass
- `get_opened_tickets()` - Convertit protobuf repeated → listes Python
- `subscribe_market_depth()` - Déballe `data.opened_successfully` depuis protobuf
- `unsubscribe_market_depth()` - Déballe `data.closed_successfully` depuis protobuf

### ⚪ Méthodes à valeur minimale/nulle

**Valeur FAIBLE** (8 méthodes) - Extraction simple d'un seul champ :

- `get_symbols_total()` - Déballe `data.total`
- `get_symbol_double()` - Déballe `data.value`
- `get_symbol_integer()` - Déballe `data.value`
- `get_symbol_string()` - Déballe `data.value`
- `get_positions_total()` - Déballe `data.total_positions`
- `close_order()` - Déballe `data.returned_code`
- `calculate_margin()` - Déballe `data.margin`
- `calculate_profit()` - Déballe `data.profit`

**Valeur NULLE** (18 méthodes) - Passage direct :

- `get_account_double()` - Appelle simplement `account.account_info_double()`
- `get_account_integer()` - Appelle simplement `account.account_info_integer()`
- `get_account_string()` - Appelle simplement `account.account_info_string()`
- `symbol_exist()` - Appelle simplement `account.symbol_exist()`
- `get_symbol_name()` - Appelle simplement `account.symbol_name()`
- `symbol_select()` - Appelle simplement `account.symbol_select()`
- `is_symbol_synchronized()` - Appelle simplement `account.symbol_is_synchronized()`
- `get_opened_orders()` - Appelle simplement `account.opened_orders()`
- `get_order_history()` - Appelle simplement `account.order_history()`
- `get_positions_history()` - Appelle simplement `account.positions_history()`
- `stream_trade_updates()` - Exécute simplement `yield data`
- `stream_position_profits()` - Exécute simplement `yield data`
- `stream_opened_tickets()` - Exécute simplement `yield data`
- `stream_transactions()` - Exécute simplement `yield data`

---

## Quand utiliser MT5Service plutôt que MT5Account

### Utilisez MT5Service quand :

- ✅ La méthode apporte une valeur significative (ÉLEVÉE/TRÈS ÉLEVÉE dans la liste ci-dessus)
- ✅ Vous avez besoin d'une API plus propre que protobuf (conversion datetime, dataclasses)
- ✅ Vous travaillez avec MT5Sugar (exigence architecturale)

### Utilisez MT5Account directement quand :

- La méthode a une valeur NULLE/FAIBLE (passage direct ou déballage simple)
- Vous avez besoin d'un contrôle total sur les structures protobuf
- La performance est critique (éviter une couche supplémentaire)
- La méthode n'est pas disponible dans MT5Service

**Accéder à MT5Account depuis MT5Service :**

```python
account = service.get_account()
# Vous pouvez maintenant appeler directement les méthodes de bas niveau
```

---

## Schéma d'utilisation

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Client gRPC de bas niveau
from pymt5.mt5_service import MT5Service  # Wrapper de niveau intermédiaire
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Créer MT5Account (client gRPC de bas niveau)
    account = MT5Account(
        user=12345678,  # Numéro de login MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # par défaut "mt5.mrpc.pro:443"
        id_=uuid4()  # UUID optionnel pour l'instance du terminal
    )

    # 2. Se connecter au serveur MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # nom du serveur/cluster du broker MT5
        base_chart_symbol="EURUSD",  # symbole pour l'initialisation du graphique
        timeout_seconds=120
    )

    # 3. Envelopper dans MT5Service (niveau intermédiaire)
    service = MT5Service(account)

    # 4. Utiliser les méthodes de valeur ÉLEVÉE
    summary = await service.get_account_summary()
    print(f"Solde : ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. Pour les méthodes de valeur NULLE, envisagez d'appeler Account directement
    # Au lieu de : balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Appel direct : balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Fermer la connexion une fois terminé
    await account.disconnect()

asyncio.run(main())
```

---

## Index complet des méthodes

### 1. Account Information (4 méthodes)

**Aperçu :** [Account_Information.md](./1.%20Account_Information.md)

| Méthode | Valeur | Ce qu'elle fait |
|--------|-------|--------------|
| `get_account_summary()` | ✅ ÉLEVÉE | Agrège 5 appels RPC + conversion datetime |
| `get_account_double()` | ⚪ NULLE | Passage direct : `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ NULLE | Passage direct : `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ NULLE | Passage direct : `return await account.account_info_string()` |

---

### 2. Symbol Information (13 méthodes)

**Aperçu :** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Méthode | Valeur | Ce qu'elle fait |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ TRÈS ÉLEVÉE | Agrège 17 champs + déballe une liste protobuf |
| `get_symbol_tick()` | ✅ ÉLEVÉE | Horodatage Unix → datetime + déballe 8 champs |
| `get_symbol_session_quote()` | ✅ ÉLEVÉE | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ ÉLEVÉE | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ MOYENNE | Déballe protobuf + crée une dataclass |
| `get_symbols_total()` | ⚪ FAIBLE | Déballe `data.total` depuis protobuf |
| `get_symbol_double()` | ⚪ FAIBLE | Déballe `data.value` depuis protobuf |
| `get_symbol_integer()` | ⚪ FAIBLE | Déballe `data.value` depuis protobuf |
| `get_symbol_string()` | ⚪ FAIBLE | Déballe `data.value` depuis protobuf |
| `symbol_exist()` | ⚪ NULLE | Passage direct : `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ NULLE | Passage direct : `return await account.symbol_name()` |
| `symbol_select()` | ⚪ NULLE | Passage direct : `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ NULLE | Passage direct : `return await account.symbol_is_synchronized()` |

---

### 3. Positions & Orders (5 méthodes)

**Aperçu :** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Méthode | Valeur | Ce qu'elle fait |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ MOYENNE | Convertit protobuf repeated → listes Python |
| `get_positions_total()` | ⚪ FAIBLE | Déballe `data.total_positions` depuis protobuf |
| `get_opened_orders()` | ⚪ NULLE | Passage direct : `return await account.opened_orders()` |
| `get_order_history()` | ⚪ NULLE | Passage direct : `return await account.order_history()` |
| `get_positions_history()` | ⚪ NULLE | Passage direct : `return await account.positions_history()` |

---

### 4. Market Depth (3 méthodes)

**Aperçu :** [Market_Depth.md](./4.%20Market_Depth.md)

| Méthode | Valeur | Ce qu'elle fait |
|--------|-------|--------------|
| `get_market_depth()` | ✅ ÉLEVÉE | Convertit protobuf repeated → dataclass List[BookInfo] |
| `subscribe_market_depth()` | ⚪ MOYENNE | Déballe `data.opened_successfully` depuis protobuf |
| `unsubscribe_market_depth()` | ⚪ MOYENNE | Déballe `data.closed_successfully` depuis protobuf |

---

### 5. Trading Operations (6 méthodes)

**Aperçu :** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Méthode | Valeur | Ce qu'elle fait |
|--------|-------|--------------|
| `check_order()` | ✅ TRÈS ÉLEVÉE | Extrait `mql_trade_check_result` profondément imbriqué → OrderCheckResult (8 champs) |
| `place_order()` | ✅ ÉLEVÉE | Aplatit 10 champs protobuf → dataclass OrderResult |
| `modify_order()` | ✅ ÉLEVÉE | Aplatit 10 champs protobuf → dataclass OrderResult |
| `close_order()` | ⚪ FAIBLE | Déballe `data.returned_code` depuis protobuf → int |
| `calculate_margin()` | ⚪ FAIBLE | Déballe `data.margin` depuis protobuf → float |
| `calculate_profit()` | ⚪ FAIBLE | Déballe `data.profit` depuis protobuf → float |

---

### 6. Streaming Methods (5 générateurs asynchrones)

**Aperçu :** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Méthode | Valeur | Ce qu'elle fait |
|--------|-------|--------------|
| `stream_ticks()` | ✅ ÉLEVÉE | Convertit protobuf Timestamp → datetime + crée une dataclass SymbolTick (8 champs) |
| `stream_trade_updates()` | ⚪ NULLE | Passage direct : `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ NULLE | Passage direct : `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ NULLE | Passage direct : `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ NULLE | Passage direct : `async for data in account.on_trade_transaction(): yield data` |

---

## Bonnes pratiques

### 1. Utilisez les méthodes de valeur ÉLEVÉE

```python
# BON - utilisez les méthodes qui apportent une réelle valeur
summary = await service.get_account_summary()  # Agrège 5 appels RPC
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Agrège 17 champs
result = await service.check_order(request)  # Extrait un protobuf profondément imbriqué

# À ENVISAGER - pour les méthodes de valeur NULLE, appelez Account directement
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Au lieu de : balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Validez les opérations de trading

```python
# UTILISEZ TOUJOURS check_order() avant place_order() - sa valeur est TRÈS ÉLEVÉE !
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Succès ! Ordre : {result.order}")
```

### 3. Gérez les erreurs

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Erreur : {e}")
```

### 4. Utilisez des événements d'annulation pour les streams

```python
import asyncio

cancel_event = asyncio.Event()

# Utilise le stream de valeur ÉLEVÉE stream_ticks()
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time est déjà un datetime !
    if should_stop:
        cancel_event.set()
```

---


**Choisissez judicieusement en fonction de la valeur réelle du traitement, pas seulement du niveau de l'API !**
