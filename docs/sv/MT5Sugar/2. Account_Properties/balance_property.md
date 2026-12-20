# Egenskapen balance (`balance`)

> **Asynkron egenskap:** Alternativ syntax för `get_balance()`.

**API-information:**

* **Egenskap:** `await sugar.balance`
* **Returnerar:** Aktuellt saldo som `float`
* **Lager:** HÖG (MT5Sugar)

---

## Egenskapssignatur

```python
@property
async def balance(self) -> float
```

---

## ℹ️ Indata/Utdata

| Indata | Typ | Beskrivning |
|-------|------|-------------|
| *Ingen* | - | Inga parametrar krävs |

| Utdata | Typ | Beskrivning |
|--------|------|-------------|
| `balance` | `float` | Kontots aktuella saldo |

---

## 🏛️ Grunderna

* **Vad det är:** Python-egenskapssyntax för att hämta saldot.
* **Varför använda det:** Renare, mer pytonisk syntax än `get_balance()`.
* **Skillnad:** `await sugar.balance` jämfört med `await sugar.get_balance()` - båda är identiska.

---

## ⚡ Under huven

```
await sugar.balance
    ↓ anropar internt
sugar.get_balance()
    ↓ anropar
MT5Service.get_account_summary()
    ↓ anropar
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**Vad som händer:**

1. **Egenskap:** Vidarebefordrar till metoden `get_balance()`
2. **Samma kedja:** Identiskt med att anropa `get_balance()` direkt

**Relaterade filer:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## När du ska använda den

**Renare syntax** - När du föredrar egenskapsstil

**Snabb åtkomst** - Kortare kod för saldokontroller

**Pytonisk kod** - Mer naturlig Python-syntax

---

## 🔗 Användningsexempel

### 1) Egenskaps- kontra metodsyntax

```python
# Med egenskapen (renare)
balance = await sugar.balance
print(f"Saldo: ${balance:.2f}")

# Med metoden (traditionellt)
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")

# Båda är IDENTISKA
```

---

### 2) Använd i uttryck

```python
# Egenskapssyntaxen ser renare ut
if await sugar.balance < 1000:
    print("Lågt saldo")

# jämfört med metodsyntax
if await sugar.get_balance() < 1000:
    print("Lågt saldo")
```

---

### 3) Flera egenskaper tillsammans

```python
# Mycket rent med egenskaper
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Saldo: ${balance:.2f}")
print(f"Equity:  ${equity:.2f}")
print(f"Vinst:  ${profit:+.2f}")
```

---

## Relaterade egenskaper

**Andra asynkrona egenskaper:**

* `equity` - Aktuellt equity
* `margin` - Använd marginal
* `free_margin` - Fri marginal
* `margin_level` - Marginalnivå %
* `profit` - Flytande vinst/förlust

**Likvärdiga metoder:**

* `get_balance()` - Samma resultat, annan syntax
* `get_account_info()` - Hämta alla kontodata på en gång

---

## Vanliga fallgropar

### 1) Att glömma await

```python
# FEL - saknar await
balance = sugar.balance  # Returnerar en coroutine!

# KORREKT - använd alltid await med egenskaper
balance = await sugar.balance
```

### 2) Att försöka tilldela egenskapen

```python
# FEL - egenskaper är skrivskyddade
sugar.balance = 10000  # Inte tillåtet!

# Egenskaper är endast för att LÄSA
balance = await sugar.balance  # Korrekt
```

---

## Proffstips

1. **Välj din stil** - Egenskaper kontra metoder - båda fungerar identiskt

2. **Fortfarande asynkron** - Måste använda await med egenskaper precis som med metoder

3. **Skrivskyddad** - Kan inte tilldela värden via egenskaper

4. **IDE-stöd** - Egenskaper visas i autokompletteringen

5. **Använd get_account_info()** - Effektivare för flera värden

---

## 📚 Se även

- [get_balance](get_balance.md) - Åtkomst till saldot i metodstil
- [get_equity](get_equity.md) - Hämta equity (saldo + flytande P/L)
