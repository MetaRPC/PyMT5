# balance-ominaisuus (`balance`)

> **Asynkroninen ominaisuus:** Vaihtoehtoinen syntaksi metodille `get_balance()`.

**API-tiedot:**

* **Ominaisuus:** `await sugar.balance`
* **Palauttaa:** Nykyinen saldo tyyppinä `float`
* **Kerros:** KORKEA (MT5Sugar)

---

## Ominaisuuden signatuuri

```python
@property
async def balance(self) -> float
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

* **Mikä se on:** Python-ominaisuussyntaksi saldon hakemiseen.
* **Miksi käyttää:** Siistimpi, Python-tyylisempi syntaksi kuin `get_balance()`.
* **Ero:** `await sugar.balance` vs. `await sugar.get_balance()` - molemmat ovat identtisiä.

---

## ⚡ Konepellin alla

```
await sugar.balance
    ↓ kutsuu sisäisesti
sugar.get_balance()
    ↓ kutsuu
MT5Service.get_account_summary()
    ↓ kutsuu
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5-terminaali
```

**Mitä tapahtuu:**

1. **Ominaisuus:** Välittää `get_balance()`-metodille
2. **Sama ketju:** Identtinen `get_balance()`-metodin suoran kutsumisen kanssa

**Liittyvät tiedostot:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Milloin käyttää

**Siistimpi syntaksi** - Kun pidät ominaisuustyylistä

**Nopea pääsy** - Lyhyempi koodi saldon tarkistuksiin

**Python-tyylinen koodi** - Luonnollisempi Python-syntaksi

---

## 🔗 Käyttöesimerkit

### 1) Ominaisuus- vs. metodisyntaksi

```python
# Ominaisuuden käyttö (siistimpi)
balance = await sugar.balance
print(f"Saldo: ${balance:.2f}")

# Metodin käyttö (perinteinen)
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")

# Molemmat ovat IDENTTISIÄ
```

---

### 2) Käyttö lausekkeissa

```python
# Ominaisuussyntaksi näyttää siistimmältä
if await sugar.balance < 1000:
    print("Matala saldo")

# vs. metodisyntaksi
if await sugar.get_balance() < 1000:
    print("Matala saldo")
```

---

### 3) Useita ominaisuuksia yhdessä

```python
# Erittäin siistiä ominaisuuksilla
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Saldo: ${balance:.2f}")
print(f"Equity:  ${equity:.2f}")
print(f"Voitto:  ${profit:+.2f}")
```

---

## Liittyvät ominaisuudet

**Muut asynkroniset ominaisuudet:**

* `equity` - Nykyinen equity
* `margin` - Käytetty marginaali
* `free_margin` - Vapaa marginaali
* `margin_level` - Marginaalitaso %
* `profit` - Kelluva voitto/tappio

**Vastaavat metodit:**

* `get_balance()` - Sama tulos, eri syntaksi
* `get_account_info()` - Hae kaikki tilin tiedot kerralla

---

## Yleiset sudenkuopat

### 1) await-kutsun unohtaminen

```python
# VÄÄRIN - await puuttuu
balance = sugar.balance  # Palauttaa korutiinin!

# OIKEIN - käytä aina await ominaisuuksien kanssa
balance = await sugar.balance
```

### 2) Ominaisuuden asettamisen yrittäminen

```python
# VÄÄRIN - ominaisuudet ovat vain luettavia
sugar.balance = 10000  # Ei sallittu!

# Ominaisuudet ovat vain LUKEMISTA varten
balance = await sugar.balance  # Oikein
```

---

## Vinkit

1. **Valitse tyylisi** - Ominaisuudet vs. metodit - molemmat toimivat identtisesti

2. **Edelleen asynkroninen** - Ominaisuuksia on odotettava awaitilla aivan kuten metodeja

3. **Vain luku** - Arvoja ei voi asettaa ominaisuuksien kautta

4. **IDE-tuki** - Ominaisuudet näkyvät automaattitäydennyksessä

5. **Käytä get_account_info()** - Tehokkaampi useille arvoille

---

## 📚 Katso myös

- [get_balance](get_balance.md) - Metodityylinen pääsy saldoon
- [get_equity](get_equity.md) - Hae equity (saldo + kelluva P/L)
