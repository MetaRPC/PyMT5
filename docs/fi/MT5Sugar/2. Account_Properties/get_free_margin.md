# Hae vapaa marginaali (`get_free_margin`)

> **Sugar-metodi:** Palauttaa uusille positioille käytettävissä olevan marginaalin yhdellä rivillä.

**API-tiedot:**

* **Metodi:** `sugar.get_free_margin()`
* **Palauttaa:** Vapaa marginaali tyyppinä `float`
* **Kerros:** KORKEA (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Syöte / Tuloste

| Syöte | Tyyppi | Kuvaus |
|-------|------|-------------|
| *Ei mitään* | - | Ei vaadi parametreja |

| Tuloste | Tyyppi | Kuvaus |
|--------|------|-------------|
| `free_margin` | `float` | Kaupankäyntiin käytettävissä oleva marginaali |

---

## 🏛️ Perusasiat

* **Mikä se on:** Equity miinus käytetty marginaali - varat, jotka ovat käytettävissä uusien positioiden avaamiseen.
* **Miksi tarvitset sitä:** Varmista, että sinulla on tarpeeksi marginaalia ennen kauppojen avaamista.
* **Kaava:** Vapaa marginaali = Equity - Käytetty marginaali

---

## ⚡ Konepellin alla

```
MT5Sugar.get_free_margin()
    ↓ kutsuu
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ kutsuu
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5-terminaali
```

**Mitä tapahtuu:**

1. **Sugar-kerros:** Kutsuu palvelua ACCOUNT_MARGIN_FREE-vakiolla
2. **Service-kerros:** Pyytää tietyn ominaisuuden tililtä
3. **Account-kerros:** gRPC-kutsu property-enumin kanssa
4. **Tulos:** MT5:n laskema käytettävissä oleva marginaali

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Milloin käyttää

**Ennen kaupankäyntiä** - Tarkista aina ennen uusien positioiden avaamista

**Position koon määritys** - Laske suurin turvallinen volyymi

**Riskienhallinta** - Varmista riittävä marginaalipuskuri

**Useita toimeksiantoja** - Varmista marginaali suunnitelluille kaupoille

**Estä epäonnistumiset** - Vältä "not enough money" -virheet

---

## 🔗 Käyttöesimerkit

### 1) Tarkista ennen position avaamista

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Riittämätön marginaali kaupankäyntiin")
    return

# Turvallista jatkaa
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Laske suurin position koko

```python
free_margin = await sugar.get_free_margin()
# Oletetaan, että 1 lot vaatii ~1000 marginaalia
max_lots = free_margin / 1000

print(f"Vapaa marginaali:  ${free_margin:.2f}")
print(f"Maks. lotit:     {max_lots:.2f}")

# Parempi: käytä calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Seuraa marginaalin kuntoa

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:       ${equity:.2f}")
print(f"Käytetty marginaali:  ${margin:.2f}")
print(f"Vapaa marginaali:  ${free_margin:.2f}")
print(f"Marginaalitaso: {margin_level:.0f}%")

if free_margin < 500:
    print("WARNING: Matala vapaa marginaali!")
```

---

## Liittyvät metodit

**Marginaaliin liittyvät metodit:**

* `get_margin()` - Tällä hetkellä käytetty marginaali
* `get_equity()` - Tilin kokonaisarvo
* `get_margin_level()` - Marginaalitaso prosentteina
* `calculate_required_margin()` - Laske marginaali suunnitellulle kaupalle
* `can_open_position()` - Validoi, onko kauppa mahdollinen

**Marginaalin tarkistuskaava:**
```python
# Manuaalinen tarkistus
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Turvallista käydä kauppaa
    pass

# Tai käytä apumetodia
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Yleiset sudenkuopat

### 1) Marginaalin tarkistamatta jättäminen ennen kaupankäyntiä

```python
# VÄÄRIN - kaupankäynti ilman marginaalitarkistusta
ticket = await sugar.buy_market("EURUSD", 1.0)  # Saattaa epäonnistua!

# OIKEIN - varmista ensin vapaa marginaali
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Karkea arvio
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Vanhentuneen marginaaliarvon käyttö

```python
# VÄÄRIN - tarkistetaan kerran ja käytetään uudelleen
free_margin = await sugar.get_free_margin()
# ... myöhemmin ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Marginaali on saattanut muuttua!

# OIKEIN - tarkista ennen jokaista kauppaa
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Vinkit

1. **Tarkista aina** - Älä koskaan käy kauppaa varmistamatta vapaata marginaalia

2. **Käytä calculate_required_margin()** - Tarkempi kuin karkeat arviot

3. **Pidä puskuri** - Älä käytä 100 % vapaasta marginaalista (pidä 20-30 % turvamarginaalia)

4. **Marginaali muuttuu** - Vapaa marginaali päivittyy jokaisella hintatickillä

5. **Käytä can_open_position()** - Yhdistää marginaalitarkistuksen muihin validointeihin

---

## 📚 Katso myös

- [get_margin](get_margin.md) - Hae käytetty marginaali
- [get_margin_level](get_margin_level.md) - Hae marginaalitaso prosentteina
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Laske kaupan vaatima marginaali
