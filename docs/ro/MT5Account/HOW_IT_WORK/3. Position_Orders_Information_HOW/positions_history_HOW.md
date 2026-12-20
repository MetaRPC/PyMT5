## Cum funcționează positions_history

---

## 📌 Prezentare

Exemplul arată cum citești istoricul pozițiilor închise cu metoda asincronă de nivel jos `positions_history()` și îl exporți în format CSV.

Metoda furnizează înregistrările, iar codul apelant le formatează, calculează rezultatul și scrie fișierul.

---

## Semnătura metodei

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

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* `open_from` și `open_to` delimitează intervalul în care au fost deschise pozițiile.
* `size=0` cere toate înregistrările într-un singur răspuns.
* Rezultatul conține istoricul pozițiilor care corespund filtrului.

---

## 🧩 Exemplu de cod: exportul istoricului pozițiilor în CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Exportă pozițiile închise într-un fișier CSV."""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Nr. poziție', 'Simbol', 'Ora deschiderii', 'Ora închiderii',
            'Volum', 'Preț de deschidere', 'Preț de închidere',
            'Profit', 'Comision', 'Swap', 'Total'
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

    print(f"[OK] Am exportat {len(data.history_positions)} poziții în {filename}")
```

Exemplul arată cum creezi un export pe baza datelor primite de la metoda de nivel jos.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Apelarea metodei positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

În această etapă:

* funcția trimite o singură cerere asincronă;
* serverul filtrează pozițiile istorice după ora deschiderii;
* răspunsul conține lista `history_positions`.

Calculele pentru export se fac după primirea răspunsului.

---

### 2️⃣ Pregătirea fișierului CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Codul apelant stabilește:

* formatul CSV;
* codificarea fișierului;
* modul de scriere a datelor.

Exportul este o operațiune locală.

---

### 3️⃣ Scrierea antetului

```python
writer.writerow([
    'Nr. poziție', 'Simbol', 'Ora deschiderii', 'Ora închiderii',
    'Volum', 'Preț de deschidere', 'Preț de închidere',
    'Profit', 'Comision', 'Swap', 'Total'
])
```

Titlurile coloanelor:

* sunt stabilite de codul apelant;
* reflectă câmpurile alese pentru export.

---

### 4️⃣ Parcurgerea pozițiilor închise

```python
for pos in data.history_positions:
```

Fiecare obiect `pos` reprezintă o poziție închisă și conține:

* identificatori;
* prețuri de deschidere și închidere;
* indicatori financiari.

---

### 5️⃣ Conversia datelor și orelor

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Marcajele temporale:

* sosesc în format Protobuf;
* sunt convertite în obiecte `datetime` pentru afișare.

---

### 6️⃣ Calcularea rezultatului poziției

```python
total = pos.profit - pos.commission + pos.swap
```

Pentru rezultatul final:

* funcția folosește profitul, comisionul și swap-ul;
* calculul se face local.

---

### 7️⃣ Scrierea unui rând în CSV

```python
writer.writerow([...])
```

Pentru fiecare poziție:

* funcția selectează câmpurile necesare;
* le formatează pentru export;
* scrie un rând în fișierul CSV.

---

## Rolul metodei de nivel jos

Metoda și codul apelant au roluri distincte:

**`positions_history()`**:

* returnează istoricul pozițiilor conform filtrelor;
* acceptă sortarea și filtrele temporale;
* furnizează înregistrările în forma returnată de server.

**Codul apelant**:

* stabilește formatul de export;
* efectuează calculele;
* scrie datele în fișier.

---

## Pe scurt

Exemplul ilustrează un flux obișnuit pentru date istorice:

> Citește istoricul, prelucrează datele și salvează-le într-un format extern.

`positions_history()` furnizează istoricul pozițiilor, iar codul apelant gestionează calculele și exportul.
