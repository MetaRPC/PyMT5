# Strategien — Hauptübersicht

> Eine Seite zur schnellen Orientierung: welche Orchestratoren mit dem PyMT5 SDK ausgeliefert werden, wie man einen auswählt, wie man ihn ausführt, und Links zu jeder Strategie-Spezifikation.

---

!!! warning "Nur zu Bildungs- und Demonstrationszwecken"
    Jeder Orchestrator hier ist ein **Demonstrationsbeispiel**, das das PyMT5-API vorführt und als Vorlage zum Bau eigener Strategien dient. Es handelt sich **nicht** um produktionsreife Handelssysteme: Die Marktanalyse ist vereinfacht, die Risikokontrollen sind minimal und die Ausführungslogik ist rudimentär (keine Slippage-Behandlung, keine Erkennung ungünstiger Bedingungen).

    **Verwenden Sie ausschließlich Demokonten.** Vor jedem Live-Einsatz: Verstehen Sie jede Zeile, führen Sie einen Backtest durch, testen Sie lange im Forward-Modus auf einem Demokonto, ergänzen Sie ein echtes Risikomanagement und fügen Sie Monitoring/Benachrichtigungen hinzu. Der Handel ist mit einem erheblichen Verlustrisiko verbunden; Sie sind für Ihre eigenen Entscheidungen verantwortlich.

---

## Die Orchestratoren

Alle fünf befinden sich in [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) und werden aus dem interaktiven Menü (`examples/main.py`) gestartet.

| # | Strategie | Was sie tut | Am besten geeignet für | Ausführen |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Zieht den Stop-Loss hinter einer Gewinnerposition nach; schließt automatisch stagnierende/verlustreiche Trades. | Gewinne sicher laufen lassen | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Fügt Volumen auf Ebenen hinzu — Pyramiding oder Averaging — innerhalb einer Volumenobergrenze. | Skalieren in eine Bewegung hinein | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Raster aus Pending-Orders, das Ebenen neu setzt, sobald sie ausgeführt werden. | Seitwärts-/oszillierende Märkte | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Kontoweiter Wächter; schließt alles, wenn ein Limit überschritten wird. | Schutz des Kontos | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Hält die Allokationen über mehrere Symbole auf Zielgewichtungen. | Portfolios aus mehreren Symbolen | `python main.py rebalancer` |

## Nach Ziel auswählen

- **Eine offene Gewinnerposition schützen** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Schritt für Schritt eine größere Position aufbauen** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Eine Seitwärtsrange automatisch handeln** → [Grid Trader](Orchestrators/GridTrader.md)
- **Risikolimits auf Kontoebene durchsetzen** → [Risk Manager](Orchestrators/RiskManager.md)
- **Mehrere Symbole auf festen Gewichtungen halten** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Wie ein Orchestrator in das SDK passt

Orchestratoren sitzen oben auf dem dreischichtigen API — es sind gewöhnliche Python-Klassen, die `MT5Service` und `MT5Sugar` steuern:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async-Schleife, streamt Positions-P&L, entscheidet, handelt
        ▼
MT5Sugar      High-Level-Helfer   (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    typisierte Fassade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    Low-Level-gRPC
```

Jeder Orchestrator ist **asynchron**, überwacht Positionen über eine Streaming-Methode (meist `stream_position_profits()`) und wird bei `Ctrl+C` über ein Abbruch-Event sauber beendet. Siehe [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) für das Streaming-Modell.

## Gemeinsames Ausführungsmuster

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) verbinden
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) einen Orchestrator konfigurieren + ausführen
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) trennen
    await account.disconnect()

asyncio.run(main())
```

Am schnellsten probieren Sie jeden davon über das Menü aus:

```bash
cd examples
python main.py              # interaktives Menü
python main.py trailing     # oder direkt ausführen: trailing / scaler / grid / risk / rebalancer
```

## Gemeinsames Verhalten

- **Demo-sicher:** Jede Demo öffnet ihre eigenen kleinen Testpositionen und schließt beim Beenden **nur diese**.
- **Pips vs. Points:** Die Pip-Größe wird pro Symbol abgeleitet (bei Symbolen mit 3/5 Nachkommastellen ist 1 Pip = 10 Points).
- **Dry Run:** Die meisten Orchestratoren akzeptieren `dry_run=True`, um beabsichtigte Trades zu protokollieren, ohne das Konto anzutasten.
- **Sauberer Stopp:** `Ctrl+C` bricht den Stream ab und räumt Pending-Orders/Positionen auf.

---

## Verwandte Dokumentation

- [MT5Account — Hauptübersicht](../MT5Account/MT5Account.Master.Overview.md) — Low-Level-gRPC-API.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — typisierte Wrapper-Methoden.
- [MT5Sugar — Hauptübersicht](../MT5Sugar/MT5Sugar.Master.Overview.md) — High-Level-Helfer.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — Abonnements und Abbruch.
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — asynchrone Muster.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — schreiben Sie Ihre eigene Strategie.

## Schnellzugriff

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
