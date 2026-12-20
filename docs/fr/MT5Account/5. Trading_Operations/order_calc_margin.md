# Calculer la marge requise

> **Requête :** Calculer la marge requise pour une opération de trading planifiée.

**Informations sur l'API :**

* **API Python :** `MT5Account.order_calc_margin(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.TradeFunctions`
* **Définition proto :** `OrderCalcMargin` (définie dans `mt5-term-api-trade-functions.proto`)
* **Enums de cette méthode :** 1 enum avec 9 constantes (1 en entrée)

### RPC

* **Service :** `mt5_term_api.TradeFunctions`
* **Méthode :** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Client de bas niveau (généré) :** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 L'essentiel

* **Ce que c'est.** Calcule la marge requise pour un trade sans l'exécuter.
* **Pourquoi en avez-vous besoin.** Planifier le dimensionnement des positions et la gestion du risque.
* **Monnaie du compte.** Renvoie la marge dans la monnaie de votre compte (USD, EUR, etc.).

---

## 🎯 Objectif

Utilisez-la pour :

* Calculer les besoins en marge avant de trader
* Déterminer la taille maximale de position pour la marge disponible
* Planifier plusieurs positions
* Effectuer des calculs de gestion du risque
* Analyser la marge d'un portefeuille
* Comparer les besoins en marge entre symboles

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, consultez :
**[OrderCalcMargin - Comment ça marche](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        Calcule la marge requise pour une opération de trading planifiée.

        Returns:
            OrderCalcMarginData: La marge requise dans la monnaie du compte.
        """
```

**Message de requête :**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 Entrée

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Requête de calcul de la marge                 |
| `deadline`           | `Optional[datetime]`           | Délai pour l'opération (optionnel)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Événement pour annuler la requête (optionnel) |

**Champs de OrderCalcMarginRequest :**

| Field        | Type                    | Description                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Nom du symbole (p. ex. « EURUSD »)   |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Type d'ordre (enum)                  |
| `volume`     | `double`                | Volume du trade en lots              |
| `open_price` | `double`                | Prix d'ouverture de l'ordre          |

---

## ⬆️ Sortie

Renvoie un objet `OrderCalcMarginData` avec le calcul de la marge.

**Champs de OrderCalcMarginData :**

| Field    | Type     | Description                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Marge requise dans la monnaie du compte |

---

## 🧱 Enums associés (du proto)

### `ENUM_ORDER_TYPE_TF`

Utilisé dans `OrderCalcMarginRequest` pour spécifier le type d'ordre pour le calcul de la marge.

| Constant Name                 | Value | Description                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Ordre d'achat au marché              |
| `ORDER_TYPE_TF_SELL`          | 1     | Ordre de vente au marché             |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Ordre en attente Buy Limit           |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Ordre en attente Sell Limit          |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Ordre en attente Buy Stop            |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Ordre en attente Sell Stop           |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Ordre en attente Buy Stop Limit      |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Ordre en attente Sell Stop Limit     |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Fermeture par position opposée       |

**Utilisation :**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Notes & astuces

* **Reconnexion automatique :** toutes les méthodes `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires avec reconnexion automatique via `execute_with_reconnect`.
* **Aucune exécution :** cette méthode calcule uniquement la marge, elle n'exécute PAS d'ordres.
* **Même requête :** utilise une structure de requête identique à `order_send`.
* **Impact du levier :** le résultat dépend du levier du symbole et des paramètres du compte.
* **Calcul en temps réel :** utilise les prix actuels du marché pour le calcul.
* **Différence avec order_check :** celui-ci ne renvoie que la marge, `order_check` valide l'ordre complet.

---

## 🔗 Exemples d'utilisation

### 1) Calculer la marge pour un trade unique

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Calculate margin for 0.10 lots EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCÈS] Calcul de la marge :")
        print(f"  Symbole : EURUSD")
        print(f"  Volume : 0.10 lots")
        print(f"  Marge requise : ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Comparer la marge entre symboles

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"Besoins en marge pour {volume} lots :\n")
        print(f"{'Symbole':<10} {'Marge':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Margin depends on the real price and symbol specification:
            # use the current quote, not a fixed price.
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) Calculer la taille maximale de position

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Calculate max position size using X% of free margin"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Get available margin
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Calcul de la position maximale pour {symbol} :")
        print(f"  Marge libre : ${summary.account_margin_free:,.2f}")
        print(f"  En utilisant {margin_percent}% = ${available_margin:,.2f}\n")

        # Margin depends on the symbol's real price; use the current quote.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Binary search for max volume
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RÉSULTAT] Taille maximale de position : {best_volume:.2f} lots")

        # Verify final calculation
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Marge requise : ${final_result.margin:,.2f}")
        print(f"  Utilisation de la marge : {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Calcul de la marge d'un portefeuille

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Planned portfolio
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Get current account state
        summary = await account.account_summary()

        print(f"Analyse de la marge du portefeuille\n")
        print(f"État actuel :")
        print(f"  Solde : ${summary.account_balance:,.2f}")
        print(f"  Marge libre : ${summary.account_margin_free:,.2f}\n")

        print(f"Trades planifiés :")
        print(f"{'Symbole':<10} {'Volume':<10} {'Marge':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'TOTAL':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # Check if portfolio fits
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Le portefeuille tient dans la marge disponible !")
            print(f"  Utilisation de la marge : {usage_percent:.1f}%")
            print(f"  Marge libre restante : ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[AVERTISSEMENT] Marge insuffisante !")
            print(f"  Requis : ${total_margin:,.2f}")
            print(f"  Disponible : ${summary.account_margin_free:,.2f}")
            print(f"  Déficit : ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Dimensionnement de position par utilisation de la marge

> **Note :** la marge requise **n'est pas** la perte maximale du trade. Cet exemple plafonne l'**utilisation de la marge** en pourcentage du balance ; pour dimensionner selon le risque réel (perte potentielle jusqu'au Stop Loss), utilisez `order_calc_profit` avec votre prix de SL.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Size the position by capping margin usage at X% of balance"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Get account balance
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Margin depends on the symbol's real price; use the current quote.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Dimensionnement par utilisation de la marge pour {symbol} :")
        print(f"  Solde du compte : ${summary.account_balance:,.2f}")
        print(f"  Utilisation maximale de la marge : {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Test different volumes
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volume':<10} {'Marge':<15} {'% du solde':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[DÉPASSEMENT]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) Classe auxiliaire de calcul de la marge

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Cache calculations

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Get margin with caching"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Margin depends on the symbol's real price; use the current quote.
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """Calculate effective leverage for symbol.

        contract_size is the symbol's contract size (100000 only for standard
        FX pairs); for other instruments pass the symbol's real contract size.
        """
        # Current price (symbol_info_tick returns the tick directly)
        tick = await self.account.symbol_info_tick(symbol)

        # Calculate margin for the given volume
        margin = await self.get_margin(symbol, volume)

        # Contract value = price * contract_size * volume
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    calc = MarginCalculator(account)

    try:
        # Calculate margin
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Marge pour 0.10 lots EURUSD : ${margin:,.2f}")

        # Calculate leverage
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Levier effectif : 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Voir aussi

* [OrderCheck](./order_check.md) - Validation complète d'ordre (inclut la marge)
* [OrderCalcProfit](./order_calc_profit.md) - Calculer le profit/perte potentiel
* [OrderSend](./order_send.md) - Exécuter des ordres
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Obtenir les informations de marge du compte
