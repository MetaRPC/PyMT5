# Hent egenkapital (`get_equity`)

> **Sugar-metode:** returnerer gjeldende egenkapital (saldo + flytende resultat) på én linje.

**API-informasjon:**

* **Metode:** `sugar.get_equity()`
* **Returverdi:** gjeldende egenkapital som `float`
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_equity(self) -> float
```

---

## 🔽 Inndataparametere

Ingen

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Gjeldende egenkapital (saldo + flytende resultat) |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Henter gjeldende kontoverdi inkludert flytende gevinst/tap på åpne posisjoner
- Gir en ren `float` du kan bruke direkte
- Endrer ingen tilstand

**Viktig oppførsel:**

- Trengs for sanntidsverdi, beregning av margin-nivå og risikostyring
- Formel: egenkapital = saldo + flytende gevinst − flytende tap

---

## ⚡ Under panseret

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

**Kallkjede:**

1. Sugar-laget: enkel asynkron metode som henter feltet equity
2. Service-laget: returnerer `AccountSummary`-dataclass
3. Account-laget: gRPC-kall til terminalen
4. Resultatet: saldo + resultat på alle åpne posisjoner

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Når du bruker den

**Risikostyring** — beregn margin-nivå og tilgjengelige midler

**Posisjonsovervåking** — følg kontoverdien i sanntid

**Unngå stop-out** — overvåk egenkapitalen for å unngå margin call

**Ytelsesmåling** — se total kontoverdi inkludert åpne handler

**Før handel** — verifiser at egenkapitalen er tilstrekkelig for nye posisjoner

---

## 🔗 Eksempler

### Eksempel 1: grunnleggende bruk

```python
equity = await sugar.get_equity()
print(f"Egenkapital: ${equity:.2f}")
# Utdata: Egenkapital: $10250.50
```

---

### Eksempel 2: sammenlign saldo og egenkapital

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Saldo:             ${balance:.2f}")
print(f"Egenkapital:       ${equity:.2f}")
print(f"Flytende resultat: ${floating_pl:+.2f}")

# Utdata:
# Saldo:             $10000.00
# Egenkapital:       $10250.50
# Flytende resultat: +$250.50
```

---

### Eksempel 3: overvåk margin-nivå

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Egenkapital:  ${equity:.2f}")
    print(f"Margin:       ${margin:.2f}")
    print(f"Margin-nivå:  {margin_level:.2f}%")

    if margin_level < 100:
        print("ADVARSEL: Lavt margin-nivå!")
```

---

## Relaterte metoder

**Metoder for kontoverdi:**

* `get_balance()` — saldo uten åpne posisjoner
* `get_floating_profit()` — bare resultatet fra åpne posisjoner
* `get_margin()` — brukt margin
* `get_margin_level()` — margin-nivå i prosent
* `get_account_info()` — alle kontodata på én gang

**Viktig forskjell:**
```python
# Saldo: det du startet med + lukkede handler
balance = await sugar.get_balance()

# Egenkapital: saldo + flytende resultat (virkelighetssjekk)
equity = await sugar.get_equity()

# Forskjellen er resultatet på åpne posisjoner
floating = equity - balance
```

---

## Vanlige feil

**Feil 1: saldo brukes i stedet for egenkapital ved marginsjekk**
```python
# FEIL — saldo gjenspeiler ikke åpne posisjoner
balance = await sugar.get_balance()
if balance < 1000:
    print("Lite midler")  # Kan være feil!
```

**Løsning:** egenkapital viser den virkelige kontoverdien
```python
# RIKTIG — egenkapital viser den virkelige kontoverdien
equity = await sugar.get_equity()
if equity < 1000:
    print("Lite midler")  # Nøyaktig sjekk
```

**Feil 2: flytende tap tas ikke med**
```python
# FEIL — sjekker bare saldo
balance = await sugar.get_balance()
print(f"Jeg har ${balance:.2f}")  # Villedende hvis posisjonene taper
```

**Løsning:** sjekk egenkapitalen for virkeligheten
```python
# RIKTIG — sjekk egenkapitalen for virkeligheten
equity = await sugar.get_equity()
print(f"Virkelig verdi: ${equity:.2f}")  # Viser den sanne situasjonen
```

---

## Tips

**Tips 1: egenkapital er virkeligheten** — bruk alltid egenkapital for gjeldende kontoverdi

**Tips 2: formel for margin-nivå** — (egenkapital / margin) * 100

**Tips 3: følg med på stop-out** — meglere lukker posisjoner når margin-nivået faller under terskelen (typisk 20–50 %)

**Tips 4: bruk get_account_info()** — hent egenkapital, saldo og margin på én gang

**Tips 5: følg endringer i egenkapital** — overvåk egenkapitalen over tid for å måle ytelse

---

## 📚 Se også

- [get_balance](get_balance.md) — hent gjeldende kontosaldo
- [get_floating_profit](get_floating_profit.md) — hent gjeldende flytende gevinst/tap
- [get_margin_level](get_margin_level.md) — hent margin-nivå i prosent
