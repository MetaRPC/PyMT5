## positions_history — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan du bruger den lav-niveau asynkrone metode `positions_history()` til at hente **historikken over lukkede positioner for en given periode** og bruge den til **eksport af data til et eksternt format (CSV)**.

I dette scenarie fungerer metoden som en kilde til historiske data, mens al formaterings-, beregnings- og resultatgemningslogik implementeres på brugerkodens side.

---

## Metodesignatur

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Vigtige pointer:

* metoden er asynkron og kaldes med `await`
* `open_from` / `open_to` definerer tidsintervallet for positionernes åbning
* `size=0` betyder, at alle registreringer returneres i ét svar
* metoden returnerer kun historiske data uden nogen aggregering

---

## 🧩 Kodeeksempel — Eksport af positionshistorik til CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Eksportér lukkede positioner til CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Eksporterede {len(data.history_positions)} positioner til {filename}")
```

Dette eksempel demonstrerer et komplet dataeksportscenarie på brugerniveau, bygget oven på en lav-niveau metode.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Kald af positions_history-metoden

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

I dette trin:

* udføres én asynkron anmodning til serveren
* serveren filtrerer historiske positioner efter åbningstidspunkt
* data returneres som en `history_positions`-liste

Metoden udfører ingen beregninger og ændrer ikke data.

---

### 2️⃣ Forberedelse af CSV-filen

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Dette er udelukkende brugerlogik:

* valg af format (CSV)
* encoding
* metode til at skrive data

API'et deltager ikke i denne proces.

---

### 3️⃣ Skrivning af headeren

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

Kolonneoverskrifter:

* er brugerdefinerede
* afspejler det valgte sæt af felter

---

### 4️⃣ Iteration gennem historiske positioner

```python
for pos in data.history_positions:
```

Hvert `pos`-element repræsenterer én lukket position og indeholder:

* identifikatorer
* åbnings- og lukkekurser
* finansielle nøgletal

---

### 5️⃣ Tidskonvertering

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Tidsværdier:

* ankommer i protobuf-format
* konverteres til `datetime` for nem formatering

---

### 6️⃣ Brugerberegninger

```python
total = pos.profit - pos.commission + pos.swap
```

Beregning af positionens endelige resultat:

* udføres på klientsiden
* API'et beregner ikke aggregerede værdier

---

### 7️⃣ Skrivning af en række til CSV

```python
writer.writerow([...])
```

I dette trin:

* udvælges de nødvendige positionsfelter
* konverteres data til strengformat
* dannes én række i CSV-filen

---

## Den lav-niveau metodes rolle

Klar ansvarsgrænse:

**`positions_history()`**:

* returnerer positionshistorik baseret på de angivne filtre
* udfører sortering og tidsfiltrering
* analyserer eller formaterer ikke data

**Brugerkode**:

* definerer eksportformatet
* udfører beregninger
* styrer dataoutput

---

## Opsummering

Dette eksempel illustrerer standardmønsteret for arbejde med historiske data:

> **hent historik → transformér data → gem til eksternt format**

Metoden `positions_history()` giver adgang til historiske positioner, mens al eksport- og databehandlingslogik implementeres fuldt ud på brugersiden.
