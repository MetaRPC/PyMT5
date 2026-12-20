# Calculer le profit/perte potentiel

> **Requête :** Calculer le profit ou la perte potentiel pour une opération de trading planifiée.

**Informations sur l'API :**

* **API Python :** `MT5Account.order_calc_profit(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.TradeFunctions`
* **Définition proto :** `OrderCalcProfit` (définie dans `mt5-term-api-trade-functions.proto`)
* **Enums de cette méthode :** 1 enum avec 9 constantes (1 en entrée)

### RPC

* **Service :** `mt5_term_api.TradeFunctions`
* **Méthode :** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Client de bas niveau (généré) :** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 L'essentiel

* **Ce que c'est.** Calcule le profit/perte potentiel pour un trade sans l'exécuter.
* **Pourquoi en avez-vous besoin.** Planifier les trades, calculer les ratios risque/récompense, dimensionner les positions.
* **Monnaie du compte.** Renvoie le profit/perte dans la monnaie de votre compte (USD, EUR, etc.).

---

## 🎯 Objectif

Utilisez-la pour :

* Calculer le profit/perte avant d'ouvrir un trade
* Déterminer le ratio risque/récompense
* Planifier des stratégies de sortie
* Comparer la rentabilité entre symboles
* Calculer la valeur du pip pour différentes tailles de lot
* Projeter le profit/perte d'un portefeuille

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, consultez :
**[OrderCalcProfit - Comment ça marche](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        Calcule le profit/perte potentiel pour une opération de trading planifiée.

        Returns:
            OrderCalcProfitData: Le profit/perte potentiel dans la monnaie du compte.
        """
```

**Message de requête :**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Order type
  string symbol = 2;                  // Symbol name
  double volume = 3;                  // Trade volume in lots
  double open_price = 4;              // Entry price
  double close_price = 5;             // Exit price
}
```

---

## 🔽 Entrée

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Requête de calcul du profit                   |
| `deadline`           | `Optional[datetime]`           | Délai pour l'opération (optionnel)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Événement pour annuler la requête (optionnel) |

**Champs de OrderCalcProfitRequest :**

| Field         | Type                 | Description                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Type d'ordre (enum)                  |
| `symbol`      | `string`             | Nom du symbole (p. ex. « EURUSD »)   |
| `volume`      | `double`             | Volume du trade en lots              |
| `open_price`  | `double`             | Prix d'entrée                        |
| `close_price` | `double`             | Prix de sortie                       |

---

## ⬆️ Sortie

Renvoie un objet `OrderCalcProfitData`.

**Champs de OrderCalcProfitData :**

| Field    | Type     | Description                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Profit/perte dans la monnaie du compte (négatif = perte) |

---

## 🧱 Enums associés (du proto)

### `ENUM_ORDER_TYPE_TF`

Utilisé dans `OrderCalcProfitRequest` pour spécifier le type d'ordre.

| Constant Name            | Value | Description                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Ordre d'achat au marché              |
| `ORDER_TYPE_TF_SELL`        | 1     | Ordre de vente au marché             |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Ordre en attente Buy Limit           |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Ordre en attente Sell Limit          |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Ordre en attente Buy Stop            |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Ordre en attente Sell Stop           |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Ordre en attente Buy Stop Limit      |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Ordre en attente Sell Stop Limit     |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Fermeture par position opposée       |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Notes & astuces

* **Reconnexion automatique :** toutes les méthodes `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires avec reconnexion automatique via `execute_with_reconnect`.
* **Code de retour :** vérifiez `returned_code == 0` pour le succès (les méthodes de validation utilisent 0, et non 10009).
* **Positif/Négatif :** un profit positif = gain, un profit négatif = perte.
* **Monnaie du compte :** le résultat est toujours dans la monnaie du compte (USD, EUR, etc.).
* **Spread non inclus :** ceci calcule le profit théorique - le profit réel peut différer en raison du spread et des commissions.
* **À utiliser pour la planification :** idéal pour calculer le risque/récompense avant d'entrer dans un trade.
* **Valeur du pip :** à utiliser pour calculer combien vaut 1 pip pour votre taille de lot.

---

## 🔗 Exemples d'utilisation

### 1) Calculer le profit d'un trade BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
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
        # Calculate profit for BUY 0.10 lots EURUSD
        # Entry: 1.10000, Exit: 1.10100 (10 pips profit)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[CALCUL DU PROFIT]")
        print(f"  Entrée : 1.10000")
        print(f"  Sortie : 1.10100")
        print(f"  Volume : 0.10 lots")
        print(f"  Profit : ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Calculer la perte d'un trade SELL

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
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
        # Calculate loss for SELL 0.01 lots EURUSD
        # Entry: 1.10000, Exit: 1.10050 (5 pips loss)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Price went against us
        )

        result = await account.order_calc_profit(request)

        print(f"[CALCUL DE LA PERTE]")
        print(f"  Entrée : 1.10000")
        print(f"  Sortie : 1.10050")
        print(f"  Volume : 0.01 lots")
        print(f"  Perte : ${result.profit:.2f}")  # Will be negative

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Calculer le ratio risque/récompense

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips SL
        take_profit = 1.10100  # 10 pips TP

        # Calculate potential loss (hitting SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Calculate potential profit (hitting TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[AVERTISSEMENT] Le risque calculé est 0 ; impossible de calculer le ratio R:R.")
            return

        rr_ratio = reward / risk

        print(f"[ANALYSE RISQUE/RÉCOMPENSE]")
        print(f"  Entrée : {entry}")
        print(f"  SL : {stop_loss} (Risque : ${risk:.2f})")
        print(f"  TP : {take_profit} (Récompense : ${reward:.2f})")
        print(f"  Ratio R:R : 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Calculer la valeur du pip

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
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
        # Calculate value of 1 pip for 0.10 lots EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # 1 pip movement
        )

        result = await account.order_calc_profit(request)

        print(f"[CALCUL DE LA VALEUR DU PIP]")
        print(f"  Symbole : EURUSD")
        print(f"  Volume : 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Comparer la rentabilité entre symboles

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[COMPARAISON DE RENTABILITÉ]")
        print("Même mouvement en pips (10 pips), même taille de lot (0.10)")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) Dimensionnement de position basé sur le risque

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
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
        max_risk = 100.00  # Maximum $100 risk
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips SL

        # Test different lot sizes to find appropriate size
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"Volume : {volume} lots -> Risque : ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[AVERTISSEMENT] Même le volume minimum dépasse le risque max de ${max_risk}")
        else:
            print(f"\n[RECOMMANDATION] Utilisez {recommended_size} lots pour un risque max de ${max_risk}")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Voir aussi

* [OrderCalcMargin](./order_calc_margin.md) - Calculer la marge requise
* [OrderCheck](./order_check.md) - Valider un ordre avant de l'envoyer
* [OrderSend](./order_send.md) - Envoyer des ordres au marché ou en attente
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Obtenir les prix actuels
