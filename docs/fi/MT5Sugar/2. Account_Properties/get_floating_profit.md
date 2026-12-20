# Hae kelluva voitto (`get_floating_profit`)

> **Sugar-metodi:** Palauttaa kaikkien avoimien positioiden realisoitumattoman P/L:n yhteensä.

**API-tiedot:**

* **Metodi:** `sugar.get_floating_profit()`
* **Palauttaa:** Kelluva voitto/tappio tyyppinä `float`
* **Kerros:** KORKEA (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Syöte / Tuloste

| Syöte | Tyyppi | Kuvaus |
|-------|------|-------------|
| *Ei mitään* | - | Ei vaadi parametreja |

| Tuloste | Tyyppi | Kuvaus |
|--------|------|-------------|
| `profit` | `float` | Kelluva voitto (positiivinen) tai tappio (negatiivinen) yhteensä |

---

## 🏛️ Perusasiat

* **Mikä se on:** Kaikkien avoimien positioiden realisoitumattoman voiton/tappion summa.
* **Miksi tarvitset sitä:** Seuraa reaaliaikaista suoritusta sulkematta positioita.
* **Kaava:** Kelluva P/L = Equity - Balance

---

## ⚡ Konepellin alla

```
MT5Sugar.get_floating_profit()
    ↓ kutsuu
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ kutsuu
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5-terminaali
```

**Mitä tapahtuu:**

1. **Sugar-kerros:** Kutsuu palvelua ACCOUNT_PROFIT-vakiolla
2. **Service-kerros:** Pyytää profit-ominaisuutta tililtä
3. **Account-kerros:** gRPC-kutsu terminaaliin
4. **Tulos:** Kaikkien avoimien positioiden P/L:n summa, päivittyy jokaisella tickillä

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Milloin käyttää

**Suorituskyvyn seuranta** - Seuraa voittoja sulkematta

**Riskienhallinta** - Tarkista, ylittävätkö tappiot rajat

**Take Profit -päätökset** - Päätä, milloin sulkea voitolliset positiot

**Stop Loss -seuranta** - Seuraa, ovatko tappiot hyväksyttäviä

**Kojelautanäyttö** - Näytä tilin reaaliaikainen P/L

---

## 🔗 Käyttöesimerkit

### 1) Perustason kelluvan P/L:n tarkistus

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Voitto: +${profit:.2f}")
else:
    print(f"Tappio: ${profit:.2f}")

# Tuloste: Voitto: +$125.50
```

---

### 2) Seuraa suoritusta suhteessa saldoon

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Varmista: equityn tulisi olla sama kuin balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Alkusaldo: ${balance:.2f}")
print(f"Kelluva P/L:     ${floating_pl:+.2f}")
print(f"Nykyinen Equity:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Tuotto:           {profit_percent:+.2f}%")
```

---

### 3) Riskienhallinta - sulje, jos tappioraja ylittyy

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Saldo:      ${balance:.2f}")
print(f"Kelluva P/L: ${floating_pl:+.2f}")
print(f"Maksimitappio:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Tappioraja ylittyi - suljetaan kaikki positiot")
    await sugar.close_all_positions()
```

---

## Liittyvät metodit

**P/L-seurantametodit:**

* `get_balance()` - Alkupääoma + suljetut kaupat
* `get_equity()` - Balance + kelluva P/L
* `get_total_profit()` - Alias metodille get_floating_profit()
* `get_profit_by_symbol()` - Tietyn symbolin P/L
* `get_profit()` - Historiallinen voitto ajanjaksolta

**P/L-suhteet:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Nämä ovat yhtäpitäviä:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Yleiset sudenkuopat

### 1) Kelluvan ja realisoituneen voiton sekoittaminen

```python
# VÄÄRIN - kelluva voitto EI ole realisoitunut
floating_pl = await sugar.get_floating_profit()
print(f"Tienasin ${floating_pl:.2f}")  # Ei vielä!

# OIKEIN - vain kun positiot on suljettu
balance_before = await sugar.get_balance()
# ... sulje positiot ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Realisoitunut voitto: ${realized_profit:.2f}")
```

### 2) Negatiivisten arvojen käsittelemättä jättäminen

```python
# VÄÄRIN - oletetaan, että voitto on aina positiivinen
profit = await sugar.get_floating_profit()
print(f"Voitto: ${profit:.2f}")  # Hämmentävää jos negatiivinen!

# OIKEIN - näytä etumerkki selvästi
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Voitto: +${profit:.2f}")
else:
    print(f"Tappio: ${profit:.2f}")
```

---

## Vinkit

1. **Päivittyy reaaliajassa** - Kelluva P/L muuttuu jokaisella hintatickillä

2. **Ei realisoidu ennen sulkemista** - Kelluva voitto voi kadota ennen sulkemista

3. **Käytä seurantaan** - Seuraa, mutta älä luota siihen päätöksissä

4. **Equity-kaava** - Equity = Balance + kelluva P/L (aina)

5. **Symbolikohtainen seuranta** - Käytä `get_profit_by_symbol()` yksittäisille symboleille

---

## 📚 Katso myös

- [get_equity](get_equity.md) - Hae equity (saldo + kelluva P/L)
- [get_balance](get_balance.md) - Hae nykyinen tilin saldo
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - Hae tietyn symbolin voitto
