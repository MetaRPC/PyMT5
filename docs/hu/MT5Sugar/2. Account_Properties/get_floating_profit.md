# Lebegő profit lekérése (`get_floating_profit`)

> **Sugar metódus:** Az összes nyitott pozíció nem realizált P/L összegét adja vissza.

**API információk:**

* **Metódus:** `sugar.get_floating_profit()`
* **Visszatér:** Lebegő profit/veszteség `float` értékként
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Bemenet / Kimenet

| Bemenet | Típus | Leírás |
|-------|------|-------------|
| *Nincs* | - | Nincs szükség paraméterre |

| Kimenet | Típus | Leírás |
|--------|------|-------------|
| `profit` | `float` | Összes lebegő profit (pozitív) vagy veszteség (negatív) |

---

## 🏛️ Lényeg

* **Mi ez:** Az összes nyitott pozíció nem realizált profit/veszteségének összege.
* **Miért kell:** Valós idejű teljesítmény követése pozíciók zárása nélkül.
* **Képlet:** Floating P/L = Equity − Balance

---

## ⚡ A motorháztető alatt

```
MT5Sugar.get_floating_profit()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**Mi történik:**

1. **Sugar réteg:** Service hívás ACCOUNT_PROFIT konstanssal
2. **Service réteg:** Profit property kérés az accounttól
3. **Account réteg:** gRPC hívás a terminalhoz
4. **Eredmény:** Összes nyitott pozíció P/L összege, minden ticknél frissül

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Mikor használd

**Teljesítmény követés** — Profit monitorozás zárás nélkül

**Kockázatkezelés** — Veszteséglimit ellenőrzése

**Take profit döntések** — Mikor zárj nyereséges pozíciókat

**Stop loss monitoring** — Elfogadható-e a veszteség

**Dashboard** — Valós idejű számla P/L megjelenítése

---

## 🔗 Példák

### 1) Alap lebegő P/L ellenőrzés

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Profit: +${profit:.2f}")
else:
    print(f"Loss: ${profit:.2f}")

# Output: Profit: +$125.50
```

---

### 2) Teljesítmény vs egyenleg

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Verify: equity should equal balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Starting Balance: ${balance:.2f}")
print(f"Floating P/L:     ${floating_pl:+.2f}")
print(f"Current Equity:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Return:           {profit_percent:+.2f}%")
```

---

### 3) Kockázatkezelés — zárás veszteséglimitnél

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Balance:      ${balance:.2f}")
print(f"Floating P/L: ${floating_pl:+.2f}")
print(f"Max Loss:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Loss limit exceeded - closing all positions")
    await sugar.close_all_positions()
```

---

## Kapcsolódó metódusok

**P/L követő metódusok:**

* `get_balance()` — Kezdő tőke + zárt trade-ek
* `get_equity()` — Egyenleg + lebegő P/L
* `get_total_profit()` — Alias a get_floating_profit()-ra
* `get_profit_by_symbol()` — P/L adott szimbólumra
* `get_profit()` — Historikus profit időszakra

**P/L kapcsolatok:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# These are equivalent:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Gyakori buktatók

### 1) Lebegő vs realizált profit összekeverése

```python
# WRONG - floating profit is NOT realized
floating_pl = await sugar.get_floating_profit()
print(f"I made ${floating_pl:.2f}")  # Not yet!

# CORRECT - only when positions are closed
balance_before = await sugar.get_balance()
# ... close positions ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Realized profit: ${realized_profit:.2f}")
```

### 2) Negatív értékek nem kezelése

```python
# WRONG - assuming profit is always positive
profit = await sugar.get_floating_profit()
print(f"Profit: ${profit:.2f}")  # Confusing if negative!

# CORRECT - show sign explicitly
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Profit: +${profit:.2f}")
else:
    print(f"Loss: ${profit:.2f}")
```

---

## Pro tippek

1. **Valós idejű frissítés** — A lebegő P/L minden ár ticknél változik

2. **Nem realizált zárásig** — A lebegő profit eltűnhet zárás előtt

3. **Monitoringhoz** — Kövesd, de ne alapozz rá döntéseket kizárólag erre

4. **Equity képlet** — Equity = Balance + Floating P/L (mindig)

5. **Szimbólum szerinti követés** — `get_profit_by_symbol()` egyedi szimbólumokhoz

---

## 📚 Lásd még

- [get_equity](get_equity.md) — Equity (egyenleg + lebegő P/L)
- [get_balance](get_balance.md) — Aktuális számlaegyenleg
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) — Profit adott szimbólumra
