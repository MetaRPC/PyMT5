# Zavření pozice nebo pokynu

> **Požadavek:** Zavřít tržní pozici nebo zrušit čekající pokyn.

**Informace o API:**

* **Python API:** `MT5Account.order_close(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.TradingHelper`
* **Proto definice:** `OrderClose` (definováno v `mt5-term-api-trading-helper.proto`)
* **Enumy v této metodě:** 1 enum se 3 konstantami (1 výstupní)

### RPC

* **Služba:** `mt5_term_api.TradingHelper`
* **Metoda:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Nízkoúrovňový klient (vygenerovaný):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Jen to podstatné

* **Co to je.** Zavírá tržní pozice nebo ruší čekající pokyny.
* **Proč to potřebujete.** Výstup z pozic nebo zrušení čekajících pokynů.
* **Částečné zavření.** Nastavte volume < objem pozice pro částečné zavření, nebo 0 pro zavření celé pozice.

---

## 🎯 Účel

Použijte to k:

* Zavření tržních pozic zcela nebo částečně
* Rušení čekajících pokynů
* Rychlému výstupu ze ztrátových pozic
* Výběru zisků na ziskových pozicích
* Zrušení nevyplněných čekajících pokynů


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
        Asynchronně zavře tržní nebo čekající pokyn.

        Returns:
            OrderCloseData: Výsledek zavření a návratové kódy.
        """
```

**Zpráva požadavku:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 Vstup

| Parametr             | Typ                            | Popis                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Požadavek na zavření (viz pole výše)          |
| `deadline`           | `Optional[datetime]`           | Deadline operace (volitelné)                  |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event pro zrušení požadavku (volitelné)       |

---

## ⬆️ Výstup

Vrací objekt `OrderCloseData`.

**Pole OrderCloseData:**

| Pole                          | Typ       | Popis                                |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Návratový kód (10009 = úspěch)       |
| `returned_string_code`        | `string`  | Textový návratový kód                |
| `returned_code_description`   | `string`  | Popis návratového kódu               |
| `close_mode`                  | `int32`   | Použitý režim zavření                |

---

## 🧱 Související enumy (z proto)

### `MRPC_ORDER_CLOSE_MODE`

Používá se v `OrderCloseData` k indikaci režimu zavření.

| Název konstanty                    | Hodnota | Popis                                |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Úplné zavření pozice                 |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Částečné zavření pozice              |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Odstranění čekajícího pokynu         |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Přístup k hodnotám enumu
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**[OrderClose - Jak to funguje](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny metody `MT5Account` mají vestavěnou ochranu proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Návratový kód:** Pro ověření úspěchu vždy kontrolujte `returned_code == 10009`.
* **Zavřít vše:** Nastavte `volume = 0` pro zavření celé pozice.
* **Částečné zavření:** Nastavte `volume` na konkrétní hodnotu pro částečné zavření.
* **Slippage:** Nastavte pro tržní pozice vhodný slippage, aby byl povolen pohyb ceny.
* **Čekající pokyny:** Při rušení čekajících pokynů se slippage ignoruje.
* **Číslo ticketu:** Pro zavření **pozice** použijte ticket pozice (`opened_orders().position_infos`); pro zrušení **čekajícího pokynu** ticket pokynu (`opened_orders().opened_orders`). Není to `deal` z `order_send`.

---

## 🔗 Příklady použití

### 1) Zavření celé pozice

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
        # Zavřít pozici s ticketem 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = zavřít vše
            slippage=20  # 20 bodů max slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[ÚSPĚCH] Pozice zavřena!")
            print(f"  Režim: {result.close_mode}")
        else:
            print(f"[NEÚSPĚCH] Kód: {result.returned_code}")
            print(f"  Popis: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Zavření všech otevřených pozic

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
        # Získat všechny otevřené pozice
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Zavřít každou pozici
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Zavřít vše
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[ZAVŘENO] Pozice #{position.ticket}")
            else:
                failed_count += 1
                print(f"[NEÚSPĚCH] Pozice #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SOUHRN] Zavřeno: {closed_count}, Neúspěšných: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Částečné zavření pozice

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
        # Zavřít polovinu pozice o objemu 0.10 lotů
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Zavřít 0.05 lotů
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[ÚSPĚCH] Částečné zavření provedeno!")
            print(f"  Zavřený objem: 0.05 lotů")
            print(f"  Zbývá: 0.05 lotů")
        else:
            print(f"[NEÚSPĚCH] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Zrušení čekajícího pokynu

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
        # Zrušit čekající pokyn
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage se u čekajících pokynů nepoužívá
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[ÚSPĚCH] Čekající pokyn zrušen!")
        else:
            print(f"[NEÚSPĚCH] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Zavření pozic podle symbolu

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
        # Získat všechny otevřené pozice
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Zavřít pozice pro konkrétní symbol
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
                    print(f"[ZAVŘENO] {symbol} pozice #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[NEÚSPĚCH] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Zavřeno: {len(closed)}, Neúspěšných: {len(failed)}")

    finally:
        await account.channel.close()

# Zavřít všechny pozice EURUSD
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Zavření s opakováním a ošetřením chyb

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
            print(f"[POKUS {attempt}/{max_retries}]")
            # Před (opětovným) odesláním zavření ověřte, že je pozice stále otevřená
            # (chrání proti již zavřenému nebo zastaralému ticketu).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Pozice #{ticket} již není otevřená; není co zavírat.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Povolit vyšší slippage pro opakování
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[ÚSPĚCH] Pozice zavřena při pokusu {attempt}!")
                    return True
                else:
                    print(f"[NEÚSPĚCH] Kód: {result.returned_code}")
                    print(f"  Popis: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Opakování za 1 sekundu...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[CHYBA] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[VZDÁVÁM TO] Nepodařilo se zavřít pozici po {max_retries} pokusech")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Viz také

* [OrderSend](./order_send.md) - Otevírání pozic
* [OrderModify](./order_modify.md) - Úprava pozic/pokynů
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Získání otevřených pozic
