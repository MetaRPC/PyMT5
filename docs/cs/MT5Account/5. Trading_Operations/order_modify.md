# Úprava pokynu nebo pozice

> **Požadavek:** Upravit Stop Loss, Take Profit, cenu nebo expiraci pokynu/pozice.

**Informace o API:**

* **Python API:** `MT5Account.order_modify(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.TradingHelper`
* **Proto definice:** `OrderModify` (definováno v `mt5-term-api-trading-helper.proto`)
* **Enumy v této metodě:** 1 enum se 4 konstantami (1 vstupní)

### RPC

* **Služba:** `mt5_term_api.TradingHelper`
* **Metoda:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Nízkoúrovňový klient (vygenerovaný):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Jen to podstatné

* **Co to je.** Upravuje SL/TP, cenu nebo expiraci existujících pokynů/pozic.
* **Proč to potřebujete.** Úprava úrovní řízení rizika nebo parametrů čekajícího pokynu.
* **Nastavení na nulu.** Použijte 0 k odstranění SL nebo TP.

---

## 🎯 Účel

Použijte to k:

* Přidání nebo úpravě úrovní Stop Loss
* Přidání nebo úpravě úrovní Take Profit
* Změně cen čekajících pokynů
* Aktualizaci časů expirace pokynů
* Úpravě trailing stopů
* Odstranění SL/TP (nastavení na 0)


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
        Asynchronně upraví existující pokyn nebo pozici.

        Returns:
            OrderModifyData: Odpověď obsahující aktualizované informace o pokynu/obchodu.
        """
```

**Zpráva požadavku:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Order/position ticket to modify
  double stop_loss = 2;                          // New Stop Loss price (0 = remove)
  double take_profit = 3;                        // New Take Profit price (0 = remove)
  double price = 4;                              // New price (for pending orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // New expiration type
  google.protobuf.Timestamp expiration_time = 6;       // New expiration time
  double stop_limit = 8;                         // New stop limit price
}
```

---

## 🔽 Vstup

| Parametr             | Typ                            | Popis                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Požadavek na úpravu (viz pole výše)           |
| `deadline`           | `Optional[datetime]`           | Deadline operace (volitelné)                  |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event pro zrušení požadavku (volitelné)       |

---

## ⬆️ Výstup

Vrací objekt `OrderModifyData`.

**Pole OrderModifyData:**

| Pole                          | Typ       | Popis                                |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Návratový kód (10009 = úspěch)       |
| `returned_string_code`        | `string`  | Textový návratový kód                |
| `returned_code_description`   | `string`  | Popis návratového kódu               |
| `deal`                        | `uint64`  | Ticket obchodu (pokud byl proveden)  |
| `order`                       | `uint64`  | Ticket pokynu                        |
| `volume`                      | `double`  | Objem                                |
| `price`                       | `double`  | Realizační cena                      |
| `bid`                         | `double`  | Aktuální cena bid                    |
| `ask`                         | `double`  | Aktuální cena ask                    |
| `comment`                     | `string`  | Komentář brokera                     |
| `request_id`                  | `uint64`  | ID požadavku                         |
| `ret_code_external`           | `uint32`  | Externí návratový kód                |

---

## 🧱 Související enumy (z proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Používá se v `OrderModifyRequest` ke specifikaci typu času expirace.

| Název konstanty                 | Hodnota | Popis                                |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Platný do zrušení                    |
| `TMT5_ORDER_TIME_DAY`           | 1     | Platný do konce aktuálního obchodního dne        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Platný do zadaného data             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Platný do zadaného dne               |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Přístup k hodnotám enumu
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**[OrderModify - Jak to funguje](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny metody `MT5Account` mají vestavěnou ochranu proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Nula pro odstranění:** Nastavte `stop_loss=0` nebo `take_profit=0` pro jejich odstranění.
* **Zachovat úroveň:** Protože 0 úroveň odstraní, pro změnu jedné a zachování druhé znovu pošlete aktuální hodnotu té, kterou chcete zachovat (přečtěte ji z `opened_orders().position_infos`).
* **Tickety:** Pro pozici použijte ticket pozice; pro čekající pokyn ticket pokynu. `deal` z `order_send` není sám o sobě ticketem pozice.
* **Čekající pokyny:** Lze upravit cenu a expiraci čekajících pokynů.
* **Tržní pozice:** U tržních pozic lze upravit pouze SL/TP.
* **Minimální vzdálenost:** Broker vynucuje minimální vzdálenost od aktuální ceny pro SL/TP.
* **Freeze level:** Pokyny příliš blízko tržní ceny nelze upravit (nastavení brokera).

---

## 🔗 Příklady použití

### 1) Přidání Stop Loss k pozici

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
        # Získat aktuální cenu
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Nastavit SL 50 pips pod aktuální cenou
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Upravit pozici pro přidání SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 odstraní TP (pro jeho zachování předejte aktuální hodnotu)
            price=0         # Nepoužívá se u tržních pozic
        )

        result = await account.order_modify(request)
        print(f"[ÚSPĚCH] Stop Loss přidán na {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Úprava SL i TP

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
        # Získat aktuální cenu
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # SL 30 pips
        new_tp = current_bid + (60 * pip_size)  # TP 60 pips (2:1 R:R)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[ÚSPĚCH] SL/TP upraveny!")
        print(f"  Nový SL: {new_sl:.5f}")
        print(f"  Nový TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Odstranění Stop Loss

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
        # Nastavit SL na 0 pro jeho odstranění
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Odstranit SL
            take_profit=0,   # 0 odstraní TP (pro jeho zachování předejte aktuální hodnotu)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[ÚSPĚCH] Stop Loss odstraněn!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Úprava ceny čekajícího pokynu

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
        # Získat aktuální cenu
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Nová cena BUY LIMIT (15 pips pod aktuální)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Ticket čekajícího pokynu
            stop_loss=0,
            take_profit=0,
            price=new_price  # Nová vstupní cena
        )

        result = await account.order_modify(request)
        print(f"[ÚSPĚCH] Cena čekajícího pokynu aktualizována na {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Implementace trailing stopu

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
            # Získat aktuální cenu
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Vypočítat nový SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Aktualizovat pouze pokud je nový SL vyšší (pro BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL aktualizován na {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Kontrolovat každou sekundu

    except KeyboardInterrupt:
        print("\nTrailing stop zastaven")

    finally:
        await account.channel.close()

# Trailovat stop 30 pips za cenou
asyncio.run(trailing_stop(123456, 30))
```

### 6) Stop Loss na úrovni break-even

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
        # Získat detaily pozice
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[CHYBA] Pozice #{ticket} nenalezena")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Zisk v pipech závisí na směru pozice
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Přesunout SL na break-even
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Nastavit SL na vstupní cenu
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL přesunut na vstupní cenu {entry_price:.5f}")
            print(f"  Aktuální zisk: {profit_pips:.1f} pips")
        else:
            print(f"[ČEKÁNÍ] Zisk {profit_pips:.1f} pips < spouštěč {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Přesunout na break-even, když zisk dosáhne 20 pips
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Viz také

* [OrderSend](./order_send.md) - Otevírání pozic
* [OrderClose](./order_close.md) - Zavírání pozic
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Získání detailů pozice
