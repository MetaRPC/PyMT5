# Strategier — Oversikt

> Én side for å komme raskt i gang: hvilke orkestratorer som følger med PyMT5 SDK, hvordan du velger én, hvordan du kjører den, og lenker til hver strategispesifikasjon.

---

!!! warning "Bare til opplæring og demonstrasjon"
    Hver orkestrator her er et **demonstrasjonseksempel** som viser PyMT5-API-et og fungerer som mal når du bygger egne strategier. De er **ikke** handelssystemer klare for produksjon: markedsanalysen er forenklet, risikokontrollen er minimal, og utførelseslogikken er grunnleggende (ingen håndtering av slippage, ingen gjenkjenning av ugunstige forhold).

    **Bruk bare demokontoer.** Før noe som helst live: forstå hver linje, kjør backtest, forward-test på demo over lang tid, legg til ekte risikostyring, og legg til overvåking/varsling. Handel innebærer betydelig tapsrisiko; du er ansvarlig for egne beslutninger.

---

## Orkestratorene

Alle fem ligger i [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) og kjøres fra den interaktive menyen (`examples/main.py`).

| # | Strategi | Hva den gjør | Best egnet for | Kjør |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Flytter stop-loss bak en vinner; lukker automatisk handler som står stille eller taper. | La gevinsten løpe trygt | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Legger til volum på nivåer — pyramiding eller averaging — under et volumtak. | Skalere inn i en bevegelse | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Grid av ventende ordrer som sår nivåene på nytt når de fylles. | Sideveis / oscillerende markeder | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Vokter hele kontoen; lukker alt når en grense brytes. | Beskytte kontoen | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Holder allokeringer på flere symboler ved målvektene. | Porteføljer med flere symboler | `python main.py rebalancer` |

## Velg én etter mål

- **Beskytt en åpen vinner** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Bygg en større posisjon steg for steg** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Handle et sidelengs intervall automatisk** → [Grid Trader](Orchestrators/GridTrader.md)
- **Håndhev risikogrenser på kontonivå** → [Risk Manager](Orchestrators/RiskManager.md)
- **Hold flere symboler med faste vekter** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Hvordan en orkestrator passer inn i SDK-et

Orkestratorene sitter oppå API-et med tre lag — de er vanlige Python-klasser som styrer `MT5Service` og `MT5Sugar`:

```
ORKESTRATORER  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async-løkke, strømmer posisjons-P/L, tar beslutning, handler
        ▼
MT5Sugar      hjelpere på høyt nivå  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    typet fasade           (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    lavnivå gRPC
```

Hver orkestrator er **async**, overvåker posisjoner gjennom en strømmemetode (som oftest `stream_position_profits()`), og avslutter pent ved `Ctrl+C` via en cancellation event. Se [gRPC-strøm](../All_Guides/GRPC_STREAM_MANAGEMENT.md) for strømmemodellen.

## Vanlig kjøremønster

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) koble til
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) konfigurer + kjør en orkestrator
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) koble fra
    await account.disconnect()

asyncio.run(main())
```

Den raskeste måten å prøve hvilken som helst av dem på, er menyen:

```bash
cd examples
python main.py              # interaktiv meny
python main.py trailing     # eller kjør én direkte: trailing / scaler / grid / risk / rebalancer
```

## Felles oppførsel

- **Trygg på demo:** hver demo åpner sine egne små testposisjoner og lukker **bare dem** ved avslutning.
- **Pip mot punkter:** pip-størrelsen utledes per symbol (på symboler med 3/5 sifre er 1 pip = 10 punkter).
- **Tørrkjøring:** de fleste orkestratorer tar `dry_run=True` for å logge planlagte handler uten å røre kontoen.
- **Pen stopp:** `Ctrl+C` avbryter strømmen og rydder ventende ordrer/posisjoner.

---

## Relatert dokumentasjon

- [MT5Account — Oversikt](../MT5Account/MT5Account.Master.Overview.md) — lavnivå gRPC-API.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — typede wrapper-metoder.
- [MT5Sugar — Oversikt](../MT5Sugar/MT5Sugar.Master.Overview.md) — hjelpere på høyt nivå.
- [gRPC-strøm](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — abonnement og avbrudd.
- [Async i PyMT5](../All_Guides/SYNC_VS_ASYNC.md) — async-mønstre.
- [UserCode-sandkasse](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — skriv din egen strategi.

## Hopp direkte

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
