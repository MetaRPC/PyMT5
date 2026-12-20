# Przewodnik po sandboxie User Code

## Co to jest?

To **twój sandbox** do pisania własnego kodu handlowego MT5 w Pythonie. Konfiguracja połączenia jest już gotowa - musisz tylko dodać swoją logikę handlową!

## 🏁 Szybki start

1. **Przypadek już aktywny w main.py**
   - Otwórz `examples/main.py`
   - Przypadek „17” dla sandboxa kodu użytkownika jest gotowy do użycia

2. **Otwórz `examples/5_usercode/17_usercode.py`**
   - Napisz swój kod lub odkomentuj przykłady

3. **Uruchom:**
   ```bash
   cd examples
   python main.py usercode
   ```

To wszystko! Twój kod wykona się z pełnym połączeniem MT5.

## Jak używać

### Opcja 1: Odkomentuj przykłady

Plik zawiera 5 gotowych do użycia przykładów:

```python
# Przykład 1: Pobierz saldo konta (Sugar - najłatwiejsze)
# balance = await sugar.get_balance()
# print(f"Saldo: {balance:.2f}")
```

Po prostu usuń `#`, aby aktywować!

### Opcja 2: Napisz własny kod

Dodaj swoją logikę pomiędzy znacznikami:

```python
# =================================================================
# TWÓJ KOD TUTAJ
# =================================================================

# Twoja strategia handlowa tutaj...

# TODO: Napisz tutaj swoją logikę handlową
```

## Dostępne polecenia

Uruchom swój kod za pomocą:

```bash
# Z katalogu examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Co jest już skonfigurowane

+ **Połączenie** - terminal MT5 połączony przez gRPC

+ **Konfiguracja** - Wczytana z `examples/0_common/settings.json`

+ **account** - Niskopoziomowy klient gRPC (MT5Account)

+ **service** - Wrapper średniego poziomu (MT5Service)

+ **sugar** - Wysokopoziomowe API Sugar (MT5Sugar)

+ **async/await** - Wszystkie metody są asynchroniczne

## 🧩 Czy mogę mieszać poziomy API?

**Tak!** Możesz używać wszystkich trzech poziomów w tym samym pliku:

```python
# Niski poziom (bezpośredni gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Średni poziom (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# Wysoki poziom (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Wszystkie trzy zmienne są dostępne jednocześnie:

- `account` - dla pełnej kontroli (gRPC protobuf)
- `service` - dla wygodnych metod (warstwa Service)
- `sugar` - dla najprostszego użycia (Sugar API)

## Szybki przegląd

### Pobierz informacje o koncie

```python
# Sugar API (najłatwiejsze)
balance = await sugar.get_balance()
print(f"Saldo: {balance:.2f}")

# Service API (więcej szczegółów)
account_info = await service.get_account_summary()
print(f"Saldo: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API (pełna kontrola)
summary = await account.account_summary()
print(f"Saldo: {summary.account_balance:.2f}")
```

### Pobierz bieżącą cenę

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Otwórz zlecenie rynkowe

```python
# Sugar API (najłatwiejsze)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Zlecenie otwarte: #{ticket}")
except Exception as e:
    print(f"Zlecenie nieudane: {e}")

# Ze SL/TP w pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Oblicz wielkość pozycji na podstawie ryzyka (2% z 50 pip SL)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Złóż zlecenie oczekujące

```python
# Buy Limit z ceną bezwzględną i SL/TP w pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop z ceną bezwzględną
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit z ceną bezwzględną i SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Pobierz otwarte pozycje

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Otwarte pozycje: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Zysk: {pos.profit:.2f}")

# Service API z filtrami
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Zamknij pozycje

```python
# Zamknij konkretną pozycję
await sugar.close_position(ticket)

# Zamknij wszystkie pozycje dla symbolu
await sugar.close_all_positions("EURUSD")

# Zamknij wszystkie pozycje (wszystkie symbole)
await sugar.close_all_positions()
```

### Modyfikuj pozycję

```python
# Modyfikuj SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Modyfikuj tylko Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Modyfikuj tylko Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Oblicz wielkość pozycji

```python
# Oblicz wielkość pozycji na podstawie ryzyka
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Wolumen dla 2% ryzyka z 20 pip SL: {volume:.2f} lot")

# Następnie użyj obliczonego wolumenu
ticket = await sugar.buy_market("EURUSD", volume)
```

## Kody zwrotne (RetCodes)

**Zawsze sprawdzaj returned_code po operacjach handlowych!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Zbuduj żądanie
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Zlecenie rynkowe (cena zostanie uzupełniona przez brokera)
    # ... pozostałe pola
)

result = await service.place_order(request)

# Sprawdź RetCode
if result.returned_code == 10009:  # Sukces dla zleceń rynkowych
    print(f"[OK] Zlecenie otwarte: #{result.order}")
elif result.returned_code == 10008:  # Sukces dla zleceń oczekujących
    print(f"[OK] Zlecenie oczekujące złożone: #{result.order}")
else:
    print(f"[X] Zlecenie nieudane: {result.comment} (kod {result.returned_code})")
```

**Częste RetCodes:**

- `10009` - Zlecenie rynkowe wykonane pomyślnie
- `10008` - Zlecenie oczekujące złożone pomyślnie
- `10019` - Niewystarczające środki (niewystarczający depozyt)
- `10016` - Nieprawidłowe stopy (SL/TP zbyt blisko ceny)
- `10018` - Rynek zamknięty

Pełna lista: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Obsługa błędów

PyMT5 używa wyjątków Pythona do obsługi błędów:

### 1. Błędy połączenia/sieci

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Błąd połączenia lub sieci: {e}")
    return
```

### 2. Błędy operacji handlowych (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Transakcja odrzucona: {result.comment}")
```

**Zawsze sprawdzaj OBA!**

### Zalecany wzorzec:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Sukces: Zlecenie #{result.order}")
    else:
        print(f"[X] Niepowodzenie: {result.comment} (kod: {result.returned_code})")

except Exception as e:
    print(f"[X] Błąd: {e}")
```

## 📝 Dokumentacja

- [Przegląd główny MT5Account](../MT5Account/MT5Account.Master.Overview.md) - Pełna dokumentacja API (43 metody)
- [Przegląd MT5Service](../MT5Service/MT5Service.Overview.md) - Wrapper średniego poziomu (37 metod)
- [Przegląd główny MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md) - Wysokopoziomowe API Sugar (62 metody + 7 właściwości)
- [Dokumentacja użycia ENUM-ów](ENUMS_USAGE_REFERENCE.md) - Wszystkie ENUM-y w jednym miejscu

## 🔑 Konfiguracja

Konfiguracja jest odczytywana z `examples/0_common/settings.json` przez `load_settings()` — to jedyna konfiguracja, jakiej używają przykłady (nie ma warstwy `.env`).

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

Wymagane: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` jest opcjonalny — używa zapasowo zmiennej środowiskowej `MRPC_API_KEY`, a następnie `"TRIAL"`.

Zobacz [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py), aby poznać loader.

## Wskazówki

1. **Zacznij prosto** - Odkomentowuj jeden przykład naraz

2. **Używaj Sugar API** - Metody takie jak `buy_market_with_pips()` i 
`calculate_position_size()` są łatwiejsze niż niski poziom

3. **Sprawdzaj returned_code** - Zawsze waliduj operacje handlowe (10009 = sukces)

4. **Testuj na demo** - Najpierw upewnij się, że używasz konta demo!

5. **Czytaj dokumentację** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) wyjaśnia wszystkie kody błędów

6. **Używaj async/await** - Wszystkie metody są asynchroniczne

7. **Podpowiedzi typów** - Używaj autouzupełniania IDE dla lepszego doświadczenia programistycznego

8. **Sprawdź przykłady** - Zobacz folder `examples/`, gdzie jest 15+ działających przykładów

## Częste błędy

[X] **Zapomniano użyć await**
```python
balance = sugar.get_balance()  # NIE zapomnij o await!
```

[+] **Zawsze używaj await**
```python
balance = await sugar.get_balance()
```

[X] **Niesprawdzanie wyjątków**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Brak try/except!
```

[+] **Zawsze obsługuj wyjątki**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Zlecenie otwarte: #{ticket}")
except Exception as e:
    print(f"Błąd: {e}")
```

[X] **Niesprawdzanie returned_code**
```python
result = await service.place_order(request)
# Zakładając, że to sukces!
```

[+] **Sprawdzaj returned_code dla operacji handlowych**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Transakcja nieudana: {result.comment}")
    return
```

## Uzyskiwanie pomocy

- **Typy protobuf**: Sprawdź folder `package/MetaRpcMT5/` w poszukiwaniu wszystkich definicji protobuf
- **Kody błędów**: Zobacz [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Przykłady**: Sprawdź folder `examples/` w poszukiwaniu działającego kodu
- **Dokumentacja API**: Zobacz folder docs, aby uzyskać pełną dokumentację

## Przykład: Kompletna strategia handlowa

Oto kompletny przykład demonstrujący właściwą obsługę błędów:

```python
async def run_user_code():
    """Twoja funkcja sandboxa - napisz tutaj swój kod!"""

    try:
        # Wczytaj konfigurację
        config = load_settings()
    except Exception as e:
        print(f"Błąd konfiguracji: {e}")
        return

    try:
        # Połącz z MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Błąd połączenia: {e}")
        return

    # Utwórz wrappery service i sugar
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Pobierz informacje o koncie
    try:
        balance = await sugar.get_balance()
        print(f"Saldo: {balance:.2f}")
    except Exception as e:
        print(f"Błąd salda: {e}")
        return

    # Oblicz wielkość pozycji na podstawie ryzyka (1% z 50 pip SL)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Błąd wielkości pozycji: {e}")
        return

    # Otwórz pozycję z obliczonym wolumenem
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Pozycja otwarta: #{ticket} z {volume:.2f} lot")
    except Exception as e:
        print(f"Błąd zlecenia: {e}")
        return

    print("Wykonanie strategii zakończone!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Udanego tradingu!**
