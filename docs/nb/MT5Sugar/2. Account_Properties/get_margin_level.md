# Hent margin-nivå (`get_margin_level`)

> **Sugar-metode:** returnerer margin-nivå i prosent (egenkapital/margin × 100) på én linje.

**API-informasjon:**

* **Metode:** `sugar.get_margin_level()`
* **Returverdi:** margin-nivå som `float` (prosent)
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_margin_level(self) -> float
```

---

## 🔽 Inndataparametere

Ingen

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Margin-nivå i prosent |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Henter forholdet mellom egenkapital og brukt margin, uttrykt i prosent
- Gir en ferdigberegnet verdi fra MT5
- Endrer ingen tilstand

**Viktig oppførsel:**

- Trengs for å overvåke kontohelse og unngå margin call
- Formel: margin-nivå = (egenkapital / brukt margin) × 100

---

## ⚡ Under panseret

```
MT5Sugar.get_margin_level()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar-laget kaller service med konstanten `ACCOUNT_MARGIN_LEVEL`
2. Service-laget ber om egenskapen for margin-nivå
3. Account-laget gjør gRPC-kall til terminalen
4. Resultatet er ferdigberegnet margin-nivå fra MT5

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Når du bruker den

**Risikoovervåking** — sjekk kontosikkerhet kontinuerlig

**Unngå stop-out** — unngå tvungen lukking av posisjoner

**Posisjonsstyring** — avgjør når posisjoner skal lukkes eller reduseres

**Handelsgrenser** — sett minste terskler for margin-nivå

**Automatiserte systemer** — utløs varsler eller handlinger ut fra nivået

---

## 🔗 Eksempler

### Eksempel 1: enkel sjekk av margin-nivå

```python
margin_level = await sugar.get_margin_level()
print(f"Margin-nivå: {margin_level:.2f}%")

if margin_level < 200:
    print("ADVARSEL: Lavt margin-nivå")
# Utdata: Margin-nivå: 450.00%
```

---

### Eksempel 2: risikobasert posisjonsstyring

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("KRITISK: Stop-out er nært forestående!")
    # Lukk tapsposisjoner
    await sugar.close_all_positions()
elif margin_level < 200:
    print("ADVARSEL: Reduser eksponeringen")
    # Lukk 50 % av posisjonene
elif margin_level > 500:
    print("Trygt å handle")
```

---

### Eksempel 3: fullt margin-dashbord

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("MARGIN-DASHBORD")
print("=" * 40)
print(f"Egenkapital:  ${equity:>10,.2f}")
print(f"Brukt margin: ${margin:>10,.2f}")
print(f"Fri margin:   ${free_margin:>10,.2f}")
print(f"Margin-nivå:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "FARE"
elif margin_level < 200:
    status = "ADVARSEL"
else:
    status = "SUNN"

print(f"Status: {status}")
```

---

## Relaterte metoder

**Metoder for marginanalyse:**

* `get_equity()` — total kontoverdi
* `get_margin()` — brukt margin
* `get_free_margin()` — tilgjengelig margin
* `get_balance()` — kontosaldo
* `get_account_info()` — alle kontodata på én gang

**Forstå margin-nivå:**
```python
# Manuell beregning
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Eller hent direkte fra MT5
margin_level = await sugar.get_margin_level()

# Begge skal stemme overens
```

---

## Vanlige feil

**Feil 1: terskler for margin-nivå forstås ikke**
```python
# FEIL — kjenner ikke meglerens grenser
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Må lukke posisjoner")  # For sent!
```

**Løsning:** handle tidlig
```python
# RIKTIG — handle tidlig
if margin_level < 200:
    print("Reduser eksponeringen nå")
elif margin_level < 100:
    print("KRITISK: Lukk posisjoner med en gang")
```

**Feil 2: tilfellet med null margin ignoreres**
```python
# FEIL — divisjon med null når det ikke er posisjoner
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Feil hvis margin = 0!
```

**Løsning:** bruk `get_margin_level()` eller sjekk først
```python
# RIKTIG — bruk get_margin_level() eller sjekk først
margin_level = await sugar.get_margin_level()
# Eller manuelt med sjekk:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Tips

**Tips 1: meglerterskler** — typiske stop-out-nivåer: 20–50 %, margin call: 80–100 %

**Tips 2: overvåk kontinuerlig** — ved live-handel, sjekk med noen minutters mellomrom

**Tips 3: sett varsler** — utløs advarsler ved 200 %, 150 % og 100 %

**Tips 4: handle tidlig** — vent ikke på margin call, reduser posisjoner ved 200 %

**Tips 5: null = ingen posisjoner** — margin-nivå er 0 når du ikke har åpne posisjoner

---

## 📚 Se også

- [get_margin](get_margin.md) — hent brukt margin
- [get_free_margin](get_free_margin.md) — hent tilgjengelig margin for handel
- [get_equity](get_equity.md) — hent egenkapital (saldo + flytende resultat)
