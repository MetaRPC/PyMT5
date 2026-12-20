# Strategier — huvudöversikt

> En sida för att snabbt orientera sig: vilka orkestrerare som ingår i PyMT5-SDK:t, hur du väljer en, hur du kör den och länkar till varje strategispecifikation.

---

!!! warning "Endast för utbildnings- och demonstrationssyfte"
    Varje orkestrerare här är ett **demonstrationsexempel** som visar upp PyMT5-API:et och fungerar som en mall för att bygga dina egna strategier. De är **inte** produktionsfärdiga handelssystem: marknadsanalysen är förenklad, riskkontrollerna är minimala och exekveringslogiken är grundläggande (ingen hantering av slippage, ingen upptäckt av ogynnsamma förhållanden).

    **Använd endast demokonton.** Innan något går live: förstå varje rad, backtesta, forward-testa på demo under lång tid, lägg till verklig riskhantering och lägg till övervakning/varningar. Handel innebär en betydande risk för förlust; du är ansvarig för dina egna beslut.

---

## Orkestrerarna

Alla fem finns i [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) och körs från den interaktiva menyn (`examples/main.py`).

| # | Strategi | Vad den gör | Bäst för | Kör |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Trailar stop-loss bakom en vinnare; stänger automatiskt stillastående/förlorande affärer. | Att låta vinsten löpa säkert | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Lägger till volym på nivåer — pyramidering eller snittning — under ett volymtak. | Att skala in i en rörelse | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Rutnät av pending orders som återfyller nivåer när de exekveras. | Sidledes/oscillerande marknader | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Kontovid väktare; stänger allt när en gräns överskrids. | Att skydda kontot | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Håller allokeringar för flera symboler vid målvikter. | Portföljer med flera symboler | `python main.py rebalancer` |

## Välj en utifrån mål

- **Skydda en öppen vinnare** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Bygg en större position steg för steg** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Handla ett sidledes intervall automatiskt** → [Grid Trader](Orchestrators/GridTrader.md)
- **Tillämpa riskgränser på kontonivå** → [Risk Manager](Orchestrators/RiskManager.md)
- **Håll flera symboler vid fasta vikter** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Hur en orkestrerare passar in i SDK:t

Orkestrerare ligger ovanpå trelagers-API:et — de är vanliga Python-klasser som driver `MT5Service` och `MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async loop, strömmar position-P&L, beslutar, handlar
        ▼
MT5Sugar      hjälpare på hög nivå  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    typad facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    gRPC på låg nivå
```

Varje orkestrerare är **async**, övervakar positioner genom en strömmande metod (oftast `stream_position_profits()`) och stängs ner elegant vid `Ctrl+C` via ett avbrottsevent. Se [gRPC-strömning](../All_Guides/GRPC_STREAM_MANAGEMENT.md) för strömningsmodellen.

## Vanligt körmönster

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) anslut
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) konfigurera + kör en orkestrerare
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) koppla från
    await account.disconnect()

asyncio.run(main())
```

Det snabbaste sättet att prova någon av dem är menyn:

```bash
cd examples
python main.py              # interaktiv meny
python main.py trailing     # eller kör en direkt: trailing / scaler / grid / risk / rebalancer
```

## Gemensamt beteende

- **Demosäkert:** varje demo öppnar sina egna små testpositioner och stänger **endast dessa** vid avslut.
- **Pips vs points:** pip-storleken härleds per symbol (på symboler med 3/5 siffror är 1 pip = 10 points).
- **Dry run:** de flesta orkestrerare accepterar `dry_run=True` för att logga avsedda affärer utan att röra kontot.
- **Elegant stopp:** `Ctrl+C` avbryter strömmen och städar upp pending orders/positioner.

---

## Relaterad dokumentation

- [MT5Account — huvudöversikt](../MT5Account/MT5Account.Master.Overview.md) — gRPC-API på låg nivå.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — typade wrapper-metoder.
- [MT5Sugar — huvudöversikt](../MT5Sugar/MT5Sugar.Master.Overview.md) — hjälpare på hög nivå.
- [gRPC-strömning](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — prenumerationer och avbrott.
- [Synk vs Async](../All_Guides/SYNC_VS_ASYNC.md) — async-mönster.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — skriv din egen strategi.

## Snabbhopp

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
