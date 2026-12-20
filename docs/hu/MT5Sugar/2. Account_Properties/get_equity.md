# Számla equity lekérése (`get_equity`)

> **Sugar metódus:** Egy sorban visszaadja az aktuális equity-t (egyenleg + lebegő P/L).

**API információk:**

* **Metódus:** `sugar.get_equity()`
* **Visszatér:** Az aktuális equity `float` értékként
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_equity(self) -> float
```

---

## ℹ️ Bemenet / Kimenet

| Bemenet | Típus | Leírás |
|-------|------|-------------|
| *Nincs* | - | Nincs szükség paraméterre |

| Kimenet | Típus | Leírás |
|--------|------|-------------|
| `equity` | `float` | Aktuális equity (egyenleg + lebegő profit) |

---

## 🏛️ Lényeg

* **Mi ez:** A számla aktuális értéke a nyitott pozíciók lebegő profit/veszteségével együtt.
* **Miért kell:** Valós idejű számlaérték, margin szint számítások, kockázatkezelés.
* **Képlet:** Equity = Balance + Floating Profit − Floating Loss

---

## ⚡ A motorháztető alatt

```
MT5Sugar.get_equity()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Mi történik:**

1. **Sugar réteg:** Egyszerű async metódus kinyeri az equity mezőt
2. **Service réteg:** AccountSummary dataclass-t ad
3. **Account réteg:** gRPC hívás a terminalhoz
4. **Eredmény:** Egyenleg + összes nyitott pozíció P/L

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Mikor használd

**Kockázatkezelés** — Margin szint és elérhető tőke számítása

**Pozíció monitoring** — Valós idejű számlaérték követése

**Stop-out megelőzés** — Equity monitorozása margin call elkerüléséhez

**Teljesítmény követés** — Teljes számlaérték a nyitott trade-ekkel

**Kereskedés előtt** — Elég equity új pozíciókhoz

---

## 🔗 Példák

### 1) Alap használat

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# Output: Equity: $10250.50
```

---

### 2) Egyenleg vs equity összehasonlítás

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Balance:      ${balance:.2f}")
print(f"Equity:       ${equity:.2f}")
print(f"Floating P/L: ${floating_pl:+.2f}")

# Output:
# Balance:      $10000.00
# Equity:       $10250.50
# Floating P/L: +$250.50
```

---

### 3) Margin szint monitorozása

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:        ${equity:.2f}")
    print(f"Margin:        ${margin:.2f}")
    print(f"Margin Level:  {margin_level:.2f}%")

    if margin_level < 100:
        print("WARNING: Low margin level!")
```

---

## Kapcsolódó metódusok

**Számlaérték metódusok:**

* `get_balance()` — Egyenleg nyitott pozíciók nélkül
* `get_floating_profit()` — Csak a nyitott pozíciók P/L-je
* `get_margin()` — Felhasznált margin
* `get_margin_level()` — Margin szint százalék
* `get_account_info()` — Összes számlaadat egyszerre

**Kulcskülönbség:**
```python
# Balance: What you started with + closed trades
balance = await sugar.get_balance()

# Equity: Balance + floating P/L (reality check)
equity = await sugar.get_equity()

# The difference is your open positions P/L
floating = equity - balance
```

---

## Gyakori buktatók

### 1) Egyenleg használata equity helyett margin ellenőrzéshez

```python
# WRONG - balance doesn't reflect open positions
balance = await sugar.get_balance()
if balance < 1000:
    print("Low funds")  # Might be wrong!

# CORRECT - equity shows real account value
equity = await sugar.get_equity()
if equity < 1000:
    print("Low funds")  # Accurate check
```

### 2) Lebegő veszteségek figyelmen kívül hagyása

```python
# WRONG - only checking balance
balance = await sugar.get_balance()
print(f"I have ${balance:.2f}")  # Misleading if positions are losing

# CORRECT - check equity for reality
equity = await sugar.get_equity()
print(f"Real value: ${equity:.2f}")  # Shows true situation
```

---

## Pro tippek

1. **Az equity a valóság** — Aktuális számlaértékhez mindig equity-t használj

2. **Margin szint képlet** — (Equity / Margin) * 100

3. **Stop-out figyelés** — A brokerek zárnak, ha a margin szint a küszöb alá esik (tipikusan 20–50%)

4. **Használd a get_account_info()-t** — Equity, balance, margin egyszerre

5. **Equity változások követése** — Teljesítmény mérése időben

---

## 📚 Lásd még

- [get_balance](get_balance.md) — Aktuális számlaegyenleg
- [get_floating_profit](get_floating_profit.md) — Aktuális lebegő profit/veszteség
- [get_margin_level](get_margin_level.md) — Margin szint százalék
