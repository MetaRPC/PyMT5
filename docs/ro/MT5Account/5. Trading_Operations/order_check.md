# Verificarea unui ordin înainte de trimitere

> Verifică dacă o cerere de tranzacționare poate fi executată în condițiile curente.

**Date despre API:**

* **API Python:** `MT5Account.order_check(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.TradeFunctions`
* **Definiție Protobuf:** `OrderCheck` (definit în `mt5-term-api-trade-functions.proto`)
* **Enumerări:** Cererea folosește patru enumerări cu 23 de constante în total.

### RPC

* **Serviciu:** `mt5_term_api.TradeFunctions`
* **Metodă:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Client generat de nivel jos:** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Pe scurt

* **Ce face.** Validează o cerere de tranzacționare înainte de execuție.
* **De ce e utilă.** Poți verifica marja disponibilă și parametrii ordinului.
* **Înainte de trimitere.** Verificarea te ajută să identifici cauze de respingere înainte de plasarea ordinului.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* verifica dacă marja este suficientă pentru deschiderea poziției;
* valida prețul, volumul și nivelurile SL și TP;
* verifica restricțiile brokerului;
* calcula marja necesară;
* estima modificările soldului și ale capitalului propriu;
* identifica ordinele care ar putea fi respinse.


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        Verifică dacă o cerere de tranzacționare poate fi executată cu succes.

        Rezultat:
            OrderCheckData: Rezultatul verificării cererii.
        """
```

**Mesajul cererii:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Cererea de tranzacționare de verificat
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Tipul operațiunii de tranzacționare
  uint64 expert_advisor_magic_number = 2;      // Identificatorul robotului Expert Advisor
  uint64 order = 3;                            // Identificatorul ordinului
  string symbol = 4;                           // Numele instrumentului
  double volume = 5;                           // Volumul în loturi
  double price = 6;                            // Prețul
  double stop_limit = 7;                       // Prețul Stop Limit
  double stop_loss = 8;                        // Prețul Stop Loss
  double take_profit = 9;                      // Prețul Take Profit
  uint64 deviation = 10;                       // Abaterea maximă față de preț
  ENUM_ORDER_TYPE_TF order_type = 11;          // Tipul ordinului
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Politica de executare
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Regimul de valabilitate
  google.protobuf.Timestamp expiration = 14;   // Momentul expirării
  string comment = 15;                         // Comentariul
  uint64 position = 16;                        // Identificatorul poziției
  uint64 position_by = 17;                     // Identificatorul poziției opuse
  google.protobuf.Timestamp expiration_utc = 18;  // Momentul expirării în UTC
}
```

---

## 🔽 Parametri

| Parametru            | Tip                            | Descriere                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request` | `OrderCheckRequest` | Cererea de tranzacționare de verificat |
| `deadline`           | `Optional[datetime]`           | Termenul-limită al operațiunii (opțional)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Eveniment de anulare a cererii (opțional)        |

---

## ⬆️ Rezultat

Metoda returnează rezultatele verificării într-un obiect `OrderCheckData`.

**Câmpurile obiectului OrderCheckData:**

| Câmp                     | Tip                           | Descriere                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult` | Structura cu rezultatul verificării |

**Câmpurile obiectului MrpcMqlTradeCheckResult:**

| Câmp                 | Tip       | Descriere                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code` | `uint32` | Cod de rezultat (0 pentru verificare reușită) |
| `balance_after_deal` | `double` | Soldul estimat după execuție |
| `equity_after_deal` | `double` | Capitalul propriu estimat după execuție |
| `profit` | `double` | Profitul sau pierderea estimată |
| `margin` | `double` | Marja necesară |
| `free_margin` | `double` | Marja disponibilă estimată după execuție |
| `margin_level` | `double` | Nivelul marjei, în procente |
| `comment` | `string` | Comentariul sau descrierea erorii |

---

## 🧱 Enumerări din definițiile Protobuf

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Enumerarea stabilește tipul operațiunii în `MrpcMqlTradeRequest`.

| Constantă           | Value | Descriere                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL` | 0 | Plasarea unui ordin la piață |
| `TRADE_ACTION_PENDING` | 1 | Plasarea unui ordin în așteptare |
| `TRADE_ACTION_SLTP` | 2 | Modificarea nivelurilor SL și TP |
| `TRADE_ACTION_MODIFY` | 3 | Modificarea ordinului |
| `TRADE_ACTION_REMOVE` | 4 | Anularea ordinului |
| `TRADE_ACTION_CLOSE_BY` | 5 | Închidere prin poziție opusă |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Accesează valorile enumerării
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Enumerarea stabilește tipul ordinului în `MrpcMqlTradeRequest`.

| Constantă                  | Value | Descriere                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY` | 0 | Ordin de cumpărare la piață |
| `ORDER_TYPE_TF_SELL` | 1 | Ordin de vânzare la piață |
| `ORDER_TYPE_TF_BUY_LIMIT` | 2 | Ordin în așteptare Buy Limit |
| `ORDER_TYPE_TF_SELL_LIMIT` | 3 | Ordin în așteptare Sell Limit |
| `ORDER_TYPE_TF_BUY_STOP` | 4 | Ordin în așteptare Buy Stop |
| `ORDER_TYPE_TF_SELL_STOP` | 5 | Ordin în așteptare Sell Stop |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6 | Ordin în așteptare Buy Stop Limit |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Ordin în așteptare Sell Stop Limit |
| `ORDER_TYPE_TF_CLOSE_BY` | 8 | Închidere prin poziție opusă |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Accesează valorile enumerării
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Enumerarea stabilește politica de executare în `MrpcMqlTradeRequest`.

| Constantă           | Value | Descriere                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK` | 0 | Fill or Kill: execută integral sau anulează |
| `ORDER_FILLING_IOC` | 1 | Immediate or Cancel: execută imediat volumul disponibil, apoi anulează restul |
| `ORDER_FILLING_RETURN` | 2 | Execută volumul disponibil și păstrează restul pentru procesare |
| `ORDER_FILLING_BOC` | 3 | Book or Cancel: înscrie ordinul pasiv în registru |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Accesează valorile enumerării
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Enumerarea stabilește valabilitatea ordinului în `MrpcMqlTradeRequest`.

| Constantă              | Value | Descriere                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC` | 0 | Valabil până la anulare |
| `ORDER_TIME_DAY` | 1 | Valabil până la sfârșitul zilei de tranzacționare |
| `ORDER_TIME_SPECIFIED` | 2 | Valabil până la data și ora specificate |
| `ORDER_TIME_SPECIFIED_DAY` | 3 | Valabil până la sfârșitul zilei specificate |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Accesează valorile enumerării
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**[OrderCheck— cum funcționează](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` gestionează erorile gRPC temporare.
* **Validare:** Apelul verifică cererea fără a executa ordinul.
* **Structura cererii:** `OrderCheckRequest` conține un obiect `MrpcMqlTradeRequest`.
* **Marjă:** Răspunsul include marja necesară și marja disponibilă estimată după execuție.
* **Cod de rezultat:** Valoarea 0 din `returned_code` indică o verificare reușită.
* **Înainte de trimitere:** Verifică ordinul, mai ales când volumul este mare.
* **Condiții de piață:** Prețul, spread-ul și marja se pot schimba între verificare și apelul `order_send`.

---

## 🔗 Exemple de utilizare

### 1) Verifică un ordin

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # Construiește cererea de verificare
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # Verifică validitatea ordinului
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 indică o verificare reușită
            print(f"[VALID] Ordinul a trecut verificarea")
            print(f"  Marjă necesară: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Marjă disponibilă estimată: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Sold estimat: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[NEVALID] Ordinul nu a trecut verificarea")
            print(f"  Cod: {result.mql_trade_check_result.returned_code}")
            print(f"  Comentariu: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Verifică și trimite un ordin

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # Construiește cererea de verificare
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # Verifică mai întâi ordinul
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VERIFICAT] Ordinul este valid")
            print(f"  Marjă: ${check_result.mql_trade_check_result.margin:.2f}")

            # Trimite ordinul la piață.
            # Completează direct câmpurile din OrderSendRequest (modulul trading_helper).
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[OK] Ordinul a fost executat")
                print(f"  Execuția nr. {send_result.deal}")
                print(f"  Preț: {send_result.price}")
            else:
                print(f"[EROARE] {send_result.returned_code_description}")
        else:
            print(f"[EROARE LA VERIFICARE] Ordinul nu poate fi trimis")
            print(f"  Motiv: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Verifică mai multe volume

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("Verific volumele pentru un ordin BUY pe EURUSD:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} loturi — "
                      f"marjă: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"disponibilă: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[EROARE] {volume:>6.2f} loturi — "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Găsește volumul maxim

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # Testează volume din ce în ce mai mari
        current = 0.01

        while current <= 10.0:  # Verifică până la cel mult 10 loturi
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[REZULTAT] Volum maxim: {max_volume:.2f} loturi")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Calculează procentul din sold folosit ca marjă

> Exemplul calculează cât din sold este folosit ca marjă. Pentru pierderea potențială până la Stop Loss, folosește `order_calc_profit`.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # Citește soldul curent
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Verifică ordinul
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[UTILIZAREA MARJEI]")
            print(f"  Volum: {volume:.2f} loturi")
            print(f"  Sold curent: ${current_balance:,.2f}")
            print(f"  Marjă necesară: ${margin_required:,.2f}")
            print(f"  Marjă utilizată: {margin_use_percent:.2f}% din sold")
            print(f"  Marjă disponibilă estimată: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[EROARE] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Verifică ordinul înainte de tranzacționarea automată

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Verifică ordinul înainte de execuție."""

        # Verifică ordinul
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validare',
                'error': check_result.mql_trade_check_result.comment
            }

        # Verifică pragul marjei disponibile, de exemplu un minim de 30%
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'verificarea marjei',
                'error': 'Marjă disponibilă insuficientă (sub 30%)'
            }

        # Trimite ordinul completând direct câmpurile din OrderSendRequest.
        # Tipurile de ordin TF și TMT5 au aceleași valori numerice în exemplu.
        # Transmite valoarea din order_type în câmpul operation.
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execuție',
                'error': send_result.returned_code_description
            }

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

    validator = OrderValidator(account)

    try:
        # Construiește cererea de tranzacționare
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[OK] Execuția nr. {result['deal']}, preț: {result['price']}")
        else:
            print(f"[EROARE] Etapă: {result['stage']}, motiv: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Vezi și

* [OrderSend](./order_send.md) — trimite ordine după validare.
* [OrderCalcMargin](./order_calc_margin.md) — calculează marja.
* [OrderCalcProfit](./order_calc_profit.md) — estimează profitul sau pierderea.
* [AccountSummary](../1.%20Account_Information/account_summary.md) — consultă soldul și marja contului.
