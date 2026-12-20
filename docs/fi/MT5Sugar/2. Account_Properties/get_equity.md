# Hae tilin equity (`get_equity`)

> **Sugar-metodi:** Palauttaa nykyisen equityn (saldo + kelluva P/L) yhdellä rivillä.

**API-tiedot:**

* **Metodi:** `sugar.get_equity()`
* **Palauttaa:** Nykyinen equity tyyppinä `float`
* **Kerros:** KORKEA (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_equity(self) -> float
```

---

## ℹ️ Syöte / Tuloste

| Syöte | Tyyppi | Kuvaus |
|-------|------|-------------|
| *Ei mitään* | - | Ei vaadi parametreja |

| Tuloste | Tyyppi | Kuvaus |
|--------|------|-------------|
| `equity` | `float` | Nykyinen equity (saldo + kelluva voitto) |

---

## 🏛️ Perusasiat

* **Mikä se on:** Tilin nykyinen arvo, mukaan lukien avoimien positioiden kelluva voitto/tappio.
* **Miksi tarvitset sitä:** Tilin reaaliaikainen arvo, marginaalitason laskelmat, riskienhallinta.
* **Kaava:** Equity = Balance + kelluva voitto - kelluva tappio

---

## ⚡ Konepellin alla

```
MT5Sugar.get_equity()
    ↓ kutsuu
MT5Service.get_account_summary()
    ↓ kutsuu
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5-terminaali
```

**Mitä tapahtuu:**

1. **Sugar-kerros:** Yksinkertainen asynkroninen metodi poimii equity-kentän
2. **Service-kerros:** Palauttaa AccountSummary-dataclassin
3. **Account-kerros:** gRPC-kutsu terminaaliin
4. **Tulos:** Saldo + kaikkien avoimien positioiden P/L

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Milloin käyttää

**Riskienhallinta** - Laske marginaalitaso ja käytettävissä olevat varat

**Positioiden seuranta** - Seuraa tilin reaaliaikaista arvoa

**Stop-outin esto** - Seuraa equitya margin callien välttämiseksi

**Suorituskyvyn seuranta** - Näe tilin kokonaisarvo avoimet kaupat mukaan lukien

**Ennen kaupankäyntiä** - Varmista riittävä equity uusille positioille

---

## 🔗 Käyttöesimerkit

### 1) Peruskäyttö

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# Tuloste: Equity: $10250.50
```

---

### 2) Vertaa balancea ja equitya

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Saldo:        ${balance:.2f}")
print(f"Equity:       ${equity:.2f}")
print(f"Kelluva P/L:  ${floating_pl:+.2f}")

# Tuloste:
# Saldo:        $10000.00
# Equity:       $10250.50
# Kelluva P/L:  +$250.50
```

---

### 3) Seuraa marginaalitasoa

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:        ${equity:.2f}")
    print(f"Marginaali:    ${margin:.2f}")
    print(f"Marginaalitaso:  {margin_level:.2f}%")

    if margin_level < 100:
        print("VAROITUS: Matala marginaalitaso!")
```

---

## Liittyvät metodit

**Tilin arvometodit:**

* `get_balance()` - Saldo ilman avoimia positioita
* `get_floating_profit()` - Vain avoimien positioiden P/L
* `get_margin()` - Käytetty marginaali
* `get_margin_level()` - Marginaalitaso prosentteina
* `get_account_info()` - Kaikki tilin tiedot kerralla

**Keskeinen ero:**
```python
# Balance: Mistä aloitit + suljetut kaupat
balance = await sugar.get_balance()

# Equity: Saldo + kelluva P/L (todellisuustarkistus)
equity = await sugar.get_equity()

# Erotus on avoimien positioidesi P/L
floating = equity - balance
```

---

## Yleiset sudenkuopat

### 1) Balancen käyttö equityn sijaan marginaalitarkistuksissa

```python
# VÄÄRIN - balance ei heijasta avoimia positioita
balance = await sugar.get_balance()
if balance < 1000:
    print("Vähän varoja")  # Saattaa olla väärin!

# OIKEIN - equity näyttää tilin todellisen arvon
equity = await sugar.get_equity()
if equity < 1000:
    print("Vähän varoja")  # Tarkka tarkistus
```

### 2) Kelluvien tappioiden huomiotta jättäminen

```python
# VÄÄRIN - tarkistetaan vain balance
balance = await sugar.get_balance()
print(f"Minulla on ${balance:.2f}")  # Harhaanjohtava, jos positiot ovat tappiolla

# OIKEIN - tarkista equity todellisuuden varalta
equity = await sugar.get_equity()
print(f"Todellinen arvo: ${equity:.2f}")  # Näyttää todellisen tilanteen
```

---

## Vinkit

1. **Equity on todellisuus** - Käytä aina equitya tilin nykyiseen arvoon

2. **Marginaalitason kaava** - (Equity / Margin) * 100

3. **Stop-outin tarkkailu** - Brokerit sulkevat positiot, kun marginaalitaso putoaa kynnyksen alle (tyypillisesti 20-50 %)

4. **Käytä get_account_info()** - Hae equity, balance ja margin kaikki kerralla

5. **Seuraa equityn muutoksia** - Seuraa equitya ajan myötä suorituskyvyn mittaamiseksi

---

## 📚 Katso myös

- [get_balance](get_balance.md) - Hae nykyinen tilin saldo
- [get_floating_profit](get_floating_profit.md) - Hae nykyinen kelluva voitto/tappio
- [get_margin_level](get_margin_level.md) - Hae marginaalitaso prosentteina
