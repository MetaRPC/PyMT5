# Strömma transaktionshändelser

> **Begäran:** prenumerera på transaktionshändelser i realtid (detaljerat granskningsspår).

**API-information:**

* **Python-API:** `MT5Account.on_trade_transaction(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.SubscriptionService`
* **Proto-definition:** `OnTradeTransaction` (definierad i `mt5-term-api-subscriptions.proto`)

### RPC

* **Tjänst:** `mt5_term_api.SubscriptionService`
* **Metod:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Klient på låg nivå (genererad):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Prenumererar på transaktionshändelser i realtid.

        Yields:
            OnTradeTransactionData: data för handelstransaktion.
        """
```

**Begäranmeddelande:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 Bara det väsentliga

* **Vad det är.** Realtidsström av detaljerade transaktionshändelser (mest omfattande).
* **Varför du behöver det.** Fullständigt granskningsspår, detaljerad transaktionsloggning, affärsverifiering.
* **Händelsedriven.** Uppdateringar utlöses omedelbart vid varje transaktionshändelse.

---

## 🎯 Syfte

Använd det för att:

* Bygg fullständiga granskningsloggar för affärer
* Följ transaktioners detaljerade livscykel
* Övervaka orderns tillståndsändringar i detalj
* Verifiera affärsutförande
* Felsök handelsoperationer
* Implementera transaktionsbaserad logik
* Skapa detaljerade handelsdagböcker

---

## 🔽 Indata

| Parameter            | Typ                            | Beskrivning                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Händelse för att avbryta strömning (valfri)   |

---

## ⬆️ Utdata - Asynkron generator

Returnerar en asynkron generator som producerar `OnTradeTransactionData`-objekt.

**OnTradeTransactionData-fält:**

| Fält                          | Typ                       | Beskrivning                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Transaktionstyp                      |
| `trade_transaction`           | `MqlTradeTransaction`     | Detaljerad transaktionsinformation   |
| `trade_request`               | `MqlTradeRequest`         | Ursprunglig handelsbegäran           |
| `trade_result`                | `MqlTradeResult`          | Resultat av affärsutförande          |
| `account_info`                | `OnEventAccountInfo`      | Kontots aktuella tillstånd           |
| `terminal_instance_guid_id`   | `str`                     | Identifierare för terminalinstansen  |

**Enum för ordertyp (SUB_ENUM_ORDER_TYPE):**

| Namn                              | Värde | Beskrivning                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Marknadsorder köp                    |
| `SUB_ORDER_TYPE_SELL`             | 1     | Marknadsorder sälj                   |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Väntande Buy Limit-order             |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Väntande Sell Limit-order            |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Väntande Buy Stop-order              |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Väntande Sell Stop-order             |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Väntande Buy Stop Limit-order        |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Väntande Sell Stop Limit-order       |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Stäng med motsatt position           |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum för orderstatus (SUB_ENUM_ORDER_STATE):**

| Namn                              | Värde | Beskrivning                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Order kontrollerad, men ännu inte accepterad |
| `SUB_ORDER_STATE_PLACED`          | 1     | Order accepterad                     |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Order avbruten av klient             |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Order delvis utförd                  |
| `SUB_ORDER_STATE_FILLED`          | 4     | Order helt utförd                    |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Order avvisad                        |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Order utgången                       |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Order registreras                    |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Order modifieras                     |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Order tas bort                       |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enum för affärstyp (SUB_ENUM_DEAL_TYPE):**

| Namn                                      | Värde | Beskrivning                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Köpaffär                             |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Säljaffär                            |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Saldooperation                       |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Kreditoperation                      |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Ytterligare avgift                   |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Korrigering                          |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Courtage                             |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Dagligt courtage                     |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Månatligt courtage                   |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Agentens dagliga courtage            |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Agentens månatliga courtage          |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Ränta                                |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Avbruten köpaffär                    |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Avbruten säljaffär                   |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum för affärsinträde (SUB_ENUM_DEAL_ENTRY):**

| Namn                       | Värde | Beskrivning                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Inträde i position                   |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Utträde från position                |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Vändning av position                 |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Stäng med motsatt position           |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum för affärsorsak (SUB_ENUM_DEAL_REASON):**

| Namn                                  | Värde | Beskrivning                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Affär lagd från skrivbordsterminalen |
| `SUB_DEAL_REASON_MOBILE`              | 1     | Affär lagd från mobilappen           |
| `SUB_DEAL_REASON_WEB`                 | 2     | Affär lagd från webbterminalen       |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Affär lagd av Expert Advisor         |
| `SUB_DEAL_REASON_SL`                  | 4     | Affär på grund av Stop Loss-aktivering |
| `SUB_DEAL_REASON_TP`                  | 5     | Affär på grund av Take Profit-aktivering |
| `SUB_DEAL_REASON_SO`                  | 6     | Affär på grund av Stop Out           |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Affär på grund av rollover           |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Affär på grund av variationsmarginal |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Affär på grund av split              |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Affär på grund av företagshändelse   |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**Enum för orderns tidstyp (SUB_ENUM_ORDER_TYPE_TIME):**

| Namn                           | Värde | Beskrivning                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Giltig tills den annulleras          |
| `SUB_ORDER_TIME_DAY`           | 1     | Giltig till aktuell handelsdag       |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Giltig till angivet datum            |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Giltig till angiven dag              |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum för orderns fyllnadstyp (SUB_ENUM_ORDER_TYPE_FILLING):**

| Namn                         | Värde | Beskrivning                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum för orderorsak (SUB_ENUM_ORDER_REASON):**

| Namn                         | Värde | Beskrivning                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Order lagd från skrivbordsterminalen |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Order lagd från mobilappen           |
| `SUB_ORDER_REASON_WEB`       | 3     | Order lagd från webbterminalen       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Order lagd av Expert Advisor         |
| `SUB_ORDER_REASON_SL`        | 5     | Order utlöst av Stop Loss            |
| `SUB_ORDER_REASON_TP`        | 6     | Order utlöst av Take Profit          |
| `SUB_ORDER_REASON_SO`        | 7     | Order utlöst av Stop Out             |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum för positionstyp (SUB_ENUM_POSITION_TYPE):**

| Namn                       | Värde | Beskrivning                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Köpposition                          |
| `SUB_POSITION_TYPE_SELL`   | 1     | Säljposition                         |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum för positionsorsak (SUB_ENUM_POSITION_REASON):**

| Namn                           | Värde | Beskrivning                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Position från skrivbordsterminalen   |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Position från mobilappen             |
| `SUB_POSITION_REASON_WEB`      | 3     | Position från webbterminalen         |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Position från Expert Advisor         |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**MqlTradeTransaction-fält (partiell lista):**

| Fält                       | Typ      | Beskrivning                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Affärens ticketnummer                    |
| `order_ticket`             | `uint64` | Orderns ticketnummer                     |
| `symbol`                   | `string` | Handelssymbol                            |
| `type`                     | `enum`   | Transaktionstyp                          |
| `order_type`               | `enum`   | Ordertyp (marknad, limit, stop osv.)     |
| `order_state`              | `enum`   | Orderstatus (startad, lagd osv.)         |
| `deal_type`                | `enum`   | Affärstyp (buy, sell)                    |
| `order_time_type`          | `enum`   | Orderns tidstyp (GTC, DAY osv.)          |
| `price`                    | `double` | Pris                                     |
| `price_stop_loss`          | `double` | Stop loss-pris                           |
| `price_take_profit`        | `double` | Take profit-pris                         |
| `volume`                   | `double` | Volym                                    |
| `position_ticket`          | `uint64` | Position-ticket                          |

**MqlTradeRequest-fält:**

| Fält          | Typ      | Beskrivning                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Typ av handelsoperation                  |
| `magic`       | `uint64` | Expert Advisor-ID                        |
| `order`       | `uint64` | Order-ticket                             |
| `symbol`      | `string` | Handelssymbol                            |
| `volume`      | `double` | Begärd volym                             |
| `price`       | `double` | Pris                                     |

**MqlTradeResult-fält:**

| Fält                           | Typ      | Beskrivning                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Intern returkod                          |
| `trade_return_code`            | `uint32` | Operationens returkod                    |
| `deal_ticket`                  | `uint64` | Deal-ticket                              |
| `order_ticket`                 | `uint64` | Order-ticket                             |
| `deal_volume`                  | `double` | Affärsvolym                              |
| `deal_price`                   | `double` | Affärspris                               |
| `current_bid`                  | `double` | Aktuellt Bid-pris                        |
| `current_ask`                  | `double` | Aktuellt Ask-pris                        |
| `broker_comment_to_operation`  | `string` | Broker-kommentar                         |
| `terminal_dispatch_request_id` | `uint32` | Terminalens begärans-ID                  |
| `return_code_external`         | `int32`  | Extern returkod (broker)                 |

---


## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**[OnTradeTransaction - Hur det fungerar](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla strömmande `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_stream_with_reconnect`.
* **Asynkron generator:** metoden returnerar en asynkron generator - använd `async for` för att konsumera data.
* **Mest detaljerad:** detta är den mest omfattande transaktionsströmmen - inkluderar fullständiga begäran-/resultatdata.
* **Inga parametrar:** prenumererar på ALLA handelstransaktioner automatiskt.
* **Händelsedriven:** uppdateringar kommer omedelbart när transaktioner inträffar (inte periodiskt).
* **Fullständig livscykel:** följer orderläggning, modifiering, utförande och avbrytning.
* **Inkluderar fel:** tar emot händelser för både lyckade och misslyckade transaktioner.
* **Resurskrävande:** mest detaljerad ström - använd `on_trade` om du inte behöver denna detaljnivå.

---

## 🔗 Användningsexempel

### 1) Grundläggande transaktionsmonitor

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

            print(f"\n[TRANSAKTIONSHÄNDELSE]")
            print(f"   Typ: {tx.type}")
            print(f"   Symbol: {tx.symbol}")
            print(f"   Order: #{tx.order_ticket}")
            print(f"   Deal: #{tx.deal_ticket}")
            print(f"   Position: #{tx.position_ticket}")
            print(f"   Pris: {tx.price}")
            print(f"   Volym: {tx.volume}")
            print(f"   Orderstatus: {tx.order_state}")

            # Visa begäran om tillgänglig
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Begäran:")
                print(f"     Symbol: {req.symbol}")
                print(f"     Volym: {req.volume}")
                print(f"     Pris: {req.price}")

            # Visa resultat om tillgängligt
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Resultat:")
                print(f"     Returkod: {res.trade_return_code}")
                print(f"     Kommentar: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nStoppar transaktionsmonitorn...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Fullständig granskningslogg för transaktioner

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

                # Skriv till granskningsloggen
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

                print(f"[{timestamp}] Loggad transaktion: "
                      f"Order #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nStoppar granskningsloggen...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Spårare för orderns livscykel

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

    order_states = {}  # order_ticket -> lista med tillstånd

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Följ orderns tillståndsändringar
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Tillstånd: {state['state']}, "
                          f"Typ: {state['type']}, "
                          f"Pris: {state['price']}")

    except KeyboardInterrupt:
        print("\nStoppar livscykelspåraren...")
        print(f"\nFöljde {len(order_states)} ordrar")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Monitor för misslyckade transaktioner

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
            # Kontrollera efter misslyckade transaktioner
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Inte DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[MISSLYCKAD TRANSAKTION #{failed_count}]")
                print(f"   Returkod: {res.trade_return_code}")
                print(f"   Kommentar: {res.broker_comment_to_operation}")
                print(f"   Symbol: {tx.symbol}")
                print(f"   Order: #{tx.order_ticket}")
                print(f"   Begärd volym: {tx.volume}")
                print(f"   Pris: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Ursprunglig begäran:")
                    print(f"     Åtgärd: {req.action}")
                    print(f"     Symbol: {req.symbol}")
                    print(f"     Volym: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nStoppar monitorn. Totalt misslyckade: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Insamlare av transaktionsstatistik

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

            # Kontrollera framgång/misslyckande
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Skriv ut statistik
        print("\n" + "=" * 70)
        print("TRANSAKTIONSSTATISTIKRAPPORT")
        print("=" * 70)
        print(f"Totalt antal transaktioner: {stats['total_transactions']:>6,}")
        print(f"Lyckade:               {stats['successful']:>6,}")
        print(f"Misslyckade:               {stats['failed']:>6,}")

        print("\nEfter typ:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Typ {tx_type}: {count:>6,}")

        print("\nEfter tillstånd:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  Tillstånd {state}: {count:>6,}")

        print("\nEfter symbol:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Samla in statistik i 5 minuter
asyncio.run(collect_transaction_stats(300))
```

### 6) Handelsdagbok i realtid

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

            # Skapa dagbokspost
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

            # Lägg till resultatinfo om tillgänglig
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Lägg till kontosaldo
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Visa posten
            print(f"\n{'=' * 70}")
            print(f"DAGBOKSPOST #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Tid:        {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Symbol:     {entry['symbol']}")
            print(f"Typ:        {entry['type']}")
            print(f"Order:      #{entry['order_ticket']}")
            print(f"Deal:       #{entry['deal_ticket']}")
            print(f"Position:   #{entry['position_ticket']}")
            print(f"Pris:       {entry['price']}")
            print(f"Volym:      {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"Tillstånd:  {entry['order_state']}")

            if 'balance' in entry:
                print(f"Saldo:      ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # Spara dagboken periodiskt
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} poster till dagboken")

    except KeyboardInterrupt:
        print(f"\n\nStoppar dagboken. Totalt antal poster: {len(journal_entries)}")

        # Exportera dagboken
        with open('trade_journal.txt', 'w') as f:
            f.write("HANDELSDAGBOK\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Post #{i}\n")
                f.write(f"  Tid: {entry['timestamp']}\n")
                f.write(f"  Symbol: {entry['symbol']}\n")
                f.write(f"  Order: #{entry['order_ticket']}\n")
                f.write(f"  Pris: {entry['price']}\n")
                f.write("\n")

        print(f"Dagboken exporterad till trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Se även

* [OnTrade](./on_trade.md) - Enklare ström av handelshändelser (mindre detaljerad)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Skicka handelsordrar
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Verifiera order innan den skickas
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Hämta historiska ordrar
