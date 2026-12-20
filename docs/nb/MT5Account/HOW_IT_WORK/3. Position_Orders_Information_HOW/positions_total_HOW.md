## positions_total — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker den asynkrone lavnivåmetoden `positions_total()` til å hente **gjeldende antall åpne posisjoner** på kontoen og sammenligne det med en angitt målverdi.

Dette scenarioet er typisk for risikostyring og kontroll av handelstilstanden:

* begrense maksimalt antall posisjoner
* holde et angitt antall handler
* kontrollere overbelastning av kontoen

Metoden brukes utelukkende som kilde til den faktiske tilstanden.

---

## Metodesignatur

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* metoden er asynkron og kalles med `await`
* tar ikke imot filtre eller parametere
* returnerer **bare antallet åpne posisjoner**
* utfører ikke sjekker eller sammenligninger

---

## 🧩 Kodeeksempel — Sammenligne antall posisjoner med målverdi

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Nøyaktig på målet: {current} posisjoner")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} over målet ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} under målet ({current}/{target_positions})")

    return result
```

Dette eksempelet viser en anvendt sjekk av handelstilstanden mot en angitt grense.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Hente gjeldende antall posisjoner

```python
data = await account.positions_total()
current = data.total_positions
```

I dette steget:

* utføres én asynkron forespørsel
* serveren returnerer antallet **åpne** posisjoner
* ingen ekstra informasjon overføres

Metoden returnerer gjeldende tilstand, ikke historikk.

---

### 2️⃣ Sammenligne med målverdi

```python
difference = current - target_positions
```

Her starter brukerlogikken:

* avviket fra målverdien beregnes
* positiv verdi betyr at grensen er overskredet
* negativ verdi betyr at det er for få posisjoner

---

### 3️⃣ Danne status

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Statusen defineres helt av brukeren:

* `exact` — gjeldende antall stemmer med målet
* `above` — flere posisjoner enn nødvendig
* `below` — færre posisjoner enn påkrevd

API-et tolker ikke resultatet.

---

### 4️⃣ Reagere på resultatet

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

I dette steget:

* tas en beslutning
* utføres logging
* om nødvendig kan handelslogikk ligge her (lukke / åpne posisjoner)

---

### 5️⃣ Returnere samlet resultat

```python
return result
```

Funksjonen returnerer en struktur med den allerede tolkede tilstanden.

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`positions_total()`**:

* returnerer bare antallet åpne posisjoner
* vet ikke hva «mål» eller «grense» betyr
* tar ikke beslutninger

**Brukerkode**:

* setter målverdien
* sammenligner gjeldende tilstand med målet
* tolker resultatet
* utfører videre handlinger

---

## Oppsummering

Dette eksempelet illustrerer et enkelt, men viktig mønster for tilstandskontroll:

> **hent gjeldende verdi → sammenlign med mål → ta beslutning**

Metoden `positions_total()` gir den faktiske kontotilstanden, mens all kontroll- og styringslogikk implementeres på brukersiden.
