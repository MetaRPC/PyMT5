## on_symbol_tick — Jak to działa

---

## 📌 Przegląd

`on_symbol_tick()` to niskopoziomowa metoda streamingowa przeznaczona do odbierania **surowych danych ticków w czasie rzeczywistym** dla jednego lub wielu symboli.

Metoda zapewnia dostęp do każdego ticku rynkowego (bid / ask), ale **nie wykonuje żadnych obliczeń ani nie utrzymuje stanu**. Wszystkie metryki pochodne, analityka i logika handlowa są implementowane wyłącznie po stronie użytkownika.

W tym przykładzie stream ticków jest używany do **zbierania statystyk spreadu Bid-Ask** w ustalonym okresie czasu.

---

## Sygnatura metody

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Kluczowe cechy:

* asynchroniczna metoda streamingowa (`async for`)
* zwraca stream aktualizacji ticków
* nie ma wbudowanego mechanizmu zatrzymania
* czasem życia steruje w pełni użytkownik

---

## 🧩 Przykład kodu — Śledzenie statystyk spreadu Bid-Ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Statystyki spreadu ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Odebrane ticki: {len(values)}")
            print(f"  Średni spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min. spread: {min(values) * 10000:.1f} pips")
            print(f"  Maks. spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Przygotowanie przechowywania danych

```python
spreads = defaultdict(list)
```

Tworzona jest struktura do gromadzenia danych użytkownika:

* klucz — nazwa symbolu handlowego
* wartość — lista zarejestrowanych wartości spreadu

Metoda `on_symbol_tick()` **nie agreguje ani nie przechowuje historii**, więc wszystkie statystyki są zbierane ręcznie.

---

### 2️⃣ Zarządzanie czasem życia streamu

```python
cancel_event = asyncio.Event()
```

Stream nie ma wbudowanego mechanizmu kończenia.

Czasem życia streamu steruje w pełni użytkownik za pomocą `cancellation_event`.

---

### 3️⃣ Asynchroniczne kończenie oparte na timerze

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Pomocnicza korutyna:

* działa równolegle do przetwarzania ticków
* oczekuje przez określony interwał czasu
* prawidłowo kończy stream bez wyjątków

---

### 4️⃣ Subskrypcja streamu ticków

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

Na tym etapie:

* tworzona jest subskrypcja dla wskazanych symboli
* serwer zaczyna wysyłać aktualizacje ticków
* każda iteracja pętli odpowiada jednemu tickowi rynkowemu

Metoda zwraca **stream zdarzeń**, a nie stan rynku.

---

### 5️⃣ Przetwarzanie ticków po stronie użytkownika

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Tutaj wykonywana jest cała logika biznesowa:

* obliczanie wartości pochodnych
* agregacja danych
* przygotowanie analityki

API pełni w tym procesie wyłącznie rolę źródła danych.

---

### 6️⃣ Zakończenie streamu i przetwarzanie końcowe

Po ustawieniu `cancel_event`:

* stream danych kończy się prawidłowo
* kod użytkownika przechodzi do analizy
* wykonywane są wszelkie niezbędne obliczenia

---

### 7️⃣ Przetwarzanie końcowe i wyświetlanie statystyk

```python
print("\n=== Statystyki spreadu ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Odebrane ticki: {len(values)}")
    print(f"  Średni spread: {avg_spread * 10000:.1f} pips")
    print(f"  Min. spread: {min(values) * 10000:.1f} pips")
    print(f"  Maks. spread: {max(values) * 10000:.1f} pips")
```

Na tym etapie stream jest już zakończony, a kod pracuje **wyłącznie ze zgromadzonymi danymi**.

Wykonywane są tutaj:

* iteracja po wszystkich symbolach, dla których odebrano ticki
* analiza zebranych wartości spreadu
* obliczanie zagregowanych metryk

---

#### Liczba odebranych ticków

```python
len(values)
```

Pokazuje:

* ile zdarzeń rynkowych odebrano
* rzeczywistą gęstość streamu
* pośrednią ocenę płynności symbolu dla wybranego okresu

---

#### Średni spread

```python
avg_spread = sum(values) / len(values)
```

Wartość średnia jest obliczana **po zakończeniu streamu**:

* API nie dostarcza gotowych agregatów
* obliczenia są wykonywane po stronie użytkownika
* wzór można zmodyfikować dla dowolnych wymagań

Konwersja na pips:

```python
avg_spread * 10000
```

— jest to konwencja użytkownika, a nie część API.

---

#### Minimalny i maksymalny spread

```python
min(values)
max(values)
```

Pozwala:

* ocenić zakres wahań spreadu
* zidentyfikować wartości skrajne
* porównać zachowanie różnych symboli

---

## Końcowy model odpowiedzialności

**`on_symbol_tick()`**:

* dostarcza surowe zdarzenia rynkowe
* nie interpretuje danych
* nie zarządza czasem życia
* nie przechowuje historii

**Kod użytkownika**:

* zarządza subskrypcją
* określa czas trwania przetwarzania
* oblicza metryki
* buduje analitykę lub strategie

---

## Podsumowanie

Ten przykład ilustruje wzorzec streamingu surowych danych:

**subskrybuj → odbieraj surowe ticki → gromadź dane → oblicz statystyki**

Najważniejsze informacje:

* `on_symbol_tick()` dostarcza surowe ticki rynkowe (bid/ask), a nie metryki pochodne
* każdy tick jest atomowym zdarzeniem rynkowym
* kod użytkownika jest odpowiedzialny za:
  * przechowywanie historii ticków
  * obliczanie wartości pochodnych (spread, średnie, min/max)
  * określanie czasu życia streamu
  * przetwarzanie końcowe zgromadzonych danych

API pełni wyłącznie rolę źródła danych, natomiast cała analityka, agregacja i interpretacja pozostają w całości po stronie użytkownika.
