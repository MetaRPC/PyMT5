## order_calc_margin — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody `order_calc_margin()` do **oszacowania dopuszczalnego rozmiaru pozycji na podstawie określonego ryzyka**.

Ważne: w tym przykładzie **nie jest wykonywana żadna operacja handlowa**. Metoda jest używana wyłącznie do obliczeń — jako kalkulator, a nie jako akcja.

Główne zadanie przykładu:

> zrozumieć, jaki wolumen pozycji można otworzyć bez przekraczania określonego ryzyka konta.

---

## Sygnatura metody

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Najważniejsze informacje:

* metoda jest asynchroniczna
* nie otwiera transakcji
* nie rezerwuje środków
* nie zmienia stanu konta
* zwraca tylko obliczoną wartość depozytu

---

## 🧩 Przykład kodu — Dobór rozmiaru pozycji na podstawie ryzyka

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Oblicz rozmiar pozycji na podstawie procentu ryzyka"""

    # Pobierz informacje podsumowujące konto
    summary = await account.account_summary()

    # Maksymalne dopuszczalne ryzyko w pieniądzu
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Dobór rozmiaru pozycji na podstawie ryzyka dla {symbol}:")
    print(f"  Saldo konta: ${summary.account_balance:,.2f}")
    print(f"  Ryzyko: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Sprawdź kilka możliwych wolumenów
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Wolumen':<10} {'Depozyt':<15} {'% salda':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # cena obliczeniowa
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Pobieranie salda konta

```python
summary = await account.account_summary()
```

Na tym kroku:

* pobierane jest bieżące saldo konta
* jest ono używane jako podstawa do obliczenia ryzyka

To są dane źródłowe, niezwiązane z handlem.

---

### 2️⃣ Konwersja ryzyka z procentu na pieniądz

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Przykład:

* saldo = $10,000
* ryzyko = 2%
* dopuszczalne ryzyko = $200

To jest **czysta logika biznesowa użytkownika**, a nie część API.

---

### 3️⃣ Tworzenie hipotetycznej transakcji

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Ważne, by zrozumieć:

* transakcja **nie jest otwierana**
* parametry są używane tylko do obliczeń
* `open_price` może być wartością umowną

Żądanie opisuje operację *planowaną*, a nie rzeczywistą.

---

### 4️⃣ Obliczanie wymaganego depozytu

```python
result = await account.order_calc_margin(request)
```

Na tym kroku:

* serwer oblicza depozyt
* uwzględniane są ustawienia konta, symbol i typ zlecenia
* zwracana jest pojedyncza liczba — `result.margin`

W tym procesie nie jest zmieniany żaden stan konta.

---

### 5️⃣ Porównanie z dopuszczalnym ryzykiem

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Tutaj kod użytkownika:

* porównuje obliczony depozyt z dopuszczalnym ryzykiem
* podejmuje decyzję, czy ten wolumen jest akceptowalny

API nie uczestniczy w tym kroku.

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`order_calc_margin()`**:

* wykonuje obliczenie depozytu po stronie serwera
* niczego nie otwiera
* nie wpływa na konto

**Kod użytkownika**:

* definiuje ryzyko
* wybiera wolumeny
* interpretuje wynik
* podejmuje decyzje handlowe

---

## Podsumowanie

Ten przykład ilustruje bezpieczny i prawidłowy wzorzec:

> **zaplanuj transakcję → oblicz depozyt → oceń ryzyko → podejmij decyzję**

Metoda `order_calc_margin()` jest przeznaczona właśnie dla etapu planowania i powinna być używana **przed otwarciem transakcji**, a nie po.

Pozwala podejmować świadome decyzje bez ryzykowania stanem konta.
