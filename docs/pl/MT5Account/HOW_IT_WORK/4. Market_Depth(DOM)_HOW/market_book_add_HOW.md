## market_book_add / market_book_get / market_book_release — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje **pełny cykl życia pracy z głębokością rynku (DOM)**:

1. subskrypcję DOM dla symbolu
2. okresowe pobieranie bieżącego stanu arkusza zleceń
3. wyświetlanie poziomów zleceń
4. prawidłowe zamknięcie subskrypcji

Tutaj DOM jest używany jako **stan rynku na żywo**, który aktualizuje się w czasie, natomiast metody niskopoziomowe służą jako źródła danych i operacje kontrolne.

---

## Wykorzystane metody

Ten przykład używa trzech metod niskopoziomowych:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Ich role:

* `market_book_add` — otwiera DOM i rejestruje subskrypcję
* `market_book_get` — zwraca bieżącą migawkę arkusza zleceń
* `market_book_release` — zamyka DOM i zwalnia zasoby

---

## 🧩 Przykład kodu — Subskrypcja i monitorowanie DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Subskrybuj i monitoruj DOM przez określony czas"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. Subskrypcja DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Nie udało się zasubskrybować DOM dla {symbol}")
            return

        print(f"[SUBSCRIBED] Monitorowanie DOM {symbol} przez {duration} sekund\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Okresowe odczytywanie migawki DOM
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # wyczyść ekran

            print(f"=== Głębokość rynku {symbol} ===")
            print(f"Łącznie poziomów: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Typ':<10} {'Cena':<15} {'Wolumen':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Anulowanie subskrypcji DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Zatrzymano monitorowanie DOM {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Subskrypcja DOM

```python
result = await account.market_book_add(symbol)
```

Na tym kroku:

* terminal otwiera arkusz zleceń dla symbolu
* serwer zaczyna utrzymywać stan DOM
* zwracana jest flaga powodzenia operacji

Bez tego kroku `market_book_get` nie będzie działać.

---

### 2️⃣ Pętla monitorowania

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Pętla:

* działa przez określony czas
* regularnie żąda bieżącego stanu DOM
* nie przechowuje historii — tylko bieżącą migawkę

---

### 3️⃣ Pobieranie bieżącego stanu arkusza zleceń

```python
dom_data = await account.market_book_get(symbol)
```

Metoda zwraca:

* listę poziomów zleceń
* każdy poziom zawiera cenę, wolumen i typ

To jest **migawka stanu rynku w bieżącym momencie w czasie**.

---

### 4️⃣ Wyświetlanie poziomów

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Kod użytkownika:

* wybiera, ile poziomów wyświetlić
* interpretuje typ zlecenia (BUY / SELL)
* formatuje wyświetlanie

API nie uczestniczy w wizualizacji.

---

### 5️⃣ Zamykanie subskrypcji

```python
await account.market_book_release(symbol)
```

Ważne:

* DOM musi zostać jawnie zamknięty
* zwalnia to zasoby na serwerze i w terminalu
* bez tego subskrypcja pozostanie aktywna

---

## Rola metod niskopoziomowych

Wyraźna granica odpowiedzialności:

**`market_book_add`**:

* otwiera DOM
* rejestruje subskrypcję

**`market_book_get`**:

* zwraca bieżącą migawkę arkusza zleceń
* nie strumieniuje danych

**`market_book_release`**:

* zamyka DOM
* zwalnia zasoby

**Kod użytkownika**:

* określa częstotliwość odpytywania
* formatuje dane
* decyduje, jak długo monitorować rynek

---

## Podsumowanie

Ten przykład ilustruje standardowy wzorzec DOM:

> **subskrybuj → regularnie pobieraj stan → przetwarzaj → poprawnie anuluj subskrypcję**

Metody niskopoziomowe kontrolują dostęp do DOM, a cała logika monitorowania i wykorzystania danych pozostaje po stronie użytkownika.
