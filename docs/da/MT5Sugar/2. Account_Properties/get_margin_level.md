# Get Margin Level (`get_margin_level`)

> **Sugar-metode:** Returnerer margin-niveauet i procent (Egenkapital/Margin × 100) på én linje.

**API-information:**

* **Metode:** `sugar.get_margin_level()`
* **Returnerer:** Margin-niveau som `float` (procent)
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Input / Output

| Input | Type | Beskrivelse |
|-------|------|-------------|
| *Ingen* | - | Ingen parametre påkrævet |

| Output | Type | Beskrivelse |
|--------|------|-------------|
| `margin_level` | `float` | Margin-niveau i procent |

---

## 🏛️ Det væsentlige

* **Hvad det er:** Forholdet mellem egenkapital og brugt margin udtrykt i procent.
* **Hvorfor du har brug for det:** Overvåg kontoens helbred og undgå margin calls.
* **Formel:** Margin-niveau = (Egenkapital / Brugt margin) × 100

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_margin_level()
    ↓ kalder
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ kalder
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**Hvad der sker:**

1. **Sugar-lag:** Kalder servicen med konstanten ACCOUNT_MARGIN_LEVEL
2. **Service-lag:** Anmoder om egenskaben margin-niveau
3. **Account-lag:** gRPC-kald til terminalen
4. **Resultat:** Forudberegnet margin-niveau fra MT5

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Hvornår skal man bruge det

**Risikoovervågning** - Tjek kontoens sikkerhed løbende

**Forebyggelse af stop out** - Undgå tvungen lukning af positioner

**Positionsstyring** - Afgør, hvornår du skal lukke eller reducere positioner

**Handelsgrænser** - Sæt minimumstærskler for margin-niveau

**Automatiserede systemer** - Udløs advarsler eller handlinger baseret på niveauet

---

## 🔗 Brugseksempler

### 1) Grundlæggende tjek af margin-niveau

```python
margin_level = await sugar.get_margin_level()
print(f"Margin-niveau: {margin_level:.2f}%")

if margin_level < 200:
    print("ADVARSEL: Lavt margin-niveau")
# Output: Margin-niveau: 450.00%
```

---

### 2) Risikobaseret positionsstyring

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("KRITISK: Stop out er nært forestående!")
    # Luk tabsgivende positioner
    await sugar.close_all_positions()
elif margin_level < 200:
    print("ADVARSEL: Reducér eksponering")
    # Luk 50% af positionerne
elif margin_level > 500:
    print("Sikkert at handle")
```

---

### 3) Komplet margin-dashboard

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("DASHBOARD FOR MARGIN-HELBRED")
print("=" * 40)
print(f"Egenkapital:   ${equity:>10,.2f}")
print(f"Brugt margin:  ${margin:>10,.2f}")
print(f"Fri margin:    ${free_margin:>10,.2f}")
print(f"Margin-niveau: {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "FARE"
elif margin_level < 200:
    status = "ADVARSEL"
else:
    status = "SUND"

print(f"Status: {status}")
```

---

## Relaterede metoder

**Metoder til margin-analyse:**

* `get_equity()` - Samlet kontoværdi
* `get_margin()` - Brugt margin
* `get_free_margin()` - Tilgængelig margin
* `get_balance()` - Kontosaldo
* `get_account_info()` - Alle kontodata på én gang

**At forstå margin-niveauer:**
```python
# Manuel beregning
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Eller hent direkte fra MT5
margin_level = await sugar.get_margin_level()

# Begge bør stemme overens
```

---

## Almindelige faldgruber

### 1) At ikke forstå tærsklerne for margin-niveau

```python
# FORKERT - at ikke kende brokerens grænser
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Nødt til at lukke positioner")  # For sent!

# KORREKT - handl tidligt
if margin_level < 200:
    print("Reducér eksponering nu")
elif margin_level < 100:
    print("KRITISK: Luk positioner øjeblikkeligt")
```

### 2) At ignorere tilfældet med nul margin

```python
# FORKERT - division med nul, når der ikke er positioner
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Fejl, hvis margin = 0!

# KORREKT - brug get_margin_level() eller tjek først
margin_level = await sugar.get_margin_level()
# Eller manuelt med et tjek:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Pro-tips

1. **Brokertærskler** - Typiske stop out-niveauer: 20-50%, margin call: 80-100%

2. **Overvåg løbende** - Ved live-handel bør du tjekke med få minutters mellemrum

3. **Sæt advarsler** - Udløs advarsler ved 200%, 150%, 100%

4. **Handl tidligt** - Vent ikke på en margin call - reducér positioner ved 200%

5. **Nul = Ingen positioner** - Margin-niveauet er 0, når du ikke har åbne positioner

---

## 📚 Se også

- [get_margin](get_margin.md) - Hent brugt margin
- [get_free_margin](get_free_margin.md) - Hent tilgængelig margin til handel
- [get_equity](get_equity.md) - Hent egenkapital (saldo + flydende P/L)
