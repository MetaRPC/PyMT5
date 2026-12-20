# Margin szint lekérése (`get_margin_level`)

> **Sugar metódus:** Egy sorban visszaadja a margin szint százalékot (Equity/Margin × 100).

**API információk:**

* **Metódus:** `sugar.get_margin_level()`
* **Visszatér:** Margin szint `float` értékként (százalék)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Bemenet / Kimenet

| Bemenet | Típus | Leírás |
|-------|------|-------------|
| *Nincs* | - | Nincs szükség paraméterre |

| Kimenet | Típus | Leírás |
|--------|------|-------------|
| `margin_level` | `float` | Margin szint százalék |

---

## 🏛️ Lényeg

* **Mi ez:** Az equity és a felhasznált margin aránya százalékban.
* **Miért kell:** Számla egészségének monitorozása, margin call elkerülése.
* **Képlet:** Margin Level = (Equity / Used Margin) × 100

---

## ⚡ A motorháztető alatt

```
MT5Sugar.get_margin_level()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**Mi történik:**

1. **Sugar réteg:** Service hívás ACCOUNT_MARGIN_LEVEL konstanssal
2. **Service réteg:** Margin level property kérés
3. **Account réteg:** gRPC hívás a terminalhoz
4. **Eredmény:** Az MT5 által előre számolt margin szint

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Mikor használd

**Kockázat monitoring** — Folyamatos számla biztonság ellenőrzés

**Stop-out megelőzés** — Kényszerzárás elkerülése

**Pozíciókezelés** — Mikor zárj vagy csökkents

**Kereskedési limitek** — Minimális margin szint küszöbök

**Automatizált rendszerek** — Riasztások/akciók szint alapján

---

## 🔗 Példák

### 1) Alap margin szint ellenőrzés

```python
margin_level = await sugar.get_margin_level()
print(f"Margin Level: {margin_level:.2f}%")

if margin_level < 200:
    print("WARNING: Low margin level")
# Output: Margin Level: 450.00%
```

---

### 2) Kockázat alapú pozíciókezelés

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("CRITICAL: Stop-out imminent!")
    # Close losing positions
    await sugar.close_all_positions()
elif margin_level < 200:
    print("WARNING: Reduce exposure")
    # Close 50% of positions
elif margin_level > 500:
    print("Safe to trade")
```

---

### 3) Teljes margin dashboard

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("MARGIN HEALTH DASHBOARD")
print("=" * 40)
print(f"Equity:        ${equity:>10,.2f}")
print(f"Used Margin:   ${margin:>10,.2f}")
print(f"Free Margin:   ${free_margin:>10,.2f}")
print(f"Margin Level:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"Status: {status}")
```

---

## Kapcsolódó metódusok

**Margin elemző metódusok:**

* `get_equity()` — Teljes számlaérték
* `get_margin()` — Felhasznált margin
* `get_free_margin()` — Elérhető margin
* `get_balance()` — Számlaegyenleg
* `get_account_info()` — Összes számlaadat egyszerre

**Margin szintek megértése:**
```python
# Manual calculation
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Or get directly from MT5
margin_level = await sugar.get_margin_level()

# Both should match
```

---

## Gyakori buktatók

### 1) Margin szint küszöbök nem értése

```python
# WRONG - not knowing broker limits
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Need to close positions")  # Too late!

# CORRECT - act early
if margin_level < 200:
    print("Reduce exposure now")
elif margin_level < 100:
    print("CRITICAL: Close positions immediately")
```

### 2) Nulla margin eset figyelmen kívül hagyása

```python
# WRONG - division by zero when no positions
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Error if margin = 0!

# CORRECT - use get_margin_level() or check first
margin_level = await sugar.get_margin_level()
# Or manual with check:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Pro tippek

1. **Broker küszöbök** — Tipikus stop-out: 20–50%, margin call: 80–100%

2. **Folyamatos monitorozás** — Élő kereskedésben néhány percenként

3. **Állíts be riasztásokat** — Figyelmeztetés 200%, 150%, 100%-nál

4. **Cselekedj korán** — Ne várd a margin callt — csökkents 200%-nál

5. **Nulla = nincs pozíció** — Margin szint 0, ha nincs nyitott pozíció

---

## 📚 Lásd még

- [get_margin](get_margin.md) — Felhasznált margin
- [get_free_margin](get_free_margin.md) — Elérhető margin kereskedéshez
- [get_equity](get_equity.md) — Equity (egyenleg + lebegő P/L)
