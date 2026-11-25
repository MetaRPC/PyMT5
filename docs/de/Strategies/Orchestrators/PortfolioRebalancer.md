# Portfolio-Rebalancer-Orchestrator

> Hält ein Portfolio aus mehreren Symbolen auf seinen Zielgewichten. Er bemisst die Positionen anhand der Equity des Kontos, überwacht den Anteil jedes Symbols und handelt, um die Allokationen zurückzuholen, sobald sie über einen Schwellenwert hinaus abweichen.

!!! warning "Nur zur Demonstration — nicht produktionsreif"
    Dieser Orchestrator zeigt die Strategieidee und die dahinterliegenden API-Aufrufe. Ein echter Einsatz benötigt ein korrektes Position-Sizing, Slippage-Kontrolle, Logging, Monitoring und umfangreiche Tests. Führen Sie ihn nur auf einem **Demo-Konto** aus.

→ Quelle: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Was er tut

Erhält eine Zielallokation über mehrere Symbole hinweg (z. B. EURUSD 40 % / GBPUSD 30 % / USDJPY 30 %). Er berechnet das richtige Volumen für jedes Ziel aus der aktuellen Equity, öffnet die Positionen und überwacht dann den Equity-Anteil jedes Symbols. Wenn ein Symbol über `rebalance_threshold` hinaus abweicht, handelt er, um die Ziele wiederherzustellen.

## Wie es funktioniert

1. Liest die Equity des Kontos und berechnet die Volumina je Symbol aus den Zielprozentsätzen.
   *(z. B. Equity 9.600 $ → EURUSD 40 % ≈ 0,64 Lot, GBPUSD 30 % ≈ 0,48 Lot)*
2. Öffnet die Portfolio-Positionen (eine pro Ziel).
3. Streamt den G/V über `stream_position_profits()` und berechnet den aktuellen Anteil jedes Symbols neu.
4. Wenn die Abweichung eines Symbols `rebalance_threshold` überschreitet, löst er ein Rebalancing aus — reduziert die übergewichteten Symbole, stockt die untergewichteten auf.
5. Läuft für `duration_minutes` und schließt dann beim Beenden alle Portfolio-Positionen.

## Parameter

| Parameter | Typ | Standard | Bedeutung |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming und Kurse. |
| `sugar` | `MT5Sugar` | — | Kontoinformationen, Positionen, Symbolinformationen, Öffnen/Schließen. |
| `targets` | `list[PortfolioTarget]` | — | Zielallokation (siehe unten). |
| `rebalance_threshold` | `float` | `5.0` | Minimale Abweichung in %, die ein Rebalancing auslöst. |
| `check_interval_ms` | `int` | `5000` | Wie oft die Allokation erneut geprüft wird (ms). |
| `dry_run` | `bool` | `False` | Rebalancings protokollieren, ohne sie auszuführen. |

`PortfolioTarget`-Felder: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` oder `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` startet die Schleife.

## Beispielszenario

Ziel EURUSD 40 % / GBPUSD 30 % / USDJPY 30 %. Nach Kursbewegungen: EURUSD driftet auf 50 % (+10 %), GBPUSD und USDJPY auf je 25 % (−5 %). Rebalancing → EURUSD reduzieren, GBPUSD und USDJPY aufstocken → zurück zu 40/30/30.

## Ausführen

```bash
cd examples
python main.py rebalancer    # oder: portfolio, oder Menüpunkt [15]
```

## Minimale Nutzung

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget liegt im Orchestrator-Modul (15_portfolio_rebalancer.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Verwendete API-Methoden

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (Schließen von Positionen über `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Hinweise

- Die Volumina werden aus der Equity und den Zielprozentsätzen berechnet, daher können die Demo-Positionen recht groß ausfallen (oft je 0,5–1,0 Lot); es gilt eine Sicherheitsobergrenze von 5,0 Lot.
- Die Demo ist **DEMO-kompatibel**: Sie verwendet eine einfache Margin-Schätzung (≈ 6.000 $ pro Lot) und überspringt `order_check()` / `order_calc_margin()`.
- Alle Portfolio-Positionen werden automatisch geschlossen, wenn der Lauf endet.

## Siehe auch

- [Strategien — Haupt-Übersicht](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
