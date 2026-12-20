## positions_total — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan du bruger den lav-niveau asynkrone metode `positions_total()` til at få **det aktuelle antal åbne positioner** på kontoen og sammenligne det med en angivet målværdi.

Dette scenarie er typisk for risikostyring og kontrol af handelstilstanden:

* begrænsning af det maksimale antal positioner
* fastholdelse af et angivet antal handler
* kontrol af kontooverbelastning

Metoden bruges udelukkende som en kilde til den faktiske tilstand.

---

## Metodesignatur

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Vigtige pointer:

* metoden er asynkron og kaldes med `await`
* accepterer ingen filtre eller parametre
* returnerer **kun antallet af åbne positioner**
* udfører ingen kontroller eller sammenligninger

---

## 🧩 Kodeeksempel — Sammenligning af positionsantal med målværdi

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
        print(f"[OK] Nøjagtigt på målet: {current} positioner")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} over målet ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} under målet ({current}/{target_positions})")

    return result
```

Dette eksempel demonstrerer en anvendt kontrol af handelstilstanden mod en angivet grænse.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Hent det aktuelle positionsantal

```python
data = await account.positions_total()
current = data.total_positions
```

I dette trin:

* udføres én asynkron anmodning
* serveren returnerer antallet af **åbne** positioner
* ingen yderligere oplysninger overføres

Metoden returnerer den aktuelle tilstand, ikke historik.

---

### 2️⃣ Sammenligning med målværdi

```python
difference = current - target_positions
```

Brugerlogikken begynder her:

* afvigelsen fra målværdien beregnes
* en positiv værdi betyder overskridelse af grænsen
* en negativ værdi betyder utilstrækkeligt antal positioner

---

### 3️⃣ Dannelse af status

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Status er fuldstændig brugerdefineret:

* `exact` — det aktuelle antal matcher målet
* `above` — flere positioner end nødvendigt
* `below` — færre positioner end krævet

API'et fortolker ikke resultatet.

---

### 4️⃣ Reaktion på resultat

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

I dette trin:

* træffes en beslutning
* udføres logning
* om nødvendigt kan handelslogik placeres her (lukning / åbning af positioner)

---

### 5️⃣ Returnering af samlet resultat

```python
return result
```

Funktionen returnerer en struktur med den allerede fortolkede tilstand.

---

## Den lav-niveau metodes rolle

Klar ansvarsgrænse:

**`positions_total()`**:

* returnerer kun antallet af åbne positioner
* ved ikke, hvad "target" eller "limit" betyder
* træffer ingen beslutninger

**Brugerkode**:

* fastsætter målværdien
* sammenligner den aktuelle tilstand med målet
* fortolker resultatet
* foretager yderligere handlinger

---

## Opsummering

Dette eksempel illustrerer et simpelt, men vigtigt tilstandskontrolmønster:

> **hent aktuel værdi → sammenlign med mål → træf beslutning**

Metoden `positions_total()` leverer den faktiske kontotilstand, mens al kontrol- og styringslogik implementeres på brugersiden.
