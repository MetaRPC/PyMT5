## symbol_info_tick — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan du bruger den lav-niveau asynkrone metode `symbol_info_tick()` til at hente det aktuelle tick for et symbol og udføre **brugerdefineret validering af markedsdata før handel**.

Et tick er den seneste tilgængelige markedsinformation (Bid, Ask, tidspunkt osv.). I sig selv garanterer det ikke, at dataene er egnede til handel, så eksemplet viser straks, hvordan disse data valideres på brugersiden.

---

## Metodesignatur

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Vigtige punkter:

* Metoden er asynkron og kaldes med `await`
* `symbol` — navnet på handelssymbolet
* Metoden returnerer et objekt med det senest kendte tick
* Metoden udfører ikke kontrol af datakorrekthed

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
            print(f"Ugyldigt spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick for gammelt: {age} sekunder")
                return False

        print("Tick-validering bestået")
        return True

    except Exception as e:
        print(f"Valideringsfejl: {e}")
        return False
```

Dette eksempel demonstrerer en typisk sikkerhedskontrol, der udføres **før afsendelse af handelsoperationer**.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Hentning af seneste tick

```python
tick = await account.symbol_info_tick(symbol)
```

På dette trin:

* udføres ét asynkront kald
* returnerer terminalen det senest kendte tick for symbolet
* indeholder `tick`-objektet priser og tidspunkt

Metoden returnerer data "som de er", uden fortolkning.

---

### 2️⃣ Kontrol af Bid- og Ask-priser

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Tilstedeværelsen af gyldige priser kontrolleres:

* værdier `<= 0` indikerer fravær af gyldige kurser
* sådanne data kan ikke bruges til handel

---

### 3️⃣ Kontrol af spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Her kontrolleres prisernes logiske korrekthed:

* Ask skal være større end Bid
* spread skal være positivt

---

### 4️⃣ Kontrol af tickets friskhed

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

Tickets tidspunkt sammenlignes med det aktuelle tidspunkt:

* `tick.time_utc` — Unix-tidsstempel
* tickets alder beregnes i sekunder

---

```python
if age > 10:
```

Eksemplet bruger en brugerdefineret regel:

* et tick, der er ældre end 10 sekunder, anses for uegnet til handel

Dette er ikke en API-regel, men en beslutning i applikationskoden.

---

### 5️⃣ Vellykket validering

```python
print("Tick-validering bestået")
return True
```

Hvis alle kontroller bestås, anses tickket for gyldigt.

---

### 6️⃣ Fejlhåndtering

```python
except Exception:
    return False
```

Enhver fejl ved hentning eller kontrol af tickket fører til handelsforbud.

---

## Den lav-niveau metodes rolle

Klar ansvarsgrænse:

**`symbol_info_tick()`**:

* returnerer det seneste tick
* kontrollerer ikke dets korrekthed
* vurderer ikke dataenes friskhed

**`validate_tick()`**:

* kontrollerer priser
* kontrollerer spread
* kontrollerer tickets alder
* træffer beslutningen om, hvorvidt handel er tilladt

---

## Opsummering

Dette eksempel illustrerer det grundlæggende mønster for arbejde med lav-niveau API:

> **lav-niveau data → brugerdefineret validering → handelsbeslutning**

Metoden `symbol_info_tick()` leverer rå markedsdata, mens al logik til deres fortolkning og validering forbliver på brugersiden.
