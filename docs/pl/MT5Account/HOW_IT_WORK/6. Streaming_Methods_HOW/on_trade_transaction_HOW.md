## on_trade_transaction — Jak to działa

---

## 📌 Przegląd

`on_trade_transaction()` to niskopoziomowa metoda streamingowa do odbierania **atomowych transakcji handlowych** w czasie rzeczywistym.

Każda transakcja odzwierciedla **jedną konkretną akcję handlową lub przejście stanu**, na przykład:

* pojawienie się zlecenia
* zmianę stanu zlecenia
* wykonanie
* zamknięcie

W przeciwieństwie do zagregowanych strumieni handlowych, ta metoda jest przeznaczona do **audytu, debugowania i odtwarzania kompletnej historii zdarzeń**.

W tym przykładzie `on_trade_transaction()` jest używana do **śledzenia cyklu życia zleceń**, rejestrując wszystkie ich stany według `order_ticket`.

---

## Sygnatura metody

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Kluczowe cechy:

* asynchroniczny stream (`async for`)
* zwraca atomowe transakcje handlowe
* nie agreguje zdarzeń
* nie przechowuje historii
* przeznaczona do szczegółowej analizy procesów handlowych

---

## 🧩 Przykład kodu — Narzędzie do śledzenia cyklu życia zleceń

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> lista stanów

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Zlecenie #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Stan: {state['state']}, "
                          f"Typ: {state['type']}, "
                          f"Cena: {state['price']}")

    except KeyboardInterrupt:
        print("\nZatrzymywanie śledzenia cyklu życia...")
        print(f"\nŚledzono {len(order_states)} zleceń")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Subskrypcja streamu transakcji handlowych

```python
async for tx_data in account.on_trade_transaction():
```

Tworzona jest subskrypcja do niskopoziomowego streamu handlowego:

* serwer wysyła każdą transakcję handlową
* zdarzenia przychodzą w miarę ich występowania
* stream nie agreguje ani nie filtruje danych

Każda iteracja pętli to **jedno zdarzenie atomowe**.

---

### 2️⃣ Wyodrębnianie transakcji

```python
tx = tx_data.trade_transaction
```

`trade_transaction` opisuje pojedynczą akcję handlową i zawiera:

* identyfikator zlecenia (`order_ticket`)
* bieżący stan zlecenia (`order_state`)
* typ operacji
* cenę i wolumen

Jest to minimalna jednostka historii handlu.

---

### 3️⃣ Filtrowanie transakcji zleceń

```python
if tx.order_ticket > 0:
```

Nie każda transakcja handlowa dotyczy zleceń.

Filtrowanie pozwala:

* wykluczyć zdarzenia serwisowe i nieistotne
* skupić się na cyklu życia zleceń
* nie mieszać różnych typów bytów handlowych

---

### 4️⃣ Inicjalizacja historii zlecenia

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

Przy pierwszym pojawieniu się `order_ticket`:

* tworzony jest nowy rekord
* rozpoczyna się gromadzenie historii stanów
* kolejne zdarzenia są dodawane sekwencyjnie

---

### 5️⃣ Rejestrowanie stanu zlecenia

```python
order_states[tx.order_ticket].append({...})
```

Każda transakcja jest zapisywana jako krok cyklu życia:

* stan zlecenia
* typ operacji
* parametry transakcji

Metoda `on_trade_transaction()` nie przechowuje historii — jest to odpowiedzialność użytkownika.

---

### 6️⃣ Rekonstrukcja cyklu życia

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

Historia zlecenia jest wyświetlana w całości przy każdym nowym zdarzeniu:

* widoczna jest sekwencja przejść
* wygodne do analizy zachowania zlecenia
* przydatne do diagnostyki i audytu

Jest to technika diagnostyczna, a nie obowiązkowy wzorzec.

---

### 7️⃣ Zakończenie streamu

W tym przykładzie stream działa w nieskończoność:

* zakończenie jest ręczne (`Ctrl+C`)
* `KeyboardInterrupt` jest przechwytywany
* połączenie jest prawidłowo zamykane

---

## Końcowy model odpowiedzialności

**`on_trade_transaction()`**:

* dostarcza atomowe transakcje handlowe
* odzwierciedla każdy krok procesu handlowego
* nie agreguje ani nie interpretuje zdarzeń
* nie przechowuje historii

**Kod użytkownika**:

* grupuje transakcje
* rekonstruuje cykle życia
* przeprowadza audyt i analizę
* buduje narzędzia diagnostyczne

---

## Podsumowanie

Ten przykład ilustruje wzorzec event sourcing na poziomie transakcji:

**subskrybuj → odbieraj zdarzenia atomowe → grupuj według bytu → rekonstruuj cykl życia**

Najważniejsze informacje:

* `on_trade_transaction()` dostarcza atomowe zdarzenia handlowe, a nie stan zagregowany
* każde zdarzenie reprezentuje pojedynczy krok procesu handlowego
* kod użytkownika jest odpowiedzialny za:
  * grupowanie zdarzeń (według `order_ticket`)
  * zachowanie ich kolejności
  * rekonstruowanie znaczenia wyższego poziomu (cykl życia zlecenia)

API pełni wyłącznie rolę źródła faktów, natomiast cała interpretacja, budowanie historii i analiza pozostają w całości po stronie użytkownika.
