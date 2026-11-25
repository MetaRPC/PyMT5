# Position-Scaler-Orchestrator

> Fügt einer bestehenden Position an vordefinierten Kursniveaus Volumen hinzu — entweder per **Pyramiding** in einen Gewinner oder per **Averaging** in einen Verlierer — und respektiert dabei eine harte Gesamtvolumen-Obergrenze.

!!! warning "Nur zur Demonstration — nicht produktionsreif"
    Dieser Orchestrator zeigt die Strategieidee und die dahinterliegenden API-Aufrufe. Ein echter Einsatz benötigt ein korrektes Position-Sizing, Slippage-Kontrolle, Logging, Monitoring und umfangreiche Tests. Führen Sie ihn nur auf einem **Demo-Konto** aus.

→ Quelle: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Was er tut

Skaliert eine einzelne Basisposition in Schritten. Jedes Mal, wenn der Kurs das nächste konfigurierte Level erreicht, fügt er einen Teil des Volumens hinzu und merkt sich, dass das Level ausgelöst hat (sodass er auf demselben Level nie doppelt aufstockt). Das Gesamtexposure ist stets auf `max_total_volume` begrenzt.

## Wie es funktioniert

1. Wählt eine Basisposition (öffnet Testpositionen, falls keine übergeben wird) und streamt ihren G/V über `stream_position_profits()`.
2. Misst bei jeder Aktualisierung den Gewinn/Verlust in Pips gegen die konfigurierten `scale_levels_pips`.
3. Wenn ein Level erreicht wird, fügt er `scale_volume_percent` des Basisvolumens hinzu — solange das neue Gesamtvolumen unter `max_total_volume` bleibt und die Margin es zulässt.
4. Jedes Level löst **einmal** aus. Ein Live-Fortschrittsbalken und ein periodischer Status zeigen das Gesamtvolumen und die Anzahl der Skalierungen.

### Zwei Modi

- **Pyramiding** (trendfolgend): fügt **profitablen** Positionen bei `+30/+60/+90` Pips hinzu. Geringeres Risiko, benötigt einen echten Trend.
- **Averaging** (Mean-Reversion): fügt **verlustbringenden** Positionen bei `−30/−60/−90` Pips hinzu. Höheres Risiko — verwenden Sie strikte Grenzen.

## Parameter

| Parameter | Typ | Standard | Bedeutung |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming, Kurse, Konto-Zusammenfassung. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, Margin- & Symbol-Helfer, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` oder `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Pip-Level, bei denen Volumen hinzugefügt wird. |
| `scale_volume_percent` | `float` | `50.0` | Prozentsatz des Basisvolumens, der pro Level hinzugefügt wird. |
| `max_total_volume` | `float` | `0.50` | Harte Obergrenze für das kombinierte Volumen (Lots). |
| `update_interval_ms` | `int` | `1000` | Intervall des Positions-Streams (ms). |
| `dry_run` | `bool` | `False` | Aufstockungen simulieren, ohne sie auszuführen. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` startet die Schleife. Wenn `base_ticket` weggelassen wird, öffnet die Demo ihre eigenen Testpositionen.

## Beispielszenario (Pyramiding)

BUY EURUSD bei 1.2000, Basisvolumen `0.10`, Level `+30/+60/+90`, pro Level 50 % (`0.05`) hinzufügen, Obergrenze `0.30`:

- Kurs → 1.2030 (+30p) → 0.05 hinzufügen → gesamt 0.15
- Kurs → 1.2060 (+60p) → 0.05 hinzufügen → gesamt 0.20
- Kurs → 1.2090 (+90p) → 0.05 hinzufügen → gesamt 0.25

## Ausführen

```bash
cd examples
python main.py scaler        # oder: positionscaler, oder Menüpunkt [12]
```

## Minimale Nutzung

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType liegt im Orchestrator-Modul (12_position_scaler.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Verwendete API-Methoden

- **MT5Service:** `stream_position_profits()` (Kern), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Hinweise

- Respektiert stets `max_total_volume` und prüft vor dem Aufstocken die freie Margin.
- **Averaging** stockt Verlierer auf — es ist der risikoreichere Modus; halten Sie `max_total_volume` eng.
- Die Demo öffnet 2 kleine Testpositionen, verwendet die erste als Basis und die zweite als Reserve und schließt beim Beenden **nur** ihre eigenen Testpositionen.

## Siehe auch

- [Strategien — Haupt-Übersicht](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
