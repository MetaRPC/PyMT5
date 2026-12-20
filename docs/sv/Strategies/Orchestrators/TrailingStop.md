# Trailing Stop Orchestrator

> Automatiserad hantering av trailande stop-loss med intelligent auto-stängning. Öppnar testpositioner, bevakar dem i realtid och flyttar stop-loss närmare priset för att låsa in vinst — samtidigt som den skär bort positioner som står stilla eller förlorar.

!!! warning "Endast demonstration — inte produktionsfärdig"
    Denna orkestrerare visar strategiidén och API-anropen bakom den. En verklig driftsättning behöver korrekt positionsstorlek, slippage-kontroll, loggning, övervakning och omfattande testning. Kör den endast på ett **demokonto**.

→ Källa: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Vad den gör

Håller en skyddande stop-loss trailande bakom en lönsam position så att du, när priset vänder, behåller det mesta av vinsten i stället för att ge tillbaka allt. Den tillämpar också två säkerhetsutgångar: ett hårt förlusttak och en "fungerade inte i tid"-timeout.

Den hanterar **endast de positioner den själv öppnade** (spårade via ticket), så den lämnar resten av ditt konto orört.

## Hur den fungerar

1. Öppnar 2 testpositioner automatiskt (BUY + SELL, `0.01` lots vardera).
2. Strömmar live-P&L för dem via `stream_position_profits()` varje sekund.
3. **Auto-stängningskontroller** (vid varje uppdatering):
   - förlusten överstiger `max_loss_pips` → stäng omedelbart;
   - vinsten har inte nått `activation_profit_pips` inom `max_wait_minutes` → stäng.
4. **Trailing-aktivering** (vinst ≥ `activation_profit_pips`):
   - stoppen börjar följa priset på `trail_distance_pips` bakom det;
   - stoppen flyttas bara i den gynnsamma riktningen (den lossnar aldrig).
5. Skriver ut en detaljerad status med nedräkningstimrar var 30:e sekund.
6. Körs i `duration_minutes` och skriver sedan ut en sammanfattning med total P&L.

## Parametrar

| Parameter | Typ | Standard | Betydelse |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Typad facade som används för strömning, noteringar och `modify_order`. |
| `sugar` | `MT5Sugar` | — | Hjälpare på hög nivå (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Avstånd som hålls mellan priset och stoppen när trailing är aktiv. |
| `activation_profit_pips` | `float` | `30.0` | Minsta vinst innan trailing slås på. |
| `update_interval_ms` | `int` | `1000` | Hur ofta positionsströmmen rapporterar (ms). |
| `symbols` | `list \| None` | `None` | Begränsa till dessa symboler (`None` = alla). |
| `dry_run` | `bool` | `False` | Logga avsedda åtgärder utan att ändra order. |
| `max_wait_minutes` | `float` | `2.0` | Stäng automatiskt om trailing aldrig aktiveras inom denna tid. |
| `max_loss_pips` | `float` | `50.0` | Stäng automatiskt när förlusten överstiger detta. |
| `managed_tickets` | `list \| None` | `None` | Hantera endast dessa tickets (`None` = varje position). |

`await start(duration_minutes=3.0, cancellation_event=None)` kör loopen.

## Exempelscenario

BUY EURUSD vid 1.2000 — trail 20 pips, aktivering 30 pips, max förlust 50 pips, max väntan 2 min.

- **Lönsam:** pris → 1.2040 (+40p) aktiverar trailing, SL sätts till 1.2020. Pris → 1.2060 (+60p), SL → 1.2040. Pris vänder till 1.2038 → SL vid 1.2040 utlöses = **+40 pips inlåsta**.
- **Ingen aktivering:** priset oscillerar ±10p i 2 minuter (når aldrig +30p) → auto-stängning runt break-even.
- **Stor förlust:** priset faller till 1.1950 (−50p) → auto-stängning vid förlusttaket.

## Kör den

```bash
cd examples
python main.py trailing      # eller: trailingstop, eller menyval [11]
```

## Minimal användning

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

## API-metoder som används

- **MT5Service:** `stream_position_profits()` (kärna), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Noteringar

- Flyttar stoppen **endast** i den gynnsamma riktningen — den låser vinst, vidgar aldrig risken.
- Pip-storleken härleds per symbol: på symboler med 3/5 siffror är 1 pip = 10 points.
- Strömning (1 s) håller latensen låg; `Ctrl+C` utlöser en elegant avstängning via avbrottseventet.
- `dry_run=True` loggar varje avsedd modify/close utan att röra kontot — använd det för att se logiken säkert.

## Se även

- [Strategier — huvudöversikt](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC-strömning](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
