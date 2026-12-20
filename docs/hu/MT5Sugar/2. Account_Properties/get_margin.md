# Felhasznált margin lekérése (`get_margin`)

> **Sugar metódus:** Egy sorban visszaadja az aktuálisan felhasznált margint (lefoglalt tőke).

**API információk:**

* **Metódus:** `sugar.get_margin()`
* **Visszatér:** Felhasznált margin `float` értékként
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_margin(self) -> float
```

---

## ℹ️ Bemenet / Kimenet

| Bemenet | Típus | Leírás |
|-------|------|-------------|
| *Nincs* | - | Nincs szükség paraméterre |

| Kimenet | Típus | Leírás |
|--------|------|-------------|
| `margin` | `float` | Aktuálisan felhasznált margin |

---

## 🏛️ Lényeg

* **Mi ez:** Az összes nyitott pozíció által lefoglalt margin összege.
* **Miért kell:** Elérhető margin ellenőrzése új trade előtt, margin szint számítása.
* **Képlet:** A jelenlegi nyitott pozíciók fenntartásához szükséges teljes margin.

---

## ⚡ A motorháztető alatt

```
MT5Sugar.get_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**Mi történik:**

1. **Sugar réteg:** Service hívás ACCOUNT_MARGIN konstanssal
2. **Service réteg:** Account hívás property_id-vel
3. **Account réteg:** gRPC hívás specifikus property enummal
4. **Eredmény:** Felhasznált margin floatként

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Mikor használd

**Kereskedés előtt** — Van-e szabad margin új pozíciókhoz

**Kockázatkezelés** — Margin használat vs számla méret

**Margin szint számítás** — (Equity / Margin) * 100

**Pozícióméretezés** — Ne lépd túl a margin limiteket

**Több pozíció** — Teljes margin kötelezettség követése

---

## 🔗 Példák

### 1) Alap használat

```python
margin = await sugar.get_margin()
print(f"Used Margin: ${margin:.2f}")
# Output: Used Margin: $500.00
```

---

### 2) Elérhető margin ellenőrzése kereskedés előtt

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:        ${equity:.2f}")
print(f"Used Margin:   ${margin:.2f}")
print(f"Free Margin:   ${free_margin:.2f}")

if free_margin < 100:
    print("Not enough free margin to trade")
```

---

### 3) Margin szint számítása

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Margin Level: {margin_level:.2f}%")

    if margin_level < 200:
        print("WARNING: Low margin level")
    elif margin_level < 100:
        print("DANGER: Stop-out risk!")
else:
    print("No open positions")
```

---

## Kapcsolódó metódusok

**Margin kapcsolatos metódusok:**

* `get_free_margin()` — Kereskedéshez elérhető margin
* `get_margin_level()` — Margin szint százalék
* `get_equity()` — Aktuális számlaérték
* `calculate_required_margin()` — Margin tervezett trade-hez
* `get_account_info()` — Összes számlaadat marginnal

**Margin számítás:**

```python
# Manual calculation
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Or use dedicated methods
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Gyakori buktatók

### 1) Margin és egyenleg összekeverése

```python
# WRONG - margin is not balance
margin = await sugar.get_margin()
print(f"I have ${margin:.2f}")  # This is locked, not available!

# CORRECT - use balance or equity
balance = await sugar.get_balance()
print(f"Balance: ${balance:.2f}")
```

### 2) Margin ellenőrzés nélküli kereskedés

```python
# WRONG - opening trade without margin check
ticket = await sugar.buy_market("EURUSD", 1.0)  # Might fail!

# CORRECT - verify free margin first
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Insufficient margin")
```

---

## Pro tippek

1. **Nulla margin = nincs pozíció** — Margin 0, ha nincs nyitott pozíció

2. **Margin nő alacsonyabb leverage-nél** — Alacsonyabb leverage = több szükséges margin

3. **Figyeld a margin szintet** — Tartsd 200% fölött biztonságért

4. **Használd a get_free_margin()-t** — Egyszerűbb, mint equity − margin

5. **Számolj kereskedés előtt** — `calculate_required_margin()` a tervezéshez

---

## 📚 Lásd még

- [get_free_margin](get_free_margin.md) — Elérhető margin kereskedéshez
- [get_margin_level](get_margin_level.md) — Margin szint százalék
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — Szükséges margin trade-hez
