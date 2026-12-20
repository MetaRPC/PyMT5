## on_trade — Jak to działa

---

## 📌 Przegląd

`on_trade()` to niskopoziomowa metoda streamingowa do subskrypcji **wszystkich zdarzeń handlowych konta** w czasie rzeczywistym.

Zapewnia ujednolicony stream zmian związanych z:

* pozycjami
* zleceniami
* transakcjami

Metoda nie rozdziela zdarzeń na różne strumienie i nie wykonuje logiki biznesowej. Jedynie **odnotowuje fakt zmian stanu handlowego**, pozostawiając interpretację i reakcję w całości po stronie użytkownika.

W tym przykładzie `on_trade()` jest używana jako **uniwersalny rejestrator handlu**, śledzący i wyświetlający wszystkie typy zdarzeń handlowych.

---

## Sygnatura metody

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Kluczowe cechy:

* asynchroniczna metoda streamingowa (`async for`)
* zwraca stream zdarzeń handlowych konta
* łączy pozycje, zlecenia i transakcje
* nie ma wbudowanego limitu czasu
* można ją zatrzymać przez `cancellation_event` lub zewnętrzne przerwanie

---

## 🧩 Przykład kodu — Rejestrator zdarzeń handlowych

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NOWA_POZYCJA | Indeks: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] ZAMKNIĘTA_POZYCJA | Indeks: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] ZAKTUALIZOWANA_POZYCJA | Indeks: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NOWE_ZLECENIE | Indeks: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ZMIANA_STANU_ZLECENIA | Indeks: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NOWA_TRANSAKCJA | Indeks: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Łącznie zarejestrowanych zdarzeń: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nZatrzymywanie rejestratora. Łącznie zdarzeń: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Subskrypcja zdarzeń handlowych

```python
async for trade_data in account.on_trade():
```

Tworzona jest subskrypcja do streamu zmian handlowych:

* serwer wysyła aktualizacje przy każdym zdarzeniu handlowym
* stream działa nieprzerwanie
* każda iteracja to **partia zmian**, a nie pojedyncze zdarzenie

---

### 2️⃣ Kontener zdarzeń `event_data`

```python
event = trade_data.event_data
```

`event_data` zawiera listy zmian pogrupowane według typów:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Każda lista może być pusta lub zawierać wiele elementów.

---

### 3️⃣ Przetwarzanie zdarzeń jako list

```python
for pos in event.new_positions:
```

Pojedyncza aktualizacja handlowa może zawierać **wiele zdarzeń tego samego typu**.

Dlatego:

* przetwarzanie zawsze odbywa się przez pętle
* nie można zakładać jednego obiektu na aktualizację
* kod jest odporny na wysoką aktywność handlową

---

### 4️⃣ Rejestrowanie faktów zdarzeń

Dla każdego wykrytego zdarzenia:

* rejestrowany jest czas lokalny
* licznik zdarzeń jest zwiększany
* wyświetlany jest typ zdarzenia i jego indeks

Przykład logu:

```
[2026-02-05 12:01:22] NOWA_POZYCJA | Indeks: 123456
```

---

### 5️⃣ Licznik zdarzeń

```python
event_count += 1
```

Licznik jest używany do:

* monitorowania aktywności streamu
* statystyk debugowania
* okresowego wyświetlania stanu rejestratora

```python
if event_count % 10 == 0:
```

Co 10 zdarzeń wyświetlane jest pośrednie podsumowanie.

---

### 6️⃣ Zakończenie streamu

W tym przykładzie stream jest uznawany za nieskończony:

* zakończenie odbywa się ręcznie (`Ctrl+C`)
* `KeyboardInterrupt` jest jawnie przechwytywany
* połączenie jest prawidłowo zamykane

---

## Końcowy model odpowiedzialności

**`on_trade()`**:

* dostarcza zdarzenia handlowe
* łączy pozycje, zlecenia i transakcje
* nie interpretuje zmian
* nie podejmuje decyzji handlowych

**Kod użytkownika**:

* wybiera, które zdarzenia przetwarzać
* implementuje logikę reakcji lub logowania
* zarządza czasem życia streamu

---

## Podsumowanie

Ten przykład ilustruje wzorzec ujednoliconego streamingu zdarzeń handlowych:

**subskrybuj → odbieraj zdarzenia handlowe → klasyfikuj według typu → przetwarzaj każdą kategorię**

Najważniejsze informacje:

* `on_trade()` dostarcza ujednolicony stream całej aktywności handlowej (pozycje, zlecenia, transakcje)
* każda aktualizacja może zawierać wiele typów zdarzeń jednocześnie
* kod użytkownika jest odpowiedzialny za:
  * iterowanie po listach zdarzeń (`new_positions`, `disappeared_positions` itd.)
  * klasyfikowanie typów zdarzeń
  * implementowanie logiki biznesowej dla każdego typu zdarzenia
  * logowanie lub reagowanie na zmiany

API pełni rolę kompleksowego źródła zdarzeń handlowych, łącząc pozycje, zlecenia i transakcje w jeden stream, natomiast cała obsługa zdarzeń i logika biznesowa pozostają w całości po stronie użytkownika.
