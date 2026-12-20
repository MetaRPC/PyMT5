## positions_history — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du använder den asynkrona lågnivåmetoden `positions_history()` för att hämta **historiken över stängda positioner för en given period** och använda den för att **exportera data till ett externt format (CSV)**.

I detta scenario fungerar metoden som en källa för historisk data, medan all logik för formatering, beräkning och sparande av resultat implementeras på användarkodens sida.

---

## Metodsignatur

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

Viktiga punkter:

* metoden är asynkron och anropas med `await`
* `open_from` / `open_to` definierar tidsintervallet för positionernas öppning
* `size=0` betyder att alla poster returneras i ett svar
* metoden returnerar endast historisk data utan någon aggregering

---

## 🧩 Kodexempel — Exportera positionshistorik till CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Exportera stängda positioner till CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Öppningstid', 'Stängningstid',
            'Volym', 'Öppningspris', 'Stängningspris',
            'Vinst', 'Kommission', 'Swap', 'Total'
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

    print(f"[OK] Exporterade {len(data.history_positions)} positioner till {filename}")
```

Detta exempel visar ett komplett dataexportscenario på användarnivå byggt ovanpå en lågnivåmetod.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Anropa metoden positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

I detta steg:

* görs en asynkron begäran till servern
* servern filtrerar historiska positioner efter öppningstid
* data returneras som en `history_positions`-lista

Metoden utför inga beräkningar och ändrar inte data.

---

### 2️⃣ Förbereda CSV-filen

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Detta är helt användarlogik:

* val av format (CSV)
* kodning
* metod för att skriva data

API:et deltar inte i denna process.

---

### 3️⃣ Skriva rubrikraden

```python
writer.writerow([
    'Ticket', 'Symbol', 'Öppningstid', 'Stängningstid',
    'Volym', 'Öppningspris', 'Stängningspris',
    'Vinst', 'Kommission', 'Swap', 'Total'
])
```

Kolumnrubriker:

* är användardefinierade
* återspeglar den valda uppsättningen fält

---

### 4️⃣ Iterera genom de historiska positionerna

```python
for pos in data.history_positions:
```

Varje `pos`-element representerar en stängd position och innehåller:

* identifierare
* öppnings- och stängningspriser
* finansiella mått

---

### 5️⃣ Tidskonvertering

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Tidsvärden:

* kommer i protobuf-format
* konverteras till `datetime` för bekväm formatering

---

### 6️⃣ Användarberäkningar

```python
total = pos.profit - pos.commission + pos.swap
```

Beräkning av positionens slutresultat:

* utförs på klientsidan
* API:et beräknar inga aggregerade värden

---

### 7️⃣ Skriva en rad till CSV

```python
writer.writerow([...])
```

I detta steg:

* väljs de positionsfält som behövs
* data konverteras till strängformat
* en rad i CSV-filen byggs

---

## Lågnivåmetodens roll

Tydlig ansvarsgräns:

**`positions_history()`**:

* returnerar positionshistorik baserat på angivna filter
* utför sortering och tidsfiltrering
* analyserar eller formaterar inte data

**Användarkod**:

* definierar exportformatet
* utför beräkningar
* hanterar datautmatning

---

## Sammanfattning

Detta exempel illustrerar standardmönstret för att arbeta med historisk data:

> **hämta historik → transformera data → spara till externt format**

Metoden `positions_history()` tillhandahåller åtkomst till historiska positioner, medan all logik för export och databehandling helt implementeras på användarsidan.
