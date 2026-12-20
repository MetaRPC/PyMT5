# Hae tilin saldo (`get_balance`)

> **Sugar-metodi:** Palauttaa nykyisen tilin saldon yhdellä rivillä.

**API-tiedot:**

* **Metodi:** `sugar.get_balance()`
* **Palauttaa:** Nykyinen saldo tyyppinä `float`
* **Kerros:** KORKEA (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_balance(self) -> float
```

---

## ℹ️ Syöte / Tuloste

| Syöte | Tyyppi | Kuvaus |
|-------|------|-------------|
| *Ei mitään* | - | Ei vaadi parametreja |

| Tuloste | Tyyppi | Kuvaus |
|--------|------|-------------|
| `balance` | `float` | Nykyinen tilin saldo |

---

## 🏛️ Perusasiat

* **Mikä se on:** Hakee tilisi saldon - rahat, jotka sinulla on ennen avoimien positioiden huomioimista.
* **Miksi tarvitset sitä:** Tarkista käytettävissä olevat varat, laske riskisummat, validoi ennen kaupankäyntiä.
* **Järkevyystarkistus:** Saldo <= Equity (equity sisältää kelluvan P/L:n).

---

## ⚡ Konepellin alla

Tämä metodi havainnollistaa kolmikerrosarkkitehtuuria käytännössä:

```
MT5Sugar.get_balance()
    ↓ kutsuu
MT5Service.get_account_summary()
    ↓ kutsuu
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5-terminaali
```

**Mitä tapahtuu:**

1. **Sugar-kerros:** Yksinkertainen asynkroninen metodi ilman parametreja
2. **Service-kerros:** Kutsuu `account_summary()` ja poimii `balance`-kentän AccountSummary-dataclassista
3. **Account-kerros:** Tekee gRPC-kutsun MT5-terminaaliin, palauttaa protobuf-Data-olion
4. **Tulos:** Valmis float-arvo käyttöä varten

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Milloin käyttää

**Ennen kaupankäyntiä** - Tarkista, onko sinulla tarpeeksi varoja

**Riskilaskenta** - Laske position koko saldon perusteella

**Seuranta** - Seuraa tilin arvoa

**Raportointi** - Luo tiliraportteja

**Validointi** - Varmista riittävät varat kaupankäyntiin

---

## 🔗 Käyttöesimerkit

### 1) Peruskäyttö

```python
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
# Tuloste: Saldo: $10000.00
```

---

### 2) Tarkista ennen kaupankäyntiä

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Riittämätön saldo kaupankäyntiin")
    return

print("Saldo riittävä - jatketaan kauppaa")
```

---

### 3) Laske riskisumma

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Saldo:       ${balance:.2f}")
print(f"Riski (2%):  ${risk_amount:.2f}")

# Parempi: käytä calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Lot-koko:    {lot_size:.2f}")
```

---

## Liittyvät metodit

**Muut saldometodit:**

* `get_equity()` - Saldo + kelluva P/L
* `get_margin()` - Käytetty marginaali
* `get_free_margin()` - Käytettävissä oleva marginaali kaupankäyntiin
* `get_floating_profit()` - Nykyinen kelluva voitto/tappio
* `get_account_info()` - Hae kaikki tilin tiedot kerralla

**Suositeltu kaava:**

```python
# Sen sijaan, että kutsuisit get_balance, get_equity jne. erikseen:
account_info = await sugar.get_account_info()
# Nyt sinulla on: balance, equity, margin, free_margin, profit jne.
```

---

## Yleiset sudenkuopat

### 1) Balancen ja Equityn sekoittaminen

```python
# VÄÄRIN - käytetään Balancea, kun tarvitaan Equity
balance = await sugar.get_balance()  # Ei sisällä avoimia positioita!

# OIKEIN - käytä Equitya tilin kokonaisarvoon
equity = await sugar.get_equity()  # Sisältää kelluvan P/L:n
```

### 2) await-kutsun käyttämättä jättäminen

```python
# VÄÄRIN - unohtuu await
balance = sugar.get_balance()  # Palauttaa korutiinin, ei floatia!

# OIKEIN - käytä aina await asynkronisten metodien kanssa
balance = await sugar.get_balance()
```

---

## Vinkit

1. **Käytä get_account_info()** - Tehokkaampi kuin useiden metodien kutsuminen

2. **Balance riskilaskentaan** - Käytä saldoa (ei equitya) position koon määritykseen

3. **Tarkista ennen kaupankäyntiä** - Varmista aina riittävä saldo

4. **Seuraa muutoksia** - Seuraa saldoa suorituskyvyn mittaamiseksi

5. **Equity on todellisuus** - Balance on historiallinen, Equity on nykyinen

---

## 📚 Katso myös

- [get_equity](get_equity.md) - Hae equity (saldo + kelluva P/L)
- [get_account_info](get_account_info.md) - Hae kaikki tilin tiedot kerralla
