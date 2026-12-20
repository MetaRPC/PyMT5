# Számlaegyenleg lekérése (`get_balance`)

> **Sugar metódus:** Egy sorban visszaadja az aktuális számlaegyenleget.

**API információk:**

* **Metódus:** `sugar.get_balance()`
* **Visszatér:** Az aktuális egyenleg `float` értékként
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_balance(self) -> float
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

* **Mi ez:** Lekéri a számlaegyenlegedet — a nyitott pozíciók figyelmen kívül hagyása előtt rendelkezésre álló pénz.
* **Miért kell:** Elérhető tőke ellenőrzése, kockázati összegek számítása, kereskedés előtti validálás.
* **Ésszerűségellenőrzés:** Egyenleg <= Equity (az equity tartalmazza a lebegő P/L-t).

---

## ⚡ A motorháztető alatt

Ez a metódus a háromszintű architektúrát mutatja működés közben:

```
MT5Sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Mi történik:**

1. **Sugar réteg:** Egyszerű async metódus paraméterek nélkül
2. **Service réteg:** Meghívja az `account_summary()`-t, és kinyeri a `balance` mezőt az AccountSummary dataclassból
3. **Account réteg:** gRPC hívás az MT5 terminálhoz, protobuf Data objektumot ad vissza
4. **Eredmény:** Tiszta float érték, azonnal használható

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Mikor használd

**Kereskedés előtt** — Ellenőrizd, van-e elég tőke

**Kockázatszámítás** — Pozícióméret számítása az egyenleg alapján

**Monitoring** — Számlaérték követése

**Riportálás** — Számlariportok generálása

**Validálás** — Kereskedéshez elég fedezet biztosítása

---

## 🔗 Példák

### 1. példa: Alap használat

```python
balance = await sugar.get_balance()
print(f"Balance: ${balance:.2f}")
# Output: Balance: $10000.00
```

---

### 2. példa: Ellenőrzés kereskedés előtt

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Insufficient balance for trading")
    return

print("Balance sufficient - proceeding with trade")
```

---

### 3. példa: Kockázati összeg számítása

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Balance:     ${balance:.2f}")
print(f"Risk (2%):   ${risk_amount:.2f}")

# Jobb: használd a calculate_position_size()-t
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Lot size:    {lot_size:.2f}")
```

---

## Kapcsolódó metódusok

**További egyenleggel kapcsolatos metódusok:**

* `get_equity()` — Egyenleg + lebegő P/L
* `get_margin()` — Felhasznált margin
* `get_free_margin()` — Kereskedéshez elérhető margin
* `get_floating_profit()` — Aktuális lebegő profit/veszteség
* `get_account_info()` — Összes számlaadat egyszerre

**Ajánlott minta:**

```python
# Ahelyett, hogy külön hívnád a get_balance, get_equity stb. metódusokat:
account_info = await sugar.get_account_info()
# Most már van: balance, equity, margin, free_margin, profit, stb.
```

---

## Gyakori buktatók

### 1) Egyenleg és equity összekeverése

```python
# HIBÁS — Egyenleget használsz, amikor equity kell
balance = await sugar.get_balance()  # Nem tartalmazza a nyitott pozíciókat!

# HELYES — Equity a teljes számlaértékhez
equity = await sugar.get_equity()  # Tartalmazza a lebegő P/L-t
```

### 2) await kihagyása

```python
# HIBÁS — elfelejtett await
balance = sugar.get_balance()  # Coroutine-t ad vissza, nem float-ot!

# HELYES — mindig awaiteld az async metódusokat
balance = await sugar.get_balance()
```

---

## Pro tippek

1. **Használd a get_account_info()-t** — Hatékonyabb, mint több metódus külön hívása

2. **Egyenleg kockázatszámításhoz** — Pozícióméretezéshez az egyenleget használd (ne az equity-t)

3. **Ellenőrzés kereskedés előtt** — Mindig igazold, hogy van elég egyenleg

4. **Változások követése** — Egyenleg monitorozása a teljesítmény méréséhez

5. **Az equity a valóság** — Az egyenleg múltbeli, az equity az aktuális állapot

---

## 📚 Lásd még

- [get_equity](get_equity.md) — Equity lekérése (egyenleg + lebegő P/L)
- [get_account_info](get_account_info.md) — Összes számlaadat egyszerre