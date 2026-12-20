# Balance Property (`balance`)

> **Async egenskab:** Alternativ syntaks for `get_balance()`.

**API-information:**

* **Egenskab:** `await sugar.balance`
* **Returnerer:** Aktuel saldo som `float`
* **Lag:** HIGH (MT5Sugar)

---

## Egenskabssignatur

```python
@property
async def balance(self) -> float
```

---

## ℹ️ Input / Output

| Input | Type | Beskrivelse |
|-------|------|-------------|
| *Ingen* | - | Ingen parametre påkrævet |

| Output | Type | Beskrivelse |
|--------|------|-------------|
| `balance` | `float` | Aktuel kontosaldo |

---

## 🏛️ Det væsentlige

* **Hvad det er:** Python-egenskabssyntaks til at hente saldoen.
* **Hvorfor bruge det:** Renere og mere pytonisk syntaks end `get_balance()`.
* **Forskel:** `await sugar.balance` vs. `await sugar.get_balance()` - begge er identiske.

---

## ⚡ Under motorhjelmen

```
await sugar.balance
    ↓ kalder internt
sugar.get_balance()
    ↓ kalder
MT5Service.get_account_summary()
    ↓ kalder
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**Hvad der sker:**

1. **Egenskab:** Videresender til metoden `get_balance()`
2. **Samme kæde:** Identisk med at kalde `get_balance()` direkte

**Relaterede filer:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Hvornår skal man bruge det

**Renere syntaks** - Når du foretrækker egenskabsstil

**Hurtig adgang** - Kortere kode til saldotjek

**Pytonisk kode** - Mere naturlig Python-syntaks

---

## 🔗 Brugseksempler

### 1) Egenskab vs. metode-syntaks

```python
# Bruger egenskab (renere)
balance = await sugar.balance
print(f"Saldo: ${balance:.2f}")

# Bruger metode (traditionel)
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")

# Begge er IDENTISKE
```

---

### 2) Brug i udtryk

```python
# Egenskabssyntaks ser renere ud
if await sugar.balance < 1000:
    print("Lav saldo")

# vs. metode-syntaks
if await sugar.get_balance() < 1000:
    print("Lav saldo")
```

---

### 3) Flere egenskaber sammen

```python
# Meget rent med egenskaber
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Saldo: ${balance:.2f}")
print(f"Egenkapital:  ${equity:.2f}")
print(f"Fortjeneste:  ${profit:+.2f}")
```

---

## Relaterede egenskaber

**Andre async egenskaber:**

* `equity` - Aktuel egenkapital
* `margin` - Brugt margin
* `free_margin` - Fri margin
* `margin_level` - Margin-niveau i %
* `profit` - Flydende fortjeneste/tab

**Tilsvarende metoder:**

* `get_balance()` - Samme resultat, anden syntaks
* `get_account_info()` - Hent alle kontodata på én gang

---

## Almindelige faldgruber

### 1) At glemme await

```python
# FORKERT - mangler await
balance = sugar.balance  # Returnerer en coroutine!

# KORREKT - await altid egenskaber
balance = await sugar.balance
```

### 2) At forsøge at sætte en egenskab

```python
# FORKERT - egenskaber er skrivebeskyttede
sugar.balance = 10000  # Ikke tilladt!

# Egenskaber er KUN til læsning
balance = await sugar.balance  # Korrekt
```

---

## Pro-tips

1. **Vælg din stil** - Egenskaber vs. metoder - begge virker identisk

2. **Stadig async** - Du skal await egenskaber ligesom metoder

3. **Skrivebeskyttet** - Kan ikke sætte værdier via egenskaber

4. **IDE-understøttelse** - Egenskaber vises i autofuldførelse

5. **Brug get_account_info()** - Mere effektiv til flere værdier

---

## 📚 Se også

- [get_balance](get_balance.md) - Metodebaseret adgang til saldo
- [get_equity](get_equity.md) - Hent egenkapital (saldo + flydende P/L)
