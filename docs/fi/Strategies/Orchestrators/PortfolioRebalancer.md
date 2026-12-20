# Portfolio Rebalancer -orkestroija

> Pitää usean symbolin salkun tavoitepainoissaan. Se mitoittaa positiot tilin equityn perusteella, seuraa kunkin symbolin osuutta ja käy kauppaa vetääkseen allokaatiot takaisin aina, kun ne ajautuvat yli kynnysarvon.

!!! warning "Vain esittely — ei tuotantovalmis"
    Tämä orkestroija näyttää strategian idean ja sen taustalla olevat API-kutsut. Todellinen käyttöönotto vaatii kunnollisen position koon määrityksen, slippage-hallinnan, lokituksen, valvonnan ja perusteellisen testauksen. Suorita sitä vain **demotilillä**.

→ Lähde: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Mitä se tekee

Ylläpitää tavoiteallokaatiota useiden symbolien kesken (esim. EURUSD 40% / GBPUSD 30% / USDJPY 30%). Se laskee kullekin tavoitteelle oikean volyymin nykyisestä equitystä, avaa positiot ja seuraa sitten kunkin symbolin osuutta equitystä. Kun symboli ajautuu yli `rebalance_threshold`-arvon, se käy kauppaa palauttaakseen tavoitteet.

## Miten se toimii

1. Lukee tilin equityn ja laskee symbolikohtaiset volyymit tavoiteprosenteista.
   *(esim. equity $9,600 → EURUSD 40% ≈ 0.64 lottia, GBPUSD 30% ≈ 0.48 lottia)*
2. Avaa salkun positiot (yksi per tavoite).
3. Suoratoistaa P&L:n `stream_position_profits()`-metodilla ja laskee uudelleen kunkin symbolin nykyisen osuuden.
4. Kun jonkin symbolin poikkeama ylittää `rebalance_threshold`-arvon, laukaisee uudelleentasapainotuksen — vähennä ylipainotettuja symboleita, lisää alipainotettuihin.
5. Suorittaa `duration_minutes` ajan ja sulkee sitten kaikki salkun positiot poistuttaessa.

## Parametrit

| Parametri | Tyyppi | Oletus | Merkitys |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Suoratoisto ja noteeraukset. |
| `sugar` | `MT5Sugar` | — | Tilin tiedot, positiot, symbolin tiedot, avaaminen/sulkeminen. |
| `targets` | `list[PortfolioTarget]` | — | Tavoiteallokaatio (katso alla). |
| `rebalance_threshold` | `float` | `5.0` | Vähimmäispoikkeama-%, joka laukaisee uudelleentasapainotuksen. |
| `check_interval_ms` | `int` | `5000` | Kuinka usein allokaatio tarkistetaan uudelleen (ms). |
| `dry_run` | `bool` | `False` | Kirjaa uudelleentasapainotukset suorittamatta. |

`PortfolioTarget`-kentät: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` tai `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` käynnistää silmukan.

## Esimerkkiskenaario

Tavoite EURUSD 40% / GBPUSD 30% / USDJPY 30%. Hintaliikkeiden jälkeen: EURUSD ajautuu 50%:iin (+10%), GBPUSD ja USDJPY kumpikin 25%:iin (−5%). Uudelleentasapainotus → vähennä EURUSD, lisää GBPUSD ja USDJPY → takaisin 40/30/30.

## Suorita se

```bash
cd examples
python main.py rebalancer    # tai: portfolio, tai valikon kohta [15]
```

## Minimaalinen käyttö

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget sijaitsee orkestroijan moduulissa (15_portfolio_rebalancer.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Käytetyt API-metodit

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (positioiden sulkeminen `OrderCloseRequest`-viestin kautta).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Huomautukset

- Volyymit lasketaan equitystä ja tavoiteprosenteista, joten demopositiot voivat olla melko suuria (usein 0.5–1.0 lottia kumpikin); käytössä on 5.0 lotin turvaraja.
- Demo on **DEMO-yhteensopiva**: se käyttää yksinkertaista marginaaliarviota (≈ $6,000 per lotti) ja ohittaa `order_check()` / `order_calc_margin()`.
- Kaikki salkun positiot suljetaan automaattisesti, kun ajo päättyy.

## Katso myös

- [Strategiat — yleiskatsaus](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
