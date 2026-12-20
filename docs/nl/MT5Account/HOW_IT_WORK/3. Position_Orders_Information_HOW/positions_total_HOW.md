## positions_total — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de asynchrone low-level methode `positions_total()` gebruikt om **het huidige aantal open posities** op het account op te halen en dit te vergelijken met een opgegeven doelwaarde.

Dit scenario is typisch voor risicobeheer en het sturen van de trading-status:

* het beperken van het maximale aantal posities
* het handhaven van een opgegeven aantal trades
* het bewaken van overbelasting van het account

De methode wordt uitsluitend gebruikt als bron van de werkelijke status.

---

## Methodesignatuur

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* de methode is asynchroon en wordt met `await` aangeroepen
* accepteert geen filters of parameters
* geeft **alleen het aantal open posities** terug
* voert geen controles of vergelijkingen uit

---

## 🧩 Codevoorbeeld — Het aantal posities vergelijken met een doelwaarde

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
        print(f"[OK] Precies op het doel: {current} posities")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} boven het doel ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} onder het doel ({current}/{target_positions})")

    return result
```

Dit voorbeeld demonstreert een toegepaste controle van de trading-status ten opzichte van een opgegeven limiet.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Het huidige aantal posities ophalen

```python
data = await account.positions_total()
current = data.total_positions
```

Bij deze stap:

* wordt één asynchroon verzoek uitgevoerd
* geeft de server het aantal **open** posities terug
* wordt er geen aanvullende informatie verzonden

De methode geeft de huidige status terug, geen historie.

---

### 2️⃣ Vergelijken met de doelwaarde

```python
difference = current - target_positions
```

Hier begint de gebruikerslogica:

* wordt de afwijking van de doelwaarde berekend
* betekent een positieve waarde dat de limiet wordt overschreden
* betekent een negatieve waarde dat er onvoldoende posities zijn

---

### 3️⃣ De status vormen

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

De status wordt volledig door de gebruiker bepaald:

* `exact` — het huidige aantal komt overeen met het doel
* `above` — meer posities dan nodig
* `below` — minder posities dan vereist

De API interpreteert het resultaat niet.

---

### 4️⃣ Reageren op het resultaat

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

Bij deze stap:

* wordt een beslissing genomen
* wordt er gelogd
* kan er, indien nodig, trading-logica staan (posities sluiten / openen)

---

### 5️⃣ Het geaggregeerde resultaat teruggeven

```python
return result
```

De functie geeft een structuur terug met de reeds geïnterpreteerde status.

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`positions_total()`**:

* geeft alleen het aantal open posities terug
* weet niet wat "target" of "limit" betekent
* neemt geen beslissingen

**Gebruikerscode**:

* stelt de doelwaarde in
* vergelijkt de huidige status met het doel
* interpreteert het resultaat
* onderneemt verdere acties

---

## Samenvatting

Dit voorbeeld illustreert een eenvoudig maar belangrijk patroon voor statussturing:

> **huidige waarde ophalen → vergelijken met doel → beslissing nemen**

De methode `positions_total()` levert de werkelijke accountstatus, terwijl alle stuur- en beheerlogica aan de gebruikerskant wordt geïmplementeerd.
