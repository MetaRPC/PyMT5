# Twój pierwszy projekt w 10 minut (Python)

> **Praktyczny szybki start** - Zbuduj mały, kompletny skrypt PyMT5: połącz się, odczytaj notowanie, handluj z doborem wielkości wg ryzyka i raportuj.

---

## Krok 0: Uzyskaj swój klucz API

Aby połączyć się z endpointami MetaRPC (`mt5.mrpc.pro:443`), uzyskaj swój klucz API:

1. Zarejestruj się bezpłatnie na [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Wygeneruj swój token API w panelu pod adresem [https://mrpc.pro/my](https://mrpc.pro/my).
3. Miej token pod ręką — przekaż go przez zmienną środowiskową `MRPC_API_KEY` (lub podaj dosłowną wartość `TRIAL`, aby po raz pierwszy zajrzeć bez klucza).

Ustaw zmienną w swojej powłoce przed uruchomieniem skryptu:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Potrzebujesz również konta **demo** MT5 (login / hasło / serwer, np. `MetaQuotes-Demo`) — zobacz [MT5 dla początkujących](MT5_For_Beginners.md), aby je utworzyć.

---

## Krok 1: Przygotuj swój projekt

Trójwarstwowy SDK (`MT5Account` → `MT5Service` → `MT5Sugar`) jest dostarczany wraz z repozytorium, więc sklonuj je i zainstaluj niskopoziomowego klienta:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Utwórz `main.py` w katalogu głównym repozytorium. Każde wywołanie jest asynchroniczne, więc cały skrypt działa wewnątrz `asyncio.run(...)`.

---

## Krok 2: Połączenie

PyMT5 jest zorganizowany w **trzy warstwy**, które możesz dowolnie łączyć — niskopoziomową `MT5Account` (surowy gRPC), średniopoziomową `MT5Service` (obiekty typowane) i wysokopoziomową `MT5Sugar` (jednolinijkowe helpery). Ten projekt wykorzystuje przyjazną warstwę **Sugar**, która opakowuje dwie pozostałe:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Budujemy niskopoziomowego klienta (identyfikator sesji jest generowany i dołączany automatycznie).
    account = MT5Account(
        user=591129415,                  # twój login MT5
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # adres bramy MetaRPC
    )

    # Opakowujemy go w Service + Sugar, z domyślnym symbolem dla każdego helpera.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Łączymy się po nazwie brokera/klastra (używa powyższych danych logowania).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("połączono?", sugar.is_connected())
```

> Wolisz nie umieszczać sekretów na stałe w kodzie? Odczytaj `user` / `password` ze zmiennych środowiskowych i przekaż swój klucz API przez `MRPC_API_KEY` (lub `TRIAL` dla szybkiego testu bez klucza). Zobacz [Pierwsze kroki → Klucz API](GETTING_STARTED.md).

---

## Krok 3: Spójrz na rynek

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` zwraca `PriceInfo` z polami `.bid`, `.ask`, `.spread` (ask − bid, w jednostkach ceny) oraz `.time`.

---

## Krok 4: Handluj z doborem wielkości wg ryzyka

Pozwól SDK dobrać wielkość pozycji za ciebie — zaryzykuj 1% salda na stopie 20 pips, z celem 40 pips:

```python
    # Dobierz wielkość transakcji: zaryzykuj 1% salda na stopie 20 pips.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Kontrola wstępna przed wysłaniem czegokolwiek do brokera.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # Rynkowy BUY ze SL/TP wyrażonymi w pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"otwarto #{ticket} z {lots} lots")
```

`can_open_position()` zwraca krotkę `(can_open, reason)`; `buy_market_with_pips()` zwraca **ticket pozycji**.

---

## Krok 5: Zarządzaj i raportuj

```python
    print("otwarte pozycje:", await sugar.count_open_positions())
    print("płynny P/L:", await sugar.get_total_profit())

    # Posprzątaj po demie — zamknij wszystko, co otworzyliśmy.
    await sugar.close_all_positions()

    # Podsumowanie dzienne, prosto z historii pozycji.
    stats = await sugar.get_daily_stats()
    print(f"dziś: {stats.deals_count} transakcji, netto {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` zwraca liczbę zamkniętych pozycji; `get_daily_stats()` zwraca `DailyStats` z polami `.deals_count`, `.profit`, `.volume`, `.commission` oraz `.swap`.

---

## Krok 6: Uruchom to

```bash
python main.py
```

Powinieneś zobaczyć flagę połączenia, notowanie na żywo, otwarty ticket i podsumowanie dzienne, np.:

```
połączono? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
otwarto #123456789 z 0.5 lots
otwarte pozycje: 1
płynny P/L: -0.17
dziś: 1 transakcji, netto -0.02
```

---

## 🚀 Co dalej

Gratulacje! Zbudowałeś kompletną pętlę połącz → notowanie → handluj → raportuj. Dalej:

- Strumieniuj ceny na żywo → **[Streaming gRPC](GRPC_STREAM_MANAGEMENT.md)**.
- Pętle strategii → **[Przegląd strategii](../Strategies/Strategies.Master.Overview.md)**.
- Każdy helper → **[API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 metody + 7 właściwości).
- Pełne API terminala → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 metody).
