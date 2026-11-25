# Risk-Manager-Orchestrator

> Ein Konto-Wächter in Echtzeit: Er überwacht den Kontozustand und **schließt alles** in dem Moment, in dem irgendein Risikolimit verletzt wird — Drawdown, Tagesverlust, Margin-Level oder Positionsanzahl.

!!! warning "Nur zur Demonstration — nicht produktionsreif"
    Dieser Orchestrator zeigt die Strategieidee und die dahinterliegenden API-Aufrufe. Ein echter Einsatz benötigt ein umfassendes Risikomanagement, Fehlerbehandlung, Logging, Monitoring und umfangreiche Tests. Führen Sie ihn nur auf einem **Demo-Konto** aus.

→ Quelle: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Was er tut

Erfasst den Startkontostand und überwacht dann **alle** offenen Positionen in Echtzeit. Wenn ein konfigurierter Schwellenwert überschritten wird, schließt er jede Position auf einmal, um das Konto vor unkontrolliertem Drawdown, Margin-Calls und Überhebelung zu schützen. Anders als die übrigen Orchestratoren nimmt er eine kontoweite Sicht ein, statt eine einzelne Strategie zu verwalten.

## Wie es funktioniert

1. Öffnet 2 Testpositionen (BUY + SELL, `0.01` Lot) für die Demo.
2. Hält den initialen Kontostand fest.
3. Streamt den G/V für alle Positionen über `stream_position_profits()`.
4. Gibt alle ~10 Sekunden aus: aktuellen Drawdown, Tages-G/V %, Margin-Level, Anzahl offener Positionen, Gesamt-G/V.
5. **Automatischer Schutz** — schließt alle Positionen, wenn ein Limit verletzt wird:
   - Drawdown > `max_drawdown_percent`;
   - Tagesverlust > `max_daily_loss_percent`;
   - Margin-Level < `min_margin_level`;
   - offene Positionen > `max_positions`.
6. Protokolliert jede Verletzung und jedes Schließen und gibt dann einen abschließenden Risikobericht aus. Die Testpositionen werden beim Beenden aufgeräumt.

## Parameter

Der Konstruktor nimmt `service` und ein optionales `RiskLimits`:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

`RiskLimits`-Felder:

| Feld | Typ | Standard | Bedeutung |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Alles schließen, wenn die Equity um so viel vom Startkontostand fällt. |
| `max_daily_loss_percent` | `float` | `5.0` | Alles schließen, wenn der heutige Verlust dies überschreitet. |
| `min_margin_level` | `float` | `150.0` | Alles schließen, wenn das Margin-Level darunter fällt (%). |
| `max_positions` | `int` | `10` | Alles schließen, wenn die Zahl offener Positionen dies überschreitet. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Reserviert für künftiges Position-Sizing pro Trade. |

`await start(duration_minutes=3.0)` startet die Überwachung. (Der Menüeintrag ruft den Wrapper `run_risk_manager_example()` des Moduls auf.)

## Beispielszenarien

- **Drawdown:** Start 10.000 $, Grenze 10 %. Equity → 8.900 $ (−11 %) → alle 3 Positionen schließen.
- **Tagesverlust:** Grenze 5 % (500 $). Heute −550 $ (−5,5 %) → alles schließen.
- **Margin-Call-Vermeidung:** Margin-Level 140 % < 150 % → schließen, um Margin freizugeben.
- **Positionslimit:** 12 offen > 10 → alles schließen.

## Ausführen

```bash
cd examples
python main.py risk          # oder: riskmanager, oder Menüpunkt [14]
```

## Minimale Nutzung

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits liegt im Orchestrator-Modul (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # mehr Spielraum
        max_daily_loss_percent=3.0,  # strengere Tagesgrenze
        min_margin_level=200.0,      # höherer Margin-Puffer
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Verwendete API-Methoden

- **MT5Service:** `stream_position_profits()` (Kern), `get_opened_orders()`, `get_account_summary()`, `close_order()` (Massenschließung bei Verletzung, über `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — werden nur vom Demo-Helfer verwendet, der die Testpositionen öffnet (der Orchestrator selbst nimmt nur `service`).

## Hinweise

- Dies ist ein kontoweiter Schutz — er wirkt auf **jede** offene Position, nicht nur auf die, die er selbst geöffnet hat (abgesehen vom Demo-Aufräumen der eigenen Testtrades).
- Die Schwellenwerte werden bei jeder Stream-Aktualisierung geprüft, sodass eine Verletzung ein nahezu sofortiges Schließen auslöst.
- Kombinieren Sie ihn in Ihrem eigenen Runner mit jedem anderen Orchestrator, um ein Sicherheitsnetz hinzuzufügen.

## Siehe auch

- [Strategien — Haupt-Übersicht](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
