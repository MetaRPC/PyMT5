# Inspektor Protobuf - Interaktywny eksplorator typów

> **Interaktywne narzędzie deweloperskie do eksplorowania typów, pól, enumów i struktur danych protobuf MT5 z API gRPC MT5**

---

## 🏛️ Co robi to narzędzie

Inspektor Protobuf to **interaktywne narzędzie wiersza poleceń**, które pomaga eksplorować strukturę API gRPC MT5:

- Interaktywne wyszukiwanie typów, pól i enumów
- Inspekcja struktur komunikatów protobuf w czasie rzeczywistym
- Odkrywanie na poziomie pól - znajdź, które typy zawierają konkretne pola
- Odkrywanie typów pól - znajdź pola według ich typu danych (double, string, enum itp.)
- Eksploracja wartości enum - zobacz wszystkie możliwe wartości enum
- Śledzenie użycia enum - znajdź, gdzie używane są konkretne enumy
- Przeglądanie typów z filtrami - wylistuj typy według kategorii
- Eksport JSON - eksportuj struktury typów do dokumentacji
- Analiza statystyk - typy pól, liczby enum, kompleksowe metryki

!!! note "Liczby w tym przewodniku to migawka na żywo"
    Liczby i przykładowe dane wyjściowe poniżej zostały zarejestrowane z bieżącego pakietu protobuf `MetaRpcMT5`. **Rosną one wraz z rozwojem API**, więc twój przebieg może pokazać inne sumy — uruchom `stats` i polecenia samodzielnie, aby zobaczyć aktualne wartości. Polecenia i przepływ pracy pozostają takie same.

---

## 🏁 Pierwsze kroki

### Uruchamianie inspektora

```bash
cd examples
python main.py inspect
```

Zobaczysz interaktywny prompt:

```
===========================================================
INSPEKTOR TYPÓW PROTOBUF MT5
===========================================================

  Wykryto 216 typów komunikatów protobuf
  Wykryto 60 typów enum

  Wpisz 'help', aby zobaczyć dostępne polecenia
  Wpisz 'list', aby zobaczyć wszystkie typy
===========================================================

>
```

---

## 🧰 Dostępne polecenia

| Polecenie | Opis | Przykład |
|---------|-------------|---------|
| `list` lub `ls` | Pokaż wszystkie dostępne typy protobuf | `list` |
| `list --request` | Pokaż tylko typy Request | `list --request` |
| `list --reply` | Pokaż tylko typy Reply | `list --reply` |
| `list --data` | Pokaż tylko typy Data | `list --data` |
| `list --info` | Pokaż tylko typy Info | `list --info` |
| `<TypeName>` | Zbadaj strukturę konkretnego typu | `PositionInfo` |
| `search <text>` lub `find <text>` | Wyszukaj typy zawierające tekst | `search Order` |
| `field <name>` | Znajdź wszystkie typy z konkretnym polem | `field ticket` |
| `findtype <type>` | Znajdź wszystkie pola konkretnego typu | `findtype double` |
| `enum <name>` | Pokaż wszystkie wartości enum | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Znajdź, gdzie używany jest enum | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Eksportuj strukturę typu do JSON | `export PositionInfo` |
| `stats` | Pokaż szczegółowe statystyki | `stats` |
| `help` lub `?` | Pokaż komunikat pomocy | `help` |
| `exit` lub `quit` | Zamknij inspektor | `exit` |

---

## Praktyczne przykłady

### Przykład 1: Dowiedz się, jakie pola ma PositionInfo

**Polecenie:**
```
> PositionInfo
```

**Wynik:**
```
===========================================================
TYP: PositionInfo
===========================================================
POLA (20):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 open_time                      : Timestamp
  #  4 volume                         : double
  #  5 price_open                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 price_current                  : double
  #  9 swap                           : double
  # 10 profit                         : double
  # 11 last_update_time               : Timestamp
  # 12 type                           : BMT5_ENUM_POSITION_TYPE
  # 13 magic_number                   : int64
  # 14 identifier                     : int64
  # 15 reason                         : BMT5_ENUM_POSITION_REASON
  # 16 symbol                         : string
  # 17 comment                        : string
  # 18 external_id                    : string
  # 19 position_commission            : double
  # 20 account_login                  : int64
```

---

### Przykład 2: Znajdź, które typy mają pole „ticket”

**Polecenie:**
```
> field ticket
```

**Wynik:**
```
DOKŁADNE DOPASOWANIE: pole 'ticket' znalezione w:
-----------------------------------------------------------
    1. DealHistoryData
    2. HistoryOrderInfo
    3. OnPositionProfitPositionInfo
    4. OnTradeHistoryDealInfo
    5. OnTradeHistoryOrderInfo
    6. OnTradeOrderInfo
    7. OnTradePositionInfo
    8. OpenedOrderInfo
    9. OrderCloseRequest
   10. OrderHistoryData
   11. OrderModifyRequest
   12. PositionInfo

DOPASOWANIA CZĘŚCIOWE (pole zawiera 'ticket'):
-----------------------------------------------------------
    1. MqlTradeRequest
    2. MqlTradeResult
    3. MqlTradeTransaction
    4. OnPositionsAndPendingOrdersTicketsData
    5. OpenedOrdersTicketsData
    6. PositionHistoryInfo
```

---

### Przykład 3: Zobacz wszystkie wartości enum ORDER_TYPE

**Polecenie:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Wynik:**
```
ENUM: ENUM_ORDER_TYPE_TF
===========================================================
  ORDER_TYPE_TF_BUY                        = 0
  ORDER_TYPE_TF_SELL                       = 1
  ORDER_TYPE_TF_BUY_LIMIT                  = 2
  ORDER_TYPE_TF_SELL_LIMIT                 = 3
  ORDER_TYPE_TF_BUY_STOP                   = 4
  ORDER_TYPE_TF_SELL_STOP                  = 5
  ORDER_TYPE_TF_BUY_STOP_LIMIT             = 6
  ORDER_TYPE_TF_SELL_STOP_LIMIT            = 7
  ORDER_TYPE_TF_CLOSE_BY                   = 8
```

---

### Przykład 3a: Zobacz enum ORDER_TYPE zdarzeń streamingu

**Polecenie:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Wynik:**
```
ENUM: SUB_ENUM_ORDER_TYPE
===========================================================
  SUB_ORDER_TYPE_BUY                       = 0
  SUB_ORDER_TYPE_SELL                      = 1
  SUB_ORDER_TYPE_BUY_LIMIT                 = 2
  SUB_ORDER_TYPE_SELL_LIMIT                = 3
  SUB_ORDER_TYPE_BUY_STOP                  = 4
  SUB_ORDER_TYPE_SELL_STOP                 = 5
  SUB_ORDER_TYPE_BUY_STOP_LIMIT            = 6
  SUB_ORDER_TYPE_SELL_STOP_LIMIT           = 7
  SUB_ORDER_TYPE_CLOSE_BY                  = 8
```

**Uwaga:** Używaj enumów `SUB_ENUM_*` dla zdarzeń streamingu (on_trade, on_trade_transaction itp.) oraz enumów `ENUM_*_TF` dla funkcji handlowych (order_send, order_modify itp.).

---

### Przykład 4: Znajdź wszystkie typy związane z „Position”

**Polecenie:**
```
> search Position
```

**Wynik:**
```
ZNALEZIONO 16 TYPÓW PASUJĄCYCH DO 'Position':
-----------------------------------------------------------
    1. OnPositionProfitData
    2. OnPositionProfitPositionInfo
    3. OnPositionProfitReply
    4. OnPositionProfitRequest
    5. OnPositionsAndPendingOrdersTicketsData
    6. OnPositionsAndPendingOrdersTicketsReply
    7. OnPositionsAndPendingOrdersTicketsRequest
    8. OnTradePositionInfo
    9. OnTradePositionUpdate
   10. PositionHistoryInfo
   11. PositionInfo
   12. PositionsHistoryData
   13. PositionsHistoryReply
   14. PositionsHistoryRequest
   15. PositionsTotalData
   16. PositionsTotalReply
```

---

### Przykład 5: Pokaż wszystkie dostępne typy

**Polecenie:**
```
> list
```

**Wynik:**
```
DOSTĘPNE TYPY PROTOBUF (216)
-----------------------------------------------------------

[Request] (64 typy):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    ...

[Reply] (60 typów):
    1. AccountInfoDoubleReply
    2. AccountInfoIntegerReply
    ...

[Data] (61 typów):
    1. AccountInfoDoubleData
    2. AccountSummaryData
    3. AllHistoryOrdersData
    ...

[Info] (12 typów):
    1. HistoryOrderInfo
    2. MrpcMqlBookInfo
    3. OnEventAccountInfo
    4. OnPositionProfitPositionInfo
    5. OnTradeHistoryDealInfo
    ...

[Other] (19 typów):
    1. ConnectStreamEvent
    2. EaLogRow
    3. MqlTradeResult
    ...
```

---

### Przykład 6: Znajdź wszystkie pola double

**Polecenie:**
```
> findtype double
```

**Wynik:**
```
POLA TYPU 'double' (228 pól):
===========================================================

  AccountInfoDoubleData:
    - requested_value

  AccountSummaryData:
    - account_balance
    - account_credit
    - account_equity

  DealHistoryData:
    - commission
    - fee
    - price
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  PositionInfo:
    - position_commission
    - price_current
    - price_open
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  ... (i więcej)
```

---

### Przykład 7: Znajdź, gdzie używany jest enum

**Polecenie:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Wynik:**
```
ENUM 'ENUM_ORDER_TYPE_TF' UŻYTY W (3 polach):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type
```

---

### Przykład 8: Eksportuj typ do JSON

**Polecenie:**
```
> export PositionInfo
```

**Wynik:**
```
TYP: PositionInfo (eksport JSON)
===========================================================
{
  "type_name": "PositionInfo",
  "full_name": "mt5_term_api.PositionInfo",
  "fields": [
    {
      "number": 1,
      "name": "index",
      "type": "uint32",
      "label": "optional"
    },
    {
      "number": 2,
      "name": "ticket",
      "type": "uint64",
      "label": "optional"
    },
    {
      "number": 12,
      "name": "type",
      "type": "BMT5_ENUM_POSITION_TYPE",
      "label": "optional",
      "enum_name": "BMT5_ENUM_POSITION_TYPE",
      "enum_values": {
        "BMT5_POSITION_TYPE_BUY": 0,
        "BMT5_POSITION_TYPE_SELL": 1
      }
    },
    ...
  ]
}
```

---

### Przykład 9: Pokaż statystyki

**Polecenie:**
```
> stats
```

**Wynik:**
```
STATYSTYKI INSPEKTORA PROTOBUF
===========================================================

Typy komunikatów: 216 łącznie
-----------------------------------------------------------
  Request         :  64 typy
  Reply           :  60 typów
  Data            :  61 typów
  Info            :  12 typów
  Other           :  19 typów

Typy enum: 60 łącznie
-----------------------------------------------------------
  Łączna liczba wartości enum  : 644

  Top 5 największych enumów:
    BMT5_ENUM_SYMBOL_INDUSTRY                : 152 wartości
    SymbolInfoDoubleProperty                 :  60 wartości
    SymbolInfoIntegerProperty                :  37 wartości
    EnumOpenTerminalChartWithEaChatPeriod    :  22 wartości
    BMT5_ENUM_DEAL_TYPE                      :  18 wartości

Typy pól: 167 różnych typów
-----------------------------------------------------------
  Top 10 najczęstszych typów pól:
    double               : 228 pól
    string               : 167 pól
    int64                :  66 pól
    error                :  62 pól
    int32                :  53 pól
    timestamp            :  49 pól
    uint64               :  43 pól
    bool                 :  36 pól
    uint32               :  24 pól
    bmt5_enum_order_type :   4 pól

Łączna liczba pól: 945
===========================================================
```

---

### Przykład 10: Wylistuj tylko typy Request

**Polecenie:**
```
> list --request
```

**Wynik:**
```
TYPY REQUEST
-----------------------------------------------------------

[Request] (64 typy):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    4. AccountSummaryRequest
    5. AllHistoryOrdersRequest
    6. AttachEaRequest
    7. CheckConnectRequest
    8. ConnectByTokenRequest
    9. ConnectExRequest
   10. ConnectRequest
   11. MarketBookAddRequest
   12. MarketBookGetRequest
   13. OpenedOrdersRequest
   14. OrderCalcMarginRequest
   15. OrderCalcProfitRequest
   16. OrderCheckRequest
   17. OrderCloseRequest
   18. OrderModifyRequest
   19. OrderSendRequest
   20. SymbolInfoDoubleRequest
    ... (i więcej)
```

---

## 📦 Częste przypadki użycia

### PRZYPADEK UŻYCIA 1: „Otrzymuję błąd 'field not found'”

**Problem:** Twój kod odczytuje `position.balance`, ale to nie działa

**Rozwiązanie:**
```
> field balance
```

**Wynik:** Pokazuje, które typy faktycznie mają pole balance
```
DOKŁADNE DOPASOWANIE: pole 'balance' znalezione w:
-----------------------------------------------------------
    1. OnEventAccountInfo

DOPASOWANIA CZĘŚCIOWE (pole zawiera 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Poprawka:** Saldo znajduje się na koncie, a nie na pozycji — odczytaj `AccountSummaryData.account_balance` (przez `MT5Service.get_account_summary()` lub `MT5Sugar.balance`).

---

### PRZYPADEK UŻYCIA 2: „Jakie pola ma X?”

**Problem:** Nie wiesz, jakie dane są w `PositionInfo`

**Rozwiązanie:**
```
> PositionInfo
```

**Wynik:** Pokazuje wszystkie 20 pól (ticket, type, symbol, profit itp.)

---

### PRZYPADEK UŻYCIA 3: „Jakie są prawidłowe wartości enum?”

**Problem:** Nie wiesz, jakiej wartości użyć dla `order_type`

**Rozwiązanie:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Wynik:** Pokazuje wszystkie wartości:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### PRZYPADEK UŻYCIA 4: „Muszę znaleźć typy związane z pozycjami”

**Problem:** Eksplorujesz API, musisz zobaczyć wszystkie struktury związane z pozycjami

**Rozwiązanie:**
```
> search Position
```

**Wynik:** Pokazuje wszystkie 16 typów ze słowem „Position” w nazwie

---

### PRZYPADEK UŻYCIA 5: „Chcę przejrzeć, co jest dostępne”

**Problem:** Jesteś nowy w API, chcesz eksplorować

**Rozwiązanie:**
```
> list
```

**Wynik:** Pokazuje wszystkie dostępne typy, pogrupowane według kategorii

---

### PRZYPADEK UŻYCIA 6: „Potrzebuję wszystkich pól cen”

**Problem:** Chcesz znaleźć wszystkie pola związane z ceną w API

**Rozwiązanie:**
```
> findtype double
```

**Wynik:** Pokazuje wszystkie pola double (ceny, wolumeny, zyski itp.) pogrupowane według typu

---

### PRZYPADEK UŻYCIA 7: „Gdzie używany jest ten enum?”

**Problem:** Masz enum, musisz wiedzieć, które typy go używają

**Rozwiązanie:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Wynik:** Pokazuje wszystkie typy i pola, które używają tego enum

---

### PRZYPADEK UŻYCIA 8: „Wygeneruj dokumentację”

**Problem:** Musisz udokumentować strukturę typu dla zespołu lub narzędzi zewnętrznych

**Rozwiązanie:**
```
> export PositionInfo
```

**Wynik:** Pobiera kompletną strukturę JSON z numerami pól, typami i wartościami enum

---

## ℹ️ Statystyki

Gdy uruchomisz inspektor, zapewnia on pełne pokrycie bieżącego pakietu protobuf:

- **Łączna liczba typów komunikatów:** 216 (wszystkie typy komunikatów protobuf gRPC MT5)
- **Łączna liczba enumów:** 60 (z 644 wartościami enum)
- **Łączna liczba pól:** 945 (we wszystkich typach)
- **Typy pól:** 167 różnych typów protobuf
- **Pokrycie:** 100% przeskanowanych modułów gRPC MT5

---

## Ważne enumy (często używane)

| Nazwa enum | Opis | Częste wartości |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Typy zleceń (funkcje handlowe) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 wartości) |
| `TMT5_ENUM_ORDER_TYPE` | Typy zleceń (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT itp. (9 wartości) |
| `SUB_ENUM_ORDER_TYPE` | Typy zleceń (zdarzenia streamingu) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL itp. (9 wartości) |
| `BMT5_ENUM_POSITION_TYPE` | Kierunek pozycji | BMT5_POSITION_TYPE_BUY, …_SELL (2 wartości) |
| `BMT5_ENUM_ORDER_STATE` | Stany zlecenia | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 wartości) |
| `SUB_ENUM_DEAL_TYPE` | Typy transakcji (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL itp. (18 wartości) |
| `BMT5_ENUM_DEAL_REASON` | Powód realizacji transakcji | Client, Expert, SL, TP, Mobile (11 wartości) |
| `BMT5_ENUM_POSITION_REASON` | Dlaczego otwarto pozycję | Client, Mobile, Web, Expert, SL, TP, SO (7 wartości) |
| `SymbolInfoDoubleProperty` | Właściwości cen symbolu | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 wartości) |
| `SymbolInfoIntegerProperty` | Całkowite właściwości symbolu | DIGITS, SPREAD, TRADE_MODE itp. (37 wartości) |
| `AccountInfoDoublePropertyType` | Właściwości double konta | BALANCE, EQUITY, MARGIN itp. (14 wartości) |

**Uwaga:** Prefiksy nazw enum wskazują kontekst ich użycia:

- `TMT5_*` / `ENUM_*_TF` - enumy funkcji handlowych (order_send, order_calc_*)
- `BMT5_*` - bazowe enumy MT5 (pozycje, zlecenia, dane historyczne, powody)
- `SUB_*` - enumy subskrypcji/streamingu (zdarzenia w czasie rzeczywistym)

---

## Funkcje

| Funkcja | Opis |
|---------|-------------|
| **Wyszukiwanie bez rozróżniania wielkości liter** | `search Order` = `search order` |
| **Częściowe dopasowanie pól** | `field profit` znajduje zarówno `profit`, jak i `take_profit` |
| **Kategoryzacja typów** | Pokazuje tagi `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **Filtrowanie według kategorii** | `list --request`, `list --reply` itp. |
| **Wyszukiwanie typów pól** | `findtype double` znajduje wszystkie pola double |
| **Śledzenie użycia enum** | `whereenum <name>` pokazuje, gdzie używany jest enum |
| **Eksport JSON** | `export <TypeName>` zwraca ustrukturyzowany JSON |
| **Szczegółowe statystyki** | `stats` pokazuje kompleksowe metryki |
| **Wskaźniki tablic** | sufiks `[]` dla pól powtarzanych/tablicowych |
| **Numery pól protobuf** | Pokazuje `#N` dla każdego pola |
| **Inteligentne komunikaty błędów** | Sugeruje alternatywy, gdy typ nie zostanie znaleziony |

---

## Przykładowa sesja interaktywna

```bash
$ cd examples
$ python main.py inspect

===========================================================
INSPEKTOR TYPÓW PROTOBUF MT5
===========================================================

> search Order
ZNALEZIONO 40 TYPÓW PASUJĄCYCH DO 'Order':
-----------------------------------------------------------
    1. AllHistoryOrdersData
    2. HistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
    5. OpenedOrdersData
    6. OrderCalcMarginRequest
    7. OrderCheckRequest
    8. OrderCloseRequest
    9. OrderModifyRequest
   10. OrderSendRequest
   ...

> OpenedOrderInfo
===========================================================
TYP: OpenedOrderInfo
===========================================================
POLA (24):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 price_current                  : double
  #  4 price_open                     : double
  #  5 stop_limit                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 volume_current                 : double
  #  9 volume_initial                 : double
  # 10 magic_number                   : int64
  # 11 reason                         : int32
  # 12 type                           : BMT5_ENUM_ORDER_TYPE
  # 13 state                          : BMT5_ENUM_ORDER_STATE
  # 14 time_expiration                : Timestamp
  # 15 time_setup                     : Timestamp
  # 16 time_done                      : Timestamp
  # 17 type_filling                   : BMT5_ENUM_ORDER_TYPE_FILLING
  # 18 type_time                      : BMT5_ENUM_ORDER_TYPE_TIME
  # 19 position_id                    : int64
  # 20 position_by_id                 : int64
  # 21 symbol                         : string
  # 22 external_id                    : string
  # 23 comment                        : string
  # 24 account_login                  : int64

> field magic
DOKŁADNE DOPASOWANIE: pole 'magic' znalezione w:
-----------------------------------------------------------
    1. HistoryOrderInfo
    2. MqlTradeRequest
    3. OnTradeHistoryDealInfo
    4. OnTradeHistoryOrderInfo
    5. OnTradeOrderInfo
    6. OnTradePositionInfo
    7. PositionHistoryInfo

DOPASOWANIA CZĘŚCIOWE (pole zawiera 'magic'):
-----------------------------------------------------------
    1. MrpcMqlTradeRequest
    2. OpenedOrderInfo
    3. OrderHistoryData
    4. PositionInfo

> enum BMT5_ENUM_ORDER_STATE
===========================================================
ENUM: BMT5_ENUM_ORDER_STATE
===========================================================
  BMT5_ORDER_STATE_STARTED                 = 0
  BMT5_ORDER_STATE_PLACED                  = 1
  BMT5_ORDER_STATE_CANCELED                = 2
  BMT5_ORDER_STATE_PARTIAL                 = 3
  BMT5_ORDER_STATE_FILLED                  = 4
  BMT5_ORDER_STATE_REJECTED                = 5
  BMT5_ORDER_STATE_EXPIRED                 = 6
  BMT5_ORDER_STATE_REQUEST_ADD             = 7
  BMT5_ORDER_STATE_REQUEST_MODIFY          = 8
  BMT5_ORDER_STATE_REQUEST_CANCEL          = 9

> whereenum ENUM_ORDER_TYPE_TF
ENUM 'ENUM_ORDER_TYPE_TF' UŻYTY W (3 polach):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type

> exit

[+] Do widzenia!
```

---

## Szczegóły implementacji

Inspektor Protobuf używa refleksji Pythona, aby:

1. Zarejestrować wszystkie typy protobuf przy starcie
2. Zbudować indeksy w pamięci dla:
   - Mapowania nazw pól → typy
   - Mapowania typów pól → pola
   - Mapowania nazw enum → użycie
3. Zapewnić natychmiastowe wyszukiwanie i odnajdywanie
4. Formatować dane wyjściowe w sposób uporządkowany i czytelny
5. Eksportować do JSON z kompletnymi metadanymi

**Plik źródłowy:** `examples/0_common/16_protobuf_inspector.py`

**Przeskanowane moduły:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (zdarzenia streamingu, enumy SUB_ENUM_*)
- `mt5_term_api_connection_pb2` (zarządzanie połączeniem)

---

## Uwagi techniczne

- **Nie wymaga połączenia z MT5** - To narzędzie działające całkowicie offline, które bada definicje typów
- **Pełne pokrycie** - Wszystkie typy i enumy z przeskanowanych modułów gRPC MT5
- **Natychmiastowe wyszukiwanie** - Indeksy w pamięci dla szybkiego odnajdywania
- **Tylko do developmentu** - Nieprzeznaczone do użytku produkcyjnego
- **Refleksja Pythona** - Używa API DESCRIPTOR protobuf do introspekcji
- **Eksport JSON** - Kompatybilny z zewnętrznymi narzędziami dokumentacji

---

## Kiedy używać tego narzędzia

**Używaj inspektora, gdy:**

- Uczysz się struktury API gRPC MT5
- Debugujesz błędy „field not found”
- Eksplorujesz dostępne typy protobuf
- Wyszukujesz wartości enum
- Szukasz prawidłowych typów request/response dla wywołań API
- Rozumiesz struktury komunikatów przed napisaniem kodu
- Identyfikujesz wszystkie pola konkretnego typu (np. wszystkie pola double)
- Śledzisz użycie enum w całym API
- Generujesz dokumentację dla typów
- Analizujesz statystyki API

**Nie używaj do:**

- Badania danych w czasie wykonania (zamiast tego użyj debuggera)
- Kodu produkcyjnego (to narzędzie deweloperskie)
- Testowania łączności API (zamiast tego użyj połączeń demo)

---

## Wskazówki i triki

1. **Zacznij od search** - Jeśli znasz ogólny obszar, najpierw użyj `search <keyword>`
2. **Używaj wyszukiwania pól** - Gdy widzisz nazwę pola, ale nie wiesz, do którego typu należy, użyj `field <name>`
3. **Eksploruj enumy wcześnie** - Zrozumienie wartości enum oszczędza czas debugowania później
4. **List to twój przyjaciel** - Gdy utkniesz, użyj `list`, aby przejrzeć dostępne typy
5. **Wielkość liter nie ma znaczenia** - Wpisuj polecenia małymi literami, jest szybciej
6. **Używaj filtrów** - `list --request` pokazuje tylko to, czego potrzebujesz
7. **Szukaj według typu** - `findtype double`, aby zobaczyć wszystkie pola cen/wolumenu
8. **Śledź użycie enum** - `whereenum` pokazuje relacje między typami
9. **Eksportuj do dokumentacji** - Użyj `export`, aby wygenerować JSON do dokumentacji zespołu
10. **Sprawdź statystyki** - Użyj `stats`, aby zrozumieć ogólny zarys struktury API

---

## Przepływ pracy szybkiego startu

**Przepływ pracy dla początkujących do eksploracji API:**

```bash
# 1. Uruchom inspektor
cd examples
python main.py inspect

# 2. Przejrzyj, co jest dostępne
> list

# 3. Wyszukaj to, czego potrzebujesz
> search Position

# 4. Zbadaj typ
> PositionInfo

# 5. Sprawdź wartości enum
> enum ENUM_ORDER_TYPE_TF

# 6. Znajdź powiązane typy
> field ticket

# 7. Znajdź pola według typu
> findtype double

# 8. Sprawdź użycie enum
> whereenum ENUM_ORDER_TYPE_TF

# 9. Pobierz szczegółowe statystyki
> stats

# 10. Eksportuj do JSON
> export PositionInfo
```

---

## Przykład sesji nauki

**Cel:** „Chcę zamknąć pozycję, czego potrzebuję?”

```bash
> field ticket
DOKŁADNE DOPASOWANIE: pole 'ticket' znalezione w:
-----------------------------------------------------------
    ...
    8. OpenedOrderInfo
    9. OrderCloseRequest
   ...

> OrderCloseRequest
===========================================================
TYP: OrderCloseRequest
===========================================================
POLA (3):
-----------------------------------------------------------
  #  1 ticket                         : uint64
  #  2 volume                         : double
  #  5 slippage                       : int32

# Teraz wiesz:
# - Zamknięcie przez OrderCloseRequest (ticket, opcjonalny częściowy wolumen, slippage)
# - Otrzymujesz z powrotem OrderCloseReply — sprawdź returned_code == 10009 dla sukcesu
#   (zobacz RETURN_CODES_REFERENCE.md)
# - W praktyce MT5Sugar.close_position(ticket) opakowuje to wszystko za ciebie
```

---

## Rozwiązywanie problemów

**P: Nie znaleziono typu**

```
> MyType
[!] Nie znaleziono typu: MyType
    Czy chodziło o: MqlTradeRequest, MqlTradeResult, ...
```

**O:** Użyj search z częścią nazwy, aby znaleźć podobne typy

---

**P: Pasuje wiele typów**

```
> OrderInfo
[!] Wiele typów pasuje do 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**O:** Wybierz konkretny, który masz na myśli (np. `OpenedOrderInfo` dla aktywnego zlecenia oczekującego/otwartego).

---

**P: Jaka jest różnica między OpenedOrderInfo a OrderSendRequest?**

**O:** Użyj inspektora:

- `OpenedOrderInfo` - Informacje o istniejącym zleceniu (24 pola: state, times, type itp.)
- `OrderSendRequest` - Żądanie utworzenia nowego zlecenia (13 pól parametrów zlecenia)

Zasada:

- `*Request` - Dane wejściowe dla metody API (to, co wysyłasz)
- `*Reply` - Dane wyjściowe metody API (to, co otrzymujesz)
- `*Info` - Ustrukturyzowane dane o encjach (pozycja, zlecenie, transakcja, symbol)
- `*Data` - Struktury danych payload zwracane wewnątrz odpowiedzi

---

**P: Które pola są typu double, a które int64?**

**O:** Użyj wyszukiwania typów pól:

```
> findtype double    # Wszystkie pola cen/wolumenu/zysku
> findtype int64     # Wszystkie pola ID/magic/ticket
> findtype string    # Wszystkie pola tekstowe (symbol, comment itp.)
```

---

**P: Gdzie używany jest enum X?**

**O:** Użyj wyszukiwania użycia enum:

```
> whereenum ENUM_ORDER_TYPE_TF
# Pokazuje wszystkie typy i pola, które używają tego enum
```

---

## Szybki przegląd poleceń

```
PODSTAWOWE POLECENIA:
  list               - Pokaż wszystkie typy
  list --request     - Pokaż tylko typy Request
  <TypeName>         - Zbadaj strukturę typu
  search <text>      - Znajdź typy po nazwie
  field <name>       - Znajdź typy z polem
  enum <name>        - Pokaż wartości enum

WIĘCEJ POLECEŃ:
  findtype <type>    - Znajdź pola według typu
  whereenum <name>   - Znajdź użycie enum
  export <TypeName>  - Eksportuj do JSON
  stats              - Pokaż statystyki

NAWIGACJA:
  help               - Pokaż pomoc
  exit               - Zamknij inspektor
```

---

**Następne kroki:**

- Uruchom `python main.py inspect` i eksploruj!
- Sprawdź [Przegląd główny MT5Account](../MT5Account/MT5Account.Master.Overview.md), aby uzyskać pełną dokumentację API
- Wypróbuj przykłady demo w `examples/`
- Zobacz [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) po kody błędów
- Zobacz [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) po przykłady kodu
