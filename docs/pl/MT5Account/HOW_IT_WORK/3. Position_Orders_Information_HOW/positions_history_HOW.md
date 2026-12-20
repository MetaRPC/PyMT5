## positions_history — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody asynchronicznej `positions_history()` do pobrania **historii zamkniętych pozycji dla zadanego okresu** i wykorzystania jej do **eksportu danych do zewnętrznego formatu (CSV)**.

W tym scenariuszu metoda służy jako źródło danych historycznych, natomiast cała logika formatowania, obliczeń i zapisu wyniku jest implementowana po stronie kodu użytkownika.

---

## Sygnatura metody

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

Najważniejsze informacje:

* metoda jest asynchroniczna i wywoływana z `await`
* `open_from` / `open_to` definiują przedział czasu otwarcia pozycji
* `size=0` oznacza, że wszystkie rekordy są zwracane w jednej odpowiedzi
* metoda zwraca jedynie dane historyczne bez żadnej agregacji

---

## 🧩 Przykład kodu — Eksport historii pozycji do CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Eksportuj zamknięte pozycje do CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Czas otwarcia', 'Czas zamknięcia',
            'Wolumen', 'Cena otwarcia', 'Cena zamknięcia',
            'Zysk', 'Prowizja', 'Swap', 'Razem'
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

    print(f"[OK] Wyeksportowano {len(data.history_positions)} pozycji do {filename}")
```

Ten przykład pokazuje kompletny scenariusz eksportu danych na poziomie użytkownika zbudowany na metodzie niskopoziomowej.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Wywołanie metody positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

Na tym kroku:

* wykonywane jest jedno żądanie asynchroniczne do serwera
* serwer filtruje historyczne pozycje według czasu otwarcia
* dane są zwracane jako lista `history_positions`

Metoda nie wykonuje żadnych obliczeń ani nie modyfikuje danych.

---

### 2️⃣ Przygotowanie pliku CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Jest to w całości logika użytkownika:

* wybór formatu (CSV)
* kodowanie
* sposób zapisu danych

API nie uczestniczy w tym procesie.

---

### 3️⃣ Zapisanie nagłówka

```python
writer.writerow([
    'Ticket', 'Symbol', 'Czas otwarcia', 'Czas zamknięcia',
    'Wolumen', 'Cena otwarcia', 'Cena zamknięcia',
    'Zysk', 'Prowizja', 'Swap', 'Razem'
])
```

Nagłówki kolumn:

* są definiowane przez użytkownika
* odzwierciedlają wybrany zestaw pól

---

### 4️⃣ Iterowanie po historycznych pozycjach

```python
for pos in data.history_positions:
```

Każdy element `pos` reprezentuje jedną zamkniętą pozycję i zawiera:

* identyfikatory
* ceny otwarcia i zamknięcia
* metryki finansowe

---

### 5️⃣ Konwersja czasu

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Wartości czasu:

* przychodzą w formacie protobuf
* są konwertowane na `datetime` dla wygodnego formatowania

---

### 6️⃣ Obliczenia użytkownika

```python
total = pos.profit - pos.commission + pos.swap
```

Obliczenie końcowego wyniku pozycji:

* wykonywane po stronie klienta
* API nie oblicza wartości zagregowanych

---

### 7️⃣ Zapisanie wiersza do CSV

```python
writer.writerow([...])
```

Na tym kroku:

* wybierane są wymagane pola pozycji
* dane są konwertowane do formatu tekstowego
* tworzony jest jeden wiersz pliku CSV

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`positions_history()`**:

* zwraca historię pozycji na podstawie określonych filtrów
* wykonuje sortowanie i filtrowanie według czasu
* nie analizuje ani nie formatuje danych

**Kod użytkownika**:

* definiuje format eksportu
* wykonuje obliczenia
* zarządza wyświetlaniem danych

---

## Podsumowanie

Ten przykład ilustruje standardowy wzorzec pracy z danymi historycznymi:

> **pobierz historię → przekształć dane → zapisz do zewnętrznego formatu**

Metoda `positions_history()` zapewnia dostęp do historycznych pozycji, a cała logika eksportu i przetwarzania danych jest w pełni implementowana po stronie użytkownika.
