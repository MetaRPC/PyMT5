# Strategies — hovedoversigt

> Én side til hurtig orientering: hvilke orchestrators følger med PyMT5 SDK'et, hvordan du vælger en, hvordan du kører den, og links til hver enkelt strategispecifikation.

---

!!! warning "Kun til undervisnings- og demonstrationsformål"
    Hver orchestrator her er et **demonstrationseksempel**, der fremviser PyMT5-API'et og fungerer som skabelon til at bygge dine egne strategier. De er **ikke** produktionsklare handelssystemer: markedsanalysen er forenklet, risikokontrollen er minimal, og udførelseslogikken er basal (ingen håndtering af slippage, ingen registrering af ugunstige forhold).

    **Brug kun demokonti.** Før noget som helst går live: forstå hver eneste linje, backtest, forward-test på demo i lang tid, tilføj ægte risikostyring og tilføj overvågning/alarmering. Handel indebærer betydelig risiko for tab; du er selv ansvarlig for dine egne beslutninger.

---

## Orchestrators

Alle fem findes i [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) og køres fra den interaktive menu (`examples/main.py`).

| # | Strategi | Hvad den gør | Bedst til | Kør |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Trækker stop-loss efter en vinder; lukker automatisk handler, der går i stå eller taber. | At lade fortjeneste løbe sikkert | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Tilføjer volumen på niveauer — pyramiding eller averaging — under et volumenloft. | At skalere ind i en bevægelse | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Grid af afventende ordrer, der genudlægger niveauer, efterhånden som de udfyldes. | Markeder i interval / med udsving | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Kontovogter på tværs af hele kontoen; lukker alt, når en grænse overskrides. | At beskytte kontoen | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Holder allokeringer på tværs af flere symboler på målvægtene. | Porteføljer med flere symboler | `python main.py rebalancer` |

## Vælg en efter mål

- **Beskyt en åben vinder** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Opbyg en større position trin for trin** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Handl et sidelæns interval automatisk** → [Grid Trader](Orchestrators/GridTrader.md)
- **Håndhæv risikogrænser på kontoniveau** → [Risk Manager](Orchestrators/RiskManager.md)
- **Hold flere symboler på faste vægte** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Hvordan en orchestrator passer ind i SDK'et

Orchestrators ligger oven på tre-lags-API'et — de er almindelige Python-klasser, der driver `MT5Service` og `MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async-loop, streamer positions P&L, beslutter, handler
        ▼
MT5Sugar      hjælpemetoder på højt niveau  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    typet facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    gRPC på lavt niveau
```

Hver orchestrator er **async**, overvåger positioner via en streaming-metode (mest `stream_position_profits()`) og lukker pænt ned ved `Ctrl+C` via en annulleringsevent. Se [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) for streaming-modellen.

## Fælles kørselsmønster

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) opret forbindelse
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) konfigurer + kør en orchestrator
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) afbryd forbindelsen
    await account.disconnect()

asyncio.run(main())
```

Den hurtigste måde at prøve en af dem på er menuen:

```bash
cd examples
python main.py              # interaktiv menu
python main.py trailing     # eller kør en direkte: trailing / scaler / grid / risk / rebalancer
```

## Fælles adfærd

- **Demo-sikker:** hver demo åbner sine egne små testpositioner og lukker **kun dem** ved afslutning.
- **Pips vs. points:** pip-størrelsen udledes pr. symbol (på 3/5-cifrede symboler er 1 pip = 10 points).
- **Dry run:** de fleste orchestrators accepterer `dry_run=True` for at logge tilsigtede handler uden at røre kontoen.
- **Pæn standsning:** `Ctrl+C` annullerer streamen og rydder op i afventende ordrer/positioner.

---

## Relateret dokumentation

- [MT5Account — hovedoversigt](../MT5Account/MT5Account.Master.Overview.md) — gRPC-API på lavt niveau.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — typede wrapper-metoder.
- [MT5Sugar — hovedoversigt](../MT5Sugar/MT5Sugar.Master.Overview.md) — hjælpemetoder på højt niveau.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — abonnementer og annullering.
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — async-mønstre.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — skriv din egen strategi.

## Hurtig navigation

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
