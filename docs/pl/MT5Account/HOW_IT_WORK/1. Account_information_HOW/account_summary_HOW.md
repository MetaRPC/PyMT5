## account_summary — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak pobrać **podsumowanie konta handlowego** za pomocą niskopoziomowej metody asynchronicznej `account_summary()`.

W przeciwieństwie do metod `account_info_*`, które zwracają jedną konkretną wartość, `account_summary()` jest używana, gdy potrzeba **wielu powiązanych parametrów konta naraz**.

Metoda wykonuje **jedno żądanie** i zwraca obiekt z wstępnie zebranymi danymi o stanie konta.

---

## Sygnatura metody

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i musi być wywoływana z `await`
* Parametry `deadline` i `cancellation_event` kontrolują czas wykonania
* Metoda nie przyjmuje `property_id`, ponieważ zwraca **zestaw wartości**, a nie pojedyncze pole

---

## 🧩 Przykład kodu — Ocena ryzyka handlowego

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Oblicz czynniki ryzyka
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Poziom ryzyka
    if leverage > 200:
        risk = "WYSOKIE"
    elif leverage > 100:
        risk = "ŚREDNIE"
    else:
        risk = "NISKIE"

    # Sprawdź bieżące straty
    if equity < balance * 0.9:
        risk = "WYSOKIE"

    print(f"Ocena ryzyka: {risk}")
    print(f"  Dźwignia: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

W tym przykładzie `account_summary()` jest używana do pobrania bieżącego stanu konta, a następnie oceny poziomu ryzyka handlowego.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Pobranie danych podsumowania konta

```python
summary = await account.account_summary()
```

Na tym kroku wykonywane jest jedno wywołanie asynchroniczne.

* Metoda pobiera cały stan konta
* Wynikiem jest obiekt `summary`
* Odczyt poszczególnych pól nie wymaga powtarzania wywołań API

Po tej linii wszystkie potrzebne dane są już dostępne lokalnie.

---

### 2️⃣ Wyodrębnianie wartości z podsumowania

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Tutaj nie następuje żadna komunikacja z serwerem.

* `summary` to zwykły obiekt Pythona
* Wartości są dostępne jako atrybuty
* Odczyt pól jest operacją lokalną

Każda linia po prostu wyodrębnia potrzebny parametr z już pobranej migawki stanu konta.

---

### 3️⃣ Wstępna ocena ryzyka na podstawie dźwigni

```python
if leverage > 200:
    risk = "WYSOKIE"
elif leverage > 100:
    risk = "ŚREDNIE"
else:
    risk = "NISKIE"
```

Zaczyna się logika aplikacji do oceny ryzyka.

* Używana jest tylko wartość dźwigni
* Zdefiniowane są wartości progowe
* Wybierany jest bazowy poziom ryzyka

Te progi są częścią logiki użytkownika i nie są związane z działaniem API.

---

### 4️⃣ Dodatkowe sprawdzenie bieżących strat

```python
if equity < balance * 0.9:
    risk = "WYSOKIE"
```

Drugie sprawdzenie uzupełnia wstępną ocenę.

* Bieżące equity jest porównywane z saldem
* Jeśli straty przekraczają określony próg, ryzyko zostaje podniesione

Używane jest tutaj zwykłe porównanie arytmetyczne, bez żadnych specjalnych reguł.

---

### 5️⃣ Wyświetlenie i zwrócenie wyniku

```python
print(f"Ocena ryzyka: {risk}")
...
return risk
```

Na końcu funkcji:

* Wyświetlana jest końcowa ocena ryzyka
* Zwracana jest tekstowa wartość poziomu ryzyka

Co dalej zrobić z tym wynikiem, zależy od kodu wywołującego.

---

## Podsumowanie

W tym przykładzie `account_summary()` jest używana jako źródło **migawki stanu konta**.

Jedno wywołanie API zwraca zestaw powiązanych parametrów, po czym cała logika analizy i podejmowania decyzji wykonuje się lokalnie, bez dodatkowych żądań do serwera.
