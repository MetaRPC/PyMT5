# Hae kaikki avoimet positiot (`get_open_positions`)

> **Sugar-metodi:** palauttaa listan kaikista tällä hetkellä avoimista positioista.

**API-tiedot:**

* **Metodi:** `sugar.get_open_positions()`
* **Palauttaa:** lista positio-olioita
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_open_positions(self)
```

---

## 🔽 Syöteparametrit

Ei mitään

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `list[PositionInfo]` | Lista kaikista avoimista positioista (tyhjä lista, jos ei yhtään) |

---

## 🏛️ Olennaiset asiat

**Mitä se tekee:**

- Hakee kaikki tällä hetkellä avoimet positiot terminaalista
- Palauttaa Python-listana
- Jokainen positio sisältää täydet tiedot (ticket, symbol, volume, profit jne.)
- Palauttaa tyhjän listan, jos positioita ei ole auki

**Keskeinen toiminta:**

- Palauttaa varsinaiset positio-oliot (ei yhteenvetoa)
- Lista voi olla tyhjä (ei positioita)
- Jokaisella positiolla on: ticket, symbol, type, volume, price_open, profit, sl, tp jne.
- Lajiteltu oletuslajittelutilan mukaan (0)

---

## ⚡ Konepellin alla

```
MT5Sugar.get_open_positions()
    ↓ kutsuu
MT5Service.get_opened_orders(sort_mode=0)
    ↓ kutsuu
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5-terminaali
    ↓ palauttaa position_infos-listan
```

**Kutsuketju:**

1. Sugar kutsuu Service.get_opened_orders() parametrilla sort_mode=0
2. Service välittää kutsun Account.opened_orders()-metodille
3. Account lähettää gRPC-pyynnön terminaaliin
4. Terminaali palauttaa kaikki avoimet positiot
5. Sugar muuntaa position_infos-tiedot Python-listaksi
6. Palauttaa listan (voi olla tyhjä)

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Milloin käyttää

**Käytä `get_open_positions()`-metodia, kun:**

- Sinun on käytävä läpi kaikki positiot
- Tarkistat positioiden tietoja
- Rakennat omia positiosuodattimia
- Seuraat kaikkia aktiivisia kauppoja

**Älä käytä, kun:**

- Tarvitset vain positioiden määrän (käytä `count_open_positions()`)
- Tarkistat vain, onko positioita (käytä `has_open_position()`)
- Tarvitset vain tietyn position (käytä `get_position_by_ticket()`)

---

## 🔗 Esimerkit

### Esimerkki 1: listaa kaikki positiot

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hae kaikki positiot
    positions = await sugar.get_open_positions()

    if not positions:
        print("Ei avoimia positioita")
    else:
        print(f"Avoimia positioita: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Voitto: ${pos.profit:.2f}")

# Tuloste:
# Avoimia positioita: 3
# #123456: EURUSD 0.1 lots, Voitto: $12.50
# #123457: GBPUSD 0.05 lots, Voitto: -$5.30
# #123458: USDJPY 0.2 lots, Voitto: $25.80
```

### Esimerkki 2: laske tilastot

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # Laske tilastot
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Positioita yhteensä: {len(positions)}")
        print(f"Volyymi yhteensä: {total_volume} lots")
        print(f"Voitto yhteensä: ${total_profit:.2f}")
        print(f"Voitollisia: {profitable}, tappiollisia: {losing}")
```

### Esimerkki 3: sulje kaikki voitolliset positiot

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Suljettu #{pos.ticket}, voitto ${pos.profit:.2f}")

    print(f"Suljettu {closed_count} voitollista positiota")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: oletus, että positiolista ei ole koskaan tyhjä**
```python
# VIRHE: kaatuu, jos positioita ei ole
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError, jos tyhjä
```

**Ratkaisu:** tarkista aina, onko lista tyhjä
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Ei avoimia positioita")
```

**Sudenkuoppa 2: muokkaaminen iteroinnin aikana**
```python
# VIRHE: listan muokkaaminen iteroinnin aikana
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Lista voi muuttua iteroinnin aikana
```

**Ratkaisu:** iteroi kopion yli tai kerää tiketit ensin
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Sudenkuoppa 3: positiotyyppejä ei käsitellä**
```python
# Kaikkia positioita kohdellaan BUY:nä
for pos in positions:
    # pos.type voi olla SELL!
    pass
```

**Ratkaisu:** tarkista position tyyppi
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY-positio: {pos.symbol}")
    else:  # SELL
        print(f"SELL-positio: {pos.symbol}")
```

---

## Vinkit

**Vinkki 1: suodata usean kriteerin mukaan**
```python
positions = await sugar.get_open_positions()

# Hae suuret voitolliset EUR-positiot
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Löytyi {len(eur_profitable)} suurta voitollista EUR-positiota")
```

**Vinkki 2: ryhmittele symbolin mukaan**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Ryhmittele positiot symbolin mukaan
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**Vinkki 3: lajittele voiton mukaan**

```python
positions = await sugar.get_open_positions()

# Lajittele voiton mukaan (laskeva)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Parhaat suoriutujat:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Katso myös

- [get_position_by_ticket](get_position_by_ticket.md) - Hae tietty positio
- [get_positions_by_symbol](get_positions_by_symbol.md) - Suodata symbolin mukaan
- [count_open_positions](count_open_positions.md) - Hae positioiden määrä
- [has_open_position](has_open_position.md) - Tarkista, onko positioita
