## on_position_profit — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan man bruger lav-niveau-streaming-metoden `on_position_profit()` til at **reagere på ændringer i åbne positioners profit i realtid** og udføre automatiske handelshandlinger, når en angiven betingelse er opfyldt.

I dette tilfælde implementeres en logisk take-profit:

> hvis en positions profit når en angiven værdi — lukkes positionen automatisk.

Vigtigt: dette er **ikke en server-side TP**, men brugerlogik bygget oven på opdateringsstrømmen.

---

## Metodesignatur

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Nøglepunkter:

* metoden er asynkron og streaming (`async for`)
* arbejder over tid, ikke som et engangskald
* returnerer **opdateringer**, ikke et fuldstændigt tilstands-snapshot
* træffer ikke handelsbeslutninger

---

## 🧩 Kodeeksempel — Automatisk take-profit ved profitmål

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
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Position #{pos.ticket} lukket")
            else:
                print(f"[FAILED] Kode: {result.returned_code}")
                print(f"Beskrivelse: {result.returned_code_description}")
```

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Abonnér på strømmen af profitopdateringer

```python
async for update in account.on_position_profit(...):
```

På dette stadie:

* oprettes et abonnement på profitopdateringer
* sender serveren periodisk data
* kører løkken, indtil den eksplicit stoppes

Dette er en **stream**, ikke en almindelig anmodning.

---

### 2️⃣ Opdateringsinterval

```python
interval_ms=500
```

Parameteren fastlægger:

* serverens afstemningsfrekvens
* balancen mellem friskhed og belastning

Metoden arbejder ikke "ved markedsbegivenhed", men med et angivet interval.

---

### 3️⃣ Filtrering af tomme opdateringer

```python
ignore_empty=True
```

Når aktiveret:

* springes frames uden ændringer over
* modtager brugerkoden kun meningsfulde begivenheder

Dette forenkler behandlingen og reducerer støj.

---

### 4️⃣ Arbejd kun med ændrede positioner

```python
for pos in update.updated_positions:
```

Vigtigt:

* ikke alle positioner kommer med i hver opdatering
* kun dem, hvis profit har ændret sig
* dette er et typisk event-driven mønster

---

### 5️⃣ Kontrol af brugerbetingelse

```python
if pos.profit >= target_profit:
```

Her udføres **brugerens forretningslogik**:

* API'et ved ikke, hvad target profit er
* API'et sammenligner ikke værdier
* API'et rapporterer kun fakta

---

### 6️⃣ Igangsættelse af handelshandling

```python
result = await account.order_close(close_req)
```

Når betingelsen er opfyldt:

* sendes en kommando om at lukke positionen
* kan kontoens tilstand ændre sig
* udføres en reel handelsoperation

---

### 7️⃣ Kontrol af luk-resultat

```python
if result.returned_code == 10009:
```

Selv automatisk lukning:

* betragtes ikke som vellykket som standard
* kræver verifikation af resultatet (kode 10009 = vellykket udførelse)
* kan afvises af serveren

---

## Den lav-niveau-metodes rolle

Klar ansvarsgrænse:

**`on_position_profit()`**:

* leverer strømmen af profitopdateringer
* træffer ikke beslutninger
* lukker ikke positioner

**`order_close()`**:

* udfører handelshandlingen
* forsøger at lukke positionen
* returnerer resultatet

**Brugerkode**:

* fastsætter target profit
* træffer luk-beslutningen
* forbinder begivenhed og handling

---

## Arkitektonisk mønster

Dette eksempel illustrerer et grundlæggende mønster:

> **stream → betingelse → handling**

Eller i handelsstrategiske termer:

> **observation → trigger → udførelse**

---

## Opsummering

Metoden `on_position_profit()` er designet til **reaktiv kontrol af positionstilstand**.

Den gør det muligt at bygge tilpassede styringsstrategier:

* take-profit
* trailing-logik
* risikobaserede exits

mens den strengt forbliver en lav-niveau-datakilde, ikke en beslutningsmekanisme.
