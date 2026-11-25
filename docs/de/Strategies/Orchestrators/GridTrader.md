# Grid-Trading-Orchestrator

> Platziert ein Netz von Pending-Stop-Orders in festen Kursschritten um den aktuellen Kurs und säht dann ein Level jedes Mal neu aus, wenn seine Order auslöst und schließt — und hält so das Grid während des gesamten Laufs intakt.

!!! warning "Nur zur Demonstration — nicht produktionsreif"
    Dieser Orchestrator zeigt die Strategieidee und die dahinterliegenden API-Aufrufe. Ein echter Einsatz benötigt ein korrektes Position-Sizing, Slippage-Kontrolle, Logging, Monitoring und umfangreiche Tests. Führen Sie ihn nur auf einem **Demo-Konto** aus.

→ Quelle: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Was er tut

Baut ein Grid aus Pending-Orders in einem festen Pip-Schritt ober- und unterhalb eines Center-Kurses auf, jede mit einem Take-Profit, der auf das nächste Level gesetzt ist. Wenn ausgelöste Orders an ihrem TP schließen, platziert er eine neue Order zurück an dieses Level, sodass das Grid weiterarbeitet — ideal für seitwärts gerichtete, oszillierende Märkte.

## Wie es funktioniert

1. Liest den aktuellen Kurs und berechnet die Grid-Level um ihn herum (das Center).
2. Platziert Pending-Orders — `BUY_STOP` oben und `SELL_STOP` unten für ein Hedging-Grid.
3. Fragt die Order-/Positions-Tickets über `stream_opened_tickets()` ab.
4. Wenn die Order eines Levels auslöst und per TP schließt, platziert er eine neue Order zurück an dieses Level.
5. Erhält die Struktur für `duration_minutes` aufrecht und storniert dann beim Herunterfahren alle Pending-Orders.

### Zwei Modi

- **Hedging** (bidirektional): `BUY_STOP` oben + `SELL_STOP` unten — profitiert von Oszillationen in beide Richtungen.
- **Directional** (einseitig): nur `BUY_STOP` oder nur `SELL_STOP` — folgt einem klaren Trend, geringere Aktivität.

## Parameter

| Parameter | Typ | Standard | Bedeutung |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Order-Platzierung, Ticket-Stream, Kurse. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` für Point/Digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` oder `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Abstand zwischen den Levels. |
| `levels_above` | `int` | `3` | Anzahl der Level oberhalb des Centers. |
| `levels_below` | `int` | `3` | Anzahl der Level unterhalb des Centers. |
| `volume_per_level` | `float` | `0.01` | Volumen für jede Order. |
| `take_profit_pips` | `float \| None` | `None` | TP-Abstand (`None` → `grid_step_pips` verwenden). |
| `update_interval_ms` | `int` | `1000` | Abfrageintervall (ms). |
| `dry_run` | `bool` | `False` | Simulieren, ohne echte Orders zu platzieren. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` startet die Schleife.

## Beispiel-Grid

EURUSD, Center 1.2000, Schritt 20 Pips, 3 oben / 3 unten (Hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Wenn der BUY bei 1.2020 auslöst und an seinem TP (1.2040) schließt, wird eine neue `BUY_STOP` zurück bei 1.2020 platziert.

## Ausführen

```bash
cd examples
python main.py grid          # oder: gridtrading, oder Menüpunkt [13]
```

## Minimale Nutzung

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType liegt im Orchestrator-Modul (13_grid_trader.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Verwendete API-Methoden

- **MT5Service:** `stream_opened_tickets()` (Kern, Polling), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Hinweise

- Funktioniert am besten in **seitwärts gerichteten** Märkten; ein starker einseitiger Trend läuft ständig in die Stops auf der falschen Seite (verwenden Sie dann `DIRECTIONAL`).
- Verwendet `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` mit `OrderSendRequest`; Pending-Orders werden über `close_order()` storniert.
- Das Ticket-Tracking ist **Polling-basiert** (`stream_opened_tickets()`), nicht das ereignisbasierte `stream_trade_updates()`.
- Ein sauberes Herunterfahren storniert jede Pending-Order, die das Grid erstellt hat.

## Siehe auch

- [Strategien — Haupt-Übersicht](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
