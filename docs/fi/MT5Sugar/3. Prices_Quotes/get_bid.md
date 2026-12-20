# Hae BID-hinta (`get_bid`)

> **Sugar-metodi:** Palauttaa symbolin nykyisen BID-hinnan.

**API-tiedot:**

* **Metodi:** `sugar.get_bid(symbol)`
* **Palauttaa:** BID-hinta tyyppinä `float`
* **Kerros:** KORKEA (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Syöte / Tuloste

| Syöte | Tyyppi | Kuvaus |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Kaupankäyntisymboli (esim. "EURUSD"). Käyttää default_symbol-arvoa, jos None |

| Tuloste | Tyyppi | Kuvaus |
|--------|------|-------------|
| `bid` | `float` | Nykyinen BID-hinta |

---

## 🏛️ Perusasiat

* **Mikä se on:** BID-hinta - hinta, jolla voit tehdä SELL-kaupan (sulkea long / avata short).
* **Miksi tarvitset sitä:** Tarkista nykyinen markkinahinta, laske sisäänmeno-/poistumiskohdat.
* **Muista:** BID < ASK aina (spread = ASK - BID)

---

## ⚡ Konepellin alla

```
MT5Sugar.get_bid(symbol)
    ↓ kutsuu
MT5Service.get_symbol_tick(symbol)
    ↓ kutsuu
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5-terminaali
```

**Mitä tapahtuu:**

1. **Sugar-kerros:** Validoi symbolin, poimii bid-kentän tickistä
2. **Service-kerros:** Palauttaa SymbolTick-dataclassin
3. **Account-kerros:** gRPC-kutsu viimeisen tickin hakemiseksi
4. **Tulos:** Nykyinen BID-hinta

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Milloin käyttää

**Sulje long-positioita** - Myy BID-hintaan

**Avaa short-positioita** - Sisäänmenohinta shorteille

**Hinnan seuranta** - Seuraa nykyistä markkinahintaa

**Spreadin laskenta** - Vertaa BIDiä ja ASKia

**Toimeksiannon validointi** - Tarkista, onko hinta suotuisa

---

## 🔗 Käyttöesimerkit

### 1) Hae nykyinen BID-hinta

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Tuloste: EURUSD BID: 1.08530
```

---

### 2) Tarkista, onko hinta suotuisa ennen longin sulkemista

```python
# Sinulla on long-positio hinnassa 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Tavoite saavutettu! Voitto: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Odotetaan... Nykyinen voitto: {profit_pips:.1f} pips")
```

---

### 3) Laske spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Muunna pips-yksiköiksi

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Liittyvät metodit

**Hintametodit:**

* `get_ask()` - ASK-hinta (ostohinta)
* `get_spread()` - Spread points-yksiköissä
* `get_price_info()` - Täydelliset hintatiedot (BID, ASK, spread, time)
* `wait_for_price()` - Odota hinnan päivitystä

**BID vs. ASK:**

```python
# BID = hinta, jolla teet SELL-kaupan (sulje long, avaa short)
bid = await sugar.get_bid("EURUSD")

# ASK = hinta, jolla teet BUY-kaupan (avaa long, sulje short)
ask = await sugar.get_ask("EURUSD")

# Spread = brokerin komissio
spread = ask - bid
```

---

## Yleiset sudenkuopat

### 1) BIDin käyttö, kun tarvitaan ASK

```python
# VÄÄRIN - käytetään BIDiä long-position avaamiseen
bid = await sugar.get_bid("EURUSD")
# Long-positiot avataan ASKiin, ei BIDiin!

# OIKEIN - käytä ASKia longien avaamiseen
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Symbolin määrittämättä jättäminen

```python
# VÄÄRIN - oletussymbolia ei asetettu
sugar = MT5Sugar(service)  # Ei default_symbol-arvoa
bid = await sugar.get_bid()  # ValueError!

# OIKEIN - määritä symboli tai aseta oletus
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Toimii
# TAI
bid = await sugar.get_bid("EURUSD")  # Toimii aina
```

---

## Vinkit

1. **BID longien sulkemiseen** - Myyt BID-hintaan

2. **BID shortien avaamiseen** - Shortin sisäänmeno BID-hintaan

3. **Aina matalampi kuin ASK** - BID + spread = ASK

4. **Käytä get_price_info()** - Hae BID, ASK ja spread kerralla

5. **Päivittyy reaaliajassa** - Hinta muuttuu joka tick

---

## 📚 Katso myös

- [get_ask](get_ask.md) - Hae ASK-hinta
- [get_spread](get_spread.md) - Hae bid-ask-spread
- [get_price_info](get_price_info.md) - Hae BID, ASK ja spread yhdessä
