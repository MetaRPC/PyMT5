# Modificarea unui ordin sau a unei poziții

> Modifică nivelurile Stop Loss și Take Profit, prețul sau termenul de expirare.

**Date despre API:**

* **API Python:** `MT5Account.order_modify(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.TradingHelper`
* **Definiție Protobuf:** `OrderModify` (definit în `mt5-term-api-trading-helper.proto`)
* **Enumerări:** Cererea folosește o enumerare cu patru constante.

### RPC

* **Serviciu:** `mt5_term_api.TradingHelper`
* **Metodă:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Client generat de nivel jos:** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Pe scurt

* **Ce face.** Modifică nivelurile SL și TP ale unei poziții sau parametrii unui ordin în așteptare.
* **De ce e utilă.** Poți ajusta pragurile de protecție sau condițiile unui ordin existent.
* **Eliminarea unui nivel.** Transmite 0 pentru a elimina SL sau TP.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* adăuga sau modifica nivelul Stop Loss;
* adăuga sau modifica nivelul Take Profit;
* schimba prețul ordinelor în așteptare;
* actualiza momentul expirării unui ordin;
* ajusta un Stop Loss dinamic;
* elimina SL sau TP prin valoarea 0.


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Modifică asincron un ordin sau o poziție existentă.

        Rezultat:
            OrderModifyData: Răspuns cu datele actualizate ale ordinului sau execuției.
        """
```

**Mesajul cererii:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Identificatorul ordinului sau al poziției
  double stop_loss = 2;                          // Noul preț Stop Loss (0 îl elimină)
  double take_profit = 3;                        // Noul preț Take Profit (0 îl elimină)
  double price = 4;                              // Noul preț pentru un ordin în așteptare
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // Noul regim de expirare
  google.protobuf.Timestamp expiration_time = 6;       // Noul moment al expirării
  double stop_limit = 8;                         // Noul preț Stop Limit
}
```

---

## 🔽 Parametri

| Parametru            | Tip                            | Descriere                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request` | `OrderModifyRequest` | Cererea de modificare, cu câmpurile de mai sus |
| `deadline`           | `Optional[datetime]`           | Termenul-limită al operațiunii (opțional)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Eveniment de anulare a cererii (opțional)        |

---

## ⬆️ Rezultat

Metoda returnează un obiect `OrderModifyData`.

**Câmpurile obiectului OrderModifyData:**

| Câmp                          | Tip       | Descriere                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code` | `int32` | Cod de rezultat (10009 pentru operațiune finalizată) |
| `returned_string_code` | `string` | Codul de rezultat sub formă de text |
| `returned_code_description` | `string` | Descrierea codului de rezultat |
| `deal` | `uint64` | Identificatorul execuției, dacă este cazul |
| `order` | `uint64` | Identificatorul ordinului |
| `volume` | `double` | Volumul |
| `price` | `double` | Prețul de execuție |
| `bid` | `double` | Prețul Bid curent |
| `ask` | `double` | Prețul Ask curent |
| `comment` | `string` | Comentariul brokerului |
| `request_id` | `uint64` | Identificatorul cererii |
| `ret_code_external` | `uint32` | Codul de rezultat extern |

---

## 🧱 Enumerări din definițiile Protobuf

### `TMT5_ENUM_ORDER_TYPE_TIME`

Enumerarea stabilește regimul de expirare în `OrderModifyRequest`.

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


## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**[OrderModify— cum funcționează](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` gestionează erorile gRPC temporare.
* **Eliminarea nivelurilor:** Setează `stop_loss=0` sau `take_profit=0` pentru a elimina nivelul respectiv.
* **Păstrarea unui nivel:** Când modifici un singur nivel, trimite din nou valoarea curentă a celuilalt. O găsești în `opened_orders().position_infos`.
* **Identificatori:** Folosește identificatorul poziției sau al ordinului în așteptare, după caz. Câmpul `deal` din `order_send` identifică execuția.
* **Ordine în așteptare:** Poți modifica prețul și expirarea.
* **Poziții la piață:** Poți modifica doar SL și TP.
* **Distanța minimă:** Brokerul impune distanța minimă dintre prețul curent și nivelurile SL și TP.
* **Nivelul de blocare:** Modificarea ordinului poate fi blocată dacă prețul este prea aproape de piață, în funcție de broker.

---

## 🔗 Exemple de utilizare

### 1) Adaugă un Stop Loss unei poziții

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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

        # Setează SL la 50 de pips sub prețul curent
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Modifică poziția și adaugă SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 elimină TP. Pentru a-l păstra, trimite valoarea curentă.
            price=0         # Câmpul nu se folosește pentru pozițiile la piață
        )

        result = await account.order_modify(request)
        print(f"[OK] Stop Loss adăugat la {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Modifică atât SL, cât și TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # SL la 30 de pips
        new_tp = current_bid + (60 * pip_size)  # TP la 60 de pips (câștig potențial de două ori mai mare decât riscul)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[OK] SL și TP au fost actualizate")
        print(f"  SL nou: {new_sl:.5f}")
        print(f"  TP nou: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Elimină Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # Setează SL la 0 pentru a-l elimina
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Elimină SL
            take_profit=0,   # 0 elimină TP. Pentru a-l păstra, trimite valoarea curentă.
            price=0
        )

        result = await account.order_modify(request)
        print(f"[OK] Stop Loss a fost eliminat")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Modifică prețul unui ordin în așteptare

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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

        # Noul preț BUY LIMIT, la 15 pips sub prețul curent
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Identificatorul ordinului în așteptare
            stop_loss=0,
            take_profit=0,
            price=new_price  # Noul preț de intrare
        )

        result = await account.order_modify(request)
        print(f"[OK] Prețul ordinului în așteptare a fost actualizat la {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Implementează un Stop Loss dinamic

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # Citește prețul curent
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Calculează noul nivel SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Pentru BUY, actualizează SL doar dacă noul nivel este mai sus
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[SL DINAMIC] SL a fost actualizat la {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Verifică la fiecare secundă

    except KeyboardInterrupt:
        print("\nUrmărirea Stop Loss s-a oprit")

    finally:
        await account.channel.close()

# Urmărește prețul cu un Stop Loss la 30 de pips distanță
asyncio.run(trailing_stop(123456, 30))
```

### 6) Mută Stop Loss la prețul de intrare

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # Citește detaliile poziției
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[EROARE] Poziția nr. {ticket} nu a fost găsită")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = cumpărare, 1 = vânzare

        # Profitul în pips depinde de direcția poziției
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Mută SL la prețul de intrare
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Setează SL la prețul de intrare
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[PRAG DE RENTABILITATE] SL a fost mutat la prețul de intrare {entry_price:.5f}")
            print(f"  Profit curent: {profit_pips:.1f} pips")
        else:
            print(f"[AȘTEPTARE] Profitul de {profit_pips:.1f} pips este sub pragul de {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Mută SL la prețul de intrare când profitul atinge 20 de pips
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Vezi și

* [OrderSend](./order_send.md) — deschide poziții.
* [OrderClose](./order_close.md) — închide poziții.
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) — consultă detaliile pozițiilor.
