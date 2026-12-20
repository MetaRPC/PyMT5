# Számlainformáció lekérése (`get_account_info`)

> **Sugar metódus:** Teljes számlainformációt ad vissza strukturált dataclassként.

**API információk:**

* **Metódus:** `sugar.get_account_info()`
* **Visszatér:** `AccountInfo` dataclass 10 mezővel
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Bemenet / Kimenet

| Bemenet | Típus | Leírás |
|-------|------|-------------|
| *Nincs* | - | Nincs szükség paraméterre |

| Kimenet | Típus | Leírás |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Teljes számlainformáció |

**AccountInfo mezők:**

- `login` (int) — Számlaszám
- `balance` (float) — Számlaegyenleg
- `equity` (float) — Aktuális equity
- `profit` (float) — Lebegő P/L
- `margin` (float) — Felhasznált margin
- `free_margin` (float) — Szabad margin
- `margin_level` (float) — Margin szint %
- `leverage` (int) — Számla leverage
- `currency` (str) — Számla currency
- `company` (str) — Broker név

---

## 🏛️ Lényeg

* **Mi ez:** Egyetlen metódus az ÖSSZES számlaadat lekéréséhez.
* **Miért kell:** Hatékonyabb, mint 10+ külön metódus hívása.
* **Előny:** Egy API-hívás több kérés helyett.

---

## ⚡ A motorháztető alatt

```
MT5Sugar.get_account_info()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls multiple
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 calls internally)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**Mi történik:**

1. **Sugar réteg:** Service hívás, eredmény AccountInfo dataclassbe csomagolva
2. **Service réteg:** 5 belső gRPC hívás, AccountSummary visszaadása
3. **Account réteg:** account_summary() + 4 account_info_double() kombinálása
4. **Eredmény:** Teljes számla pillanatkép egy dataclassben

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Mikor használd

**Számla dashboard** — Összes metrika megjelenítése

**Kockázatellenőrzés** — Több paraméter egyszerre

**Naplózás** — Teljes számlaállapot rögzítése

**Döntéshozatal** — Összes adat a kereskedési logikához

**Hatékonyság** — Több egyedi hívás helyettesítése

---

## 🔗 Példák

### 1) Összes számlaadat egyszerre

```python
info = await sugar.get_account_info()

print(f"Account:      {info.login}")
print(f"Balance:      ${info.balance:.2f}")
print(f"Equity:       ${info.equity:.2f}")
print(f"Profit:       ${info.profit:+.2f}")
print(f"Free Margin:  ${info.free_margin:.2f}")
print(f"Margin Level: {info.margin_level:.2f}%")
print(f"Leverage:     1:{info.leverage}")
print(f"Currency:     {info.currency}")
```

---

### 2) Hatékony vs nem hatékony megközelítés

```python
# INEFFICIENT - 6 separate calls
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# EFFICIENT - 1 call gets everything
info = await sugar.get_account_info()
# Access: info.balance, info.equity, info.margin, etc.
```

---

### 3) Teljes számla health check

```python
info = await sugar.get_account_info()

print("=" * 50)
print("ACCOUNT HEALTH REPORT")
print("=" * 50)
print(f"Broker:        {info.company}")
print(f"Account:       {info.login}")
print(f"Currency:      {info.currency}")
print(f"Leverage:      1:{info.leverage}")
print("-" * 50)
print(f"Balance:       ${info.balance:>12,.2f}")
print(f"Equity:        ${info.equity:>12,.2f}")
print(f"Profit/Loss:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Used Margin:   ${info.margin:>12,.2f}")
print(f"Free Margin:   ${info.free_margin:>12,.2f}")
print(f"Margin Level:  {info.margin_level:>11.2f}%")
print("=" * 50)

# Health assessment
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "LOW MARGIN"
else:
    status = "HEALTHY"

print(f"Status: {status}")
```

---

## Kapcsolódó metódusok

**Egyedi getterek (kevésbé hatékony):**

* `get_balance()` — Csak egyenleg
* `get_equity()` — Csak equity
* `get_margin()` — Csak margin
* `get_free_margin()` — Csak szabad margin
* `get_margin_level()` — Csak margin szint
* `get_floating_profit()` — Csak lebegő P/L

**Best practice:**

```python
# If you need 1-2 values:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# If you need 3+ values:
info = await sugar.get_account_info()
# Use info.balance, info.equity, info.margin, etc.
```

---

## Gyakori buktatók

### 1) Több hívás, amikor egy elég

```python
# WRONG - wasteful
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 separate gRPC roundtrips!

# CORRECT - efficient
info = await sugar.get_account_info()
# 1 call, access all fields
```

### 2) Dataclass nem megfelelő használata

```python
# WRONG - recreating what's already there
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Just use info directly!

# CORRECT - use dataclass as-is
info = await sugar.get_account_info()
print(f"Balance: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## Pro tippek

1. **Dashboardhoz** — Ideális a teljes számlaállapot megjelenítéséhez

2. **Cache hatékonyságért** — Ha több mező kell, hívd egyszer és használd újra

3. **Dataclass előnyök** — Type hint-ek, IDE auto-completion

4. **Margin egészség** — `margin_level` és `free_margin` kockázat monitoringhoz

5. **Egy hívás előnye** — Hatékonyabb, mint több egyedi metódus

---

## 📚 Lásd még

- [get_balance](get_balance.md) — Aktuális számlaegyenleg
- [get_equity](get_equity.md) — Equity (egyenleg + lebegő P/L)
- [get_margin](get_margin.md) — Felhasznált margin
