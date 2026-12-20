# Strategies — áttekintés

> Egy oldal a gyors tájékozódáshoz: mely orchestrátorok jönnek a PyMT5 SDK-val, hogyan válassz, hogyan futtasd, és link minden stratégia specifikációhoz.

---

!!! warning "Csak oktatási és demonstrációs célra"
    Minden orchestrátor itt egy **demonstrációs példa**, amely a PyMT5 API-t mutatja be, és sablonként szolgál saját stratégiákhoz. **Nem** production-kész kereskedési rendszerek: a piacelemzés egyszerűsített, a kockázatkezelés minimális, a végrehajtási logika alap (nincs slippage-kezelés, nincs kedvezőtlen piaci körülmény detektálás).

    **Csak demo számlán használd.** Élő előtt: értsd meg minden sort, backtesztelj, hosszú ideig forward-tesztelj demón, adj hozzá valódi kockázatkezelést és monitoringot/riasztást. A kereskedés jelentős veszteségkockázattal jár; a döntéseidért te felelsz.

---

## Az orchestrátorok

Mind az öt az [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) mappában van, és az interaktív menüből fut (`examples/main.py`).

| # | Stratégia | Mit csinál | Legjobb | Futtatás |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | A stop-loss-t húzza a nyertes mögött; auto-zárja a beragadt/veszteséges trade-eket. | Profit biztonságos futtatása | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Volumen hozzáadása szinteken — pyramiding vagy averaging — volumenplafon alatt. | Beépülés egy mozgásba | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Pending megbízás rács, amely újratölti a szinteket kitöltés után. | Oldalazó / oszcilláló piacok | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Számla szintű őr; mindent zár, ha limit sérül. | Számla védelme | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Többszimbólumos allokációt tart cél súlyokon. | Többszimbólumos portfóliók | `python main.py rebalancer` |

## Válassz cél szerint

- **Nyertes pozíció védelme** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Nagyobb pozíció lépésről lépésre** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Oldalazó sáv automatikus kereskedése** → [Grid Trader](Orchestrators/GridTrader.md)
- **Számla szintű kockázati limitek** → [Risk Manager](Orchestrators/RiskManager.md)
- **Több szimbólum rögzített súlyokon** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Hogyan illeszkedik az orchestrátor az SDK-ba

Az orchestrátorok a háromrétegű API tetején ülnek — egyszerű Python osztályok, amelyek az `MT5Service`-t és az `MT5Sugar`-t hajtják:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async loop, pozíció P&L stream, döntés, trade
        ▼
MT5Sugar      magas szintű helper-ek  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    típusos facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    alacsony szintű gRPC
```

Minden orchestrátor **async**, a pozíciókat streaming metódussal figyeli (többnyire `stream_position_profits()`), és `Ctrl+C`-re graceful módon leáll cancellation eventtel. A streaming modellhez lásd: [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md).

## Közös futtatási minta

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) kapcsolat
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) orchestrátor konfigurálása + futtatás
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) disconnect
    await account.disconnect()

asyncio.run(main())
```

A leggyorsabb kipróbálás a menü:

```bash
cd examples
python main.py              # interaktív menü
python main.py trailing     # vagy közvetlenül: trailing / scaler / grid / risk / rebalancer
```

## Közös viselkedés

- **Demo-biztonságos:** minden demo saját kis tesztpozíciókat nyit, és kilépéskor **csak azokat** zárja.
- **Pip vs pont:** a pip méret szimbólumonként számolódik (3/5 digit szimbólumokon 1 pip = 10 pont).
- **Dry run:** a legtöbb orchestrátor elfogadja a `dry_run=True`-t — naplózza a tervezett trade-eket anélkül, hogy a számlát érintené.
- **Graceful stop:** `Ctrl+C` megszakítja a streamet, és kitakarítja a pending megbízásokat/pozíciókat.

---

## Kapcsolódó dokumentáció

- [MT5Account — áttekintés](../MT5Account/MT5Account.Master.Overview.md) — alacsony szintű gRPC API.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — típusos wrapper metódusok.
- [MT5Sugar — áttekintés](../MT5Sugar/MT5Sugar.Master.Overview.md) — magas szintű helper-ek.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — feliratkozások és cancellation.
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — async minták.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — írd meg a saját stratégiádat.

## Gyors ugrás

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
