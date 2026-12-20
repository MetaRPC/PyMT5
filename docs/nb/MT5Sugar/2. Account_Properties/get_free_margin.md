# Hent fri margin (`get_free_margin`)

> **Sugar-metode:** returnerer tilgjengelig margin for nye posisjoner på én linje.

**API-informasjon:**

* **Metode:** `sugar.get_free_margin()`
* **Returverdi:** fri margin som `float`
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_free_margin(self) -> float
```

---

## 🔽 Inndataparametere

Ingen

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Tilgjengelig margin for handel |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Henter egenkapital minus brukt margin — midlene som er tilgjengelige for å åpne nye posisjoner
- Gir en ren `float` du kan bruke direkte
- Endrer ingen tilstand

**Viktig oppførsel:**

- Trengs for å verifisere at du har nok margin før du åpner handler
- Formel: fri margin = egenkapital − brukt margin

---

## ⚡ Under panseret

```
MT5Sugar.get_free_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar-laget kaller service med konstanten `ACCOUNT_MARGIN_FREE`
2. Service-laget ber kontoen om den aktuelle egenskapen
3. Account-laget gjør gRPC-kall med enum for egenskapen
4. Resultatet er tilgjengelig margin beregnet av MT5

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Når du bruker den

**Før handel** — sjekk alltid før du åpner nye posisjoner

**Posisjonsstørrelse** — beregn maksimalt trygt volum

**Risikostyring** — sørg for tilstrekkelig marginbuffer

**Flere ordrer** — verifiser margin for planlagte handler

**Unngå feil** — unngå feilmeldingen «not enough money»

---

## 🔗 Eksempler

### Eksempel 1: sjekk før du åpner posisjon

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Utilstrekkelig margin for handel")
    return

# Trygt å fortsette
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### Eksempel 2: beregn maksimal posisjonsstørrelse

```python
free_margin = await sugar.get_free_margin()
# Anta at 1 lot krever omtrent 1000 i margin
max_lots = free_margin / 1000

print(f"Fri margin: ${free_margin:.2f}")
print(f"Maks lot:   {max_lots:.2f}")

# Bedre: bruk calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### Eksempel 3: overvåk margin-helse

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Egenkapital:  ${equity:.2f}")
print(f"Brukt margin: ${margin:.2f}")
print(f"Fri margin:   ${free_margin:.2f}")
print(f"Margin-nivå:  {margin_level:.0f}%")

if free_margin < 500:
    print("ADVARSEL: Lav fri margin!")
```

---

## Relaterte metoder

**Margin-relaterte metoder:**

* `get_margin()` — margin som er i bruk nå
* `get_equity()` — total kontoverdi
* `get_margin_level()` — margin-nivå i prosent
* `calculate_required_margin()` — beregn margin for planlagt handel
* `can_open_position()` — valider om handelen er mulig

**Mønster for marginsjekk:**
```python
# Manuell sjekk
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Trygt å handle
    pass

# Eller bruk hjelpemetoden
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Vanlige feil

**Feil 1: margin sjekkes ikke før handel**
```python
# FEIL — handler uten marginsjekk
ticket = await sugar.buy_market("EURUSD", 1.0)  # Kan feile!
```

**Løsning:** verifiser fri margin først
```python
# RIKTIG — verifiser fri margin først
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Grovt anslag
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

**Feil 2: utdatert marginverdi brukes**
```python
# FEIL — sjekker én gang og gjenbruker
free_margin = await sugar.get_free_margin()
# ... senere ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Margin kan ha endret seg!
```

**Løsning:** sjekk før hver handel
```python
# RIKTIG — sjekk før hver handel
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Tips

**Tips 1: sjekk alltid** — handle aldri uten å verifisere fri margin

**Tips 2: bruk calculate_required_margin()** — mer nøyaktig enn grove anslag

**Tips 3: behold buffer** — bruk ikke 100 % av fri margin (behold 20–30 % sikkerhet)

**Tips 4: margin endres** — fri margin oppdateres ved hver tick

**Tips 5: bruk can_open_position()** — kombinerer marginsjekk med andre valideringer

---

## 📚 Se også

- [get_margin](get_margin.md) — hent brukt margin
- [get_margin_level](get_margin_level.md) — hent margin-nivå i prosent
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — beregn påkrevd margin for en handel
