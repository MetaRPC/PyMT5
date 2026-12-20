# Hae käytetty marginaali (`get_margin`)

> **Sugar-metodi:** Palauttaa tällä hetkellä käytetyn marginaalin (lukitut varat) yhdellä rivillä.

**API-tiedot:**

* **Metodi:** `sugar.get_margin()`
* **Palauttaa:** Käytetty marginaali tyyppinä `float`
* **Kerros:** KORKEA (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_margin(self) -> float
```

---

## ℹ️ Syöte / Tuloste

| Syöte | Tyyppi | Kuvaus |
|-------|------|-------------|
| *Ei mitään* | - | Ei vaadi parametreja |

| Tuloste | Tyyppi | Kuvaus |
|--------|------|-------------|
| `margin` | `float` | Tällä hetkellä käytetty marginaali |

---

## 🏛️ Perusasiat

* **Mikä se on:** Kaikkien avoimien positioidesi lukitseman marginaalin summa.
* **Miksi tarvitset sitä:** Tarkista käytettävissä oleva marginaali ennen uusien kauppojen avaamista, laske marginaalitaso.
* **Kaava:** Nykyisten avoimien positioiden ylläpitämiseen vaadittava kokonaismarginaali.

---

## ⚡ Konepellin alla

```
MT5Sugar.get_margin()
    ↓ kutsuu
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ kutsuu
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5-terminaali
```

**Mitä tapahtuu:**

1. **Sugar-kerros:** Kutsuu palvelua ACCOUNT_MARGIN-vakiolla
2. **Service-kerros:** Kutsuu tiliä property_id:llä marginaalille
3. **Account-kerros:** gRPC-kutsu tietyn property-enumin kanssa
4. **Tulos:** Käytetty marginaali floatina

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Milloin käyttää

**Ennen kaupankäyntiä** - Tarkista, onko sinulla vapaata marginaalia uusille positioille

**Riskienhallinta** - Seuraa marginaalin käyttöä suhteessa tilin kokoon

**Marginaalitason laskenta** - Laske (Equity / Margin) * 100

**Position koon määritys** - Varmista, ettet ylitä marginaalirajoja

**Useita positioita** - Seuraa marginaalin kokonaissitoumusta

---

## 🔗 Käyttöesimerkit

### 1) Peruskäyttö

```python
margin = await sugar.get_margin()
print(f"Käytetty marginaali: ${margin:.2f}")
# Tuloste: Käytetty marginaali: $500.00
```

---

### 2) Tarkista käytettävissä oleva marginaali ennen kaupankäyntiä

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:        ${equity:.2f}")
print(f"Käytetty marginaali:   ${margin:.2f}")
print(f"Vapaa marginaali:   ${free_margin:.2f}")

if free_margin < 100:
    print("Ei tarpeeksi vapaata marginaalia kaupankäyntiin")
```

---

### 3) Laske marginaalitaso

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Marginaalitaso: {margin_level:.2f}%")

    if margin_level < 200:
        print("WARNING: Matala marginaalitaso")
    elif margin_level < 100:
        print("DANGER: Stop-out-riski!")
else:
    print("Ei avoimia positioita")
```

---

## Liittyvät metodit

**Marginaaliin liittyvät metodit:**

* `get_free_margin()` - Kaupankäyntiin käytettävissä oleva marginaali
* `get_margin_level()` - Marginaalitaso prosentteina
* `get_equity()` - Tilin nykyinen arvo
* `calculate_required_margin()` - Laske marginaali suunnitellulle kaupalle
* `get_account_info()` - Kaikki tilin tiedot marginaali mukaan lukien

**Marginaalin laskenta:**

```python
# Manuaalinen laskenta
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Tai käytä erillisiä metodeja
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Yleiset sudenkuopat

### 1) Marginaalin sekoittaminen saldoon

```python
# VÄÄRIN - marginaali ei ole saldo
margin = await sugar.get_margin()
print(f"Minulla on ${margin:.2f}")  # Tämä on lukittu, ei käytettävissä!

# OIKEIN - käytä balancea tai equitya
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
```

### 2) Marginaalin tarkistamatta jättäminen ennen kaupankäyntiä

```python
# VÄÄRIN - avataan kauppa ilman marginaalitarkistusta
ticket = await sugar.buy_market("EURUSD", 1.0)  # Saattaa epäonnistua!

# OIKEIN - varmista ensin vapaa marginaali
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Riittämätön marginaali")
```

---

## Vinkit

1. **Nollamarginaali = Ei positioita** - Marginaali on 0, kun sinulla ei ole avoimia positioita

2. **Marginaali kasvaa vipuvaikutuksen myötä** - Pienempi vipuvaikutus = enemmän marginaalia vaaditaan

3. **Tarkkaile marginaalitasoa** - Pidä marginaalitaso yli 200 % turvallisuuden vuoksi

4. **Käytä get_free_margin()** - Yksinkertaisempi kuin equity - margin -laskenta

5. **Laske ennen kaupankäyntiä** - Käytä `calculate_required_margin()` kauppojen suunnitteluun

---

## 📚 Katso myös

- [get_free_margin](get_free_margin.md) - Hae kaupankäyntiin käytettävissä oleva marginaali
- [get_margin_level](get_margin_level.md) - Hae marginaalitaso prosentteina
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Laske kaupan vaatima marginaali
