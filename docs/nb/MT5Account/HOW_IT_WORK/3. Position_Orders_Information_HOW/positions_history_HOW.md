## positions_history — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker den asynkrone lavnivåmetoden `positions_history()` til å hente **historikken over lukkede posisjoner for en gitt periode** og bruke den til **eksport av data til et eksternt format (CSV)**.

I dette scenarioet fungerer metoden som kilde til historiske data, mens all logikk for formatering, beregning og lagring av resultatet implementeres i brukerkoden.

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

Viktige punkter:

* metoden er asynkron og kalles med `await`
* `open_from` / `open_to` definerer tidsintervallet for når posisjonene ble åpnet
* `size=0` betyr at alle poster returneres i ett svar
* metoden returnerer bare historiske data uten aggregering

---

## 🧩 Kodeeksempel — Eksportere posisjonshistorikk til CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Eksporter lukkede posisjoner til CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Åpningstid', 'Lukketid',
            'Volum', 'Åpningspris', 'Lukkepris',
            'Fortjeneste', 'Kommisjon', 'Swap', 'Totalt'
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

    print(f"[OK] Eksporterte {len(data.history_positions)} posisjoner til {filename}")
```

Dette eksempelet viser et komplett dataeksportscenario på brukernivå, bygget oppå en lavnivåmetode.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Kalle metoden positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

I dette steget:

* sendes én asynkron forespørsel til serveren
* serveren filtrerer historiske posisjoner etter åpningstid
* dataene returneres som listen `history_positions`

Metoden utfører ingen beregninger og endrer ikke dataene.

---

### 2️⃣ Forberede CSV-filen

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Dette er helt og holdent brukerlogikk:

* valg av format (CSV)
* tegnkoding
* metode for å skrive data

API-et deltar ikke i denne prosessen.

---

### 3️⃣ Skrive overskriften

```python
writer.writerow([
    'Ticket', 'Symbol', 'Åpningstid', 'Lukketid',
    'Volum', 'Åpningspris', 'Lukkepris',
    'Fortjeneste', 'Kommisjon', 'Swap', 'Totalt'
])
```

Kolonneoverskriftene:

* defineres av brukeren
* gjenspeiler det valgte settet med felt

---

### 4️⃣ Gå gjennom historiske posisjoner

```python
for pos in data.history_positions:
```

Hvert `pos`-element representerer én lukket posisjon og inneholder:

* identifikatorer
* åpnings- og lukkepriser
* finansielle nøkkeltall

---

### 5️⃣ Konvertere tid

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Tidsverdiene:

* kommer i protobuf-format
* konverteres til `datetime` for praktisk formatering

---

### 6️⃣ Brukerberegninger

```python
total = pos.profit - pos.commission + pos.swap
```

Beregning av det endelige posisjonsresultatet:

* utføres på klientsiden
* API-et beregner ikke aggregerte verdier

---

### 7️⃣ Skrive en rad til CSV

```python
writer.writerow([...])
```

I dette steget:

* velges de nødvendige posisjonsfeltene
* dataene konverteres til strengformat
* det dannes én rad i CSV-filen

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`positions_history()`**:

* returnerer posisjonshistorikk ut fra angitte filtre
* utfører sortering og tidsfiltrering
* analyserer eller formaterer ikke dataene

**Brukerkode**:

* definerer eksportformatet
* utfører beregninger
* styrer datautskriften

---

## Oppsummering

Dette eksempelet illustrerer standardmønsteret for arbeid med historiske data:

> **hent historikk → transformer data → lagre i eksternt format**

Metoden `positions_history()` gir tilgang til historiske posisjoner, mens all logikk for eksport og databehandling er fullt ut implementert på brukersiden.
