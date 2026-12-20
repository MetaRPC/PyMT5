# Ensimmäinen projektisi 10 minuutissa (Python)

> **Käytännönläheinen pikaopas** - Rakenna pieni, täydellinen PyMT5-skripti: yhdistä, lue noteeraus, käy kauppaa riskiperusteisella koon laskennalla ja raportoi.

---

## Vaihe 0: Hanki API-avaimesi

Yhdistääksesi MetaRPC:n päätepisteisiin (`mt5.mrpc.pro:443`) hanki API-avaimesi:

1. Rekisteröidy ilmaiseksi osoitteessa [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Luo API-tokenisi hallintapaneelissasi osoitteessa [https://mrpc.pro/my](https://mrpc.pro/my).
3. Pidä token käsillä — välitä se `MRPC_API_KEY`-ympäristömuuttujan kautta (tai anna kirjaimellinen arvo `TRIAL` ensimmäiseen avaimettomaan katsaukseen).

Aseta muuttuja shellissäsi ennen skriptin ajamista:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Tarvitset myös MT5-**demo**tilin (login / salasana / palvelin, esim. `MetaQuotes-Demo`) — katso [MT5 aloittelijoille](MT5_For_Beginners.md) luodaksesi sellaisen.

---

## Vaihe 1: Valmistele projektisi

Kolmikerroksinen SDK (`MT5Account` → `MT5Service` → `MT5Sugar`) toimitetaan repositorion mukana, joten kloonaa se ja asenna matalan tason asiakas:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Luo `main.py` repositorion juureen. Jokainen kutsu on asynkroninen, joten koko skripti ajetaan `asyncio.run(...)`-kutsun sisällä.

---

## Vaihe 2: Yhdistä

PyMT5 on järjestetty **kolmeen kerrokseen**, joita voit yhdistellä vapaasti — matalan tason `MT5Account` (raaka gRPC), keskitason `MT5Service` (tyypitetyt oliot) ja korkean tason `MT5Sugar` (yhden rivin apurit). Tämä projekti käyttää ystävällistä **Sugar**-kerrosta, joka kääri kaksi muuta:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Rakennetaan matalan tason asiakas (istunnon id generoidaan ja liitetään automaattisesti).
    account = MT5Account(
        user=591129415,                  # MT5-loginisi
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # MetaRPC-yhdyskäytävän osoite
    )

    # Kääritään se Service + Sugar -kerroksiin, oletussymboli jokaiselle apurille.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Yhdistetään broker-/klusterinimellä (käyttää yllä olevia tunnuksia).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("yhdistetty?", sugar.is_connected())
```

> Etkö halua kovakoodata salaisuuksia? Lue `user` / `password` ympäristömuuttujista ja välitä API-avaimesi `MRPC_API_KEY`:n kautta (tai `TRIAL` nopeaan avaimettomaan testiin). Katso [Aloitusopas → API-avain](GETTING_STARTED.md).

---

## Vaihe 3: Katso markkinaa

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` palauttaa `PriceInfo`-olion kentillä `.bid`, `.ask`, `.spread` (ask − bid, hintayksiköissä) ja `.time`.

---

## Vaihe 4: Käy kauppaa riskiperusteisella koon laskennalla

Anna SDK:n laskea position koko puolestasi — riskeeraa 1 % saldosta 20 pipin stopilla ja 40 pipin tavoitteella:

```python
    # Mitoita kauppa: riskeeraa 1 % saldosta 20 pipin stopilla.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Esitarkistus ennen minkään lähettämistä brokerille.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # Markkina-BUY, jossa SL/TP ilmaistaan pipeinä.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"avattu #{ticket}, {lots} lots")
```

`can_open_position()` palauttaa `(can_open, reason)`-tuplen; `buy_market_with_pips()` palauttaa **position tiketin**.

---

## Vaihe 5: Hallitse ja raportoi

```python
    print("avoimet positiot:", await sugar.count_open_positions())
    print("kelluva P/L:", await sugar.get_total_profit())

    # Siivotaan demon jälkeen — suljetaan kaikki avaamamme.
    await sugar.close_all_positions()

    # Päivän yhteenveto, suoraan positiohistoriasta.
    stats = await sugar.get_daily_stats()
    print(f"tänään: {stats.deals_count} kauppaa, netto {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` palauttaa, montako positiota se sulki; `get_daily_stats()` palauttaa `DailyStats`-olion kentillä `.deals_count`, `.profit`, `.volume`, `.commission` ja `.swap`.

---

## Vaihe 6: Aja se

```bash
python main.py
```

Sinun pitäisi nähdä yhteyslippu, elävä noteeraus, avattu tiketti ja päivän yhteenveto, esim.:

```
yhdistetty? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
avattu #123456789, 0.5 lots
avoimet positiot: 1
kelluva P/L: -0.17
tänään: 1 kauppaa, netto -0.02
```

---

## 🚀 Minne seuraavaksi

Onnittelut! Rakensit täydellisen yhdistä → noteeraus → kauppa → raportti -silmukan. Seuraavaksi:

- Striimaa eläviä hintoja → **[gRPC-streaming](GRPC_STREAM_MANAGEMENT.md)**.
- Strategiasilmukat → **[Strategies-yleiskatsaus](../Strategies/Strategies.Master.Overview.md)**.
- Jokainen apuri → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 metodia + 7 ominaisuutta).
- Koko terminaalin API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 metodia).
