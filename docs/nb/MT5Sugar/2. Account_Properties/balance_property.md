# Saldo-egenskap (`balance`)

> **Asynkron egenskap:** alternativ syntaks for `get_balance()`.

**API-informasjon:**

* **Egenskap:** `await sugar.balance`
* **Returverdi:** gjeldende saldo som `float`
* **Lag:** høyt (MT5Sugar)

---

## Egenskapssignatur

```python
@property
async def balance(self) -> float
```

---

## 🔽 Inndataparametere

Ingen

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Gjeldende kontosaldo |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Gir Python-egenskapssyntaks for å hente saldo
- Er identisk med `get_balance()` i resultat
- Krever `await`, akkurat som metoden

**Viktig oppførsel:**

- `await sugar.balance` og `await sugar.get_balance()` gir samme verdi
- Egenskapen er bare for lesing
- Renere og mer pytonisk syntaks enn metodekallet

---

## ⚡ Under panseret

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

**Kallkjede:**

1. Egenskapen videresender til metoden `get_balance()`
2. Samme kjede som et direkte kall til `get_balance()`

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Når du bruker den

**Renere syntaks** — når du foretrekker egenskapsstil

**Rask tilgang** — kortere kode for saldosjekk

**Pytonisk kode** — mer naturlig Python-syntaks

---

## 🔗 Eksempler

### Eksempel 1: egenskap mot metodesyntaks

```python
# Bruk egenskapen (renere)
balance = await sugar.balance
print(f"Saldo: ${balance:.2f}")

# Bruk metoden (tradisjonelt)
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")

# Begge er IDENTISKE
```

---

### Eksempel 2: bruk i uttrykk

```python
# Egenskapssyntaks ser renere ut
if await sugar.balance < 1000:
    print("Lav saldo")

# mot metodesyntaks
if await sugar.get_balance() < 1000:
    print("Lav saldo")
```

---

### Eksempel 3: flere egenskaper sammen

```python
# Svært rent med egenskaper
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Saldo:        ${balance:.2f}")
print(f"Egenkapital:  ${equity:.2f}")
print(f"Resultat:     ${profit:+.2f}")
```

---

## Relaterte egenskaper

**Andre asynkrone egenskaper:**

* `equity` — gjeldende egenkapital
* `margin` — brukt margin
* `free_margin` — fri margin
* `margin_level` — margin-nivå i %
* `profit` — flytende gevinst/tap

**Tilsvarende metoder:**

* `get_balance()` — samme resultat, annen syntaks
* `get_account_info()` — hent alle kontodata på én gang

---

## Vanlige feil

**Feil 1: await glemmes**
```python
# FEIL — mangler await
balance = sugar.balance  # Returnerer en korutin!
```

**Løsning:** bruk alltid await på egenskaper
```python
# RIKTIG — bruk alltid await på egenskaper
balance = await sugar.balance
```

**Feil 2: forsøk på å sette egenskapen**
```python
# FEIL — egenskaper er skrivebeskyttet
sugar.balance = 10000  # Ikke tillatt!
```

**Løsning:** egenskaper er bare for LESING
```python
# Egenskaper er bare for LESING
balance = await sugar.balance  # Riktig
```

---

## Tips

**Tips 1: velg din stil** — egenskaper eller metoder, begge virker identisk

**Tips 2: fortsatt asynkront** — du må bruke await på egenskaper akkurat som på metoder

**Tips 3: skrivebeskyttet** — du kan ikke sette verdier via egenskaper

**Tips 4: IDE-støtte** — egenskaper vises i autofullføring

**Tips 5: bruk get_account_info()** — mer effektivt når du trenger flere verdier

---

## 📚 Se også

- [get_balance](get_balance.md) — hent saldo med metodesyntaks
- [get_equity](get_equity.md) — hent egenkapital (saldo + flytende resultat)
