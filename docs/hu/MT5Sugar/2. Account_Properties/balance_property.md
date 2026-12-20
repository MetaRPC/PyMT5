# Egyenleg tulajdonság (`balance`)

> **Aszinkron tulajdonság:** Alternatív szintaxis a `get_balance()` helyett.

**API információk:**

* **Tulajdonság:** `await sugar.balance`
* **Visszatér:** Az aktuális egyenleg `float` értékként
* **Réteg:** HIGH (MT5Sugar)

---

## Tulajdonság szignatúra

```python
@property
async def balance(self) -> float
```

---

## ℹ️ Bemenet / Kimenet

| Bemenet | Típus | Leírás |
|-------|------|-------------|
| *Nincs* | - | Nincs szükség paraméterre |

| Kimenet | Típus | Leírás |
|--------|------|-------------|
| `balance` | `float` | Aktuális számlaegyenleg |

---

## 🏛️ Lényeg

* **Mi ez:** Python property szintaxis az egyenleg lekéréséhez.
* **Miért használd:** Tisztább, pythonosabb szintaxis, mint a `get_balance()`.
* **Különbség:** `await sugar.balance` vs `await sugar.get_balance()` — mindkettő azonos.

---

## ⚡ A motorháztető alatt

```
await sugar.balance
    ↓ internally calls
sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**Mi történik:**

1. **Tulajdonság:** Továbbítja a `get_balance()` metódusnak
2. **Ugyanaz a lánc:** Megegyezik a közvetlen `get_balance()` hívással

**Kapcsolódó fájlok:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Mikor használd

**Tisztább szintaxis** — Ha a property stílust preferálod

**Gyors elérés** — Rövidebb kód egyenlegellenőrzéshez

**Pythonos kód** — Természetesebb Python szintaxis

---

## 🔗 Példák

### 1. példa: Tulajdonság vs metódus szintaxis

```python
# Tulajdonsággal (tisztább)
balance = await sugar.balance
print(f"Balance: ${balance:.2f}")

# Metódussal (hagyományos)
balance = await sugar.get_balance()
print(f"Balance: ${balance:.2f}")

# Mindkettő AZONOS
```

---

### 2. példa: Használat kifejezésekben

```python
# A property szintaxis tisztábban néz ki
if await sugar.balance < 1000:
    print("Low balance")

# vs metódus szintaxis
if await sugar.get_balance() < 1000:
    print("Low balance")
```

---

### 3. példa: Több tulajdonság együtt

```python
# Nagyon tiszta property-kkel
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Balance: ${balance:.2f}")
print(f"Equity:  ${equity:.2f}")
print(f"Profit:  ${profit:+.2f}")
```

---

## Kapcsolódó tulajdonságok

**További async tulajdonságok:**

* `equity` — Aktuális equity
* `margin` — Felhasznált margin
* `free_margin` — Szabad margin
* `margin_level` — Margin szint %
* `profit` — Lebegő profit/veszteség

**Ekvivalens metódusok:**

* `get_balance()` — Ugyanaz az eredmény, más szintaxis
* `get_account_info()` — Összes számlaadat egyszerre

---

## Gyakori buktatók

### 1) await elfelejtése

```python
# HIBÁS — hiányzó await
balance = sugar.balance  # Coroutine-t ad vissza!

# HELYES — mindig awaiteld a property-ket
balance = await sugar.balance
```

### 2) Tulajdonság írása

```python
# HIBÁS — a property-k csak olvashatók
sugar.balance = 10000  # Nem engedélyezett!

# A property-k CSAK OLVASÁSRA
balance = await sugar.balance  # Helyes
```

---

## Pro tippek

1. **Válaszd a stílusod** — Property vs metódus — mindkettő azonosan működik

2. **Továbbra is async** — A property-ket is awaitelni kell, mint a metódusokat

3. **Csak olvasható** — Property-n keresztül nem állíthatsz értéket

4. **IDE támogatás** — A property-k megjelennek az automatikus kiegészítésben

5. **Használd a get_account_info()-t** — Hatékonyabb több értékhez

---

## 📚 Lásd még

- [get_balance](get_balance.md) — Egyenleg metódus stílusú elérése
- [get_equity](get_equity.md) — Equity lekérése (egyenleg + lebegő P/L)