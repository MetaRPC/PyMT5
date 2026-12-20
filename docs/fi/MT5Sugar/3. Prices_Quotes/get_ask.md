# Hae ASK-hinta (`get_ask`)

> **Sugar-metodi:** Palauttaa symbolin nykyisen ASK-hinnan.

**API-tiedot:**

* **Metodi:** `sugar.get_ask(symbol)`
* **Palauttaa:** ASK-hinta tyyppinä `float`
* **Kerros:** KORKEA (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Syöte / Tuloste

| Syöte | Tyyppi | Kuvaus |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Kaupankäyntisymboli (esim. "EURUSD"). Käyttää default_symbol-arvoa, jos None |

| Tuloste | Tyyppi | Kuvaus |
|--------|------|-------------|
| `ask` | `float` | Nykyinen ASK-hinta |

---

## 🏛️ Perusasiat

* **Mikä se on:** ASK-hinta - hinta, jolla voit tehdä BUY-kaupan (avaat long-position / suljet short-position).
* **Miksi tarvitset sitä:** Avaa long-positioita, sulje short-positioita, tarkista toteutushinta.
* **Muista:** ASK > BID aina (maksat spreadin)

---

## ⚡ Konepellin alla

```
MT5Sugar.get_ask(symbol)
    ↓ kutsuu
MT5Service.get_symbol_tick(symbol)
    ↓ kutsuu
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5-terminaali
```

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Milloin käyttää

**Avaa long-positioita** - Osta ASK-hintaan

**Sulje short-positioita** - Poistumishinta shorteille

**Laske sisäänmenon kustannus** - ASK + spread

**Spreadin seuranta** - ASK - BID

**Toimeksiannon validointi** - Varmista suotuisa hinta

---

## 🔗 Käyttöesimerkit

### 1) Avaa long-positio nykyiseen ASK-hintaan

```python
ask = await sugar.get_ask("EURUSD")
print(f"Avataan long ASK-hintaan: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Positio avautuu ASK-hintaan
```

---

### 2) Laske sisäänmenon kokonaiskustannus spreadillä

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Kustannus: ASK + spread = {ask:.5f}")
```

---

### 3) Odota suotuisaa ASK-hintaa

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Hyvä hinta! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Liittyvät metodit

**Hintametodit:**

* `get_bid()` - BID-hinta (myyntihinta)
* `get_spread()` - Spread points-yksiköissä
* `get_price_info()` - Täydelliset hintatiedot
* `wait_for_price()` - Odota hinnan päivitystä

**Hintasuhteet:**
```python
# ASK = hinta, jolla teet BUY-kaupan
ask = await sugar.get_ask("EURUSD")

# BID = hinta, jolla teet SELL-kaupan
bid = await sugar.get_bid("EURUSD")

# Aina totta:
assert ask > bid
```

---

## Yleiset sudenkuopat

### 1) ASKin käyttö, kun tarvitaan BID

```python
# VÄÄRIN - käytetään ASKia longin sulkemiseen
ask = await sugar.get_ask("EURUSD")
# Long-positiot suljetaan BIDiin, ei ASKiin!

# OIKEIN - sulje longit BIDiin
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Spread-kustannuksen unohtaminen

```python
# VÄÄRIN - ei huomioida spreadiä
ask = await sugar.get_ask("EURUSD")
# Nollatulokseen hinnan on liikuttava spreadin verran!

# OIKEIN - huomioi spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Tarvitaan {spread_pips:.1f} pips pelkkään nollatulokseen")
```

---

## Vinkit

1. **ASK longien avaamiseen** - Ostat ASK-hintaan

2. **ASK shortien sulkemiseen** - Shortin poistuminen ASK-hintaan

3. **Aina korkeampi kuin BID** - ASK = BID + spread

4. **Spread on kustannuksesi** - Spread on voitettava voittoa saadakseen

5. **Käytä get_price_info()** - Hae BID ja ASK yhdessä

---

## 📚 Katso myös

- [get_bid](get_bid.md) - Hae BID-hinta
- [get_spread](get_spread.md) - Hae bid-ask-spread
- [get_price_info](get_price_info.md) - Hae BID, ASK ja spread yhdessä
