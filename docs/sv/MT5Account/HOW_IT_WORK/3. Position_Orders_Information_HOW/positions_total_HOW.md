## positions_total — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du använder den asynkrona lågnivåmetoden `positions_total()` för att hämta **det aktuella antalet öppna positioner** på kontot och jämföra det med ett angivet målvärde.

Detta scenario är typiskt för riskhantering och kontroll av trading-tillståndet:

* begränsa det maximala antalet positioner
* upprätthålla ett angivet antal affärer
* kontrollera överbelastning av kontot

Metoden används uteslutande som en källa för det faktiska tillståndet.

---

## Metodsignatur

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* metoden är asynkron och anropas med `await`
* tar inte emot några filter eller parametrar
* returnerar **endast antalet öppna positioner**
* utför inga kontroller eller jämförelser

---

## 🧩 Kodexempel — Jämföra antalet positioner med ett målvärde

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
        print(f"[OK] Exakt på målet: {current} positioner")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} över målet ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} under målet ({current}/{target_positions})")

    return result
```

Detta exempel visar en tillämpad kontroll av trading-tillståndet mot en angiven gräns.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Hämta det aktuella antalet positioner

```python
data = await account.positions_total()
current = data.total_positions
```

I detta steg:

* utförs en asynkron begäran
* servern returnerar antalet **öppna** positioner
* ingen ytterligare information överförs

Metoden returnerar det aktuella tillståndet, inte historik.

---

### 2️⃣ Jämföra med målvärdet

```python
difference = current - target_positions
```

Användarlogiken börjar här:

* avvikelsen från målvärdet beräknas
* ett positivt värde betyder att gränsen överskrids
* ett negativt värde betyder för få positioner

---

### 3️⃣ Bygga status

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Status är helt användardefinierad:

* `exact` — det aktuella antalet matchar målet
* `above` — fler positioner än vad som behövs
* `below` — färre positioner än vad som krävs

API:et tolkar inte resultatet.

---

### 4️⃣ Reagera på resultatet

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

I detta steg:

* fattas ett beslut
* loggning utförs
* vid behov kan trading-logik finnas här (stänga / öppna positioner)

---

### 5️⃣ Returnera det aggregerade resultatet

```python
return result
```

Funktionen returnerar en struktur med det redan tolkade tillståndet.

---

## Lågnivåmetodens roll

Tydlig ansvarsgräns:

**`positions_total()`**:

* returnerar endast antalet öppna positioner
* vet inte vad "target" eller "limit" betyder
* fattar inga beslut

**Användarkod**:

* sätter målvärdet
* jämför det aktuella tillståndet med målet
* tolkar resultatet
* vidtar ytterligare åtgärder

---

## Sammanfattning

Detta exempel illustrerar ett enkelt men viktigt mönster för tillståndskontroll:

> **hämta aktuellt värde → jämför med mål → fatta beslut**

Metoden `positions_total()` tillhandahåller kontots faktiska tillstånd, medan all kontroll- och hanteringslogik implementeras på användarsidan.
