# MT5Sugar - Vue d'ensemble générale

> Méthodes de commodité de haut niveau pour l'automatisation du trading MetaTrader 5 en Python

**MT5Sugar** enveloppe une instance `MT5Service` (composition, et non héritage) et ajoute des méthodes pratiques pour :

- Le dimensionnement de position basé sur le risque (risque en pourcentage, SL/TP en pips)
- La normalisation automatique du volume et du prix
- Les opérations groupées (fermer toutes les positions, gérer plusieurs trades)
- L'analyse historique et les statistiques
- La validation avant trade et la vérification de la marge
- La surveillance du P/L en temps réel et le suivi des positions
- La gestion simplifiée de la connexion

---

## Navigation par catégorie

### 🔌 [01] CONNEXION

**Se connecter au terminal MT5 et vérifier l'état de la connexion**

| Méthode | Description | Documentation |
|--------|-------------|---------------|
| `quick_connect()` | Se connecter via le nom de cluster (RECOMMANDÉ) | [Docs](1.%20Connection/quick_connect.md) |
| `is_connected()` | Vérifier si connecté à MT5 | [Docs](1.%20Connection/is_connected.md) |
| `ping()` | Vérifier que la connexion est active | [Docs](1.%20Connection/ping.md) |

---

### 💰 [02] PROPRIÉTÉS DU COMPTE

**Accès rapide au balance du compte et aux métriques de marge**

| Méthode | Description | Documentation |
|--------|-------------|---------------|
| `get_balance()` | Balance du compte (profit réalisé uniquement) | [Docs](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Equity actuelle (balance + P/L flottant) | [Docs](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Marge actuellement utilisée | [Docs](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Marge disponible pour de nouvelles positions | [Docs](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Niveau de marge en pourcentage (Equity / Margin x 100) | [Docs](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Profit/perte flottant total de toutes les positions ouvertes | [Docs](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Instantané complet du compte en un seul appel | [Docs](2.%20Account_Properties/get_account_info.md) |

**Syntaxe de propriété :**

- `balance` -- propriété async, équivalente à `get_balance()` | [Docs](2.%20Account_Properties/balance_property.md)

**Structures de données :**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] PRIX ET COTATIONS

**Travailler avec les prix de marché actuels**

| Méthode | Description | Documentation |
|--------|-------------|---------------|
| `get_bid()` | Prix BID actuel pour le symbole | [Docs](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Prix ASK actuel pour le symbole | [Docs](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Spread actuel (ASK - BID) en unités de prix | [Docs](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Instantané complet du prix (bid, ask, spread, time) | [Docs](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Attendre un prix valide avec délai | [Docs](3.%20Prices_Quotes/wait_for_price.md) |

**Structures de données :**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] TRADING SIMPLE

**Placer des ordres au marché et en attente sans SL/TP**

#### Ordres au marché

| Méthode | Description | Documentation |
|--------|-------------|---------------|
| `buy_market()` | BUY au prix ASK actuel | [Docs](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL au prix BID actuel | [Docs](4.%20Simple_Trading/sell_market.md) |

#### Ordres en attente

| Méthode | Description | Documentation |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- acheter sous le prix actuel | [Docs](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- vendre au-dessus du prix actuel | [Docs](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- acheter au-dessus du prix actuel (breakout) | [Docs](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- vendre sous le prix actuel (breakdown) | [Docs](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] TRADING AVEC SL/TP

**Placer des ordres avec Stop Loss et Take Profit en un seul appel**

Prend en charge à la fois les valeurs de prix absolues et la notation en pips via les paramètres `sl_pips` / `tp_pips`.

#### Ordres au marché avec SL/TP

| Méthode | Description | Documentation |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY avec SL/TP (prix ou pips) | [Docs](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL avec SL/TP (prix ou pips) | [Docs](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Ordres en attente avec SL/TP

| Méthode | Description | Documentation |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit avec SL/TP | [Docs](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit avec SL/TP | [Docs](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Exemple :**
```python
# BUY EURUSD : SL de 50 pips, TP de 100 pips (R:R 1:2)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] GESTION DES POSITIONS

**Modifier et fermer les positions existantes**

| Méthode | Description | Documentation |
|--------|-------------|---------------|
| `close_position()` | Fermer la position entière par ticket | [Docs](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Fermeture partielle avec un volume spécifié | [Docs](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Fermer toutes les positions ouvertes (éventuellement par symbole) | [Docs](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Modifier SL et/ou TP (passer None pour conserver) | [Docs](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Modifier uniquement le Stop Loss | [Docs](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Modifier uniquement le Take Profit | [Docs](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] INFORMATIONS SUR LES POSITIONS

**Interroger et analyser les positions ouvertes**

| Méthode | Description | Documentation |
|--------|-------------|---------------|
| `get_open_positions()` | Obtenir toutes les positions ouvertes | [Docs](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Obtenir une position précise par ticket (None si non trouvée) | [Docs](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Obtenir toutes les positions d'un symbole précis | [Docs](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Vérifier si des positions existent (éventuellement par symbole) | [Docs](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Nombre total de positions ouvertes | [Docs](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | P/L flottant total sur toutes les positions | [Docs](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | P/L flottant pour un symbole précis | [Docs](7.%20Position_Information/get_profit_by_symbol.md) |

**Structures de données :**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] HISTORIQUE ET STATISTIQUES

**Récupérer l'historique de trading et les analyses de performance**

| Méthode | Description | Documentation |
|--------|-------------|---------------|
| `get_deals()` | Positions fermées pour une période donnée | [Docs](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | P/L réalisé total pour une période donnée | [Docs](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Statistiques quotidiennes complètes | [Docs](8.%20History_Statistics/get_daily_stats.md) |

**Wrappers de commodité pour `get_deals()` :**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (de lundi à maintenant)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Wrappers de commodité pour `get_profit()` :**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Structures de données :**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] INFORMATIONS SUR LES SYMBOLES

**Propriétés des symboles et conditions de trading**

| Méthode | Description | Documentation |
|--------|-------------|---------------|
| `get_symbol_info()` | Paramètres complets du symbole en un seul appel | [Docs](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Liste de tous les symboles disponibles chez le courtier | [Docs](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Vérifier si le symbole existe et est disponible | [Docs](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Distance SL/TP minimale en points | [Docs](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Précision décimale du prix du symbole | [Docs](9.%20Symbol_Information/get_symbol_digits.md) |

**Structures de données :**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] GESTION DU RISQUE

**Dimensionnement de position, calculs de marge et validation avant trade**

| Méthode | Description | Documentation |
|--------|-------------|---------------|
| `calculate_position_size()` | Calcul automatique de la taille de lot selon le pourcentage de risque | [Docs](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Marge nécessaire pour une position précise | [Docs](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Validation complète avant trade via MT5 order_check | [Docs](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Volume maximal négociable pour le symbole | [Docs](10.%20Risk_Management/get_max_lot_size.md) |

**Exemple :**
```python
# Calcul automatique de la taille de lot pour risquer 2 % avec un SL de 50 pips
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Cas d'usage courants

### 1. Ordre au marché simple
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Position ouverte : #{ticket}")
```

### 2. Ordre au marché avec SL/TP en pips
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} ouvert (R:R 1:2)")
```

### 3. Dimensionnement de position basé sur le risque
```python
symbol = "EURUSD"
risk_percent = 2.0      # Risquer 2 % du balance
sl_pips = 50            # Stop loss de 50 pips

# Calculer automatiquement la taille de lot
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Valider avant de trader
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Impossible de trader : {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Position #{ticket} ouverte (risque de {risk_percent} %)")
```

### 4. Flux de trading complet
```python
# Étape 1 : se connecter
await sugar.quick_connect("FxPro-MT5 Demo")

# Étape 2 : vérifier le symbole
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbole non disponible")

# Étape 3 : calculer la taille de position (risque 2 %)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Étape 4 : valider
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Impossible de trader : {reason}")

# Étape 5 : trader
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Position #{ticket} ouverte")
```

### 5. Surveiller les positions et fermer en cas de drawdown
```python
total_profit = await sugar.get_total_profit()
print(f"P/L flottant : ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown de 500 $ -- fermeture de toutes les positions")
    closed_count = await sugar.close_all_positions()
    print(f"{closed_count} positions fermées")
```

### 6. Rapport de performance quotidien
```python
info = await sugar.get_account_info()
print(f"Compte : #{info.login}, Solde : ${info.balance:.2f}, Equity : ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Aujourd'hui -- Transactions : {stats.deals_count}, Profit : ${stats.profit:.2f}")
```

### 7. Analyse spécifique à un symbole
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} a une position ouverte : {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} P/L flottant : ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"{closed} positions fermées pour {symbol}")
```

### 8. Ordre en attente avec validation
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Obtenir le prix actuel
price_info = await sugar.get_price_info(symbol)
print(f"Bid actuel : {price_info.bid}, ask : {price_info.ask}")

# Valider la marge
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Marge insuffisante")

# Placer un Buy Limit sous le prix actuel
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit placé : #{ticket}")
```

### 9. Suivi de performance hebdomadaire
```python
deals = await sugar.get_deals_this_week()
print(f"Trades cette semaine : {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Taux de réussite : {win_rate:.1f}%")
    print(f"Profit total : ${total_profit:.2f}")
```

### 10. Portefeuille multi-symboles
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("ÉTAT DU PORTEFEUILLE")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} positions, P/L: ${profit:.2f}")

print(f"\nP/L flottant total : ${total_floating:.2f}")
```

---

## Documentation associée

- **MT5Account** -- Méthodes gRPC/Proto de bas niveau | [Vue d'ensemble de MT5Account](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- Couche de service de niveau intermédiaire | [Vue d'ensemble de MT5Service](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (ce document) -- Méthodes de commodité de haut niveau

---

## Architecture

```
MT5Sugar (haut niveau)  <-- Vous êtes ici
    |  Trading simplifié, gestion du risque, analyses
    v
MT5Service (niveau intermédiaire)
    |  Conversion de types, gestion des délais
    v
MT5Account (bas niveau)
    |  Appels gRPC/Protobuf directs
    v
Terminal MetaTrader 5
```

**Comparaison des couches :**

| Fonctionnalité | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Complexité | Proto de bas niveau | Typé de niveau intermédiaire | Commodité de haut niveau |
| Courbe d'apprentissage | Raide | Modérée | Douce |
| Verbosité | Élevée | Moyenne | Faible |
| Gestion du risque | Manuelle | Manuelle | Intégrée |
| Dimensionnement de position | Manuel | Manuel | Automatique |
| SL/TP | Prix uniquement | Prix uniquement | Pips ou prix |
| Cas d'usage | Wrappers personnalisés | Applications standard | Bots de trading |

---

## Conventions

- Toutes les méthodes sont async -- utilisez toujours `await`
- Les prix sont toujours absolus (p. ex. 1.08500), et non relatifs
- Les volumes sont toujours en lots (p. ex. 0.1), et non en unités de devise
- **Points** -- incrément de prix minimal (pour 5 décimales : 0.00001)
- **Pips** -- unité standard du trader (pour 5 décimales : 1 pip = 10 points = 0.0001)
- Les paramètres `sl_pips` / `tp_pips` acceptent des pips
- `get_min_stop_level()` retourne des points (et non des pips)
- Les délais sont intégrés (généralement 5 secondes) -- pas besoin de les spécifier
- Toutes les heures sont celles du serveur MT5 (et non l'heure locale)
- Les noms de symboles sont sensibles à la casse -- utilisez des majuscules (p. ex. "EURUSD")
- `get_profit()` retourne le profit brut -- ne déduit pas la commission/le swap. Utilisez `get_daily_stats()` pour le net
- `get_deals()` retourne jusqu'à 10 000 positions par requête -- fractionnez les grandes plages de dates

---

## Bonnes pratiques

### Gestion du risque

```python
# Utilisez TOUJOURS calculate_position_size pour un trading basé sur le risque
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Bon

# N'utilisez pas de tailles de lot fixes -- ne s'adapte pas à la taille du compte
# volume = 0.1  # Mauvais
```

### Validation avant trade

```python
# Validez TOUJOURS avant de trader
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Impossible de trader : {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Gestion des erreurs

```python
# Vérifiez TOUJOURS les erreurs
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Succès : #{ticket}")
except RuntimeError as e:
    print(f"Échec du trade : {e}")
```

### Utilisez les méthodes basées sur les pips

```python
# Préférez la notation en pips (plus intuitive)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Bon

# Plutôt que de calculer les prix manuellement (source d'erreurs)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Mauvais -- calcul manuel
```

### Gestion de la connexion

```python
# Vérifier la connexion avant de trader
if not sugar.is_connected():  # is_connected() est synchrone (pas de await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Vérifier avec ping
if not await sugar.ping():
    raise RuntimeError("Connexion perdue")
```

---

## Démarrage rapide

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Créer les instances
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Se connecter
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Calculer la taille de position (risque 2 %)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Valider
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Impossible de trader : {reason}")

    # 5. Trader avec des pips
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Position #{ticket} ouverte")
    print(f"Risque : 2 % | SL : 50 pips | TP : 100 pips | R:R 1:2")
```

---

Commencez par `buy_market_with_sltp()`, `calculate_position_size()` et `can_open_position()` -- ces trois méthodes couvrent 80 % des besoins de trading.
