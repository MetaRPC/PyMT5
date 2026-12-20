# Stream del Profit/Loss delle posizioni in tempo reale

> **Richiesta:** iscriviti agli aggiornamenti di profitto/perdita in tempo reale per le posizioni aperte.

**Informazioni sull'API:**

* **API Python:** `MT5Account.on_position_profit(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.SubscriptionService`
* **Definizione Proto:** `OnPositionProfit` (definito in `mt5-term-api-subscriptions.proto`)

### RPC

* **Servizio:** `mt5_term_api.SubscriptionService`
* **Metodo:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Client di basso livello (generato):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Solo l'essenziale

* **Che cos'è.** Stream periodico di aggiornamenti di profitto/perdita delle posizioni.
* **Perché ti serve.** Monitorare il P&L, implementare la logica di stop-loss, seguire le performance del conto.
* **Aggiornamenti periodici.** Aggiornamenti inviati a intervalli specificati (ad es. ogni 500ms).

---

## 🎯 Scopo

Usalo per:

* Monitorare il profitto/perdita in tempo reale per le posizioni aperte
* Implementare una logica dinamica di stop-loss e take-profit
* Seguire le performance del conto in tempo reale
* Impostare avvisi di profitto/perdita
* Costruire dashboard di P&L in tempo reale
* Rilevare immediatamente i cambiamenti nelle posizioni

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**[OnPositionProfit - Come funziona](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Si iscrive agli aggiornamenti di profitto in tempo reale per le posizioni aperte.

        Yields:
            OnPositionProfitData: Dati di aggiornamento del profitto.
        """
```

**Messaggio di richiesta:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 Input

| Parametro            | Tipo                           | Descrizione                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Intervallo in millisecondi per interrogare il server |
| `ignore_empty`       | `bool`                         | Salta i frame senza variazioni (predefinito: True) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento per annullare lo streaming (opzionale) |

---

## ⬆️ Output - Generatore async

Restituisce un generatore async che produce oggetti `OnPositionProfitData`.

**Campi di OnPositionProfitData:**

| Campo                         | Tipo                                   | Descrizione                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Tipo di aggiornamento                |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Posizioni appena aperte              |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Posizioni con variazioni di profitto |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Posizioni chiuse                     |
| `account_info`                | `OnEventAccountInfo`                   | Informazioni attuali del conto       |
| `terminal_instance_guid_id`   | `str`                                  | Identificatore dell'istanza del terminal |

**Campi di OnPositionProfitPositionInfo:**

| Campo             | Tipo     | Descrizione                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Indice della posizione nella lista       |
| `ticket`          | `uint64` | Numero di ticket della posizione         |
| `profit`          | `double` | Profitto/perdita attuale                 |
| `position_symbol` | `string` | Simbolo di trading                       |

**Campi di OnEventAccountInfo:**

| Campo             | Tipo     | Descrizione                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Balance del conto                        |
| `equity`          | `double` | Equity del conto                         |
| `profit`          | `double` | Profitto totale                          |
| `margin`          | `double` | Margine utilizzato                       |
| `margin_free`     | `double` | Margine libero                           |

**Enum del tipo di posizione (SUB_ENUM_POSITION_TYPE):**

| Nome                      | Valore | Descrizione                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Posizione Buy (long)                 |
| `SUB_POSITION_TYPE_SELL`  | 1     | Posizione Sell (short)               |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Accedi ai valori dell'enum
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di streaming di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_stream_with_reconnect`.
* **Generatore async:** il metodo restituisce un generatore async - usa `async for` per consumare i dati.
* **Intervallo di polling:** scegli l'intervallo in base alle tue esigenze - intervalli più brevi = aggiornamenti più frequenti ma carico maggiore.
* **Ignora i vuoti:** imposta `ignore_empty=True` per saltare gli aggiornamenti quando nulla è cambiato (consigliato).
* **Tre liste:** ogni aggiornamento contiene `new_positions`, `updated_positions` e `deleted_positions`.
* **Info del conto:** ogni aggiornamento include balance, equity e margine attuali del conto.
* **Gestione delle risorse:** cancella sempre gli stream quando hai finito per liberare le risorse.

---

## 🔗 Esempi di utilizzo

### 1) Monitorare il P&L di tutte le posizioni

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # Interroga ogni 500ms, salta gli aggiornamenti vuoti
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Posizioni nuove
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NUOVA] Posizione #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Posizioni aggiornate (il profitto è cambiato)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[AGGIORNAMENTO] Posizione #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Posizioni chiuse
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CHIUSA] Posizione #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L finale={pos.profit:.2f}")

            # Riepilogo del conto
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Saldo={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Profitto={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Arresto dello stream...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Dashboard del P&L totale in tempo reale

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Traccia tutte le posizioni
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Aggiungi le posizioni nuove
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Aggiorna le posizioni esistenti
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Rimuovi le posizioni chiuse
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Calcola il P&L totale
            total_profit = sum(profit for _, profit in positions.values())

            # Mostra la dashboard
            print("\033[2J\033[H")  # Pulisci lo schermo
            print("=" * 60)
            print(f"DASHBOARD P&L IN TEMPO REALE")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Saldo:    ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"Margine:  ${acc.margin:,.2f}")
                print(f"Libero:   ${acc.free_margin:,.2f}")
                print(f"Profitto: ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nPosizioni aperte: {len(positions)}")
            print(f"P&L totale: ${total_profit:,.2f}\n")

            # Mostra le singole posizioni
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nArresto della dashboard...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Take Profit automatico al raggiungimento di un obiettivo di profitto

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Controlla se le posizioni aggiornate hanno raggiunto l'obiettivo di profitto
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[OBIETTIVO] Profitto raggiunto per #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Chiudi la posizione
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Chiudi tutto
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Successo
                        print(f"[SUCCESSO] Posizione #{pos.ticket} chiusa")
                    else:
                        print(f"[FALLITO] Impossibile chiudere #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nArresto dell'Auto TP...")

    finally:
        await account.channel.close()

# Chiudi le posizioni quando raggiungono $100 di profitto
asyncio.run(auto_take_profit(100.0))
```

### 4) Protezione con limite di perdita

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Controlla le perdite eccessive
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] Limite di perdita superato per #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Chiusura di emergenza
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Consenti uno slippage maggiore per l'emergenza
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENZA] Posizione #{pos.ticket} chiusa")
                    else:
                        print(f"[FALLITO] Impossibile chiudere: {result.error.description}")

    except KeyboardInterrupt:
        print("\nArresto della protezione dalle perdite...")

    finally:
        await account.channel.close()

# Chiudi le posizioni quando perdono più di $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) Tracker delle statistiche P&L

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Archiviazione delle statistiche
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Aggiungi le posizioni nuove
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Aggiorna le statistiche
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Contrassegna le posizioni eliminate
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Mostra le statistiche
        print("\n" + "=" * 70)
        print("REPORT DELLE STATISTICHE P&L")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CHIUSA" if s.get('closed') else "APERTA"
            print(f"\nPosizione #{ticket} ({s['symbol']}) - {status}")
            print(f"  Profitto max: ${s['max_profit']:>10,.2f}")
            print(f"  Perdita max:  ${s['max_loss']:>10,.2f}")
            print(f"  Aggiornamenti:{s['updates']:>10,}")
            if s.get('closed'):
                print(f"  P&L finale:   ${s['final_profit']:>10,.2f}")
            else:
                print(f"  P&L attuale:  ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Traccia le statistiche per 5 minuti
asyncio.run(track_pnl_stats(300))
```

### 6) Avviso di profitto totale del conto

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # Controlla se l'obiettivo è stato raggiunto
                if total_profit >= target and not alerted:
                    print(f"\n[OBIETTIVO RAGGIUNTO]")
                    print(f"Profitto totale del conto: ${total_profit:.2f}")
                    print(f"Saldo: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Mostra l'avanzamento
                progress = (total_profit / target) * 100
                print(f"\rProfitto: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% dell'obiettivo)", end="")

    except KeyboardInterrupt:
        print("\nArresto dell'avviso...")

    finally:
        await account.channel.close()

# Avvisa quando il profitto totale raggiunge $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Vedi anche

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Ottieni i dettagli completi della posizione (snapshot)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Chiudi le posizioni
* [OnSymbolTick](./on_symbol_tick.md) - Stream degli aggiornamenti di prezzo
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Ottieni le info del conto (snapshot)
