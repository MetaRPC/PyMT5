## positions_history — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové asynchronní metody `positions_history()` získat **historii uzavřených pozic za dané období** a použít ji k **exportu dat do externího formátu (CSV)**.

V tomto scénáři slouží metoda jako zdroj historických dat, zatímco veškerá logika formátování, výpočtu a ukládání výsledků je implementována na straně uživatelského kódu.

---

## Signatura metody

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

Klíčové body:

* metoda je asynchronní a volá se pomocí `await`
* `open_from` / `open_to` definují časový rozsah otevření pozic
* `size=0` znamená, že se všechny záznamy vrátí v jedné odpovědi
* metoda vrací pouze historická data bez jakékoli agregace

---

## 🧩 Příklad kódu — Export historie pozic do CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Export uzavřených pozic do CSV"""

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

    print(f"[OK] Exportováno {len(data.history_positions)} pozic do {filename}")
```

Tento příklad demonstruje kompletní scénář exportu dat na uživatelské úrovni postavený nad nízkoúrovňovou metodou.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Volání metody positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

V tomto kroku:

* se na server odešle jeden asynchronní požadavek
* server filtruje historické pozice podle času otevření
* data se vrátí jako seznam `history_positions`

Metoda neprovádí žádné výpočty ani data nemění.

---

### 2️⃣ Příprava CSV souboru

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Toto je zcela uživatelská logika:

* výběr formátu (CSV)
* kódování
* způsob zápisu dat

API se tohoto procesu neúčastní.

---

### 3️⃣ Zápis hlavičky

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

Záhlaví sloupců:

* jsou definována uživatelem
* odrážejí zvolenou sadu polí

---

### 4️⃣ Iterace přes historické pozice

```python
for pos in data.history_positions:
```

Každý prvek `pos` představuje jednu uzavřenou pozici a obsahuje:

* identifikátory
* otevírací a zavírací ceny
* finanční metriky

---

### 5️⃣ Konverze času

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Hodnoty času:

* přicházejí ve formátu protobuf
* převádějí se na `datetime` pro pohodlné formátování

---

### 6️⃣ Uživatelské výpočty

```python
total = pos.profit - pos.commission + pos.swap
```

Výpočet finálního výsledku pozice:

* se provádí na straně klienta
* API nepočítá agregované hodnoty

---

### 7️⃣ Zápis řádku do CSV

```python
writer.writerow([...])
```

V tomto kroku:

* se vyberou potřebná pole pozice
* data se převedou na řetězcový formát
* sestaví se jeden řádek CSV souboru

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`positions_history()`**:

* vrací historii pozic na základě zadaných filtrů
* provádí řazení a filtrování podle času
* data neanalyzuje ani neformátuje

**Uživatelský kód**:

* definuje formát exportu
* provádí výpočty
* řídí výstup dat

---

## Shrnutí

Tento příklad ilustruje standardní vzor práce s historickými daty:

> **získat historii → transformovat data → uložit do externího formátu**

Metoda `positions_history()` poskytuje přístup k historickým pozicím, zatímco veškerá logika exportu a zpracování dat je plně implementována na straně uživatele.
