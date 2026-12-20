# TrailingStop-orkestrator

> Automatisert styring av trailing stop-loss med smart autolukking. Åpner testposisjoner, følger dem i sanntid, og flytter stop-loss nærmere prisen for å låse inn gevinst — samtidig som den kutter posisjoner som står stille eller taper.

!!! warning "Bare demonstrasjon — ikke klar for produksjon"
    Denne orkestratoren viser strategiideen og API-kallene bak. En ekte utrulling trenger riktig posisjonsstørrelse, slippage-kontroll, logging, overvåking og omfattende testing. Kjør den bare på en **demokonto**.

→ Kilde: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Hva den gjør

Holder en beskyttende stop-loss som følger bak en lønnsom posisjon, slik at du beholder det meste av gevinsten når prisen snur, i stedet for å gi alt tilbake. Den håndhever også to sikkerhetsutganger: et hardt tapstak, og et tidsavbrudd for «gikk ikke opp i tide».

Den styrer **bare posisjonene den åpnet** (sporet med ticket), så resten av kontoen din forblir urørt.

## Slik virker det

1. Åpner 2 testposisjoner automatisk (BUY + SELL, `0.01` lot hver).
2. Strømmer live P/L for dem via `stream_position_profits()` hvert sekund.
3. **Sjekker for autolukking** (ved hver oppdatering):
   - tapet overstiger `max_loss_pips` → lukk med en gang;
   - gevinsten har ikke nådd `activation_profit_pips` innen `max_wait_minutes` → lukk.
4. **Aktivering av trailing** (gevinst ≥ `activation_profit_pips`):
   - stoppen begynner å følge prisen med `trail_distance_pips` bak den;
   - stoppen flytter seg bare i gunstig retning (den løsner aldri).
5. Skriver ut detaljert status med nedtelling hvert 30. sekund.
6. Kjører i `duration_minutes`, og skriver deretter ut et sammendrag med total P/L.

## Parametere

| Parameter | Type | Standard | Betydning |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Typet fasade for strømming, kurser og `modify_order`. |
| `sugar` | `MT5Sugar` | — | Hjelpere på høyt nivå (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Avstand som holdes mellom pris og stopp når trailing er aktiv. |
| `activation_profit_pips` | `float` | `30.0` | Minste gevinst før trailing slås på. |
| `update_interval_ms` | `int` | `1000` | Hvor ofte posisjonsstrømmen rapporterer (ms). |
| `symbols` | `list \| None` | `None` | Begrens til disse symbolene (`None` = alle). |
| `dry_run` | `bool` | `False` | Logg planlagte handlinger uten å endre ordrer. |
| `max_wait_minutes` | `float` | `2.0` | Autolukk hvis trailing aldri aktiveres innen denne tiden. |
| `max_loss_pips` | `float` | `50.0` | Autolukk når tapet overstiger dette. |
| `managed_tickets` | `list \| None` | `None` | Styr bare disse ticketene (`None` = hver posisjon). |

`await start(duration_minutes=3.0, cancellation_event=None)` kjører løkken.

## Eksempelscenario

BUY EURUSD til 1.2000 — trail 20 pip, aktivering 30 pip, maks tap 50 pip, maks ventetid 2 min.

- **Lønnsom:** pris → 1.2040 (+40p) aktiverer trailing, SL settes til 1.2020. Pris → 1.2060 (+60p), SL → 1.2040. Prisen snur til 1.2038 → SL på 1.2040 utløses = **+40 pip låst**.
- **Ingen aktivering:** prisen svinger ±10p i 2 minutter (når aldri +30p) → autolukk rundt breakeven.
- **Stort tap:** prisen faller til 1.1950 (−50p) → autolukk ved tapstaket.

## Kjør den

```bash
cd examples
python main.py trailing      # eller: trailingstop, eller menypunkt [11]
```

## Minimal bruk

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

## API-metoder som brukes

- **MT5Service:** `stream_position_profits()` (kjerne), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Merknader

- Flytter stoppen **bare** i gunstig retning — den låser gevinst, og utvider aldri risikoen.
- Pip-størrelsen utledes per symbol: på symboler med 3/5 sifre er 1 pip = 10 punkter.
- Strømming (1 s) holder latensen lav; `Ctrl+C` utløser pen avslutning via cancellation event.
- `dry_run=True` logger hver planlagte endring/lukking uten å røre kontoen — bruk det for å følge logikken trygt.

## Se også

- [Strategier — Oversikt](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC-strøm](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
