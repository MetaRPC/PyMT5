# Async PyMT5:ssä (ja miten teet siitä synkronisen itse)

> **PyMT5 on pelkästään asynkroninen.** Jokainen `MT5Account`-, `MT5Service`- ja `MT5Sugar`-metodi on korutiini, jota `await`-komennolla odotat — synkronisia variantteja ei ole. Tämä sivu selittää *miksi* ja näyttää, miten voit itse kääriä asynkronisen API:n synkroniseen rajapintaan, jos projektisi tarvitsee sellaisen.

---

## Miksi async?

SDK keskustelee terminaalin kanssa **gRPC:n** kautta, ja työkuorma on lähes kokonaan verkon odottamista. `asyncio` sopii tähän muotoon:

- **Streaming on jatkuvaa.** Tickit, kauppatapahtumat ja positioiden voittopäivitykset saapuvat loputtomana streaminä. Asynkroninen generaattori (`async for`) antaa yhden säikeen käsitellä tätä streamiä ja pysyä responsiivisena tapahtumien välillä — estävä kutsu jokaista päivitystä kohden jäädyttäisi ohjelman.
- **Monet kutsut menevät päällekkäin.** Noteeraukset, toimeksiannot ja tililukemiset useiden symbolien yli voidaan tehdä samanaikaisesti `asyncio.gather`-funktiolla yksi kerrallaan -tyylin sijaan, jolloin niiden edestakaiset kierrokset menevät päällekkäin.
- **Ei säiettä per yhteys.** Yksi tapahtumasilmukka multipleksoi tuhansia käynnissä olevia kutsuja ilman säiepoolia, mikä on juuri sitä mitä haluat botille tai palvelulle.
- **Se vastaa siirtokerrosta.** SDK on rakennettu `grpc.aio`:n (asynkroninen gRPC) päälle, joten suoritusmalli on yksi ja yhtenäinen ylhäältä alas.

Siksi SDK sitoutuu yhteen malliin — asynkroniseen — kahden rinnakkaisen API:n toimittamisen sijaan.

```python
summary = await service.get_account_summary()   # ✅ awaittaa sitä
summary = service.get_account_summary()          # ❌ tämä on korutiiniobjekti, ei dataa
```

### Asyncin ajaminen tavallisesta skriptistä

Et tarvitse frameworkia — kääri aloituskorutiinisi `asyncio.run(...)`-kutsuun:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Saldo: {summary.balance}, Equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

Jupyterissä silmukka on jo käynnissä, joten voit `await`-odottaa suoraan solussa.

---

## Synkronisen wrapperin rakentaminen itse

Joskus sinun *täytyy* kutsua synkronisesta koodista — vanha koodikanta, synkroninen web-framework, yksinkertainen REPL-skripti tai kirjasto, jonka on tarjottava estävä API. Voit kääriä PyMT5:n itse; SDK ei estä sinua.

### ⚠️ Miksei pelkkä `asyncio.run()` per kutsu

`asyncio.run()` luo joka kerta **uuden tapahtumasilmukan** ja sulkee sen jälkeenpäin. SDK:n gRPC-kanava on sidottu siihen silmukkaan, jolla se luotiin, joten et **voi** yhdistää yhdellä `asyncio.run()`-kutsulla ja sitten käyttää tuota `account`-oliota uudelleen myöhemmässä `asyncio.run()`-kutsussa — toinen kutsu ajetaan eri silmukalla ja kanava rikkoutuu.

`asyncio.run()` sopii siksi vain **yhteen itsenäiseen** korutiiniin, joka yhdistää, tekee työnsä ja katkaisee yhteyden kaikki yhdellä kertaa:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())   # yhdistä + lue + katkaise yhteys, yhdellä kertaa

balance = get_balance_once()
```

### ✅ Uudelleenkäytettävä malli: pysyvä silmukka taustasäikeessä

Yhdistä kerran ja tee sitten **monia** synkronisia kutsuja ajamalla yhtä tapahtumasilmukkaa daemon-säikeessä ja lähettämällä sille korutiineja `run_coroutine_threadsafe`-funktiolla. Kaikki — mukaan lukien yhdistäminen — ajetaan tuolla yhdellä silmukalla, joten kanava pysyy voimassa:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Aja asynkronista PyMT5-API:a synkronisesta koodista yhden taustasilmukan kautta."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Lähetä korutiini taustasilmukkaan ja odota estäen sen tulosta."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- käyttö: näyttää synkroniselta, SDK pysyy asynkronisena taustalla ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # yhdistä taustasilmukassa
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # estävä kutsu
print(f"Saldo: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # toinen estävä kutsu
print(f"Avattu #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Jokainen `mt5.run(...)` estää, kunnes korutiini valmistuu, ja palauttaa sen arvon (tai heittää sen poikkeuksen uudelleen), joten muu koodisi voi olla tavallista synkronista.

### Milloin se kannattaa — ja milloin ei

- **Kannattaa:** kertaluonteinen skripti, liimakoodi synkronisen sovelluksen sisällä tai pienen estävän apurin tarjoaminen kollegoille, jotka eivät käytä `asyncio`:ta.
- **Ohita se streamingissä.** Streamit ovat `async for` -generaattoreita; niiden pakottaminen synkronisen fasadin läpi tarkoittaa kutsujan estämistä jokaisessa tapahtumassa, mikä vie koko hyödyn. Kuluta streamit asynkronisessa koodissa.
- **Ohita se suorituskykykriittisessä rinnakkaisuudessa.** Asyncin etu on kutsujen päällekkäisyys; synkroninen wrapper sarjallistaa ne taas. Jos tarvitset läpäisykykyä, kirjoita asynkronisesti.

---

## Yhteenveto

- SDK on **pelkästään asynkroninen** — `await`-odota kaikkea; synkronisia metodeja ei ole kutsuttavana.
- Aja se skriptistä **`asyncio.run(main())`**-kutsulla; `await`-odota suoraan asynkronisen sovelluksen tai Jupyterin sisällä.
- Tarvitsetko estävän rajapinnan? Rakenna se itse: `asyncio.run()` yhteen itsenäiseen kutsuun tai **pysyvä taustasilmukka-wrapper** (`run_coroutine_threadsafe`) yhdistääksesi kerran ja tehdäksesi monia synkronisia kutsuja.
- Pidä **streaming- ja korkean rinnakkaisuuden työ asynkronisena** — juuri sitä varten malli on.

## Katso myös

- [Aloitusopas](GETTING_STARTED.md) — asennus ja ensimmäinen yhteys.
- [gRPC-streaming](GRPC_STREAM_MANAGEMENT.md) — tilaukset, peruutus, uudelleenyhdistys.
- [Ensimmäinen projektisi](Your_First_Project.md) — täydellinen ajettava skripti.
