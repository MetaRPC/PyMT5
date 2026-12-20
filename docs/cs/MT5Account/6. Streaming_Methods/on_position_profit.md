# Streamování zisku/ztráty pozic v reálném čase

> **Požadavek:** přihlásit se k odběru aktualizací zisku/ztráty otevřených pozic v reálném čase.

**Informace o API:**

* **Python API:** `MT5Account.on_position_profit(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.SubscriptionService`
* **Definice proto:** `OnPositionProfit` (definováno v `mt5-term-api-subscriptions.proto`)

### RPC

* **Služba:** `mt5_term_api.SubscriptionService`
* **Metoda:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Nízkoúrovňový klient (generovaný):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Jen to podstatné

* **Co to je.** Periodický stream aktualizací zisku/ztráty pozic.
* **Proč to potřebujete.** Monitorování P&L, implementace logiky stop-loss, sledování výkonnosti účtu.
* **Periodické aktualizace.** Aktualizace jsou odesílány ve stanovených intervalech (např. každých 500 ms).

---

## 🎯 Účel

Použijte to k:

* Monitorování zisku/ztráty otevřených pozic v reálném čase
* Implementaci dynamické logiky stop-loss a take-profit
* Sledování výkonnosti účtu v reálném čase
* Nastavení upozornění na zisk/ztrátu
* Sestavení P&L dashboardů v reálném čase
* Okamžité detekci změn pozic

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**[OnPositionProfit - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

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
        Subscribes to real-time profit updates for open positions.

        Yields:
            OnPositionProfitData: Profit update data.
        """
```

**Zpráva požadavku:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 Vstup

| Parametr             | Typ                            | Popis                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Interval v milisekundách pro dotazování serveru |
| `ignore_empty`       | `bool`                         | Přeskočit snímky beze změny (výchozí: True)   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Událost pro zrušení streamování (volitelné)   |

---

## ⬆️ Výstup - Async Generator

Vrací async generátor, který poskytuje objekty `OnPositionProfitData`.

**Pole OnPositionProfitData:**

| Pole                          | Typ                                    | Popis                                |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Typ aktualizace                      |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Nově otevřené pozice                 |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Pozice se změnami zisku              |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Zavřené pozice                       |
| `account_info`                | `OnEventAccountInfo`                   | Aktuální informace o účtu            |
| `terminal_instance_guid_id`   | `str`                                  | Identifikátor instance terminálu     |

**Pole OnPositionProfitPositionInfo:**

| Pole              | Typ      | Popis                                    |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Index pozice v seznamu                    |
| `ticket`          | `uint64` | Číslo ticketu pozice                     |
| `profit`          | `double` | Aktuální zisk/ztráta                     |
| `position_symbol` | `string` | Obchodní symbol                          |

**Pole OnEventAccountInfo:**

| Pole              | Typ      | Popis                                    |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Zůstatek účtu                            |
| `equity`          | `double` | Vlastní kapitál účtu                     |
| `profit`          | `double` | Celkový zisk                             |
| `margin`          | `double` | Použitá marže                            |
| `margin_free`     | `double` | Volná marže                              |

**Enum typu pozice (SUB_ENUM_POSITION_TYPE):**

| Název                     | Hodnota | Popis                                |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Buy pozice (long)                    |
| `SUB_POSITION_TYPE_SELL`  | 1     | Sell pozice (short)                  |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Přístup k hodnotám enumu
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny streamovací metody `MT5Account` mají vestavěnou ochranu proti přechodným gRPC chybám s automatickým opětovným připojením přes `execute_stream_with_reconnect`.
* **Async generator:** Metoda vrací async generátor - k získávání dat použijte `async for`.
* **Interval dotazování:** Zvolte interval podle svých potřeb - kratší intervaly = častější aktualizace, ale vyšší zátěž.
* **Ignorovat prázdné:** Nastavte `ignore_empty=True` pro přeskočení aktualizací, když se nic nezměnilo (doporučeno).
* **Tři seznamy:** Každá aktualizace obsahuje `new_positions`, `updated_positions` a `deleted_positions`.
* **Informace o účtu:** Každá aktualizace zahrnuje aktuální zůstatek účtu, vlastní kapitál a marži.
* **Správa zdrojů:** Streamy po dokončení vždy zrušte, abyste uvolnili zdroje.

---

## 🔗 Příklady použití

### 1) Monitorování P&L všech pozic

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
        # Dotazovat každých 500 ms, přeskočit prázdné aktualizace
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Nové pozice
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NOVÁ] Pozice #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Upravené pozice (změna zisku)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[AKTUALIZACE] Pozice #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Zavřené pozice
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[ZAVŘENO] Pozice #{pos.ticket} ({pos.position_symbol}): "
                          f"Konečné P&L={pos.profit:.2f}")

            # Souhrn účtu
            if update.account_info:
                acc = update.account_info
                print(f"[ÚČET] Zůstatek={acc.balance:.2f}, "
                      f"Vlastní kapitál={acc.equity:.2f}, Zisk={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Zastavuji stream...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Dashboard celkového P&L v reálném čase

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

    # Sledovat všechny pozice
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Přidat nové pozice
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Aktualizovat existující pozice
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Odstranit zavřené pozice
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Vypočítat celkové P&L
            total_profit = sum(profit for _, profit in positions.values())

            # Zobrazit dashboard
            print("\033[2J\033[H")  # Vyčistit obrazovku
            print("=" * 60)
            print(f"P&L DASHBOARD V REÁLNÉM ČASE")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Zůstatek:  ${acc.balance:,.2f}")
                print(f"Vlastní kapitál: ${acc.equity:,.2f}")
                print(f"Marže:     ${acc.margin:,.2f}")
                print(f"Volná:     ${acc.free_margin:,.2f}")
                print(f"Zisk:      ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nOtevřené pozice: {len(positions)}")
            print(f"Celkové P&L: ${total_profit:,.2f}\n")

            # Zobrazit jednotlivé pozice
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nZastavuji dashboard...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Automatický stop-loss při dosažení cíle zisku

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
            # Zkontrolovat upravené pozice ohledně cíle zisku
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[CÍL] Zisk dosažen pro #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Zavřít pozici
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Zavřít vše
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Úspěch
                        print(f"[ÚSPĚCH] Pozice #{pos.ticket} zavřena")
                    else:
                        print(f"[SELHÁNÍ] Nepodařilo se zavřít #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nZastavuji auto TP...")

    finally:
        await account.channel.close()

# Zavřít pozice, když dosáhnou zisku $100
asyncio.run(auto_take_profit(100.0))
```

### 4) Ochrana limitem ztráty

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
            # Zkontrolovat nadměrné ztráty
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[VAROVÁNÍ] Limit ztráty překročen pro #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Nouzové zavření
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Povolit vyšší slippage pro nouzový případ
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[NOUZOVĚ] Pozice #{pos.ticket} zavřena")
                    else:
                        print(f"[SELHÁNÍ] Nepodařilo se zavřít: {result.error.description}")

    except KeyboardInterrupt:
        print("\nZastavuji ochranu proti ztrátě...")

    finally:
        await account.channel.close()

# Zavřít pozice, když ztratí více než $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) Sledovač statistik P&L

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

    # Úložiště statistik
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

            # Přidat nové pozice
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Aktualizovat statistiky
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Označit smazané pozice
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Vypsat statistiky
        print("\n" + "=" * 70)
        print("ZPRÁVA O STATISTIKÁCH P&L")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "ZAVŘENO" if s.get('closed') else "OTEVŘENO"
            print(f"\nPozice #{ticket} ({s['symbol']}) - {status}")
            print(f"  Max zisk:      ${s['max_profit']:>10,.2f}")
            print(f"  Max ztráta:    ${s['max_loss']:>10,.2f}")
            print(f"  Aktualizace:   {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  Konečné P&L:   ${s['final_profit']:>10,.2f}")
            else:
                print(f"  Aktuální P&L:  ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Sledovat statistiky po dobu 5 minut
asyncio.run(track_pnl_stats(300))
```

### 6) Upozornění na celkový zisk účtu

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

                # Zkontrolovat, zda byl dosažen cíl
                if total_profit >= target and not alerted:
                    print(f"\n[CÍL DOSAŽEN]")
                    print(f"Celkový zisk účtu: ${total_profit:.2f}")
                    print(f"Zůstatek: ${update.account_info.balance:.2f}")
                    print(f"Vlastní kapitál: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Zobrazit průběh
                progress = (total_profit / target) * 100
                print(f"\rZisk: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% cíle)", end="")

    except KeyboardInterrupt:
        print("\nZastavuji upozornění...")

    finally:
        await account.channel.close()

# Upozornit, když celkový zisk dosáhne $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Viz také

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Získat úplné detaily pozice (snímek)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Zavřít pozice
* [OnSymbolTick](./on_symbol_tick.md) - Streamovat aktualizace cen
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Získat informace o účtu (snímek)
