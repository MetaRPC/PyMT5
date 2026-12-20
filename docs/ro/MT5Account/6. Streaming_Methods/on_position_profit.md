# Fluxul de profit și pierdere al pozițiilor

> Abonează-te la actualizări ale profitului și pierderii pentru pozițiile deschise.

**Date despre API:**

* **API Python:** `MT5Account.on_position_profit(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.SubscriptionService`
* **Definiție Protobuf:** `OnPositionProfit` (definit în `mt5-term-api-subscriptions.proto`)

### RPC

* **Serviciu:** `mt5_term_api.SubscriptionService`
* **Metodă:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Client generat de nivel jos:** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Pe scurt

* **Ce face.** Transmite periodic rezultatul pozițiilor.
* **De ce e utilă.** Poți urmări profitul și pierderea, aplica reguli de protecție și monitoriza performanța contului.
* **Actualizări periodice.** Primești date la intervalul ales, de exemplu la fiecare 500 ms.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* urmări rezultatul pozițiilor deschise în timp real;
* implementa reguli dinamice pentru Stop Loss și Take Profit;
* urmări performanța contului;
* configura alerte de profit sau pierdere;
* afișa rezultatele într-un tablou de bord;
* detecta modificările pozițiilor.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**[OnPositionProfit— cum funcționează](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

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
        Activează fluxul de actualizări ale profitului pentru pozițiile deschise.

        Valori furnizate:
            OnPositionProfitData: Datele actualizate despre profit și pierdere.
        """
```

**Mesajul cererii:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Intervalul dintre actualizări, în milisecunde
  bool ignore_empty_data = 2;           // Omite actualizările fără modificări (implicit true)
}
```

---

## 🔽 Parametri

| Parametru            | Tip                            | Descriere                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms` | `int` | Intervalul dintre actualizări, în milisecunde |
| `ignore_empty` | `bool` | Omite actualizările fără modificări (implicit `True`) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Eveniment de oprire a fluxului (opțional)          |

---

## ⬆️ Rezultat - Generator asincron

Metoda returnează un generator asincron care furnizează obiecte `OnPositionProfitData`.

**Câmpurile obiectului OnPositionProfitData:**

| Câmp                          | Tip                                    | Descriere                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type` | `int` | Tipul actualizării |
| `new_positions` | `repeated OnPositionProfitPositionInfo` | Pozițiile nou deschise |
| `updated_positions` | `repeated OnPositionProfitPositionInfo` | Pozițiile al căror rezultat s-a schimbat |
| `deleted_positions` | `repeated OnPositionProfitPositionInfo` | Pozițiile închise |
| `account_info` | `OnEventAccountInfo` | Datele curente ale contului |
| `terminal_instance_guid_id` | `str` | Identificatorul instanței terminalului |

**Câmpurile obiectului OnPositionProfitPositionInfo:**

| Câmp              | Tip      | Descriere                              |
| ----------------- | -------- | ---------------------------------------- |
| `index` | `int32` | Indexul poziției în listă |
| `ticket` | `uint64` | Identificatorul poziției |
| `profit` | `double` | Profitul sau pierderea curentă |
| `position_symbol` | `string` | Simbolul instrumentului |

**Câmpurile obiectului OnEventAccountInfo:**

| Câmp              | Tip      | Descriere                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance` | `double` | Soldul contului |
| `equity` | `double` | Capitalul propriu |
| `profit` | `double` | Profitul total |
| `margin` | `double` | Marja utilizată |
| `margin_free` | `double` | Marja disponibilă |

**Enumerarea tipului poziției (SUB_ENUM_POSITION_TYPE):**

| Constantă | Valoare | Descriere |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY` | 0 | Poziție de cumpărare (long) |
| `SUB_POSITION_TYPE_SELL` | 1 | Poziție de vânzare (short) |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Accesează valorile enumerării
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_stream_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Generator asincron:** Parcurge datele cu `async for`.
* **Interval:** Un interval mai scurt crește frecvența actualizărilor și volumul de lucru.
* **Actualizări fără modificări:** Setează `ignore_empty=True` pentru a le omite.
* **Liste de poziții:** Fiecare actualizare include `new_positions`, `updated_positions` și `deleted_positions`.
* **Date despre cont:** Actualizarea include soldul, capitalul propriu și marja.
* **Resurse:** Oprește fluxul când ai terminat.

---

## 🔗 Exemple de utilizare

### 1) Urmărește profitul și pierderea tuturor pozițiilor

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
        # Primește actualizări la fiecare 500 ms și omite mesajele fără modificări
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Poziții noi
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NOUĂ] Poziția nr. {pos.ticket} ({pos.position_symbol}): "
                          f"rezultat={pos.profit:.2f}")

            # Poziții al căror rezultat s-a modificat
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[ACTUALIZARE] Poziția nr. {pos.ticket} ({pos.position_symbol}): "
                          f"rezultat={pos.profit:.2f}")

            # Poziții închise
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[ÎNCHISĂ] Poziția nr. {pos.ticket} ({pos.position_symbol}): "
                          f"rezultat final={pos.profit:.2f}")

            # Rezumatul contului
            if update.account_info:
                acc = update.account_info
                print(f"[CONT] Sold={acc.balance:.2f}, "
                      f"capital propriu={acc.equity:.2f}, profit={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Opresc fluxul...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Afișează rezultatul total în timp real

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

    # Urmărește toate pozițiile
    positions = {}  # identificator → (instrument, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Adaugă pozițiile noi
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Actualizează pozițiile existente
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Elimină pozițiile închise
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Calculează rezultatul total
            total_profit = sum(profit for _, profit in positions.values())

            # Afișează tabloul de bord
            print("\033[2J\033[H")  # Șterge conținutul ecranului
            print("=" * 60)
            print(f"PROFIT ȘI PIERDERE ÎN TIMP REAL")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Sold:               ${acc.balance:,.2f}")
                print(f"Capital propriu:    ${acc.equity:,.2f}")
                print(f"Marjă utilizată:    ${acc.margin:,.2f}")
                print(f"Marjă disponibilă:  ${acc.free_margin:,.2f}")
                print(f"Profit:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nPoziții deschise: {len(positions)}")
            print(f"Rezultat total: ${total_profit:,.2f}\n")

            # Afișează fiecare poziție
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nOpresc monitorizarea...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Închide poziția la atingerea țintei de profit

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
            # Verifică dacă pozițiile actualizate au atins ținta
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[ȚINTĂ] Profitul țintă a fost atins pentru poziția nr. {pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Închide poziția
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Închide integral
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Operațiune reușită
                        print(f"[OK] Poziția nr. {pos.ticket} a fost închisă")
                    else:
                        print(f"[EROARE] Poziția nr. {pos.ticket} nu a putut fi închisă: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nOpresc monitorizarea țintei de profit...")

    finally:
        await account.channel.close()

# Închide pozițiile care ating un profit de 100 USD
asyncio.run(auto_take_profit(100.0))
```

### 4) Monitorizează limita de pierdere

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
            # Verifică dacă pierderea depășește limita
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[ATENȚIE] Limita de pierdere a fost depășită pentru poziția nr. {pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Închide poziția de urgență
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Permite o abatere mai mare la închiderea de urgență
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[URGENȚĂ] Poziția nr. {pos.ticket} a fost închisă")
                    else:
                        print(f"[EROARE] Poziția nu a putut fi închisă: {result.error.description}")

    except KeyboardInterrupt:
        print("\nOpresc monitorizarea limitei de pierdere...")

    finally:
        await account.channel.close()

# Închide pozițiile cu o pierdere de peste 50 USD
asyncio.run(loss_limit_protection(-50.0))
```

### 5) Colectează statistici de profit și pierdere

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

    # Păstrează statisticile fiecărei poziții
    stats = {}  # identificator → {max_profit, max_loss, updates_count, symbol}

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

            # Adaugă pozițiile noi
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Actualizează statisticile
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Marchează pozițiile închise
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Afișează statisticile
        print("\n" + "=" * 70)
        print("RAPORT DE PROFIT ȘI PIERDERE")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "ÎNCHISĂ" if s.get('closed') else "DESCHISĂ"
            print(f"\nPoziția nr. {ticket} ({s['symbol']}) — {status}")
            print(f"  Profit maxim:    ${s['max_profit']:>10,.2f}")
            print(f"  Pierdere maximă: ${s['max_loss']:>10,.2f}")
            print(f"  Actualizări:      {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  Rezultat final:  ${s['final_profit']:>10,.2f}")
            else:
                print(f"  Rezultat curent: ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Colectează statistici timp de cinci minute
asyncio.run(track_pnl_stats(300))
```

### 6) Afișează o alertă pentru profitul total al contului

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

                # Verifică dacă ținta a fost atinsă
                if total_profit >= target and not alerted:
                    print(f"\n[ȚINTĂ ATINSĂ]")
                    print(f"Profitul total al contului: ${total_profit:.2f}")
                    print(f"Sold: ${update.account_info.balance:.2f}")
                    print(f"Capital propriu: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Afișează progresul
                progress = (total_profit / target) * 100
                print(f"\rProfit: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% din țintă)", end="")

    except KeyboardInterrupt:
        print("\nOpresc alerta...")

    finally:
        await account.channel.close()

# Afișează o alertă când profitul total atinge 500 USD
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Vezi și

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) — citește detaliile pozițiilor printr-un singur apel.
* [OrderClose](../5.%20Trading_Operations/order_close.md) — închide poziții.
* [OnSymbolTick](./on_symbol_tick.md) — urmărește cotațiile în timp real.
* [AccountSummary](../1.%20Account_Information/account_summary.md) — citește datele contului printr-un singur apel.
