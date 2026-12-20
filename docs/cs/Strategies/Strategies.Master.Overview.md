# Strategie — Master Overview

> Jedna stránka pro rychlou orientaci: které orchestrátory se dodávají s PyMT5 SDK, jak si vybrat, jak jej spustit a odkazy na specifikaci každé strategie.

---

!!! warning "Pouze pro vzdělávací a demonstrační účely"
    Každý orchestrátor zde je **demonstrační příklad**, který předvádí PyMT5 API a slouží jako šablona pro stavbu vlastních strategií. **Nejde** o obchodní systémy připravené pro produkční nasazení: analýza trhu je zjednodušená, řízení rizik je minimální a prováděcí logika je základní (žádné ošetření skluzu, žádná detekce nepříznivých podmínek).

    **Používejte pouze demo účty.** Než cokoli nasadíte naživo: pochopte každý řádek, proveďte backtest, dlouho forward-testujte na demu, přidejte skutečné řízení rizik a přidejte monitorování/upozorňování. Obchodování nese značné riziko ztráty; za svá vlastní rozhodnutí jste odpovědní vy.

---

## Orchestrátory

Všech pět žije v [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) a spouští se z interaktivní nabídky (`examples/main.py`).

| # | Strategie | Co dělá | Nejvhodnější pro | Spuštění |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Posouvá stop-loss za ziskovou pozicí; automaticky zavírá uvízlé/ztrátové obchody. | Bezpečné nechání zisku běžet | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Přidává objem na hladinách — pyramidování nebo průměrování — pod stropem objemu. | Škálování do pohybu | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Grid čekajících pokynů, který znovu nasazuje hladiny, jakmile se zaplní. | Rozsahové / oscilující trhy | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Strážce celého účtu; při překročení limitu vše zavře. | Ochrana účtu | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Udržuje alokace více symbolů na cílových vahách. | Portfolia s více symboly | `python main.py rebalancer` |

## Vyberte podle cíle

- **Ochránit otevřenou ziskovou pozici** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Vybudovat větší pozici krok za krokem** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Automaticky obchodovat boční rozsah** → [Grid Trader](Orchestrators/GridTrader.md)
- **Vynutit rizikové limity na úrovni účtu** → [Risk Manager](Orchestrators/RiskManager.md)
- **Držet několik symbolů s pevnými vahami** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Jak orchestrátor zapadá do SDK

Orchestrátory sedí na vrcholu třívrstvého API — jsou to prosté třídy v Pythonu, které řídí `MT5Service` a `MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async smyčka, streamuje P&L pozic, rozhoduje, obchoduje
        ▼
MT5Sugar      vysokoúrovňové pomocné metody  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    typovaná facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    nízkoúrovňové gRPC
```

Každý orchestrátor je **async**, monitoruje pozice přes streamovací metodu (většinou `stream_position_profits()`) a při `Ctrl+C` se díky události zrušení elegantně ukončí. Podívejte se na [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) pro streamovací model.

## Běžný vzor spuštění

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) připojení
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) konfigurace + spuštění orchestrátoru
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) odpojení
    await account.disconnect()

asyncio.run(main())
```

Nejrychlejší způsob, jak kterýkoli z nich vyzkoušet, je nabídka:

```bash
cd examples
python main.py              # interaktivní nabídka
python main.py trailing     # nebo spusťte jeden přímo: trailing / scaler / grid / risk / rebalancer
```

## Sdílené chování

- **Bezpečné na demu:** každé demo otevře své vlastní malé testovací pozice a při ukončení zavře **pouze je**.
- **Pipy vs. body:** velikost pipu se odvozuje pro každý symbol (u 3/5místných symbolů 1 pip = 10 bodů).
- **Dry run:** většina orchestrátorů přijímá `dry_run=True`, aby zalogovala zamýšlené obchody bez zásahu do účtu.
- **Elegantní zastavení:** `Ctrl+C` zruší stream a uklidí čekající pokyny/pozice.

---

## Související dokumentace

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — nízkoúrovňové gRPC API.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — typované metody wrapperu.
- [MT5Sugar — Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) — vysokoúrovňové pomocné metody.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — odběry a zrušení.
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — async vzory.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — napište si vlastní strategii.

## Rychlý skok

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
