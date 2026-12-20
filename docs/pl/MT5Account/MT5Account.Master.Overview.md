# MT5Account - Przegląd główny

> Jedna strona, aby **szybko się zorientować**: co gdzie się znajduje, jak wybrać właściwe API oraz bezpośrednie odnośniki do każdego **przeglądu** i **opisu metody** w tym zestawie dokumentacji.

---

## 🚦 Zacznij tutaj - Przeglądy sekcji

* **[1. Informacje o koncie - Przegląd](./1.%20Account_Information/Account_Information.Overview.md)**
  Saldo/equity/depozyt/dźwignia konta, pełna migawka lub pojedyncze właściwości.

* **[2. Informacje o symbolu - Przegląd](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Notowania, właściwości symboli, reguły handlu, zarządzanie Market Watch.

* **[3. Pozycje i zlecenia - Przegląd](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Otwarte pozycje, zlecenia oczekujące, historyczne transakcje, historia zleceń.

* **[4. Głębokość rynku (DOM) - Przegląd](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Notowania poziomu II, dane księgi zleceń, subskrypcja głębokości rynku.

* **[5. Operacje handlowe - Przegląd](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Realizacja zleceń, zarządzanie pozycjami, obliczenia depozytu, walidacja operacji handlowych.

* **[6. Metody strumieniowe - Przegląd](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Strumienie w czasie rzeczywistym: ticki, transakcje, aktualizacje zysku, dziennik transakcji.

---

## 🧭 Jak wybrać API

| Jeśli potrzebujesz...            | Przejdź do...                 | Typowe metody                                                                |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Migawka konta                    | Informacje o koncie           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Notowania i właściwości symboli  | Informacje o symbolu          | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Bieżące pozycje i zlecenia       | Pozycje i zlecenia            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Historyczne transakcje           | Pozycje i zlecenia            | `order_history()`, `positions_history()`                                     |
| Wartości tick do obliczeń P/L    | Pozycje i zlecenia            | `tick_value_with_size()`                                                     |
| Poziom II / Księga zleceń        | Głębokość rynku (DOM)         | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Operacje handlowe                | Operacje handlowe             | `order_send()`, `order_modify()`, `order_close()`                            |
| Obliczenia przed transakcją      | Operacje handlowe             | `order_calc_margin()`, `order_check()`                                       |
| Aktualizacje w czasie rzeczywistym | Metody strumieniowe         | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Wzorzec użycia (Python async/await)

Każda metoda stosuje wzorzec asynchroniczny z gRPC pod spodem:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Utwórz instancję MT5Account za pomocą create() - ZALECANE
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Połącz się z terminalem MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Wywołaj metodę asynchroniczną - za pomocą account_summary() (ZALECANE)
        summary = await account.account_summary()
        print(f"Saldo: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # Zawsze zamykaj połączenie
        await account.channel.close()

asyncio.run(main())
```

---

Każda metoda ma ten sam kształt:

* **Async/Await:** Metody typu żądanie-odpowiedź są `async` - wywołuj je z `await`. Metody strumieniowe zwracają generatory asynchroniczne i są konsumowane za pomocą `async for` (nie `await`)
* **Automatyczne ponowne połączenie:** Zwykłe wywołania RPC używają wrappera `execute_with_reconnect`; metody strumieniowe używają `execute_stream_with_reconnect`
* **Wiadomości Protobuf:** Żądanie/odpowiedź używają struktur protobuf pod spodem
* **Kody zwrotne:** Operacje handlowe zwracają kody statusu (10009 = sukces)
* **Metody strumieniowe:** Użyj `async for`, aby konsumować strumienie danych w czasie rzeczywistym

**Znaczniki czasu:** Znaczniki czasu Unix (sekundy od epoki) lub obiekty `datetime`.

**Metody strumieniowe:** Zwracają generatory asynchroniczne - użyj pętli `async for`, aby otrzymywać aktualizacje.

---

# 📚 Pełny indeks - Wszystkie opisy metod

---

## 📄 1. Informacje o koncie

* **Przegląd:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Pełna migawka

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Wszystkie informacje o koncie naraz (saldo, equity, depozyt itd.)

### Pojedyncze właściwości

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Pojedyncza wartość double (saldo, equity, depozyt, zysk itd.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Pojedyncza wartość całkowita (login, dźwignia, limit zleceń itd.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Pojedyncza wartość tekstowa (nazwa, serwer, waluta, firma)

---

## 📊 2. Informacje o symbolu

* **Przegląd:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Zarządzanie symbolami

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Liczba dostępnych symboli
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Sprawdź, czy symbol istnieje na platformie
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Pobierz nazwę symbolu według pozycji w indeksie
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Dodaj/usuń symbol z Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Sprawdź, czy dane symbolu są zsynchronizowane

### Właściwości symbolu

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Pojedyncza właściwość double (BID, ASK, POINT itd.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Pojedyncza właściwość całkowita (DIGITS, SPREAD itd.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Pojedyncza właściwość tekstowa (DESCRIPTION, CURRENCY_BASE itd.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Bieżące dane tick (BID, ASK, wolumen, czas)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Wszystkie parametry symbolu naraz (ZALECANE)

### Warunki handlu

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Stawki depozytu dla symbolu i typu zlecenia
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Godziny sesji notowań dla dnia tygodnia
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Godziny sesji handlowych dla dnia tygodnia

---

## 📦 3. Pozycje i zlecenia

* **Przegląd:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Bieżące pozycje i zlecenia

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Liczba otwartych pozycji (lekkie)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Pełne szczegóły wszystkich otwartych zleceń/pozycji
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Tylko identyfikatory ticketów (lżejszy payload)

### Dane historyczne

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Historyczne zlecenia/transakcje w zakresie czasu
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Historyczne zamknięte pozycje

### Obliczenia

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Wartości tick i rozmiary kontraktów do obliczeń P/L

---

## 📈 4. Głębokość rynku (DOM)

* **Przegląd:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Notowania poziomu II

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Subskrybuj głębokość rynku dla symbolu
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Pobierz bieżące dane księgi zleceń
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Anuluj subskrypcję głębokości rynku

---

## 🛠 5. Operacje handlowe

* **Przegląd:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Realizacja i zarządzanie zleceniami

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Składaj zlecenia rynkowe lub oczekujące
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Modyfikuj SL/TP lub parametry zlecenia
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Zamykaj pozycje (całkowicie lub częściowo)

### Obliczenia przed transakcją

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Oblicz depozyt wymagany do transakcji
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Zweryfikuj żądanie transakcji przed realizacją

---

## 📡 6. Metody strumieniowe

* **Przegląd:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Aktualizacje cen w czasie rzeczywistym

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Strumień ticków w czasie rzeczywistym dla symboli

### Zdarzenia handlowe

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Zmiany pozycji/zleceń (otwarcie, zamknięcie, modyfikacja)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Szczegółowy dziennik transakcji (pełny ślad audytu)

### Monitorowanie pozycji

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Okresowe aktualizacje zysku/straty
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Okresowe listy ticketów (lekkie)

---

## 🎯 Szybka nawigacja według przypadków użycia

| Chcę...                               | Użyj tej metody                                                              |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **INFORMACJE O KONCIE**               |                                                                              |
| Pobrać pełną migawkę konta            | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Pobrać saldo konta                    | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Pobrać equity konta                   | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Pobrać dźwignię konta                 | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Pobrać walutę konta                   | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POZYCJE I ZLECENIA**                |                                                                              |
| Pobrać liczbę otwartych pozycji       | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Pobrać wszystkie otwarte zlecenia/pozycje | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                |
| Pobrać tylko identyfikatory ticketów  | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Pobrać historię zleceń                | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Pobrać historię zamkniętych pozycji   | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| Pobrać wartości tick do obliczeń P/L  | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **GŁĘBOKOŚĆ RYNKU**                   |                                                                              |
| Subskrybować notowania poziomu II     | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Pobrać dane księgi zleceń             | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Anulować subskrypcję poziomu II       | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **OPERACJE HANDLOWE**                 |                                                                              |
| Otworzyć rynkową pozycję BUY          | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Otworzyć rynkową pozycję SELL         | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Złożyć zlecenie BUY LIMIT             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Złożyć zlecenie SELL LIMIT            | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Złożyć zlecenie BUY STOP              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Złożyć zlecenie SELL STOP             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Zmodyfikować SL/TP pozycji            | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Zamknąć pozycję                       | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Obliczyć depozyt przed transakcją     | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Zweryfikować transakcję przed realizacją | [order_check](./5.%20Trading_Operations/order_check.md)                   |
| **SUBSKRYPCJE W CZASIE RZECZYWISTYM** |                                                                              |
| Transmitować ceny na żywo             | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Monitorować zdarzenia handlowe        | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Śledzić zmiany zysku                  | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Monitorować zmiany ticketów           | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Szczegółowy dziennik transakcji       | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Kluczowe pojęcia

### Kody zwrotne (operacje handlowe)

* **10009** = Sukces / DONE
* **10004** = Requote
* **10006** = Żądanie odrzucone
* **10013** = Nieprawidłowe żądanie
* **10014** = Nieprawidłowy wolumen
* **10015** = Nieprawidłowa cena
* **10016** = Nieprawidłowe poziomy stop
* **10018** = Rynek zamknięty
* **10019** = Niewystarczające środki
* **10031** = Brak połączenia z serwerem handlowym

Zawsze sprawdzaj pole `returned_code` w wynikach operacji handlowych.

---

## Ważne uwagi

* **Sprawdzaj kody zwrotne:** Każda operacja handlowa zwraca kod statusu (10009 = sukces)
* **Waliduj parametry:** Użyj `order_check()` przed `order_send()`
* **Obsługuj wyjątki:** Mogą wystąpić błędy sieci/protokołu
* **Kontekst asynchroniczny:** Wszystkie metody muszą być wywoływane w kontekście asynchronicznym
* **Czyszczenie strumieni:** Prawidłowo anuluj strumienie za pomocą `cancellation_event`
* **Znaczniki czasu:** Nie wszystkie czasy są w UTC. Pola `*_utc` (np. `time_utc`, `time_msc_utc`) są w UTC; `time`/`time_msc` używają strefy czasowej serwera brokera, a czasy sesji handlowych są podawane per sesja. Sprawdzaj typ każdego pola.
* **Ograniczenia brokera:** Nie wszyscy brokerzy obsługują wszystkie funkcje (DOM, hedging itd.)
* **Automatyczne ponowne połączenie:** Wszystkie metody mają wbudowaną logikę ponownego łączenia

---

"Handluj bezpiecznie, pisz czysty kod i niech Twoje asynchroniczne strumienie zawsze płyną gładko."
