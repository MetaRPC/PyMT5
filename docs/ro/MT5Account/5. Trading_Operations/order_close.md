# Închiderea unei poziții sau anularea unui ordin

> Închide o poziție la piață sau anulează un ordin în așteptare.

**Date despre API:**

* **API Python:** `MT5Account.order_close(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.TradingHelper`
* **Definiție Protobuf:** `OrderClose` (definit în `mt5-term-api-trading-helper.proto`)
* **Enumerări:** Răspunsul folosește o enumerare cu trei constante.

### RPC

* **Serviciu:** `mt5_term_api.TradingHelper`
* **Metodă:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Client generat de nivel jos:** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Pe scurt

* **Ce face.** Închide pozițiile la piață sau anulează ordinele în așteptare.
* **De ce e utilă.** Poți ieși dintr-o poziție sau retrage un ordin înainte ca acesta să fie executat.
* **Închidere parțială.** Setează un volum mai mic decât cel al poziției pentru a închide doar o parte. Pentru închidere integrală, transmite 0.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* închide integral sau parțial poziții la piață;
* anula ordine în așteptare;
* ieși rapid din poziții în pierdere;
* marca profitul pozițiilor câștigătoare;
* retrage ordinele în așteptare care nu au fost executate.


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Închide asincron o poziție la piață sau anulează un ordin în așteptare.

        Rezultat:
            OrderCloseData: Rezultatul operațiunii și codurile de rezultat.
        """
```

**Mesajul cererii:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Identificatorul ordinului sau al poziției
  double volume = 2;      // Volumul de închis (0 pentru închidere integrală)
  int32 slippage = 5;     // Abaterea maximă de preț, în puncte
}
```

---

## 🔽 Parametri

| Parametru            | Tip                            | Descriere                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request` | `OrderCloseRequest` | Cererea de închidere, cu câmpurile de mai sus |
| `deadline`           | `Optional[datetime]`           | Termenul-limită al operațiunii (opțional)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Eveniment de anulare a cererii (opțional)        |

---

## ⬆️ Rezultat

Metoda returnează un obiect `OrderCloseData`.

**Câmpurile obiectului OrderCloseData:**

| Câmp                          | Tip       | Descriere                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code` | `int32` | Cod de rezultat (10009 pentru operațiune finalizată) |
| `returned_string_code` | `string` | Codul de rezultat sub formă de text |
| `returned_code_description` | `string` | Descrierea codului de rezultat |
| `close_mode` | `int32` | Modul de închidere folosit |

---

## 🧱 Enumerări din definițiile Protobuf

### `MRPC_ORDER_CLOSE_MODE`

În `OrderCloseData`, enumerarea indică modul de închidere.

| Constantă                      | Value | Descriere                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE` | 0 | Închiderea integrală a poziției |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE` | 1 | Închiderea parțială a poziției |
| `MRPC_PENDING_ORDER_REMOVE` | 2 | Anularea unui ordin în așteptare |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Accesează valorile enumerării
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**[OrderClose— cum funcționează](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` gestionează erorile gRPC temporare.
* **Cod de rezultat:** Verifică dacă `returned_code == 10009` pentru a confirma finalizarea.
* **Închidere integrală:** Setează `volume = 0` pentru a închide întreaga poziție.
* **Închidere parțială:** Transmite în `volume` valoarea pe care vrei să o închizi.
* **Abatere de preț:** Pentru pozițiile la piață, stabilește în `slippage` abaterea maximă admisă.
* **Ordine în așteptare:** La anularea lor, abaterea de preț este ignorată.
* **Identificator:** Pentru o poziție, folosește identificatorul din `opened_orders().position_infos`. Pentru un ordin în așteptare, folosește identificatorul din `opened_orders().opened_orders`. Câmpul `deal` din răspunsul `order_send` identifică execuția.
  
---

## 🔗 Exemple de utilizare

### 1) Închide integral o poziție

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # Închide poziția cu identificatorul 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 închide întreaga poziție
            slippage=20  # Abatere maximă de 20 de puncte
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[OK] Poziția a fost închisă")
            print(f"  Mod de închidere: {result.close_mode}")
        else:
            print(f"[EROARE] Cod: {result.returned_code}")
            print(f"  Descriere: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Închide toate pozițiile deschise

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # Citește toate pozițiile deschise
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Închide fiecare poziție
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Închide integral
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[ÎNCHISĂ] Poziția nr. {position.ticket}")
            else:
                failed_count += 1
                print(f"[EROARE] Poziția nr. {position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[REZUMAT] Poziții închise: {closed_count}, eșecuri: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Închide parțial o poziție

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # Închide jumătate dintr-o poziție de 0,10 loturi
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Închide 0,05 loturi
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[OK] Poziția a fost închisă parțial")
            print(f"  Volum închis: 0,05 loturi")
            print(f"  Volum rămas: 0,05 loturi")
        else:
            print(f"[EROARE] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Anulează un ordin în așteptare

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # Anulează ordinul în așteptare
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Abaterea de preț nu se aplică ordinelor în așteptare
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[OK] Ordinul în așteptare a fost anulat")
        else:
            print(f"[EROARE] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Închide pozițiile pentru un instrument

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # Citește toate pozițiile deschise
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Închide pozițiile pentru instrumentul ales
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[ÎNCHISĂ] {symbol}, poziția nr. {position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[EROARE] Poziția nr. {position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Poziții închise: {len(closed)}, eșecuri: {len(failed)}")

    finally:
        await account.channel.close()

# Închide toate pozițiile pe EURUSD
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Reîncearcă închiderea și tratează erorile

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ÎNCERCAREA {attempt}/{max_retries}]")
            # Înainte de a trimite sau retrimite cererea, verifică dacă poziția mai este deschisă.
            # Astfel eviți folosirea unui identificator care nu mai este activ.
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Poziția nr. {ticket} nu mai este deschisă.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Permite o abatere mai mare la reîncercare
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[OK] Poziția s-a închis la încercarea {attempt}")
                    return True
                else:
                    print(f"[EROARE] Cod: {result.returned_code}")
                    print(f"  Descriere: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Reîncerc peste o secundă...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[EROARE] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[STOP] Poziția nu a putut fi închisă după {max_retries} încercări")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Vezi și

* [OrderSend](./order_send.md) — deschide poziții.
* [OrderModify](./order_modify.md) — modifică poziții sau ordine.
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) — consultă pozițiile deschise.
