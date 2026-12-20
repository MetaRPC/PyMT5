# Hae spread (`get_spread`)

> **Sugar-metodi:** palauttaa nykyisen spreadin (ASK - BID) hintayksiköissä.

**API-tiedot:**

* **Metodi:** `sugar.get_spread(symbol)`
* **Palauttaa:** spread tyyppinä `float` (hintayksiköissä, ei pipseinä)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Syöte / tuloste

| Syöte | Tyyppi | Kuvaus |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Trading-symboli (esim. "EURUSD"). Käyttää default_symbol-arvoa, jos None |

| Tuloste | Tyyppi | Kuvaus |
|--------|------|-------------|
| `spread` | `float` | Nykyinen spread (ASK - BID) hintayksiköissä |

---

## 🏛️ Perusasiat

* **Mikä se on:** Spread = ASK - BID, brokerin veloitus kauppaa kohti.
* **Miksi sitä tarvitaan:** arvioi kaupankäyntikuluja, valitse matalan spreadin ajankohdat.
* **Kaava:** Spread (pips) = (ASK - BID) × 10000 (EURUSD:lle)

---

## ⚡ Konepellin alla

```
MT5Sugar.get_spread(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Laskenta:** Sugar-kerros laskee `tick.ask - tick.bid`

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Milloin käyttää

**Kustannusanalyysi** - Ymmärrä kaupankäyntikulut

**Kauppojen ajoitus** - Valitse matalan spreadin jaksot

**Brokereiden vertailu** - Vertaa toteutuskustannuksia

**Scalping** - Kriittistä lyhyen aikavälin strategioille

**Riskilaskenta** - Huomioi spread P/L:ssä

---

## 🔗 Käyttöesimerkit

### 1) Tarkista nykyinen spread

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Muunna pipseiksi

print(f"EURUSD-spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Tuloste: Spread (pips): 1.2
```

---

### 2) Odota matalaa spreadia ennen kaupankäyntiä

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Hyvä spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread liian korkea: {spread_pips:.1f} pips - odotetaan")
```

---

### 3) Laske nollatuloshinta

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# ASK-hinnalla ostamisen jälkeen hinnan on noustava spreadin verran, jotta päästään nollatulokseen
breakeven = ask + spread

print(f"Sisäänmeno (ASK): {ask:.5f}")
print(f"Spread:           {spread:.5f}")
print(f"Nollatulos:       {breakeven:.5f}")
print(f"Liikuttava:       {spread * 10000:.1f} pips voittoon")
```

---

## Liittyvät metodit

**Hintametodit:**

* `get_bid()` - BID-hinta
* `get_ask()` - ASK-hinta
* `get_price_info()` - Täydelliset hintatiedot, mukaan lukien spread
* `get_symbol_info()` - Symbolin parametrit, mukaan lukien tyypillinen spread

**Manuaalinen laskenta:**

```python
# Metodi palauttaa tämän automaattisesti:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Tai käytä suoraan get_spread()-metodia:
spread = await sugar.get_spread("EURUSD")
```

---

## Yleiset sudenkuopat

### 1) Hintayksiköiden ja pipsien sekoittaminen

```python
# VÄÄRIN - spread on hintayksiköissä, ei pipseinä
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Väärin! Näyttää 0.00012, ei 1.2

# OIKEIN - muunna pipseiksi
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) Spreadin huomiotta jättäminen voittolaskelmissa

```python
# VÄÄRIN - spread jätetään huomiotta
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Ei ota huomioon spreadia!

# OIKEIN - spread on jo mukana
# Kun ostat ASK-hinnalla ja myyt BID-hinnalla, spread on automaattinen kustannus
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Sisältää spread-kustannuksen
```

---

## Vinkit

1. **Vaihtelee ajankohdan mukaan** - Spread kasvaa alhaisen likviditeetin aikana (uutiset, markkinoiden avautuminen/sulkeutuminen)

2. **Pienempi on parempi** - Tyypillinen EURUSD-spread: 0.5-2 pips

3. **Piilokustannus** - Spread maksetaan jokaisesta kaupasta, sekä sisään- että ulostulossa

4. **Scalpingin tappaja** - Korkea spread tekee lyhyen aikavälin kaupankäynnistä kannattamatonta

5. **Käytä get_price_info()-metodia** - Hae BID, ASK ja spread yhdellä kutsulla

---

## 📚 Katso myös

- [get_bid](get_bid.md) - Hae BID-hinta
- [get_ask](get_ask.md) - Hae ASK-hinta
- [get_price_info](get_price_info.md) - Hae BID, ASK ja spread yhdessä
