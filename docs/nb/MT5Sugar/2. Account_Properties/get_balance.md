# Hent kontosaldo (`get_balance`)

> **Sugar-metode:** returnerer gjeldende kontosaldo på én linje.

**API-informasjon:**

* **Metode:** `sugar.get_balance()`
* **Returverdi:** gjeldende saldo som `float`
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_balance(self) -> float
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

- Henter kontosaldoen — pengene du har før åpne posisjoner tas med
- Gir en ren `float` du kan bruke direkte
- Endrer ingen tilstand

**Viktig oppførsel:**

- Trengs for å sjekke tilgjengelige midler, beregne risiko og validere før handel
- Sjekk: saldo <= egenkapital (egenkapital inkluderer flytende resultat)

---

## ⚡ Under panseret

Denne metoden viser trelagsarkitekturen i praksis:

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

**Kallkjede:**

1. Sugar-laget: enkel asynkron metode uten parametere
2. Service-laget: kaller `account_summary()` og henter feltet `balance` fra `AccountSummary`-dataclass
3. Account-laget: gjør gRPC-kall til MT5-terminalen og returnerer protobuf-objektet Data
4. Resultatet: en ren float-verdi klar til bruk

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Når du bruker den

**Før handel** — sjekk at du har nok midler

**Risikoberegning** — beregn posisjonsstørrelse ut fra saldo

**Overvåking** — følg kontoverdien

**Rapportering** — lag kontorapporter

**Validering** — sørg for tilstrekkelige midler til handel

---

## 🔗 Eksempler

### Eksempel 1: grunnleggende bruk

```python
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
# Utdata: Saldo: $10000.00
```

---

### Eksempel 2: sjekk før handel

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Utilstrekkelig saldo for handel")
    return

print("Saldoen er tilstrekkelig — fortsetter med handelen")
```

---

### Eksempel 3: beregn risikobeløp

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Saldo:       ${balance:.2f}")
print(f"Risiko (2%): ${risk_amount:.2f}")

# Bedre: bruk calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Lot-størrelse: {lot_size:.2f}")
```

---

## Relaterte metoder

**Andre saldometoder:**

* `get_equity()` — saldo + flytende resultat
* `get_margin()` — brukt margin
* `get_free_margin()` — tilgjengelig margin for handel
* `get_floating_profit()` — gjeldende flytende gevinst/tap
* `get_account_info()` — hent alle kontodata på én gang

**Anbefalt mønster:**

```python
# I stedet for å kalle get_balance, get_equity osv. hver for seg:
account_info = await sugar.get_account_info()
# Nå har du: balance, equity, margin, free_margin, profit, osv.
```

---

## Vanlige feil

**Feil 1: saldo og egenkapital forveksles**
```python
# FEIL — bruker saldo når du trenger egenkapital
balance = await sugar.get_balance()  # Tar ikke med åpne posisjoner!
```

**Løsning:** bruk egenkapital for total kontoverdi
```python
# RIKTIG — bruk egenkapital for total kontoverdi
equity = await sugar.get_equity()  # Tar med flytende resultat
```

**Feil 2: await brukes ikke**
```python
# FEIL — glemmer await
balance = sugar.get_balance()  # Returnerer en korutin, ikke float!
```

**Løsning:** bruk alltid await på asynkrone metoder
```python
# RIKTIG — bruk alltid await på asynkrone metoder
balance = await sugar.get_balance()
```

---

## Tips

**Tips 1: bruk get_account_info()** — mer effektivt enn å kalle flere metoder

**Tips 2: saldo for risikoberegning** — bruk saldo (ikke egenkapital) til posisjonsstørrelse

**Tips 3: sjekk før handel** — verifiser alltid at saldoen er tilstrekkelig

**Tips 4: følg endringer** — overvåk saldoen for å måle ytelse

**Tips 5: egenkapital er virkeligheten** — saldo er historisk, egenkapital er gjeldende

---

## 📚 Se også

- [get_equity](get_equity.md) — hent egenkapital (saldo + flytende resultat)
- [get_account_info](get_account_info.md) — hent alle kontodata på én gang
