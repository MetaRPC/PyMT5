# Trailing Stop Orchestrator

> Automatikus trailing stop-loss kezelés intelligens auto-zárással. Tesztpozíciókat nyit, valós időben figyeli őket, és a stop-loss-t közelebb húzza az árhoz a profit rögzítéséhez — miközben zárja a beragadt vagy veszteséges pozíciókat.

!!! warning "Csak demonstráció — nem production kész"
    Ez az orchestrátor a stratégia ötletét és a mögöttes API-hívásokat mutatja. Valódi deploymenthez kell megfelelő pozícióméretezés, slippage-kontroll, naplózás, monitoring és alapos tesztelés. **Csak demo számlán** futtasd.

→ Forrás: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Mit csinál

Védő stop-loss-t tart a nyereséges pozíció mögött, hogy árforduláskor a nyereség nagy részét megtartsd, ne az egészet visszaadd. Két biztonsági kilépést is kikényszerít: kemény veszteségplafon, és „nem jött össze időben” timeout.

**Csak az általa nyitott pozíciókat** kezeli (ticket szerint követve), a számla többi részét nem érinti.

## Hogyan működik

1. Automatikusan 2 tesztpozíciót nyit (BUY + SELL, egyenként `0.01` lot).
2. Élő P&L-t streamel rájuk `stream_position_profits()`-szel másodpercenként.
3. **Auto-zárás ellenőrzések** (minden frissítésnél):
   - veszteség > `max_loss_pips` → azonnali zárás;
   - a profit nem érte el az `activation_profit_pips`-et `max_wait_minutes` alatt → zárás.
4. **Trailing aktiválás** (profit ≥ `activation_profit_pips`):
   - a stop az árat követi `trail_distance_pips` távolságban;
   - a stop csak kedvező irányba mozog (soha nem lazít).
5. Részletes státuszt ír countdown timerrel 30 másodpercenként.
6. `duration_minutes` ideig fut, majd összesítő P&L-t nyomtat.

## Paraméterek

| Paraméter | Típus | Alapérték | Jelentés |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Típusos facade streaminghez, quote-okhoz és `modify_order`-hez. |
| `sugar` | `MT5Sugar` | — | Magas szintű helper-ek (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Távolság ár és stop között, ha a trailing aktív. |
| `activation_profit_pips` | `float` | `30.0` | Minimális profit a trailing bekapcsolásához. |
| `update_interval_ms` | `int` | `1000` | Milyen gyakran jelent a pozíció stream (ms). |
| `symbols` | `list \| None` | `None` | Csak ezekre a szimbólumokra (`None` = mind). |
| `dry_run` | `bool` | `False` | Tervezett műveletek naplózása megbízás módosítása nélkül. |
| `max_wait_minutes` | `float` | `2.0` | Auto-zárás, ha a trailing ennyi idő alatt nem aktiválódik. |
| `max_loss_pips` | `float` | `50.0` | Auto-zárás, ha a veszteség ezt meghaladja. |
| `managed_tickets` | `list \| None` | `None` | Csak ezeket a ticketeket kezeld (`None` = minden pozíció). |

`await start(duration_minutes=3.0, cancellation_event=None)` futtatja a loopot.

## Példa forgatókönyv

BUY EURUSD 1.2000-nál — trail 20 pip, aktiválás 30 pip, max veszteség 50 pip, max várakozás 2 perc.

- **Nyereséges:** ár → 1.2040 (+40p) aktiválja a trailinget, SL 1.2020. Ár → 1.2060 (+60p), SL → 1.2040. Ár vissza 1.2038 → SL 1.2040 trigger = **+40 pip rögzítve**.
- **Nincs aktiválás:** ár ±10p oszcillál 2 percig (soha nem éri el +30p) → auto-zárás break-even körül.
- **Nagy veszteség:** ár 1.1950-re esik (−50p) → auto-zárás a veszteségplafonnál.

## Futtatás

```bash
cd examples
python main.py trailing      # vagy: trailingstop, vagy menüpont [11]
```

## Minimális használat

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Használt API-metódusok

- **MT5Service:** `stream_position_profits()` (mag), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Megjegyzések

- A stopot **csak** kedvező irányba mozgatja — profitot rögzít, kockázatot nem növel.
- A pip méret szimbólumonként számolódik: 3/5 digit szimbólumokon 1 pip = 10 pont.
- A streaming (1 s) alacsony késleltetést tart; `Ctrl+C` graceful leállítást indít cancellation eventtel.
- `dry_run=True` minden tervezett modify/close-t naplóz a számla érintése nélkül — így biztonságosan nézheted a logikát.

## Lásd még

- [Strategies — áttekintés](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
