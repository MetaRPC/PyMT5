# Hae marginaalitaso (`get_margin_level`)

> **Sugar-metodi:** Palauttaa marginaalitason prosentteina (Equity/Margin × 100) yhdellä rivillä.

**API-tiedot:**

* **Metodi:** `sugar.get_margin_level()`
* **Palauttaa:** Marginaalitaso tyyppinä `float` (prosentti)
* **Kerros:** KORKEA (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Syöte / Tuloste

| Syöte | Tyyppi | Kuvaus |
|-------|------|-------------|
| *Ei mitään* | - | Ei vaadi parametreja |

| Tuloste | Tyyppi | Kuvaus |
|--------|------|-------------|
| `margin_level` | `float` | Marginaalitaso prosentteina |

---

## 🏛️ Perusasiat

* **Mikä se on:** Equityn suhde käytettyyn marginaaliin prosentteina ilmaistuna.
* **Miksi tarvitset sitä:** Seuraa tilin kuntoa ja vältä margin calleja.
* **Kaava:** Marginaalitaso = (Equity / Käytetty marginaali) × 100

---

## ⚡ Konepellin alla

```
MT5Sugar.get_margin_level()
    ↓ kutsuu
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ kutsuu
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5-terminaali
```

**Mitä tapahtuu:**

1. **Sugar-kerros:** Kutsuu palvelua ACCOUNT_MARGIN_LEVEL-vakiolla
2. **Service-kerros:** Pyytää marginaalitaso-ominaisuutta
3. **Account-kerros:** gRPC-kutsu terminaaliin
4. **Tulos:** MT5:n esilaskema marginaalitaso

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Milloin käyttää

**Riskien seuranta** - Tarkista tilin turvallisuus jatkuvasti

**Stop-outin esto** - Vältä positioiden pakkosulkeminen

**Positioiden hallinta** - Päätä, milloin sulkea tai pienentää positioita

**Kaupankäyntirajat** - Aseta marginaalitason vähimmäiskynnykset

**Automatisoidut järjestelmät** - Laukaise hälytyksiä tai toimia tason perusteella

---

## 🔗 Käyttöesimerkit

### 1) Perustason marginaalitason tarkistus

```python
margin_level = await sugar.get_margin_level()
print(f"Marginaalitaso: {margin_level:.2f}%")

if margin_level < 200:
    print("WARNING: Matala marginaalitaso")
# Tuloste: Marginaalitaso: 450.00%
```

---

### 2) Riskiin perustuva positioiden hallinta

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("CRITICAL: Stop-out välitön!")
    # Sulje tappiolliset positiot
    await sugar.close_all_positions()
elif margin_level < 200:
    print("WARNING: Pienennä altistusta")
    # Sulje 50 % positioista
elif margin_level > 500:
    print("Turvallista käydä kauppaa")
```

---

### 3) Täydellinen marginaalikojelauta

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("MARGINAALIN KUNTOKOJELAUTA")
print("=" * 40)
print(f"Equity:        ${equity:>10,.2f}")
print(f"Käytetty marginaali:   ${margin:>10,.2f}")
print(f"Vapaa marginaali:   ${free_margin:>10,.2f}")
print(f"Marginaalitaso:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"Tila: {status}")
```

---

## Liittyvät metodit

**Marginaalin analyysimetodit:**

* `get_equity()` - Tilin kokonaisarvo
* `get_margin()` - Käytetty marginaali
* `get_free_margin()` - Käytettävissä oleva marginaali
* `get_balance()` - Tilin saldo
* `get_account_info()` - Kaikki tilin tiedot kerralla

**Marginaalitasojen ymmärtäminen:**
```python
# Manuaalinen laskenta
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Tai hae suoraan MT5:stä
margin_level = await sugar.get_margin_level()

# Molempien tulisi täsmätä
```

---

## Yleiset sudenkuopat

### 1) Marginaalitason kynnysten ymmärtämättä jättäminen

```python
# VÄÄRIN - ei tunneta brokerin rajoja
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Positiot on suljettava")  # Liian myöhäistä!

# OIKEIN - toimi ajoissa
if margin_level < 200:
    print("Pienennä altistusta nyt")
elif margin_level < 100:
    print("CRITICAL: Sulje positiot välittömästi")
```

### 2) Nollamarginaalitapauksen huomiotta jättäminen

```python
# VÄÄRIN - nollalla jako, kun ei positioita
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Virhe jos margin = 0!

# OIKEIN - käytä get_margin_level() tai tarkista ensin
margin_level = await sugar.get_margin_level()
# Tai manuaalisesti tarkistuksella:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Vinkit

1. **Brokerin kynnykset** - Tyypilliset stop-out-tasot: 20-50 %, margin call: 80-100 %

2. **Seuraa jatkuvasti** - Live-kaupankäynnissä tarkista muutaman minuutin välein

3. **Aseta hälytyksiä** - Laukaise varoituksia tasoilla 200 %, 150 %, 100 %

4. **Toimi ajoissa** - Älä odota margin callia - pienennä positioita tasolla 200 %

5. **Nolla = Ei positioita** - Marginaalitaso on 0, kun sinulla ei ole avoimia positioita

---

## 📚 Katso myös

- [get_margin](get_margin.md) - Hae käytetty marginaali
- [get_free_margin](get_free_margin.md) - Hae kaupankäyntiin käytettävissä oleva marginaali
- [get_equity](get_equity.md) - Hae equity (saldo + kelluva P/L)
