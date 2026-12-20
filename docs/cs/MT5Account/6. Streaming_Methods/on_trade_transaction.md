# Streamování událostí transakcí obchodu

> **Požadavek:** přihlásit se k odběru událostí transakcí obchodu v reálném čase (podrobná auditní stopa).

**Informace o API:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.SubscriptionService`
* **Definice proto:** `OnTradeTransaction` (definováno v `mt5-term-api-subscriptions.proto`)

### RPC

* **Služba:** `mt5_term_api.SubscriptionService`
* **Metoda:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Nízkoúrovňový klient (generovaný):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time trade transaction events.

        Yields:
            OnTradeTransactionData: Trade transaction data.
        """
```

**Zpráva požadavku:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 Jen to podstatné

* **Co to je.** Stream podrobných událostí transakcí obchodu v reálném čase (nejkomplexnější).
* **Proč to potřebujete.** Kompletní auditní stopa, podrobné protokolování transakcí, ověřování obchodů.
* **Řízeno událostmi.** Aktualizace se spouštějí okamžitě při každé transakční události.

---

## 🎯 Účel

Použijte to k:

* Sestavení kompletních auditních protokolů obchodů
* Sledování podrobného životního cyklu transakcí
* Podrobnému monitorování změn stavu pokynů
* Ověřování provádění obchodů
* Ladění obchodních operací
* Implementaci logiky založené na transakcích
* Vytváření podrobných obchodních deníků

---

## 🔽 Vstup

| Parametr             | Typ                            | Popis                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Událost pro zrušení streamování (volitelné)   |

---

## ⬆️ Výstup - Async Generator

Vrací async generátor, který poskytuje objekty `OnTradeTransactionData`.

**Pole OnTradeTransactionData:**

| Pole                          | Typ                       | Popis                                |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Typ transakce                        |
| `trade_transaction`           | `MqlTradeTransaction`     | Podrobné informace o transakci       |
| `trade_request`               | `MqlTradeRequest`         | Původní požadavek obchodu            |
| `trade_result`                | `MqlTradeResult`          | Výsledek provedení obchodu           |
| `account_info`                | `OnEventAccountInfo`      | Aktuální stav účtu                   |
| `terminal_instance_guid_id`   | `str`                     | Identifikátor instance terminálu     |

**Enum typu pokynu (SUB_ENUM_ORDER_TYPE):**

| Název                             | Hodnota | Popis                                |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Market buy pokyn                     |
| `SUB_ORDER_TYPE_SELL`             | 1     | Market sell pokyn                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Buy limit čekající pokyn             |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Sell limit čekající pokyn            |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Buy stop čekající pokyn              |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Sell stop čekající pokyn             |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Buy stop limit čekající pokyn        |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Sell stop limit čekající pokyn       |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Zavření opačnou pozicí               |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum stavu pokynu (SUB_ENUM_ORDER_STATE):**

| Název                             | Hodnota | Popis                                |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Pokyn zkontrolován, ale dosud nepřijat |
| `SUB_ORDER_STATE_PLACED`          | 1     | Pokyn přijat                         |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Pokyn zrušen klientem                |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Pokyn částečně proveden              |
| `SUB_ORDER_STATE_FILLED`          | 4     | Pokyn plně proveden                  |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Pokyn zamítnut                       |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Pokyn vypršel                        |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Pokyn se registruje                  |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Pokyn se upravuje                    |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Pokyn se maže                        |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enum typu obchodu (SUB_ENUM_DEAL_TYPE):**

| Název                                     | Hodnota | Popis                                |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Buy obchod                           |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Sell obchod                          |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Operace se zůstatkem                 |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Kreditní operace                     |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Dodatečný poplatek                   |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Korekce                              |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Provize                              |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Denní provize                        |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Měsíční provize                      |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Denní provize agenta                 |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Měsíční provize agenta               |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Úroková sazba                        |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Zrušený buy obchod                   |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Zrušený sell obchod                  |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum vstupu obchodu (SUB_ENUM_DEAL_ENTRY):**

| Název                      | Hodnota | Popis                                |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Vstup do pozice                      |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Výstup z pozice                      |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Obrácení pozice                      |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Zavření opačnou pozicí               |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum důvodu obchodu (SUB_ENUM_DEAL_REASON):**

| Název                                 | Hodnota | Popis                                |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Obchod zadán z desktopového terminálu|
| `SUB_DEAL_REASON_MOBILE`              | 1     | Obchod zadán z mobilní aplikace      |
| `SUB_DEAL_REASON_WEB`                 | 2     | Obchod zadán z webového terminálu    |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Obchod zadán pomocí Expert Advisor   |
| `SUB_DEAL_REASON_SL`                  | 4     | Obchod kvůli aktivaci Stop Loss      |
| `SUB_DEAL_REASON_TP`                  | 5     | Obchod kvůli aktivaci Take Profit    |
| `SUB_DEAL_REASON_SO`                  | 6     | Obchod kvůli Stop Out                |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Obchod kvůli rolloveru               |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Obchod kvůli variační marži          |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Obchod kvůli splitu                  |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Obchod kvůli korporátní akci         |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**Enum typu doby platnosti pokynu (SUB_ENUM_ORDER_TYPE_TIME):**

| Název                          | Hodnota | Popis                                |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Good till cancel                     |
| `SUB_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum typu plnění pokynu (SUB_ENUM_ORDER_TYPE_FILLING):**

| Název                        | Hodnota | Popis                                |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum důvodu pokynu (SUB_ENUM_ORDER_REASON):**

| Název                        | Hodnota | Popis                                |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Pokyn zadán z desktopového terminálu |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Pokyn zadán z mobilní aplikace       |
| `SUB_ORDER_REASON_WEB`       | 3     | Pokyn zadán z webového terminálu     |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Pokyn zadán pomocí Expert Advisor    |
| `SUB_ORDER_REASON_SL`        | 5     | Pokyn spuštěn pomocí Stop Loss       |
| `SUB_ORDER_REASON_TP`        | 6     | Pokyn spuštěn pomocí Take Profit     |
| `SUB_ORDER_REASON_SO`        | 7     | Pokyn spuštěn pomocí Stop Out        |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum typu pozice (SUB_ENUM_POSITION_TYPE):**

| Název                      | Hodnota | Popis                                |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Buy pozice                           |
| `SUB_POSITION_TYPE_SELL`   | 1     | Sell pozice                          |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum důvodu pozice (SUB_ENUM_POSITION_REASON):**

| Název                          | Hodnota | Popis                                |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Pozice z desktopového terminálu      |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Pozice z mobilní aplikace            |
| `SUB_POSITION_REASON_WEB`      | 3     | Pozice z webového terminálu          |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Pozice z Expert Advisor              |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**Pole MqlTradeTransaction (částečný seznam):**

| Pole                       | Typ      | Popis                                    |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Číslo ticketu obchodu                    |
| `order_ticket`             | `uint64` | Číslo ticketu pokynu                     |
| `symbol`                   | `string` | Obchodní symbol                          |
| `type`                     | `enum`   | Typ transakce                            |
| `order_type`               | `enum`   | Typ pokynu (market, limit, stop atd.)    |
| `order_state`              | `enum`   | Stav pokynu (started, placed atd.)       |
| `deal_type`                | `enum`   | Typ obchodu (buy, sell)                  |
| `order_time_type`          | `enum`   | Typ doby platnosti pokynu (GTC, DAY atd.)|
| `price`                    | `double` | Cena                                     |
| `price_stop_loss`          | `double` | Cena stop loss                           |
| `price_take_profit`        | `double` | Cena take profit                         |
| `volume`                   | `double` | Objem                                    |
| `position_ticket`          | `uint64` | Ticket pozice                            |

**Pole MqlTradeRequest:**

| Pole          | Typ      | Popis                                    |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Typ obchodní operace                     |
| `magic`       | `uint64` | ID Expert Advisor                        |
| `order`       | `uint64` | Ticket pokynu                            |
| `symbol`      | `string` | Obchodní symbol                          |
| `volume`      | `double` | Požadovaný objem                         |
| `price`       | `double` | Cena                                     |

**Pole MqlTradeResult:**

| Pole                           | Typ      | Popis                                    |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Interní návratový kód                    |
| `trade_return_code`            | `uint32` | Návratový kód operace                    |
| `deal_ticket`                  | `uint64` | Ticket obchodu                           |
| `order_ticket`                 | `uint64` | Ticket pokynu                            |
| `deal_volume`                  | `double` | Objem obchodu                            |
| `deal_price`                   | `double` | Cena obchodu                             |
| `current_bid`                  | `double` | Aktuální cena Bid                        |
| `current_ask`                  | `double` | Aktuální cena Ask                        |
| `broker_comment_to_operation`  | `string` | Komentář brokera                         |
| `terminal_dispatch_request_id` | `uint32` | ID požadavku terminálu                   |
| `return_code_external`         | `int32`  | Externí (brokerský) návratový kód        |

---


## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**[OnTradeTransaction - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny streamovací metody `MT5Account` mají vestavěnou ochranu proti přechodným gRPC chybám s automatickým opětovným připojením přes `execute_stream_with_reconnect`.
* **Async generator:** Metoda vrací async generátor - k získávání dat použijte `async for`.
* **Nejpodrobnější:** Toto je nejkomplexnější transakční stream - zahrnuje kompletní data požadavku/výsledku.
* **Žádné parametry:** Automaticky se přihlašuje k odběru VŠECH transakcí obchodu.
* **Řízeno událostmi:** Aktualizace přicházejí okamžitě při výskytu transakcí (nikoli periodicky).
* **Kompletní životní cyklus:** Sleduje zadání, úpravu, provedení a zrušení pokynu.
* **Zahrnuje selhání:** Přijímá události pro úspěšné i neúspěšné transakce.
* **Náročný na zdroje:** Nejpodrobnější stream - pokud tuto úroveň detailů nepotřebujete, použijte `on_trade`.

---

## 🔗 Příklady použití

### 1) Základní monitor transakcí

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[TRANSAKČNÍ UDÁLOST]")
            print(f"   Typ: {tx.type}")
            print(f"   Symbol: {tx.symbol}")
            print(f"   Pokyn: #{tx.order_ticket}")
            print(f"   Obchod: #{tx.deal_ticket}")
            print(f"   Pozice: #{tx.position_ticket}")
            print(f"   Cena: {tx.price}")
            print(f"   Objem: {tx.volume}")
            print(f"   Stav pokynu: {tx.order_state}")

            # Zobrazit požadavek, pokud je k dispozici
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Požadavek:")
                print(f"     Symbol: {req.symbol}")
                print(f"     Objem: {req.volume}")
                print(f"     Cena: {req.price}")

            # Zobrazit výsledek, pokud je k dispozici
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Výsledek:")
                print(f"     Návratový kód: {res.trade_return_code}")
                print(f"     Komentář: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nZastavuji monitor transakcí...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Kompletní auditní protokol transakcí

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # Zapsat do auditního protokolu
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] Zaznamenána transakce: "
                      f"Order #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nZastavuji auditní protokol...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Sledování životního cyklu pokynu

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> list of states

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Sledovat změny stavu pokynu
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[ŽIVOTNÍ CYKLUS] Pokyn #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. State: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Price: {state['price']}")

    except KeyboardInterrupt:
        print("\nZastavuji sledování životního cyklu...")
        print(f"\nSledováno pokynů: {len(order_states)}")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Monitor neúspěšných transakcí

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # Zkontrolovat neúspěšné transakce
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Není DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[NEÚSPĚŠNÁ TRANSAKCE #{failed_count}]")
                print(f"   Návratový kód: {res.trade_return_code}")
                print(f"   Komentář: {res.broker_comment_to_operation}")
                print(f"   Symbol: {tx.symbol}")
                print(f"   Pokyn: #{tx.order_ticket}")
                print(f"   Požadovaný objem: {tx.volume}")
                print(f"   Cena: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Původní požadavek:")
                    print(f"     Action: {req.action}")
                    print(f"     Symbol: {req.symbol}")
                    print(f"     Volume: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nZastavuji monitor. Celkem neúspěšných: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Sběrač statistik transakcí

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # Zkontrolovat úspěch/selhání
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Vypsat statistiky
        print("\n" + "=" * 70)
        print("ZPRÁVA O STATISTIKÁCH TRANSAKCÍ")
        print("=" * 70)
        print(f"Celkem transakcí:    {stats['total_transactions']:>6,}")
        print(f"Úspěšných:           {stats['successful']:>6,}")
        print(f"Neúspěšných:         {stats['failed']:>6,}")

        print("\nPodle typu:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Typ {tx_type}: {count:>6,}")

        print("\nPodle stavu:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  Stav {state}: {count:>6,}")

        print("\nPodle symbolu:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Sbírat statistiky po dobu 5 minut
asyncio.run(collect_transaction_stats(300))
```

### 6) Obchodní deník v reálném čase

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # Vytvořit záznam deníku
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # Přidat informace o výsledku, pokud jsou k dispozici
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Přidat zůstatek účtu
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Zobrazit záznam
            print(f"\n{'=' * 70}")
            print(f"ZÁZNAM DENÍKU #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Čas:        {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Symbol:     {entry['symbol']}")
            print(f"Typ:        {entry['type']}")
            print(f"Pokyn:      #{entry['order_ticket']}")
            print(f"Obchod:     #{entry['deal_ticket']}")
            print(f"Pozice:     #{entry['position_ticket']}")
            print(f"Cena:       {entry['price']}")
            print(f"Objem:      {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"Stav:       {entry['order_state']}")

            if 'balance' in entry:
                print(f"Zůstatek:   ${entry['balance']:.2f}")
                print(f"Vlastní kapitál: ${entry['equity']:.2f}")

            # Periodicky uložit deník
            if len(journal_entries) % 10 == 0:
                print(f"\n[ULOŽENO] {len(journal_entries)} záznamů do deníku")

    except KeyboardInterrupt:
        print(f"\n\nZastavuji deník. Celkem záznamů: {len(journal_entries)}")

        # Exportovat deník
        with open('trade_journal.txt', 'w') as f:
            f.write("TRADE JOURNAL\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Entry #{i}\n")
                f.write(f"  Time: {entry['timestamp']}\n")
                f.write(f"  Symbol: {entry['symbol']}\n")
                f.write(f"  Order: #{entry['order_ticket']}\n")
                f.write(f"  Price: {entry['price']}\n")
                f.write("\n")

        print(f"Deník exportován do trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Viz také

* [OnTrade](./on_trade.md) - Jednodušší stream obchodních událostí (méně podrobný)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Odeslat obchodní pokyny
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Ověřit pokyn před odesláním
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Získat historické pokyny
