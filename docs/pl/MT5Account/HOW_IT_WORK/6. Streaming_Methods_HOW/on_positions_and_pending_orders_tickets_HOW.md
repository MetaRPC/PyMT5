## on_positions_and_pending_orders_tickets — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje **kompletny scenariusz użycia** niskopoziomowej metody streamingowej `on_positions_and_pending_orders_tickets()` do śledzenia zmian stanu handlowego konta i przekształcania tych zmian w zdarzenia zdefiniowane przez użytkownika.

Główna idea przykładu:

> Serwer **nie zgłasza, co dokładnie się stało** — zwraca jedynie bieżący stan.
> Cała interpretacja jest wykonywana po stronie klienta.

---

## Sygnatura metody

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Przykład kodu — Rejestrator zmian ticketów do pliku

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 Szczegółowe wyjaśnienie krok po kroku

---

### 1️⃣ Inicjalizacja stanu użytkownika

```python
prev_positions = set()
prev_orders = set()
```

Kod użytkownika z wyprzedzeniem tworzy **stan lokalny**, który zostanie użyty do porównania.

Metoda API **nie przechowuje historii** i nie ma wiedzy o poprzednich wywołaniach.

---

### 2️⃣ Otwieranie pliku logu

```python
with open('ticket_changes.log', 'w') as logfile:
```

Jest to wyłącznie odpowiedzialność użytkownika:

* format pliku
* sposób przechowywania
* polityka zapisu

API w tym nie uczestniczy.

---

### 3️⃣ Subskrypcja aktualizacji strumieniowych

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

Na tym etapie:

* tworzony jest długotrwały stream
* serwer okresowo wysyła **pełną migawkę**
* pętla trwa aż do anulowania

---

### 4️⃣ Odbieranie bieżącej migawki

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Każda aktualizacja zawiera:

* pełną listę identyfikatorów ticketów pozycji
* pełną listę identyfikatorów ticketów zleceń oczekujących

To jest **stan**, a nie zdarzenie.

---

### 5️⃣ Logika różnic użytkownika

```python
current_positions - prev_positions
prev_positions - current_positions
```

Tutaj odbywa się kluczowa praca użytkownika:

* ustalenie, co się pojawiło
* ustalenie, co zniknęło

API **celowo** nie robi tego za użytkownika.

---

### 6️⃣ Interpretacja różnic jako zdarzeń

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

Na tym etapie użytkownik:

* nadaje znaczenie zmianom
* wprowadza własne typy zdarzeń
* decyduje, co jest uznawane za istotne

---

### 7️⃣ Zapisywanie wyniku

```python
logfile.write(...)
logfile.flush()
```

Wynik przetwarzania:

* jest zapisywany
* może zostać przekazany dalej
* może zostać użyty do audytu

---

### 8️⃣ Aktualizacja stanu bazowego

```python
prev_positions = current_positions
prev_orders = current_orders
```

To zamyka pętlę przetwarzania i przygotowuje kod na kolejną migawkę.

---

## Rola metody niskopoziomowej

**`on_positions_and_pending_orders_tickets()`**:

* zwraca bieżący stan identyfikatorów ticketów
* nie analizuje zmian
* nie klasyfikuje zdarzeń

**Logika użytkownika**:

* przechowuje stan
* oblicza różnice
* interpretuje zdarzenia
* decyduje, co z nimi zrobić

---

## Podsumowanie

Ta metoda jest podstawą do budowania **logiki opartej na stanie**:

* rejestratory
* audyt
* alerty
* synchronizacja z systemami zewnętrznymi

Celowo pozostaje niskopoziomowa i deleguje całą semantykę do użytkownika.
