# Trailing Stop Orchestrator

> Automatisierte Verwaltung des Trailing-Stop-Loss mit intelligentem Auto-Close. Öffnet Testpositionen, überwacht sie in Echtzeit und zieht den Stop-Loss näher an den Kurs heran, um Gewinn zu sichern — und schließt dabei Positionen, die stocken oder in den Verlust laufen.

!!! warning "Nur zur Demonstration — nicht produktionsreif"
    Dieser Orchestrator zeigt die Strategie-Idee und die dahinterliegenden API-Aufrufe. Ein echter Einsatz erfordert korrektes Position Sizing, Slippage-Kontrolle, Logging, Monitoring und ausführliche Tests. Führen Sie ihn ausschließlich auf einem **Demo-Konto** aus.

→ Quelle: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Was er tut

Lässt einen schützenden Stop-Loss hinter einer profitablen Position nachziehen, sodass Sie, wenn der Kurs dreht, den größten Teil des Gewinns behalten, statt alles wieder abzugeben. Außerdem erzwingt er zwei Sicherheitsausstiege: ein hartes Verlustlimit und einen Timeout nach dem Motto "hat nicht rechtzeitig funktioniert".

Er verwaltet **nur die Positionen, die er selbst geöffnet hat** (verfolgt per Ticket), und lässt den Rest Ihres Kontos unangetastet.

## Wie es funktioniert

1. Öffnet automatisch 2 Testpositionen (BUY + SELL, je `0.01` Lot).
2. Streamt für sie jede Sekunde den Live-P&L über `stream_position_profits()`.
3. **Auto-Close-Prüfungen** (bei jedem Update):
   - Verlust übersteigt `max_loss_pips` → sofort schließen;
   - Gewinn hat `activation_profit_pips` nicht innerhalb von `max_wait_minutes` erreicht → schließen.
4. **Trailing-Aktivierung** (Gewinn ≥ `activation_profit_pips`):
   - der Stop beginnt, dem Kurs im Abstand von `trail_distance_pips` zu folgen;
   - der Stop bewegt sich stets nur in die günstige Richtung (er lockert nie).
5. Gibt alle 30 Sekunden einen detaillierten Status mit Countdown-Timern aus.
6. Läuft für `duration_minutes` und gibt dann eine Zusammenfassung mit dem Gesamt-P&L aus.

## Parameter

| Parameter | Typ | Standard | Bedeutung |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Typisierte Fassade für Streaming, Kurse und `modify_order`. |
| `sugar` | `MT5Sugar` | — | High-Level-Helfer (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Abstand zwischen Kurs und Stop, sobald das Trailing aktiv ist. |
| `activation_profit_pips` | `float` | `30.0` | Mindestgewinn, bevor das Trailing einschaltet. |
| `update_interval_ms` | `int` | `1000` | Wie oft der Positions-Stream Daten meldet (ms). |
| `symbols` | `list \| None` | `None` | Auf diese Symbole beschränken (`None` = alle). |
| `dry_run` | `bool` | `False` | Beabsichtigte Aktionen loggen, ohne Orders zu ändern. |
| `max_wait_minutes` | `float` | `2.0` | Auto-Close, wenn das Trailing in dieser Zeit nie aktiviert wird. |
| `max_loss_pips` | `float` | `50.0` | Auto-Close, sobald der Verlust dies übersteigt. |
| `managed_tickets` | `list \| None` | `None` | Nur diese Tickets verwalten (`None` = jede Position). |

`await start(duration_minutes=3.0, cancellation_event=None)` startet die Schleife.

## Beispielszenario

BUY EURUSD bei 1.2000 — Trailing 20 Pips, Aktivierung 30 Pips, max. Verlust 50 Pips, max. Wartezeit 2 Min.

- **Profitabel:** Kurs → 1.2040 (+40p) aktiviert das Trailing, SL auf 1.2020 gesetzt. Kurs → 1.2060 (+60p), SL → 1.2040. Kurs dreht auf 1.2038 → SL bei 1.2040 löst aus = **+40 Pips gesichert**.
- **Keine Aktivierung:** Kurs schwankt 2 Minuten lang ±10p (erreicht nie +30p) → Auto-Close etwa bei Break-even.
- **Großer Verlust:** Kurs fällt auf 1.1950 (−50p) → Auto-Close am Verlustlimit.

## Ausführen

```bash
cd examples
python main.py trailing      # oder: trailingstop, oder Menüpunkt [11]
```

## Minimale Nutzung

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Verwendete API-Methoden

- **MT5Service:** `stream_position_profits()` (Kern), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Hinweise

- Bewegt den Stop **nur** in die günstige Richtung — er sichert Gewinn und weitet das Risiko nie aus.
- Die Pip-Größe wird je Symbol abgeleitet: bei Symbolen mit 3/5 Stellen ist 1 Pip = 10 Points.
- Streaming (1 s) hält die Latenz niedrig; `Ctrl+C` löst über das Cancellation-Event ein sauberes Herunterfahren aus.
- `dry_run=True` loggt jede beabsichtigte Änderung/Schließung, ohne das Konto zu berühren — nutzen Sie dies, um die Logik gefahrlos zu beobachten.

## Siehe auch

- [Strategien — Master-Übersicht](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
