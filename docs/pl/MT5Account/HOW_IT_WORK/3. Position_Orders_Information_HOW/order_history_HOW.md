## order_history — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody asynchronicznej `order_history()` do pobrania **historycznych danych handlowych dla zadanego przedziału czasu** i wykonania **własnej analizy transakcji** po stronie klienta.

W tym scenariuszu metoda jest używana jako źródło surowych danych do obliczenia:

* liczby transakcji zyskownych
* liczby transakcji stratnych
* współczynnika wygranych
* łącznego zysku i straty

Cała logika analityczna jest implementowana w kodzie użytkownika.

---

## Sygnatura metody

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i wywoływana z `await`
* `from_dt` / `to_dt` definiują przedział czasu dla pobierania historii
* `items_per_page=0` wyłącza stronicowanie i zwraca wszystkie dane naraz
* Metoda zwraca rekordy historyczne bez żadnej analizy

---

## 🧩 Przykład kodu — Analiza transakcji zyskownych i stratnych

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analizuj transakcje zyskowne i stratne"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("Statystyki handlu:")
    print(f"  Łącznie transakcji: {total_trades}")
    print(f"  Wygrane: {wins} ({win_rate:.1f}%)")
    print(f"  Przegrane: {losses}")
    print(f"  Zysk z wygranych: ${total_win_profit:.2f}")
    print(f"  Wynik przegranych: ${total_loss_profit:.2f}")
    print(f"  Zysk netto: ${result['net_profit']:+.2f}")

    return result
```

Ten przykład pokazuje kompletny proces analizy na poziomie użytkownika zbudowany na surowych danych historycznych.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Wywołanie metody order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

Na tym kroku:

* wykonywane jest jedno żądanie asynchroniczne
* serwer zwraca wszystkie rekordy historyczne z zadanego przedziału czasu
* nie jest stosowane żadne filtrowanie, agregacja ani klasyfikacja

Wynik reprezentuje **surowe historyczne dane handlowe**.

---

### 2️⃣ Inicjalizacja liczników i akumulatorów

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Te zmienne są częścią logiki użytkownika:

* API nie śledzi statystyk wygranych/przegranych
* wszystkie liczniki są inicjalizowane ręcznie

---

### 3️⃣ Iterowanie po rekordach historycznych

```python
for item in data.history_data:
```

`history_data` to lista rekordów historii.

Każdy rekord może reprezentować różne byty (zlecenia, transakcje itd.), dlatego kod użytkownika musi zdecydować, co przetworzyć.

---

### 4️⃣ Filtrowanie tylko wykonanych transakcji

```python
if item.history_deal:
```

W tym przykładzie:

* analizowane są tylko wykonane transakcje
* rekordy bez transakcji są pomijane

Ta reguła filtrowania jest w całości definiowana przez użytkownika.

---

### 5️⃣ Klasyfikacja transakcji według zysku

```python
profit = item.history_deal.profit
```

Wartość zysku jest następnie klasyfikowana:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API nie definiuje, co stanowi wygraną, a co stratę.

---

### 6️⃣ Obliczanie końcowych statystyk

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Wszystkie obliczenia statystyczne są wykonywane w kodzie użytkownika, włącznie z obsługą przypadków brzegowych.

---

### 7️⃣ Budowanie obiektu wyniku

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Końcowy wynik analityczny jest czystym konstruktem po stronie klienta.

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`order_history()`**:

* pobiera historyczne rekordy handlowe
* filtruje według przedziału czasu
* obsługuje sortowanie i stronicowanie
* nie analizuje ani nie agreguje danych

**Kod użytkownika**:

* wybiera, które rekordy przetworzyć
* definiuje logikę wygranej/przegranej
* oblicza statystyki
* tworzy wynik analityczny

---

## Podsumowanie

Ten przykład ilustruje standardowy wzorzec pracy z danymi historycznymi:

> **pobierz surową historię → przefiltruj rekordy → przeanalizuj wyniki → zbuduj statystyki**

Metoda `order_history()` zapewnia dostęp do danych historycznych, a cała logika analityczna i decyzyjna pozostaje po stronie użytkownika.
