## opened_orders_tickets — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody asynchronicznej `opened_orders_tickets()` do śledzenia **zmian stanu konta handlowego według identyfikatorów (ticket ID)**.

W przeciwieństwie do `opened_orders()`, która zwraca szczegółowe informacje, ta metoda jest przeznaczona do **lekkiego monitorowania zmian**:

* pojawienia się nowych zleceń lub pozycji
* zamknięcia istniejących

Jest szczególnie przydatna do monitorowania w tle i logiki reaktywnej.

---

## Sygnatura metody

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* metoda jest asynchroniczna i wywoływana z `await`
* nie przyjmuje parametrów filtrowania
* zwraca tylko identyfikatory (tickety)
* nie zawiera szczegółowych informacji o zleceniach ani pozycjach

---

## 🧩 Przykład kodu — Monitorowanie zmian według ticketów

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Nowy ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Zamknięty ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Ten przykład implementuje prostą pętlę obserwacji do śledzenia zmian stanu handlu.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Przechowywanie poprzedniego stanu

```python
previous_tickets = set()
```

* `set` jest używany do szybkiego porównywania
* przechowuje tickety z poprzedniej iteracji

---

### 2️⃣ Pobieranie bieżącej listy ticketów

```python
data = await account.opened_orders_tickets()
```

Na tym kroku:

* wykonywane jest jedno wywołanie asynchroniczne
* serwer zwraca:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Są to dwie niezależne listy identyfikatorów liczbowych.

---

### 3️⃣ Scalanie zleceń i pozycji

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Tutaj:

* listy są scalane
* konwertowane na `set`
* tworzony jest bieżący stan ticketów konta

---

### 4️⃣ Porównywanie stanów

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Używana jest standardowa logika operacji na zbiorach:

* `new` — tickety, które pojawiły się od ostatniego odpytania
* `closed` — tickety, które zniknęły

---

### 5️⃣ Reagowanie na zmiany

```python
for ticket in new:
    print(f"[+] Nowy ticket: #{ticket}")
```

Kod użytkownika:

* sam decyduje, jak zareagować
* może zapisać w logach, zaktualizować UI, uruchomić logikę

Metoda API nie interpretuje zmian.

---

### 6️⃣ Aktualizacja stanu

```python
previous_tickets = current_tickets
```

Bieżący stan jest zapisywany na potrzeby następnej iteracji pętli.

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`opened_orders_tickets()`**:

* zwraca tylko identyfikatory zleceń i pozycji
* nie zawiera cen, wolumenów ani zysku
* nie śledzi zmian w czasie

**`monitor_tickets()`**:

* implementuje pętlę odpytywania
* porównuje stany
* określa, co się pojawiło, a co zniknęło
* podejmuje decyzje

---

## Podsumowanie

Ten przykład pokazuje wzorzec **lekkiego monitorowania stanu**:

> **pobierz identyfikatory → porównaj stany → reaguj na zmiany**

Metoda `opened_orders_tickets()` dostarcza minimalny zestaw danych do śledzenia zmian, a cała logika monitorowania i interpretacji jest implementowana po stronie kodu użytkownika.
