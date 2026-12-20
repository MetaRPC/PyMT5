# Szabad margin lekérése (`get_free_margin`)

> **Sugar metódus:** Egy sorban visszaadja az új pozíciókhoz elérhető margint.

**API információk:**

* **Metódus:** `sugar.get_free_margin()`
* **Visszatér:** Szabad margin `float` értékként
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Bemenet / Kimenet

| Bemenet | Típus | Leírás |
|-------|------|-------------|
| *Nincs* | - | Nincs szükség paraméterre |

| Kimenet | Típus | Leírás |
|--------|------|-------------|
| `free_margin` | `float` | Kereskedéshez elérhető margin |

---

## 🏛️ Lényeg

* **Mi ez:** Equity mínusz felhasznált margin — az új pozíciók nyitásához elérhető tőke.
* **Miért kell:** Elég margin ellenőrzése trade nyitás előtt.
* **Képlet:** Free Margin = Equity − Used Margin

---

## ⚡ A motorháztető alatt

```
MT5Sugar.get_free_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**Mi történik:**

1. **Sugar réteg:** Service hívás ACCOUNT_MARGIN_FREE konstanssal
2. **Service réteg:** Specifikus property kérés az accounttól
3. **Account réteg:** gRPC hívás property enummal
4. **Eredmény:** Az MT5 által számolt elérhető margin

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Mikor használd

**Kereskedés előtt** — Mindig ellenőrizd új pozíció előtt

**Pozícióméretezés** — Maximális biztonságos volumen

**Kockázatkezelés** — Elég margin puffer

**Több megbízás** — Margin a tervezett trade-ekhez

**Hibák megelőzése** — „not enough money” elkerülése

---

## 🔗 Példák

### 1) Ellenőrzés pozíció nyitás előtt

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Insufficient margin to trade")
    return

# Safe to proceed
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Maximális pozícióméret számítása

```python
free_margin = await sugar.get_free_margin()
# Assume 1 lot requires ~1000 margin
max_lots = free_margin / 1000

print(f"Free Margin:  ${free_margin:.2f}")
print(f"Max Lots:     {max_lots:.2f}")

# Better: use calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Margin egészség monitorozása

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:       ${equity:.2f}")
print(f"Used Margin:  ${margin:.2f}")
print(f"Free Margin:  ${free_margin:.2f}")
print(f"Margin Level: {margin_level:.0f}%")

if free_margin < 500:
    print("WARNING: Low free margin!")
```

---

## Kapcsolódó metódusok

**Margin kapcsolatos metódusok:**

* `get_margin()` — Aktuálisan felhasznált margin
* `get_equity()` — Teljes számlaérték
* `get_margin_level()` — Margin szint százalék
* `calculate_required_margin()` — Margin tervezett trade-hez
* `can_open_position()` — Validálás, hogy a trade lehetséges-e

**Margin ellenőrzési minta:**
```python
# Manual check
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Safe to trade
    pass

# Or use helper
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Gyakori buktatók

### 1) Margin ellenőrzés nélküli kereskedés

```python
# WRONG - trading without margin check
ticket = await sugar.buy_market("EURUSD", 1.0)  # Might fail!

# CORRECT - verify free margin first
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Rough estimate
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Elavult margin érték használata

```python
# WRONG - checking once and reusing
free_margin = await sugar.get_free_margin()
# ... later ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Margin might have changed!

# CORRECT - check before each trade
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Pro tippek

1. **Mindig ellenőrizd** — Soha ne trade-elj szabad margin ellenőrzés nélkül

2. **Használd a calculate_required_margin()-t** — Pontosabb, mint durva becslés

3. **Tarts puffert** — Ne használd a szabad margin 100%-át (20–30% biztonság)

4. **A margin változik** — Szabad margin minden ár ticknél frissül

5. **Használd a can_open_position()-t** — Margin check + más validációk

---

## 📚 Lásd még

- [get_margin](get_margin.md) — Felhasznált margin
- [get_margin_level](get_margin_level.md) — Margin szint százalék
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — Szükséges margin trade-hez
