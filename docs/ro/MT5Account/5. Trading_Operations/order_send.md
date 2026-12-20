# Trimiterea unui ordin la piață sau în așteptare

> Trimite un ordin la piață sau în așteptare către serverul de tranzacționare.

**Date despre API:**

* **API Python:** `MT5Account.order_send(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.TradingHelper`
* **Definiție Protobuf:** `OrderSend` (definit în `mt5-term-api-trading-helper.proto`)
* **Enumerări:** Cererea folosește două enumerări cu 13 constante în total.

### RPC

* **Serviciu:** `mt5_term_api.TradingHelper`
* **Metodă:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Client generat de nivel jos:** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Pe scurt

* **Ce face.** Trimite ordine la piață și ordine în așteptare către serverul MT5.
* **De ce e utilă.** Este metoda principală pentru deschiderea pozițiilor și plasarea ordinelor în așteptare.
* **Coduri de succes.** 10009 indică finalizarea, iar 10008 indică plasarea unui ordin în așteptare.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* deschide poziții la piață (BUY sau SELL);
* plasa ordine în așteptare (LIMIT, STOP, STOP_LIMIT);
* seta nivelurile Stop Loss și Take Profit;
* specifica expirarea ordinului;
* adăuga comentarii și numere magice.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**[OrderSend— cum funcționează](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Trimite asincron un ordin la piață sau în așteptare către serverul de tranzacționare.

        Rezultat:
            OrderSendData: Răspuns cu datele de confirmare a ordinului sau a execuției.
        """
```

**Mesajul cererii:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Simbolul instrumentului
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Tipul ordinului (BUY, SELL, BUY_LIMIT etc.)
  double volume = 3;                             // Volumul ordinului, în loturi
  double price = 4;                              // Prețul ordinului în așteptare
  uint64 slippage = 5;                           // Abaterea maximă de preț, în puncte
  double stop_loss = 6;                          // Prețul Stop Loss (opțional)
  double take_profit = 7;                        // Prețul Take Profit (opțional)
  string comment = 8;                            // Comentariul ordinului
  uint64 expert_id = 9;                          // Identificatorul robotului Expert Advisor (număr magic)
  double stop_limit_price = 10;                  // Prețul Stop Limit pentru ordine de tip STOP_LIMIT
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Regimul de expirare (GTC, DAY etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Momentul expirării
}
```

---

## 🔽 Parametri

| Parametru            | Tip                            | Descriere                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request` | `OrderSendRequest` | Cererea de plasare a ordinului, cu câmpurile de mai sus |
| `deadline`           | `Optional[datetime]`           | Termenul-limită al operațiunii (opțional)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Eveniment de anulare a cererii (opțional)        |

---

## ⬆️ Rezultat

Metoda returnează un obiect `OrderSendData`.

**Câmpurile obiectului OrderSendData:**

| Câmp                          | Tip       | Descriere                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code` | `uint32` | Cod de rezultat (10009 pentru finalizare, 10008 pentru plasare) |
| `deal` | `uint32` | Identificatorul execuției, dacă este cazul |
| `order` | `uint32` | Identificatorul ordinului |
| `volume` | `double` | Volumul executat |
| `price` | `double` | Prețul de execuție |
| `bid` | `double` | Prețul Bid curent |
| `ask` | `double` | Prețul Ask curent |
| `comment` | `string` | Comentariul brokerului |
| `request_id` | `uint32` | Identificatorul cererii |
| `ret_code_external` | `uint64` | Codul de rezultat extern |
| `returned_string_code` | `string` | Codul de rezultat sub formă de text |
| `returned_code_description` | `string` | Descrierea codului de rezultat |

---

## 🧱 Enumerări din definițiile Protobuf

### `TMT5_ENUM_ORDER_TYPE`

Enumerarea stabilește tipul ordinului în `OrderSendRequest`.

| Constantă                     | Value | Descriere                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY` | 0 | Ordin de cumpărare la piață |
| `TMT5_ORDER_TYPE_SELL` | 1 | Ordin de vânzare la piață |
| `TMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ordin în așteptare Buy Limit |
| `TMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ordin în așteptare Sell Limit |
| `TMT5_ORDER_TYPE_BUY_STOP` | 4 | Ordin în așteptare Buy Stop |
| `TMT5_ORDER_TYPE_SELL_STOP` | 5 | Ordin în așteptare Sell Stop |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordin în așteptare Buy Stop Limit |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordin în așteptare Sell Stop Limit |
| `TMT5_ORDER_TYPE_CLOSE_BY` | 8 | Închidere prin poziție opusă |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Accesează valorile enumerării
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Enumerarea stabilește regimul de valabilitate al ordinului în `OrderSendRequest`.

| Constantă                   | Value | Descriere                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC` | 0 | Valabil până la anulare |
| `TMT5_ORDER_TIME_DAY` | 1 | Valabil până la sfârșitul zilei de tranzacționare |
| `TMT5_ORDER_TIME_SPECIFIED` | 2 | Valabil până la data și ora specificate |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Valabil până la sfârșitul zilei specificate |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Accesează valorile enumerării
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` gestionează erorile gRPC temporare.
* **Cod de rezultat:** După trimitere, verifică `returned_code` pentru a confirma execuția sau plasarea.
* **Tipul ordinului:** Folosește 0 (BUY) sau 1 (SELL) pentru ordine la piață și tipul potrivit din enumerare pentru ordinele în așteptare.
* **Abatere de preț:** Stabilește abaterea maximă admisă pentru ordinele la piață.
* **Volum:** Se exprimă în loturi. Valoarea 0,01 reprezintă un microlot.
* **SL și TP:** Poți seta nivelurile la plasarea ordinului sau le poți modifica ulterior.
* **Număr magic:** Folosește `expert_id` pentru a identifica ordinele robotului tău.
* **Identificatori:** `deal` identifică execuția, iar `order` identifică ordinul. Pentru a modifica sau închide poziția rezultată, citește atributul `ticket` din `opened_orders().position_infos`.
* **Validare:** Verifică ordinul cu `order_check` înainte de a-l trimite.

---

## 🔗 Exemple de utilizare

### 1) Trimite un ordin BUY la piață

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # Construiește cererea pentru un ordin BUY la piață
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0,01 loturi (un microlot)
            price=0,      # 0 pentru ordinele la piață
            slippage=20,  # Abatere maximă de 20 de puncte
            stop_loss=0,  # Fără SL
            take_profit=0,  # Fără TP
            comment="Market BUY",
            expert_id=12345
        )

        # Trimite ordinul
        result = await account.order_send(request)

        # Verifică rezultatul
        if result.returned_code == 10009:
            print(f"[OK] Ordinul a fost executat")
            print(f"  Execuția nr. {result.deal}")
            print(f"  Volum: {result.volume}")
            print(f"  Preț: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[EROARE] Cod: {result.returned_code}")
            print(f"  Descriere: {result.returned_code_description}")
            print(f"  Comentariu: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Trimite un ordin la piață cu SL și TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Citește mai întâi prețul curent
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Calculează nivelurile SL și TP la 50 de pips distanță
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 de pips sub preț
        tp_price = current_ask + (50 * pip_size)  # 50 de pips peste preț

        # Construiește ordinul BUY cu SL și TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[OK] Ordinul cu SL și TP a fost executat")
            print(f"  Intrare: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[EROARE] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Plasează un ordin în așteptare BUY LIMIT

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # Citește prețul curent
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # Plasează BUY LIMIT la 20 de pips sub prețul curent
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Construiește ordinul BUY LIMIT
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Câmpul nu se folosește pentru ordine în așteptare
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[OK] Ordinul BUY LIMIT a fost plasat")
            print(f"  Ordinul nr. {result.order}")
            print(f"  Preț: {limit_price:.5f}")
            print(f"  Preț curent: {current_bid:.5f}")
        else:
            print(f"[EROARE] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Plasează un ordin BUY STOP cu expirare

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # Citește prețul curent
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # Plasează BUY STOP la 20 de pips peste prețul curent
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Setează expirarea peste o oră
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Construiește ordinul BUY STOP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[OK] Ordinul BUY STOP a fost plasat")
            print(f"  Ordinul nr. {result.order}")
            print(f"  Preț: {stop_price:.5f}")
            print(f"  Expiră la: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[EROARE] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Trimite mai multe ordine și tratează erorile

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: execuția nr. {result.deal} la {result.price}")
                else:
                    failed += 1
                    print(f"[EROARE] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[EROARE] {symbol}: {e}")

        print(f"\n[REZUMAT] Reușite: {successful}, eșecuri: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Reîncearcă trimiterea ordinului

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # Secunde

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Ordin cu reîncercare",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ÎNCERCAREA {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OK] Ordinul a fost executat la încercarea {attempt}")
                print(f"  Execuția nr. {result.deal}")
                print(f"  Preț: {result.price}")
                break
            else:
                print(f"[EROARE] Cod: {result.returned_code}")
                print(f"  Descriere: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Reîncerc peste {retry_delay} secunde...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Am atins numărul maxim de încercări.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Vezi și

* [OrderCheck](./order_check.md) — verifică ordinul înainte de trimitere.
* [OrderModify](./order_modify.md) — modifică ordine existente.
* [OrderClose](./order_close.md) — închide poziții.
* [OrderCalcMargin](./order_calc_margin.md) — calculează marja necesară.
* [OrderCalcProfit](./order_calc_profit.md) — estimează profitul sau pierderea.
