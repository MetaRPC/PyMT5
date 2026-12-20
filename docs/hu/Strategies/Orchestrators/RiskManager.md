# Risk Manager Orchestrator

> Valós idejű számlaőr: figyeli a számla egészségét, és **mindent zár**, amint bármely kockázati limit sérül — drawdown, napi veszteség, margin szint vagy pozíciószám.

!!! warning "Csak demonstráció — nem production kész"
    Ez az orchestrátor a stratégia ötletét és a mögöttes API-hívásokat mutatja. Valódi deploymenthez átfogó kockázatkezelés, hibakezelés, naplózás, monitoring és alapos tesztelés kell. **Csak demo számlán** futtasd.

→ Forrás: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Mit csinál

Elmenti a kezdő egyenleget, majd valós időben figyeli az **összes** nyitott pozíciót. Ha bármely konfigurált küszöb átlépődik, egyszerre zár minden pozíciót, hogy megvédje a számlát elszabaduló drawdowntól, margin calltól és túlzott tőkeáttételtől. A többi orchestrátorral ellentétben számla szintű nézetet vesz, nem egyetlen stratégiát kezel.

## Hogyan működik

1. 2 tesztpozíciót nyit (BUY + SELL, `0.01` lot) a demóhoz.
2. Rögzíti a kezdeti számlaegyenleget.
3. P&L-t streamel minden pozícióra `stream_position_profits()`-szel.
4. Kb. 10 másodpercenként kiírja: jelenlegi drawdown, napi P&L %, margin szint, nyitott pozíciók száma, összes P&L.
5. **Automatikus védelem** — minden pozíciót zár, ha bármely limit sérül:
   - drawdown > `max_drawdown_percent`;
   - napi veszteség > `max_daily_loss_percent`;
   - margin szint < `min_margin_level`;
   - nyitott pozíciók > `max_positions`.
6. Minden sértést és zárást naplóz, majd végső kockázati jelentést ír. Kilépéskor a tesztpozíciók kitakarítódnak.

## Paraméterek

A konstruktor `service`-t és opcionális `RiskLimits`-et vár:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

`RiskLimits` mezők:

| Mező | Típus | Alapérték | Jelentés |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Zárj mindent, ha az equity ennyire esik a kezdő egyenlegtől. |
| `max_daily_loss_percent` | `float` | `5.0` | Zárj mindent, ha a mai veszteség ezt meghaladja. |
| `min_margin_level` | `float` | `150.0` | Zárj mindent, ha a margin szint ez alá esik (%). |
| `max_positions` | `int` | `10` | Zárj mindent, ha a nyitott pozíciók száma ezt meghaladja. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Fenntartva jövőbeli trade-enkénti méretezéshez. |

`await start(duration_minutes=3.0)` futtatja a monitort. (A menü a modul `run_risk_manager_example()` wrapperét hívja.)

## Példa forgatókönyvek

- **Drawdown:** start $10,000, plafon 10%. Equity → $8,900 (−11%) → mind a 3 pozíció zárása.
- **Napi veszteség:** plafon 5% ($500). Ma −$550 (−5.5%) → mindent zár.
- **Margin call megelőzés:** margin szint 140% < 150% → zárás a margin felszabadításához.
- **Pozíciólimit:** 12 nyitott > 10 → mindent zár.

## Futtatás

```bash
cd examples
python main.py risk          # vagy: riskmanager, vagy menüpont [14]
```

## Minimális használat

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits az orchestrátor modulban van (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # több tér
        max_daily_loss_percent=3.0,  # szigorúbb napi plafon
        min_margin_level=200.0,      # magasabb margin puffer
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Használt API-metódusok

- **MT5Service:** `stream_position_profits()` (mag), `get_opened_orders()`, `get_account_summary()`, `close_order()` (tömeges zárás sértéskor, `OrderCloseRequest`-tel).
- **MT5Sugar:** `buy_market()` / `sell_market()` — csak a demo helper használja a tesztpozíciók nyitásához (maga az orchestrátor csak `service`-t kap).

## Megjegyzések

- Ez számla szintű védelem — **minden** nyitott pozícióra hat, nem csak az általa nyitottakra (kivéve a demo saját teszttrade-jeinek kitakarítását).
- A küszöbök minden stream frissítésnél ellenőrződnek, így a sértés közel azonnali zárást indít.
- Párosítsd bármely más orchestrátorral saját runnerben biztonsági hálóként.

## Lásd még

- [Strategies — áttekintés](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
