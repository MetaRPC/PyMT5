## on_position_profit — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur man använder lågnivåmetoden för streaming `on_position_profit()` för att **reagera på vinständringar hos öppna positioner i realtid** och utföra automatiska handelsåtgärder när ett angivet villkor är uppfyllt.

I detta fall implementeras en logisk take-profit:

> om en positions vinst når ett angivet värde — stängs positionen automatiskt.

Viktigt: detta är **inte en TP på serversidan**, utan användarlogik byggd ovanpå uppdateringsströmmen.

---

## Metodsignatur

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Viktiga punkter:

* metoden är asynkron och strömmande (`async for`)
* arbetar över tid, inte som ett engångsanrop
* returnerar **uppdateringar**, inte en komplett ögonblicksbild av tillståndet
* fattar inga handelsbeslut

---

## 🧩 Kodexempel — Automatisk take-profit vid vinstmål

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Automatisk TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Position #{pos.ticket} stängd")
            else:
                print(f"[FAILED] Code: {result.returned_code}")
                print(f"Beskrivning: {result.returned_code_description}")
```

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Prenumerera på vinstuppdateringsströmmen

```python
async for update in account.on_position_profit(...):
```

I detta stadium:

* skapas en prenumeration på vinstuppdateringar
* servern skickar data periodvis
* loopen körs tills den uttryckligen stoppas

Detta är en **stream**, inte en vanlig begäran.

---

### 2️⃣ Uppdateringsintervall

```python
interval_ms=500
```

Parametern anger:

* frekvensen för servern att hämta data
* balansen mellan aktualitet och belastning

Metoden arbetar inte "vid marknadshändelse", utan med ett angivet intervall.

---

### 3️⃣ Filtrera bort tomma uppdateringar

```python
ignore_empty=True
```

När detta är aktiverat:

* hoppas ramar utan ändringar över
* tar användarkoden endast emot meningsfulla händelser

Detta förenklar bearbetningen och minskar bruset.

---

### 4️⃣ Arbeta endast med ändrade positioner

```python
for pos in update.updated_positions:
```

Viktigt:

* inte alla positioner kommer med i varje uppdatering
* endast de vars vinst har ändrats
* detta är ett typiskt händelsestyrt mönster

---

### 5️⃣ Kontrollera användarvillkoret

```python
if pos.profit >= target_profit:
```

Här utförs **användarens affärslogik**:

* API:et vet inte vad målvinsten är
* API:et jämför inga värden
* API:et rapporterar endast fakta

---

### 6️⃣ Initiera en handelsåtgärd

```python
result = await account.order_close(close_req)
```

När villkoret är uppfyllt:

* skickas ett kommando att stänga positionen
* kontots tillstånd kan ändras
* utförs en verklig handelsoperation

---

### 7️⃣ Kontrollera stängningsresultatet

```python
if result.returned_code == 10009:
```

Även en automatisk stängning:

* betraktas inte som lyckad som standard
* kräver kontroll av resultatet (kod 10009 = lyckat utförande)
* kan avvisas av servern

---

## Lågnivåmetodens roll

Tydlig ansvarsfördelning:

**`on_position_profit()`**:

* levererar vinstuppdateringsströmmen
* fattar inga beslut
* stänger inga positioner

**`order_close()`**:

* utför handelsåtgärden
* försöker stänga positionen
* returnerar resultatet

**Användarkoden**:

* sätter målvinsten
* fattar beslut om stängning
* kopplar ihop händelse och åtgärd

---

## Arkitektoniskt mönster

Detta exempel illustrerar ett grundläggande mönster:

> **stream → villkor → åtgärd**

Eller i termer av handelsstrategi:

> **observation → trigger → utförande**

---

## Sammanfattning

Metoden `on_position_profit()` är avsedd för **reaktiv kontroll av positionstillstånd**.

Den gör det möjligt att bygga egna hanteringsstrategier:

* take-profit
* trailing-logik
* riskbaserade exits

samtidigt som den strikt förblir en lågnivåkälla för data, inte en mekanism för beslutsfattande.
