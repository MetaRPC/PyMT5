# Position Scaler -orkestroija

> Lisää volyymia olemassa olevaan positioon ennalta määritetyillä hintatasoilla — joko **pyramidoimalla** voittajaan tai **keskiarvoistamalla** häviäjään — samalla kovaa kokonaisvolyymin ylärajaa noudattaen.

!!! warning "Vain esittely — ei tuotantovalmis"
    Tämä orkestroija näyttää strategian idean ja sen taustalla olevat API-kutsut. Todellinen käyttöönotto vaatii kunnollisen position koon määrityksen, slippage-hallinnan, lokituksen, valvonnan ja perusteellisen testauksen. Suorita sitä vain **demotilillä**.

→ Lähde: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Mitä se tekee

Skaalaa yhtä peruspositiota vaiheittain. Aina kun hinta saavuttaa seuraavan määritetyn tason, se lisää siivun volyymia ja merkitsee tason lauenneeksi (joten se ei koskaan tuplaa samaa tasoa). Kokonaisaltistus rajoitetaan aina arvoon `max_total_volume`.

## Miten se toimii

1. Valitsee perusposition (avaa testipositioita, jos sellaista ei anneta) ja suoratoistaa sen P&L:n `stream_position_profits()`-metodilla.
2. Mittaa jokaisella päivityksellä voiton/tappion pipeinä määritettyyn `scale_levels_pips`-arvoon verrattuna.
3. Kun taso saavutetaan, lisää `scale_volume_percent` perusvolyymistä — niin kauan kuin uusi kokonaismäärä pysyy alle `max_total_volume`-arvon ja marginaali sallii.
4. Kukin taso laukeaa **kerran**. Reaaliaikainen edistymispalkki ja ajoittainen tila näyttävät kokonaisvolyymin ja skaalausten määrän.

### Kaksi tilaa

- **Pyramiding** (trendiä seuraava): lisää **voitollisiin** positioihin tasoilla `+30/+60/+90` pips. Pienempi riski, vaatii aidon trendin.
- **Averaging** (keskiarvoon palautuva): lisää **tappiollisiin** positioihin tasoilla `−30/−60/−90` pips. Suurempi riski — käytä tiukkoja rajoja.

## Parametrit

| Parametri | Tyyppi | Oletus | Merkitys |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Suoratoisto, noteeraukset, tilin yhteenveto. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, marginaali- ja symboliapufunktiot, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` tai `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Pip-tasot, joilla volyymia lisätään. |
| `scale_volume_percent` | `float` | `50.0` | Perusvolyymistä kullakin tasolla lisättävä prosenttiosuus. |
| `max_total_volume` | `float` | `0.50` | Kova yläraja yhdistetylle volyymille (lottia). |
| `update_interval_ms` | `int` | `1000` | Positiosuoratoiston intervalli (ms). |
| `dry_run` | `bool` | `False` | Simuloi lisäykset suorittamatta niitä. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` käynnistää silmukan. Jos `base_ticket` jätetään pois, demo avaa omat testipositionsa.

## Esimerkkiskenaario (pyramiding)

BUY EURUSD hintaan 1.2000, perusvolyymi `0.10`, tasot `+30/+60/+90`, lisää 50 % (`0.05`) per taso, yläraja `0.30`:

- hinta → 1.2030 (+30p) → lisää 0.05 → yhteensä 0.15
- hinta → 1.2060 (+60p) → lisää 0.05 → yhteensä 0.20
- hinta → 1.2090 (+90p) → lisää 0.05 → yhteensä 0.25

## Suorita se

```bash
cd examples
python main.py scaler        # tai: positionscaler, tai valikon kohta [12]
```

## Minimaalinen käyttö

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType sijaitsee orkestroijan moduulissa (12_position_scaler.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Käytetyt API-metodit

- **MT5Service:** `stream_position_profits()` (ydin), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Huomautukset

- Noudattaa aina `max_total_volume`-arvoa ja tarkistaa vapaan marginaalin ennen lisäystä.
- **Averaging** lisää häviäjiin — se on suuririskisempi tila; pidä `max_total_volume` tiukkana.
- Demo avaa 2 pientä testipositiota, käyttää ensimmäistä perustana ja toista varalla, ja sulkee poistuttaessa **vain** omat testipositionsa.

## Katso myös

- [Strategiat — yleiskatsaus](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
