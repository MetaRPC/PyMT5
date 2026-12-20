# Pobranie poziomu depozytu (`get_margin_level`)

> **Metoda Sugar:** Zwraca procentowy poziom depozytu (Equity/Margin × 100) w jednej linii.

**Informacje o API:**

* **Metoda:** `sugar.get_margin_level()`
* **Zwraca:** Poziom depozytu jako `float` (procent)
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Wejście / Wyjście

| Wejście | Typ | Opis |
|-------|------|-------------|
| *Brak* | - | Brak wymaganych parametrów |

| Wyjście | Typ | Opis |
|--------|------|-------------|
| `margin_level` | `float` | Procentowy poziom depozytu |

---

## 🏛️ Podstawy

* **Czym jest:** Stosunek equity do wykorzystanego depozytu wyrażony w procentach.
* **Dlaczego jest potrzebne:** Monitorowanie kondycji konta i unikanie wezwań do uzupełnienia depozytu.
* **Wzór:** Poziom depozytu = (Equity / Wykorzystany depozyt) × 100

---

## ⚡ Pod maską

```
MT5Sugar.get_margin_level()
    ↓ wywołuje
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ wywołuje
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ Terminal MT5
```

**Co się dzieje:**

1. **Warstwa Sugar:** Wywołuje usługę ze stałą ACCOUNT_MARGIN_LEVEL
2. **Warstwa Service:** Żąda właściwości poziomu depozytu
3. **Warstwa Account:** Wywołanie gRPC do terminala
4. **Wynik:** Wstępnie obliczony poziom depozytu z MT5

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kiedy używać

**Monitorowanie ryzyka** - Ciągłe sprawdzanie bezpieczeństwa konta

**Zapobieganie stop-out** - Unikanie wymuszonego zamknięcia pozycji

**Zarządzanie pozycjami** - Decydowanie, kiedy zamknąć lub zredukować pozycje

**Limity handlowe** - Ustawianie minimalnych progów poziomu depozytu

**Systemy automatyczne** - Wyzwalanie alertów lub działań na podstawie poziomu

---

## 🔗 Przykłady użycia

### 1) Podstawowe sprawdzenie poziomu depozytu

```python
margin_level = await sugar.get_margin_level()
print(f"Poziom depozytu: {margin_level:.2f}%")

if margin_level < 200:
    print("OSTRZEŻENIE: Niski poziom depozytu")
# Output: Poziom depozytu: 450.00%
```

---

### 2) Zarządzanie pozycjami na podstawie ryzyka

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("KRYTYCZNE: Stop-out nieuchronny!")
    # Zamknij stratne pozycje
    await sugar.close_all_positions()
elif margin_level < 200:
    print("OSTRZEŻENIE: Zredukuj ekspozycję")
    # Zamknij 50% pozycji
elif margin_level > 500:
    print("Bezpiecznie handlować")
```

---

### 3) Kompletny panel depozytu

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("PANEL KONDYCJI DEPOZYTU")
print("=" * 40)
print(f"Equity:        ${equity:>10,.2f}")
print(f"Wykorzystany depozyt:   ${margin:>10,.2f}")
print(f"Wolny depozyt:   ${free_margin:>10,.2f}")
print(f"Poziom depozytu:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"Status: {status}")
```

---

## Powiązane metody

**Metody analizy depozytu:**

* `get_equity()` - Całkowita wartość konta
* `get_margin()` - Wykorzystany depozyt
* `get_free_margin()` - Dostępny depozyt
* `get_balance()` - Saldo konta
* `get_account_info()` - Wszystkie dane konta naraz

**Zrozumienie poziomów depozytu:**
```python
# Ręczne obliczenie
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Lub pobierz bezpośrednio z MT5
margin_level = await sugar.get_margin_level()

# Oba powinny się zgadzać
```

---

## Częste pułapki

### 1) Niezrozumienie progów poziomu depozytu

```python
# ŹLE - nieznajomość limitów brokera
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Trzeba zamknąć pozycje")  # Za późno!

# POPRAWNIE - działaj wcześnie
if margin_level < 200:
    print("Zredukuj ekspozycję teraz")
elif margin_level < 100:
    print("KRYTYCZNE: Zamknij pozycje natychmiast")
```

### 2) Ignorowanie przypadku zerowego depozytu

```python
# ŹLE - dzielenie przez zero, gdy brak pozycji
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Błąd, jeśli margin = 0!

# POPRAWNIE - użyj get_margin_level() lub najpierw sprawdź
margin_level = await sugar.get_margin_level()
# Lub ręcznie z kontrolą:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Wskazówki od profesjonalistów

1. **Progi brokera** - Typowe poziomy stop-out: 20-50%, wezwanie do uzupełnienia: 80-100%

2. **Monitoruj ciągle** - W handlu na żywo sprawdzaj co kilka minut

3. **Ustaw alerty** - Wyzwalaj ostrzeżenia przy 200%, 150%, 100%

4. **Działaj wcześnie** - Nie czekaj na wezwanie do uzupełnienia - redukuj pozycje przy 200%

5. **Zero = Brak pozycji** - Poziom depozytu wynosi 0, gdy nie masz otwartych pozycji

---

## 📚 Zobacz także

- [get_margin](get_margin.md) - Pobranie wykorzystanego depozytu
- [get_free_margin](get_free_margin.md) - Pobranie depozytu dostępnego do handlu
- [get_equity](get_equity.md) - Pobranie equity (saldo + pływający P/L)
