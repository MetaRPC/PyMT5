# Hent brukt margin (`get_margin`)

> **Sugar-metode:** returnerer margin som er i bruk nå (låste midler) på én linje.

**API-informasjon:**

* **Metode:** `sugar.get_margin()`
* **Returverdi:** brukt margin som `float`
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_margin(self) -> float
```

---

## 🔽 Inndataparametere

Ingen

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Margin som er i bruk nå |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Summerer margin som er låst av alle åpne posisjoner
- Gir en ren `float` du kan bruke direkte
- Endrer ingen tilstand

**Viktig oppførsel:**

- Trengs for å sjekke tilgjengelig margin før nye handler og for å beregne margin-nivå
- Formel: total margin som kreves for å holde de åpne posisjonene

---

## ⚡ Under panseret

```
MT5Sugar.get_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar-laget kaller service med konstanten `ACCOUNT_MARGIN`
2. Service-laget kaller kontoen med `property_id` for margin
3. Account-laget gjør gRPC-kall med den aktuelle enum for egenskapen
4. Resultatet er brukt margin som float

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Når du bruker den

**Før handel** — sjekk at du har fri margin for nye posisjoner

**Risikostyring** — følg marginbruk mot kontostørrelse

**Beregning av margin-nivå** — beregn (egenkapital / margin) * 100

**Posisjonsstørrelse** — sørg for at du ikke overskrider margingrenser

**Flere posisjoner** — følg total marginbinding

---

## 🔗 Eksempler

### Eksempel 1: grunnleggende bruk

```python
margin = await sugar.get_margin()
print(f"Brukt margin: ${margin:.2f}")
# Utdata: Brukt margin: $500.00
```

---

### Eksempel 2: sjekk tilgjengelig margin før handel

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Egenkapital:  ${equity:.2f}")
print(f"Brukt margin: ${margin:.2f}")
print(f"Fri margin:   ${free_margin:.2f}")

if free_margin < 100:
    print("Ikke nok fri margin til å handle")
```

---

### Eksempel 3: beregn margin-nivå

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Margin-nivå: {margin_level:.2f}%")

    if margin_level < 200:
        print("ADVARSEL: Lavt margin-nivå")
    elif margin_level < 100:
        print("FARE: Risiko for stop-out!")
else:
    print("Ingen åpne posisjoner")
```

---

## Relaterte metoder

**Margin-relaterte metoder:**

* `get_free_margin()` — tilgjengelig margin for handel
* `get_margin_level()` — margin-nivå i prosent
* `get_equity()` — gjeldende kontoverdi
* `calculate_required_margin()` — beregn margin for planlagt handel
* `get_account_info()` — alle kontodata inkludert margin

**Marginberegning:**

```python
# Manuell beregning
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Eller bruk egne metoder
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Vanlige feil

**Feil 1: margin og saldo forveksles**
```python
# FEIL — margin er ikke saldo
margin = await sugar.get_margin()
print(f"Jeg har ${margin:.2f}")  # Dette er låst, ikke tilgjengelig!
```

**Løsning:** bruk saldo eller egenkapital
```python
# RIKTIG — bruk saldo eller egenkapital
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
```

**Feil 2: margin sjekkes ikke før handel**
```python
# FEIL — åpner handel uten marginsjekk
ticket = await sugar.buy_market("EURUSD", 1.0)  # Kan feile!
```

**Løsning:** verifiser fri margin først
```python
# RIKTIG — verifiser fri margin først
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Utilstrekkelig margin")
```

---

## Tips

**Tips 1: null margin = ingen posisjoner** — margin er 0 når du ikke har åpne posisjoner

**Tips 2: margin øker med leverage** — lavere leverage = mer margin kreves

**Tips 3: følg margin-nivået** — hold margin-nivået over 200 % for sikkerhet

**Tips 4: bruk get_free_margin()** — enklere enn å beregne egenkapital − margin

**Tips 5: beregn før handel** — bruk `calculate_required_margin()` for å planlegge handler

---

## 📚 Se også

- [get_free_margin](get_free_margin.md) — hent tilgjengelig margin for handel
- [get_margin_level](get_margin_level.md) — hent margin-nivå i prosent
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — beregn påkrevd margin for en handel
