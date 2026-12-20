# Grid Trading -orkestroija

> Asettaa verkoston odottavia stop-toimeksiantoja kiinteillä hinta-askeleilla nykyhinnan ympärille ja kylvää tason uudelleen aina, kun sen toimeksianto laukeaa ja sulkeutuu — pitäen gridin ehjänä koko ajon ajan.

!!! warning "Vain esittely — ei tuotantovalmis"
    Tämä orkestroija näyttää strategian idean ja sen taustalla olevat API-kutsut. Todellinen käyttöönotto vaatii kunnollisen position koon määrityksen, slippage-hallinnan, lokituksen, valvonnan ja perusteellisen testauksen. Suorita sitä vain **demotilillä**.

→ Lähde: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Mitä se tekee

Rakentaa gridin odottavia toimeksiantoja kiinteällä pip-askeleella keskihinnan ylä- ja alapuolelle, kullakin take-profit asetettuna seuraavalle tasolle. Kun lauenneet toimeksiannot sulkeutuvat TP:ssään, se asettaa uuden toimeksiannon takaisin kyseiselle tasolle, jotta grid jatkaa toimintaansa — ihanteellinen sivuttain liikkuville, oskilloiville markkinoille.

## Miten se toimii

1. Lukee nykyhinnan ja laskee gridin tasot sen (keskikohdan) ympärille.
2. Asettaa odottavat toimeksiannot — `BUY_STOP` yläpuolelle ja `SELL_STOP` alapuolelle hedging-gridiä varten.
3. Pollaa toimeksianto-/positio-ticketit `stream_opened_tickets()`-metodilla.
4. Kun tason toimeksianto laukeaa ja sulkeutuu TP:n kautta, asettaa uuden toimeksiannon takaisin kyseiselle tasolle.
5. Ylläpitää rakennetta `duration_minutes` ajan ja peruuttaa sitten kaikki odottavat toimeksiannot sammutuksen yhteydessä.

### Kaksi tilaa

- **Hedging** (kaksisuuntainen): `BUY_STOP` yläpuolelle + `SELL_STOP` alapuolelle — hyötyy oskillaatioista kumpaan suuntaan tahansa.
- **Directional** (yksisuuntainen): vain `BUY_STOP` tai vain `SELL_STOP` — seuraa selkeää trendiä, vähemmän aktiivinen.

## Parametrit

| Parametri | Tyyppi | Oletus | Merkitys |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Toimeksiantojen asettaminen, ticket-suoratoisto, noteeraukset. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` pisteitä/numeroita varten. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` tai `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Tasojen välinen etäisyys. |
| `levels_above` | `int` | `3` | Tasojen määrä keskikohdan yläpuolella. |
| `levels_below` | `int` | `3` | Tasojen määrä keskikohdan alapuolella. |
| `volume_per_level` | `float` | `0.01` | Kunkin toimeksiannon volyymi. |
| `take_profit_pips` | `float \| None` | `None` | TP-etäisyys (`None` → käytä `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Pollausintervalli (ms). |
| `dry_run` | `bool` | `False` | Simuloi asettamatta todellisia toimeksiantoja. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` käynnistää silmukan.

## Esimerkkigrid

EURUSD, keskikohta 1.2000, askel 20 pips, 3 ylä- / 3 alapuolella (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → KESKUS
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Kun BUY tasolla 1.2020 laukeaa ja sulkeutuu TP:ssään (1.2040), uusi `BUY_STOP` asetetaan takaisin tasolle 1.2020.

## Suorita se

```bash
cd examples
python main.py grid          # tai: gridtrading, tai valikon kohta [13]
```

## Minimaalinen käyttö

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType sijaitsee orkestroijan moduulissa (13_grid_trader.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Käytetyt API-metodit

- **MT5Service:** `stream_opened_tickets()` (ydin, pollaus), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Huomautukset

- Toimii parhaiten **sivuttain liikkuvilla** markkinoilla; voimakas yksisuuntainen trendi laukaisee jatkuvasti stopeja väärällä puolella (käytä silloin `DIRECTIONAL`-tilaa).
- Käyttää `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` -arvoja `OrderSendRequest`-viestin kanssa; odottavat toimeksiannot peruutetaan `close_order()`-metodilla.
- Ticket-seuranta perustuu **pollaukseen** (`stream_opened_tickets()`), ei tapahtumapohjaiseen `stream_trade_updates()`-metodiin.
- Hallittu sammutus peruuttaa jokaisen gridin luoman odottavan toimeksiannon.

## Katso myös

- [Strategiat — yleiskatsaus](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC-suoratoisto](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
