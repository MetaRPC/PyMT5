# Laske position koko (`calculate_position_size`)

> **Sugar-metodi:** Laskee optimaalisen position koon tilin riskiprosentin ja stop lossin perusteella.

**API-tiedot:**

* **Metodi:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Palauttaa:** Position koko lots-yksiköissä (float)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletus | Kuvaus |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Kyllä | - | Kaupankäyntisymboli (esim. "EURUSD") |
| `risk_percent` | `float` | Kyllä | - | Riski prosentteina saldosta (esim. 2.0 tarkoittaa 2 %) |
| `sl_pips` | `float` | Kyllä | - | Stop Loss -etäisyys pipseinä |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `float` | Optimaalinen position koko lots-yksiköissä, säädettynä symbolin rajoituksiin |

---

## 🏛️ Perusasiat

**Mitä se tekee:**

- Laskee position koon kiinteän riskiprosentin perusteella
- Käyttää vakiomuotoista forexin riskienhallintakaavaa
- Säätää automaattisesti symbolin volyymirajoituksiin
- Palauttaa toimeksiannoissa käyttövalmiin volyymin

**Keskeinen käyttäytyminen:**

- Kaava: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Pip-arvo lasketaan: `point × 10 × contract_size`
- Pyöristää symbolin volume_stepiin
- Rajaa volume_min- ja volume_max-arvoihin
- Perustuu tilin nykyiseen saldoon

**Riskienhallinnan kaava:**

1. Laske riskimäärä tilin valuutassa
2. Laske pip-arvo 1 lotille
3. Laske volume = risk_amount / (sl_pips × pip_value)
4. Pyöristä ja rajaa symbolin rajoituksiin

---

## ⚡ Konepellin alla

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**Kutsuketju:**

1. Sugar kutsuu get_balance() -metodia nykyisen saldon hakemiseksi
2. Sugar kutsuu get_symbol_info() -metodia symbolin parametreja varten
3. Sugar laskee risk_amountin saldosta ja risk_percentistä
4. Sugar laskee pip_valuen pointia ja contract_sizea käyttäen
5. Sugar laskee raa'an volyymin kaavalla
6. Sugar pyöristää volyymin volume_stepiin
7. Sugar rajaa volume_min- ja volume_max-arvoihin
8. Palauttaa lopullisen volyymin

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Käyttää: get_balance (rivi 386), get_symbol_info (rivi 1615)

---

## Milloin käyttää

**Käytä `calculate_position_size()` -metodia, kun:**

- Toteutat kiinteän prosentin riskienhallintaa
- Rakennat automatisoituja kaupankäyntijärjestelmiä
- Lasket turvallisia position kokoja
- Mitoitat position riskin perusteella
- Noudatat rahanhallintasääntöjä

**Älä käytä, kun:**

- Käytät kiinteitä lots-kokoja
- Mitoitat position manuaalisesti
- Et käytä stop lossia
- Tarvitset monimutkaisempia riskilaskelmia
- Position koko on ennalta määrätty

---

## 🔗 Esimerkit

### Esimerkki 1: Perus 2 %:n riski per kauppa

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Riski 2 % per kauppa
    sl_pips = 50  # 50 pipin stop loss

    # Laske position koko
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Hae tilin tiedot
    balance = await sugar.get_balance()

    print(f"Tilin saldo: ${balance:.2f}")
    print(f"Riski per kauppa: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Position koko: {volume} lots")

    # Sijoita toimeksianto lasketulla koolla
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Toimeksianto sijoitettu: {ticket}")

# Tuloste:
# Tilin saldo: $10000.00
# Riski per kauppa: 2.0% = $200.00
# Stop loss: 50 pips
# Position koko: 0.4 lots
# Toimeksianto sijoitettu: 123456789
```

### Esimerkki 2: Eri riskitasot

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # Kokeile eri riskitasoja
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Position koot symbolille {symbol}, {sl_pips} pipin SL:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% riski: {volume} lots")

# Tuloste:
# Position koot symbolille EURUSD, 30 pipin SL:
#   0.5% riski: 0.17 lots
#   1.0% riski: 0.33 lots
#   2.0% riski: 0.67 lots
#   5.0% riski: 1.67 lots
```

### Esimerkki 3: Tiukka vs. väljä stop loss

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # Eri stop loss -koot
    stop_losses = [20, 50, 100, 200]

    print(f"Position koot {risk_percent}%:n riskillä:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pipin SL: {volume} lots")

# Tuloste:
# Position koot 2.0%:n riskillä:
#   20 pipin SL: 1.0 lots
#   50 pipin SL: 0.4 lots
#   100 pipin SL: 0.2 lots
#   200 pipin SL: 0.1 lots
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: Pointsien käyttö pipsien sijaan**
```python
# VIRHE: sl_pips odottaa pipsejä, ei pointseja
sl_points = 200  # 200 points = 20 pips EURUSD:lle

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Laskee 200 pipsille 20 pipsin sijaan, volyymistä tulee 10x liian pieni
```

**Ratkaisu:** Muunna points pipseiksi
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Sudenkuoppa 2: Vähimmäisvolyymin tarkistamatta jättäminen**
```python
# Hyvin tiukka SL tai matala riski saattaa antaa volyymin < vähimmäisarvo
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Palauttaa volume_min (0.01), vaikka laskelma antaisi 0.001
```

**Ratkaisu:** Tarkista, mitä saat
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Varoitus: Käytetään vähimmäisvolyymiä {volume}")
    print("Harkitse riskiprosentin kasvattamista tai stop lossin leventämistä")
```

**Sudenkuoppa 3: Saldo muuttuu kaupankäynnin aikana**
```python
# Volyymi laskettu alkusaldon perusteella
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Useiden kauppojen jälkeen saldo muuttui
# Mutta käytetään vanhaa volyymilaskelmaa
await sugar.buy_market("EURUSD", volume=volume)  # Saattaa riskeerata yli/alle 2 %
```

**Ratkaisu:** Laske uudelleen ennen jokaista kauppaa
```python
# Laske aina tuore arvo ennen jokaista kauppaa
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Käytä se heti
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Ammattilaisvinkit

**Vinkki 1: Turvallinen position mitoittaja validoinnilla**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Laske position koko validoinnilla."""
    # Laske
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Hae rajoitukset
    info = await sugar.get_symbol_info(symbol)

    # Tarkista, ollaanko vähimmäisarvossa
    if volume == info.volume_min:
        print(f"VAROITUS: Vähimmäisvolyymissä {volume}")
        print(f"Todellinen riski voi olla suurempi kuin {risk_pct}%")

    # Tarkista, ollaanko enimmäisarvossa
    if volume == info.volume_max:
        print(f"VAROITUS: Enimmäisvolyymissä {volume}")
        print(f"Riski ylittää {risk_pct}% - pienennä riskiä tai levennä SL:ää")

    return volume

# Käyttö
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Vinkki 2: Laske todellinen dollaririski**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Laske ja näytä dollaririski."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Hae symbolin tiedot
    info = await sugar.get_symbol_info(symbol)

    # Laske pip-arvo
    pip_value = info.point * 10 * info.contract_size

    # Laske dollaririski
    dollar_risk = sl_pips * pip_value * volume

    print(f"Saldo: ${balance:.2f}")
    print(f"Riski: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volyymi: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Todellinen riski: ${dollar_risk:.2f}")

# Käyttö
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Vinkki 3: Riskin kohdentaminen useille positioille**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Kohdenna kokonaisriski useille positioille."""
    # Jaa riski tasan
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# Käyttö
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Jokainen positio riskeeraa 2 % (6 % / 3 positiota)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 Katso myös

- [calculate_required_margin](calculate_required_margin.md) - Laske position marginaali
- [can_open_position](can_open_position.md) - Tarkista, voidaanko positio avata
- [get_balance](../2.%20Account_Properties/get_balance.md) - Hae tilin saldo
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Hae symbolin parametrit
