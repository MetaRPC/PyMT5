## on_position_profit — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody streamingowej `on_position_profit()` do **reagowania na zmiany zysku otwartych pozycji w czasie rzeczywistym** i wykonywania automatycznych akcji handlowych, gdy spełniony jest określony warunek.

W tym przypadku zaimplementowany jest logiczny take-profit:

> jeśli zysk pozycji osiągnie określoną wartość — pozycja zostaje automatycznie zamknięta.

Ważne: **nie jest to TP po stronie serwera**, lecz logika użytkownika zbudowana na streamie aktualizacji.

---

## Sygnatura metody

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Najważniejsze informacje:

* metoda jest asynchroniczna i strumieniowa (`async for`)
* działa w czasie, a nie jako jednorazowe wywołanie
* zwraca **aktualizacje**, a nie pełną migawkę stanu
* nie podejmuje decyzji handlowych

---

## 🧩 Przykład kodu — Automatyczny take-profit po osiągnięciu celu zysku

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Automatyczny TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Pozycja #{pos.ticket} zamknięta")
            else:
                print(f"[FAILED] Kod: {result.returned_code}")
                print(f"Opis: {result.returned_code_description}")
```

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Subskrypcja streamu aktualizacji zysku

```python
async for update in account.on_position_profit(...):
```

Na tym etapie:

* tworzona jest subskrypcja aktualizacji zysku
* serwer okresowo wysyła dane
* pętla działa aż do jawnego zatrzymania

Jest to **stream**, a nie zwykłe żądanie.

---

### 2️⃣ Interwał aktualizacji

```python
interval_ms=500
```

Parametr ustawia:

* częstotliwość odpytywania serwera
* równowagę między świeżością a obciążeniem

Metoda nie działa „na zdarzenie rynkowe”, lecz w określonym interwale.

---

### 3️⃣ Filtrowanie pustych aktualizacji

```python
ignore_empty=True
```

Gdy jest włączone:

* ramki bez zmian są pomijane
* kod użytkownika otrzymuje tylko znaczące zdarzenia

Upraszcza to przetwarzanie i redukuje szum.

---

### 4️⃣ Praca tylko ze zmienionymi pozycjami

```python
for pos in update.updated_positions:
```

Ważne:

* nie wszystkie pozycje przychodzą w każdej aktualizacji
* tylko te, których zysk się zmienił
* jest to typowy wzorzec sterowany zdarzeniami

---

### 5️⃣ Sprawdzanie warunku użytkownika

```python
if pos.profit >= target_profit:
```

Tutaj wykonywana jest **logika biznesowa użytkownika**:

* API nie wie, czym jest docelowy zysk
* API nie porównuje wartości
* API jedynie raportuje fakty

---

### 6️⃣ Inicjowanie akcji handlowej

```python
result = await account.order_close(close_req)
```

Gdy warunek jest spełniony:

* wysyłane jest polecenie zamknięcia pozycji
* stan konta może się zmienić
* wykonywana jest rzeczywista operacja handlowa

---

### 7️⃣ Sprawdzanie wyniku zamknięcia

```python
if result.returned_code == 10009:
```

Nawet automatyczne zamknięcie:

* nie jest domyślnie uznawane za udane
* wymaga weryfikacji wyniku (kod 10009 = pomyślne wykonanie)
* może zostać odrzucone przez serwer

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`on_position_profit()`**:

* dostarcza stream aktualizacji zysku
* nie podejmuje decyzji
* nie zamyka pozycji

**`order_close()`**:

* wykonuje akcję handlową
* próbuje zamknąć pozycję
* zwraca wynik

**Kod użytkownika**:

* ustawia docelowy zysk
* podejmuje decyzję o zamknięciu
* łączy zdarzenie z akcją

---

## Wzorzec architektoniczny

Ten przykład ilustruje fundamentalny wzorzec:

> **stream → warunek → akcja**

Lub w terminach strategii handlowej:

> **obserwacja → wyzwalacz → wykonanie**

---

## Podsumowanie

Metoda `on_position_profit()` jest przeznaczona do **reaktywnej kontroli stanu pozycji**.

Pozwala budować własne strategie zarządzania:

* take-profit
* logika trailing
* wyjścia oparte na ryzyku

pozostając jednocześnie ściśle niskopoziomowym źródłem danych, a nie mechanizmem podejmowania decyzji.
