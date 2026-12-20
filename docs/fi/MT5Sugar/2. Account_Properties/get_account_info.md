# Hae tilin tiedot (`get_account_info`)

> **Sugar-metodi:** Palauttaa täydelliset tilin tiedot jäsenneltynä dataclassina.

**API-tiedot:**

* **Metodi:** `sugar.get_account_info()`
* **Palauttaa:** `AccountInfo`-dataclass, jossa on 10 kenttää
* **Kerros:** KORKEA (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Syöte / Tuloste

| Syöte | Tyyppi | Kuvaus |
|-------|------|-------------|
| *Ei mitään* | - | Ei vaadi parametreja |

| Tuloste | Tyyppi | Kuvaus |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Täydelliset tilin tiedot |

**AccountInfo-kentät:**

- `login` (int) - Tilinumero
- `balance` (float) - Tilin saldo
- `equity` (float) - Nykyinen equity
- `profit` (float) - Kelluva P/L
- `margin` (float) - Käytetty marginaali
- `free_margin` (float) - Vapaa marginaali
- `margin_level` (float) - Marginaalitaso %
- `leverage` (int) - Tilin vipuvaikutus
- `currency` (str) - Tilin valuutta
- `company` (str) - Brokerin nimi

---

## 🏛️ Perusasiat

* **Mikä se on:** Yksittäinen metodi KAIKKIEN tilin tietojen hakemiseen kerralla.
* **Miksi tarvitset sitä:** Tehokkaampi kuin yli 10 erillisen metodin kutsuminen.
* **Etu:** Yksi API-kutsu useiden pyyntöjen sijaan.

---

## ⚡ Konepellin alla

```
MT5Sugar.get_account_info()
    ↓ kutsuu
MT5Service.get_account_summary()
    ↓ kutsuu useita
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 kutsua sisäisesti)
AccountHelperService + AccountInformationService
    ↓ MT5-terminaali
```

**Mitä tapahtuu:**

1. **Sugar-kerros:** Kutsuu palvelua, käärii tuloksen AccountInfo-dataclassiin
2. **Service-kerros:** Tekee 5 sisäistä gRPC-kutsua, palauttaa AccountSummaryn
3. **Account-kerros:** Yhdistää account_summary() + 4 account_info_double()-kutsua
4. **Tulos:** Täydellinen tilin tilannekuva yhdessä dataclassissa

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Milloin käyttää

**Tilin kojelauta** - Näytä kaikki tilin mittarit

**Riskitarkistukset** - Varmista useita parametreja kerralla

**Lokitus** - Tallenna tilin täydellinen tila

**Päätöksenteko** - Käytä kaikkia tietoja kaupankäyntilogiikkaan

**Tehokkuus** - Korvaa useita yksittäisiä kutsuja

---

## 🔗 Käyttöesimerkit

### 1) Hae kaikki tilin tiedot kerralla

```python
info = await sugar.get_account_info()

print(f"Tili:      {info.login}")
print(f"Saldo:      ${info.balance:.2f}")
print(f"Equity:       ${info.equity:.2f}")
print(f"Voitto:       ${info.profit:+.2f}")
print(f"Vapaa marginaali:  ${info.free_margin:.2f}")
print(f"Marginaalitaso: {info.margin_level:.2f}%")
print(f"Vipuvaikutus:     1:{info.leverage}")
print(f"Valuutta:     {info.currency}")
```

---

### 2) Tehokas vs. tehoton lähestymistapa

```python
# TEHOTON - 6 erillistä kutsua
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# TEHOKAS - 1 kutsu hakee kaiken
info = await sugar.get_account_info()
# Pääsy: info.balance, info.equity, info.margin jne.
```

---

### 3) Täydellinen tilin kuntotarkistus

```python
info = await sugar.get_account_info()

print("=" * 50)
print("TILIN KUNTORAPORTTI")
print("=" * 50)
print(f"Broker:        {info.company}")
print(f"Tili:       {info.login}")
print(f"Valuutta:      {info.currency}")
print(f"Vipuvaikutus:      1:{info.leverage}")
print("-" * 50)
print(f"Saldo:       ${info.balance:>12,.2f}")
print(f"Equity:        ${info.equity:>12,.2f}")
print(f"Voitto/Tappio:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Käytetty marginaali:   ${info.margin:>12,.2f}")
print(f"Vapaa marginaali:   ${info.free_margin:>12,.2f}")
print(f"Marginaalitaso:  {info.margin_level:>11.2f}%")
print("=" * 50)

# Kunnon arviointi
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "LOW MARGIN"
else:
    status = "HEALTHY"

print(f"Tila: {status}")
```

---

## Liittyvät metodit

**Yksittäiset getterit (vähemmän tehokkaita):**

* `get_balance()` - Vain saldo
* `get_equity()` - Vain equity
* `get_margin()` - Vain marginaali
* `get_free_margin()` - Vain vapaa marginaali
* `get_margin_level()` - Vain marginaalitaso
* `get_floating_profit()` - Vain kelluva P/L

**Paras käytäntö:**

```python
# Jos tarvitset 1-2 arvoa:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Jos tarvitset 3 tai useampia arvoja:
info = await sugar.get_account_info()
# Käytä info.balance, info.equity, info.margin jne.
```

---

## Yleiset sudenkuopat

### 1) Useiden kutsujen tekeminen, kun yksi riittää

```python
# VÄÄRIN - tuhlailevaa
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 erillistä gRPC-edestakaista matkaa!

# OIKEIN - tehokas
info = await sugar.get_account_info()
# 1 kutsu, pääsy kaikkiin kenttiin
```

### 2) Dataclassin väärä käyttö

```python
# VÄÄRIN - luodaan uudelleen jotain mikä on jo olemassa
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Käytä vain info-oliota suoraan!

# OIKEIN - käytä dataclassia sellaisenaan
info = await sugar.get_account_info()
print(f"Saldo: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## Vinkit

1. **Käytä kojelaudoissa** - Täydellinen tilin täydellisen tilan näyttämiseen

2. **Välimuisti tehokkuuden vuoksi** - Jos tarvitset useita kenttiä, kutsu kerran ja käytä uudelleen

3. **Dataclassin edut** - Tyyppivihjeet, automaattitäydennys IDE:ssä

4. **Tarkista marginaalin kunto** - Käytä `margin_level`- ja `free_margin`-arvoja riskien seurantaan

5. **Yhden kutsun etu** - Tehokkaampi kuin useat yksittäiset metodikutsut

---

## 📚 Katso myös

- [get_balance](get_balance.md) - Hae nykyinen tilin saldo
- [get_equity](get_equity.md) - Hae equity (saldo + kelluva P/L)
- [get_margin](get_margin.md) - Hae käytetty marginaali
