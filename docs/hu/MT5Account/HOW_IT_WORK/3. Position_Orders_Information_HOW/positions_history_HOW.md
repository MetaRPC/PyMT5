## positions_history — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű aszinkron `positions_history()` használatát **lezárt pozíciók történetének** lekérésére adott időszakra és **adatok exportálására külső formátumba (CSV)**.

Ebben a forgatókönyvben a metódus történelmi adat forrása; a formázás, számítás és mentés logikája a felhasználói kódban van.

---

## Metódus szignatúra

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

Fontos:

* a metódus aszinkron, `await`-tel hívandó
* `open_from` / `open_to` — pozíciónyitás időtartománya
* `size=0` — minden rekord egy válaszban
* a metódus csak történelmi adatot ad, aggregáció nélkül

---

## 🧩 Kódpélda — pozíciótörténet exportálása CSV-be

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Export closed positions to CSV"""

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

    print(f"[OK] Exported {len(data.history_positions)} positions to {filename}")
```

Ez a példa teljes felhasználói szintű export forgatókönyvet mutat alacsony szintű metódusra építve.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ A positions_history metódus hívása

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

Ebben a lépésben:

* aszinkron kérés megy a szervernek
* a szerver nyitási idő szerint szűri a történelmi pozíciókat
* adat `history_positions` listaként érkezik

A metódus nem számít és nem módosít adatot.

---

### 2️⃣ CSV fájl előkészítése

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Teljes egészében felhasználói logika:

* formátum (CSV)
* kódolás
* írási módszer

Az API nem vesz részt ebben.

---

### 3️⃣ Fejléc írása

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

Az oszlopfejlécek:

* felhasználó által definiáltak
* a kiválasztott mezők tükröződnek bennük

---

### 4️⃣ Történelmi pozíciók bejárása

```python
for pos in data.history_positions:
```

Minden `pos` egy lezárt pozíciót jelent, és tartalmazza:

* azonosítókat
* nyitó és záró árakat
* pénzügyi mutatókat

---

### 5️⃣ Időkonverzió

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Az időértékek:

* protobuf formátumban érkeznek
* `datetime`-ra váltódnak kényelmes formázáshoz

---

### 6️⃣ Felhasználói számítások

```python
total = pos.profit - pos.commission + pos.swap
```

A pozíció végső eredményének számítása:

* a kliensen történik
* az API nem számol aggregált értékeket

---

### 7️⃣ Sor írása a CSV-be

```python
writer.writerow([...])
```

Ebben a lépésben:

* a szükséges mezők kiválasztása
* adat sztring formátumra alakítása
* egy CSV sor képződik

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`positions_history()`**:

* pozíciótörténetet ad megadott szűrők alapján
* rendezést és időszűrést végez
* nem elemzi és nem formázza az adatot

**Felhasználói kód**:

* meghatározza az export formátumát
* elvégzi a számításokat
* kezeli a kimenetet

---

## Összefoglalás

Ez a példa a történelmi adatok szokásos mintáját mutatja:

> **történet lekérése → adat transzformálása → külső formátumba mentés**

A `positions_history()` hozzáférést ad történelmi pozíciókhoz; az export és feldolgozás teljes egészében a felhasználói oldalon marad.