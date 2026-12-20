## market_book_get — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody asynchronicznej `market_book_get()` do pobrania **bieżącej migawki głębokości rynku (DOM)** i wykonania **własnych obliczeń płynności** po stronie BUY i SELL.

W tym scenariuszu DOM jest używany jako źródło chwilowego stanu rynku, natomiast cała analityka i interpretacja są wykonywane po stronie klienta.

---

## Sygnatura metody

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* metoda jest asynchroniczna i wywoływana z `await`
* zwraca **bieżącą migawkę DOM**, a nie strumień aktualizacji
* nie agreguje ani nie analizuje danych
* zakłada, że subskrypcja DOM jest już otwarta

---

## 🧩 Przykład kodu — Obliczanie całkowitej płynności

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        # 1. Otwórz DOM
        await account.market_book_add(symbol)

        # 2. Pobierz bieżącą migawkę DOM
        dom_data = await account.market_book_get(symbol)

        # 3. Oblicz całkowity wolumen dla każdej strony
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Łącznie poziomów DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Wolumen strony BUY: {buy_volume:.2f} lots")
        print(f"  Wolumen strony SELL: {sell_volume:.2f} lots")
        print(f"  Wolumen całkowity: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Silna płynność po stronie BUY")
            elif sell_percent > 60:
                print("  [SIGNAL] Silna płynność po stronie SELL")
            else:
                print("  [SIGNAL] Zrównoważona płynność")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Ten przykład pokazuje kompletne obliczenie płynności na poziomie użytkownika na podstawie danych DOM.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Otwieranie DOM

```python
await account.market_book_add(symbol)
```

Na tym kroku:

* terminal zaczyna utrzymywać arkusz zleceń dla symbolu
* bez tego wywołania `market_book_get` może zwracać puste dane

---

### 2️⃣ Pobieranie migawki DOM

```python
dom_data = await account.market_book_get(symbol)
```

Metoda zwraca:

* listę poziomów zleceń `mql_book_infos`
* każdy element reprezentuje jeden poziom arkusza zleceń

To jest **chwilowa migawka**, a nie strumień.

---

### 3️⃣ Rozdzielanie zleceń według stron

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Typ zlecenia określa stronę rynku:

* SELL — oferty płynności
* BUY — popyt na płynność

Interpretacja typu jest wykonywana przez użytkownika.

---

### 4️⃣ Agregacja wolumenów

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

Na tym kroku:

* wolumeny są sumowane według stron
* API nie wykonuje agregacji

---

### 5️⃣ Analityka na poziomie użytkownika

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Wartości progowe:

* są wybierane przez użytkownika
* nie mają stałych wartości w API

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`market_book_get()`**:

* zwraca bieżący stan arkusza zleceń
* nie przechowuje historii
* nie oblicza płynności
* nie generuje sygnałów

**Kod użytkownika**:

* agreguje wolumeny
* oblicza procenty
* interpretuje równowagę podaży i popytu

---

## Podsumowanie

Ten przykład ilustruje wzorzec analizy DOM:

> **pobierz migawkę arkusza zleceń → agreguj poziomy → oceń płynność → wyciągnij wnioski**

Metoda `market_book_get()` dostarcza surowe dane DOM, a cała analityka i sygnały są w całości tworzone po stronie użytkownika.
