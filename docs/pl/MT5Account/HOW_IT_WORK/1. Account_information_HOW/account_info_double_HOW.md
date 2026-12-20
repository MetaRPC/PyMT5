## account_info_double — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak pobrać **konkretną liczbową właściwość konta** za pomocą niskopoziomowej metody asynchronicznej `account_info_double()`.

Metoda służy do pobrania **dokładnie jednej wartości konta** przechowywanej jako liczba zmiennoprzecinkowa (np. saldo, equity, poziom depozytu).

Wykonuje **jedno żądanie** i zwraca **jedną wartość typu `float`**.

Metoda nie wykonuje żadnej agregacji, walidacji ani logiki handlowej.

Mówiąc prościej:

> Metoda po prostu zgłasza żądanie *„podaj mi tę liczbową właściwość konta”*
> i zwraca wynik jako zwykły `float` Pythona.

---

## Sygnatura metody

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Najważniejsze informacje:**

* Metoda jest **asynchroniczna** i musi być wywoływana z `await`.
* `property_id` określa, **którą właściwość konta** pobrać.
* `deadline` i `cancellation_event` kontrolują **czas wykonania wywołania**.
* Wartość zwracana to **zwykły `float` Pythona**.

---

## 🧩 Przykład kodu — Sprawdzanie poziomu depozytu przed handlem

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Poziom depozytu: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Poziom depozytu {margin_level:.2f}% jest poniżej minimum {min_level:.2f}%"
        )

    return True
```

W tym przykładzie `account_info_double()` jest używana jako **element składowy** prostego sprawdzenia bezpieczeństwa przed otwarciem transakcji.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Wywołanie metody

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Ta linia wykonuje **jedno żądanie** o pojedynczą liczbową właściwość konta.

* `ACCOUNT_MARGIN_LEVEL` określa, **którą wartość pobrać**
* metoda asynchronicznie oczekuje na odpowiedź terminala
* po pomyślnym wykonaniu zwracany jest `float`

Na tym etapie:

* nie jest wykonywana żadna walidacja
* nie następuje żadna interpretacja wartości
* liczba jest zwracana dokładnie tak, jak dostarczył ją terminal

---

### 2️⃣ Praca z wartością zwracaną

```python
print(f"Poziom depozytu: {margin_level:.2f}%")
```

Wartość zwracana to **zwykła liczba Pythona**.

* brak obiektów protobuf
* brak zagnieżdżonych struktur
* brak potrzeby dodatkowego parsowania danych

Wartość można od razu wykorzystać w obliczeniach, logach lub warunkach.

---

### 3️⃣ Zastosowanie logiki biznesowej

```python
if margin_level < min_level:
    raise ValueError(...)
```

Po otrzymaniu wartości liczbowej zaczyna się **zwykła logika aplikacji użytkownika**.

W tym przykładzie:

* `margin_level` to wartość zwrócona przez `account_info_double()`
* `min_level` to próg zdefiniowany przez logikę strategii lub zarządzanie ryzykiem

Kod po prostu porównuje dwie liczby i podejmuje decyzję:

* jeśli poziom depozytu jest poniżej akceptowalnego — wykonanie zostaje przerwane
* jeśli warunek jest spełniony — funkcja kończy się pomyślnie

Ważne jest zrozumienie granicy odpowiedzialności:

* `account_info_double()` **zwraca tylko liczbę**
* porównanie, interpretacja i reakcja na wartość **nie są częścią API**

Dokładnie w ten sposób powinny być używane metody niskopoziomowe — jako źródło danych, na którym budowana jest własna logika strategii.

---

## Co robi ta metoda

* Pobiera **jedną liczbową właściwość konta**
* Wykonuje **jedno wywołanie asynchroniczne**
* Zwraca **jedną wartość typu `float`**

Typowe zastosowania:

* sprawdzanie salda
* monitorowanie equity
* kontrola depozytu i wolnego depozytu
* warunki zarządzania ryzykiem


---

## Podsumowanie

* `account_info_double()` to **niskopoziomowy getter** liczbowych właściwości konta.
* Pobiera **dokładnie jedną właściwość** na wywołanie.
* Metoda zwraca **czysty `float` Pythona**, gotowy do użycia.
* Cała logika podejmowania decyzji pozostaje po stronie kodu wywołującego.
