## symbol_info_tick — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker den asynkrone lavnivåmetoden `symbol_info_tick()` til å hente gjeldende tick for et symbol og utføre **egen validering av markedsdata før handel**.

En tick er den siste tilgjengelige markedsinformasjonen (bid, ask, tid osv.). I seg selv garanterer den ikke at dataene egner seg for handel, så eksempelet viser med en gang hvordan disse dataene valideres på brukersiden.

---

## Metodesignatur

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* Metoden er asynkron og kalles med `await`
* `symbol` — navn på handelssymbolet
* Metoden returnerer et objekt med den sist kjente ticken
* Metoden utfører ikke sjekk av om dataene er korrekte

---

## 🧩 Kodeeksempel — Tick-validering før handel

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Ugyldige priser: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Ugyldig spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick er for gammel: {age} sekunder")
                return False

        print("Tick-validering bestått")
        return True

    except Exception as e:
        print(f"Valideringsfeil: {e}")
        return False
```

Dette eksempelet viser en typisk sikkerhetssjekk som utføres **før handelsoperasjoner sendes**.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Hente siste tick

```python
tick = await account.symbol_info_tick(symbol)
```

I dette steget:

* utføres ett asynkront kall
* terminalen returnerer den sist kjente ticken for symbolet
* objektet `tick` inneholder priser og tid

Metoden returnerer dataene «som de er», uten tolkning.

---

### 2️⃣ Sjekke bid- og ask-priser

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Det sjekkes at gyldige priser finnes:

* verdier `<= 0` betyr at gyldige kurser mangler
* slike data kan ikke brukes til handel

---

### 3️⃣ Sjekke spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Her sjekkes den logiske korrektheten til prisene:

* ask må være større enn bid
* spread må være positiv

---

### 4️⃣ Sjekke hvor fersk ticken er

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

Tick-tiden sammenlignes med gjeldende tid:

* `tick.time_utc` — Unix-tidsstempel
* tickens alder beregnes i sekunder

---

```python
if age > 10:
```

Eksempelet bruker en egen regel:

* en tick som er eldre enn 10 sekunder, regnes som uegnet for handel

Dette er ikke en API-regel, men en beslutning i applikasjonskoden.

---

### 5️⃣ Vellykket validering

```python
print("Tick-validering bestått")
return True
```

Hvis alle sjekkene går gjennom, regnes ticken som gyldig.

---

### 6️⃣ Feilhåndtering

```python
except Exception:
    return False
```

Enhver feil ved henting eller sjekk av ticken fører til at handel ikke tillates.

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`symbol_info_tick()`**:

* returnerer siste tick
* sjekker ikke om den er korrekt
* vurderer ikke hvor ferske dataene er

**`validate_tick()`**:

* sjekker priser
* sjekker spread
* sjekker tickens alder
* tar beslutningen om handel er tillatt

---

## Oppsummering

Dette eksempelet illustrerer det grunnleggende mønsteret for arbeid med lavnivå-API:

> **lavnivådata → egen validering → handelsbeslutning**

Metoden `symbol_info_tick()` gir rå markedsdata, mens all logikk for tolkning og validering blir på brukersiden.
