# Pobranie informacji o koncie (`get_account_info`)

> **Metoda Sugar:** Zwraca kompletne informacje o koncie jako ustrukturyzowaną dataclass.

**Informacje o API:**

* **Metoda:** `sugar.get_account_info()`
* **Zwraca:** Dataclass `AccountInfo` z 10 polami
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Wejście / Wyjście

| Wejście | Typ | Opis |
|-------|------|-------------|
| *Brak* | - | Brak wymaganych parametrów |

| Wyjście | Typ | Opis |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Kompletne informacje o koncie |

**Pola AccountInfo:**

- `login` (int) - Numer konta
- `balance` (float) - Saldo konta
- `equity` (float) - Bieżące equity
- `profit` (float) - Pływający P/L
- `margin` (float) - Wykorzystany depozyt
- `free_margin` (float) - Wolny depozyt
- `margin_level` (float) - Poziom depozytu %
- `leverage` (int) - Dźwignia konta
- `currency` (str) - Waluta konta
- `company` (str) - Nazwa brokera

---

## 🏛️ Podstawy

* **Czym jest:** Pojedyncza metoda do pobrania WSZYSTKICH danych konta naraz.
* **Dlaczego jest potrzebna:** Bardziej wydajna niż wywoływanie ponad 10 osobnych metod.
* **Zaleta:** Jedno wywołanie API zamiast wielu żądań.

---

## ⚡ Pod maską

```
MT5Sugar.get_account_info()
    ↓ wywołuje
MT5Service.get_account_summary()
    ↓ wywołuje wielokrotnie
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 wywołań wewnętrznie)
AccountHelperService + AccountInformationService
    ↓ Terminal MT5
```

**Co się dzieje:**

1. **Warstwa Sugar:** Wywołuje usługę, opakowuje wynik w dataclass AccountInfo
2. **Warstwa Service:** Wykonuje 5 wewnętrznych wywołań gRPC, zwraca AccountSummary
3. **Warstwa Account:** Łączy account_summary() + 4 wywołania account_info_double()
4. **Wynik:** Kompletna migawka konta w jednej dataclass

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Kiedy używać

**Panel konta** - Wyświetlanie wszystkich metryk konta

**Kontrole ryzyka** - Weryfikacja wielu parametrów naraz

**Logowanie** - Rejestrowanie kompletnego stanu konta

**Podejmowanie decyzji** - Dostęp do wszystkich danych dla logiki handlowej

**Wydajność** - Zastąpienie wielu pojedynczych wywołań

---

## 🔗 Przykłady użycia

### 1) Pobranie wszystkich danych konta naraz

```python
info = await sugar.get_account_info()

print(f"Konto:      {info.login}")
print(f"Saldo:      ${info.balance:.2f}")
print(f"Equity:       ${info.equity:.2f}")
print(f"Zysk:       ${info.profit:+.2f}")
print(f"Wolny depozyt:  ${info.free_margin:.2f}")
print(f"Poziom depozytu: {info.margin_level:.2f}%")
print(f"Dźwignia:     1:{info.leverage}")
print(f"Waluta:     {info.currency}")
```

---

### 2) Podejście wydajne vs niewydajne

```python
# NIEWYDAJNE - 6 osobnych wywołań
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# WYDAJNE - 1 wywołanie pobiera wszystko
info = await sugar.get_account_info()
# Dostęp: info.balance, info.equity, info.margin itd.
```

---

### 3) Kompletne sprawdzenie kondycji konta

```python
info = await sugar.get_account_info()

print("=" * 50)
print("RAPORT KONDYCJI KONTA")
print("=" * 50)
print(f"Broker:        {info.company}")
print(f"Konto:       {info.login}")
print(f"Waluta:      {info.currency}")
print(f"Dźwignia:      1:{info.leverage}")
print("-" * 50)
print(f"Saldo:       ${info.balance:>12,.2f}")
print(f"Equity:        ${info.equity:>12,.2f}")
print(f"Zysk/Strata:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Wykorzystany depozyt:   ${info.margin:>12,.2f}")
print(f"Wolny depozyt:   ${info.free_margin:>12,.2f}")
print(f"Poziom depozytu:  {info.margin_level:>11.2f}%")
print("=" * 50)

# Ocena kondycji
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "NISKI DEPOZYT"
else:
    status = "HEALTHY"

print(f"Status: {status}")
```

---

## Powiązane metody

**Indywidualne gettery (mniej wydajne):**

* `get_balance()` - Tylko saldo
* `get_equity()` - Tylko equity
* `get_margin()` - Tylko depozyt
* `get_free_margin()` - Tylko wolny depozyt
* `get_margin_level()` - Tylko poziom depozytu
* `get_floating_profit()` - Tylko pływający P/L

**Dobra praktyka:**

```python
# Jeśli potrzebujesz 1-2 wartości:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Jeśli potrzebujesz 3+ wartości:
info = await sugar.get_account_info()
# Użyj info.balance, info.equity, info.margin itd.
```

---

## Częste pułapki

### 1) Wykonywanie wielu wywołań, gdy wystarczy jedno

```python
# ŹLE - marnotrawstwo
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 osobne podróże gRPC w obie strony!

# POPRAWNIE - wydajnie
info = await sugar.get_account_info()
# 1 wywołanie, dostęp do wszystkich pól
```

### 2) Niewłaściwe użycie dataclass

```python
# ŹLE - odtwarzanie tego, co już istnieje
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Po prostu użyj info bezpośrednio!

# POPRAWNIE - użyj dataclass bez zmian
info = await sugar.get_account_info()
print(f"Saldo: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## Wskazówki od profesjonalistów

1. **Używaj do paneli** - Idealne do wyświetlania kompletnego stanu konta

2. **Buforuj dla wydajności** - Jeśli potrzebujesz wielu pól, wywołaj raz i użyj ponownie

3. **Zalety dataclass** - Podpowiedzi typów, autouzupełnianie w IDE

4. **Sprawdzaj kondycję depozytu** - Użyj `margin_level` i `free_margin` do monitorowania ryzyka

5. **Zaleta pojedynczego wywołania** - Bardziej wydajne niż wiele pojedynczych wywołań metod

---

## 📚 Zobacz także

- [get_balance](get_balance.md) - Pobranie bieżącego salda konta
- [get_equity](get_equity.md) - Pobranie equity (saldo + pływający P/L)
- [get_margin](get_margin.md) - Pobranie wykorzystanego depozytu
