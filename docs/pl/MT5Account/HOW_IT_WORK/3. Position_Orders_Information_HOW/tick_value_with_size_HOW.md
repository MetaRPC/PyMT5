## tick_value_with_size — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody asynchronicznej `tick_value_with_size()` do pobrania **wartości ticku i rozmiaru ticku instrumentu** oraz wykorzystania tych danych do **obliczenia dopuszczalnej odległości Stop Loss** dla zadanej maksymalnej straty.

Metoda jest używana jako źródło rynkowych parametrów instrumentu, natomiast wszystkie obliczenia ryzyka są wykonywane po stronie kodu użytkownika.

---

## Sygnatura metody

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* metoda jest asynchroniczna i wywoływana z `await`
* przyjmuje listę symboli (nawet jeśli potrzebny jest tylko jeden)
* zwraca parametry wartości ticku i rozmiaru ticku
* nie wykonuje żadnych obliczeń ryzyka ani SL

---

## 🧩 Przykład kodu — Obliczanie odległości Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Oblicz maksymalną odległość SL dla zadanej maksymalnej straty"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Nie znaleziono symbolu {symbol}")

    info = data.symbol_tick_size_infos[0]

    # Oblicz dozwoloną liczbę pips
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nObliczenie Stop Loss dla {symbol}:")
    print(f"  Wolumen: {lots} lots")
    print(f"  Maksymalna strata: ${max_loss:.2f}")
    print(f"  Zysk na pip: ${profit_per_pip:.2f}")
    print(f"  Maks. odległość SL: {max_pips:.1f} pips")

    return max_pips
```

Ten przykład pokazuje kompletne obliczenie parametru Stop Loss na poziomie użytkownika na podstawie danych rynkowych.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Pobieranie parametrów ticku instrumentu

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

Na tym kroku:

* wykonywane jest jedno żądanie asynchroniczne
* serwer zwraca parametry instrumentu
* dane przychodzą jako lista `symbol_tick_size_infos`

Metoda nie wie, jak te wartości zostaną użyte.

---

### 2️⃣ Sprawdzanie dostępności danych symbolu

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Nie znaleziono symbolu {symbol}")
```

Jest to ochrona na poziomie użytkownika:

* sprawdza, czy serwer zwrócił dane
* zatrzymuje obliczenia, jeśli danych brakuje

---

### 3️⃣ Wyodrębnianie danych symbolu

```python
info = data.symbol_tick_size_infos[0]
```

Każdy element zawiera:

* `TradeTickValue` — wartość jednego ticku
* rozmiar ticku i parametry kontraktu

Użytkownik wybiera, których pól użyć.

---

### 4️⃣ Obliczanie wartości pipa

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

Tutaj zaczyna się logika biznesowa:

* wartość ticku jest skalowana
* uwzględniany jest wolumen pozycji w lots
* używane jest założenie dotyczące rozmiaru pipa

API nie wykonuje tego obliczenia.

---

### 5️⃣ Obliczanie dopuszczalnej odległości Stop Loss

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

Na tym kroku:

* maksymalna dopuszczalna strata jest przeliczana na pips
* dodawane jest zabezpieczenie przed dzieleniem przez zero

Jest to w całości decyzja na poziomie użytkownika.

---

### 6️⃣ Wyświetlenie i zwrócenie wyniku

```python
return max_pips
```

Funkcja zwraca już zinterpretowaną wartość, gotową do użycia w decyzjach handlowych.

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`tick_value_with_size()`**:

* zwraca parametry wartości i rozmiaru ticku
* nie zna wolumenu pozycji
* nie zna dopuszczalnego ryzyka
* nie oblicza Stop Loss

**Kod użytkownika**:

* ustawia wolumen i ryzyko
* wykonuje wszystkie obliczenia
* podejmuje decyzje handlowe

---

## Podsumowanie

Ten przykład ilustruje podstawowy wzorzec ryzyka:

> **pobierz parametry rynkowe → oblicz ryzyko → wyznacz poziomy handlowe**

Metoda `tick_value_with_size()` dostarcza dane źródłowe, a cała logika zarządzania ryzykiem jest implementowana po stronie użytkownika.
