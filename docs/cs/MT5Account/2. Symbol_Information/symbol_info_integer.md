# Získání vlastnosti symbolu typu integer

> **Požadavek:** získejte hodnotu vlastnosti typu integer pro symbol.

**Informace o API:**

* **Nízkoúrovňové API:** `MT5Account.symbol_info_integer(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.MarketInfo`
* **Definice proto:** `SymbolInfoInteger` (definováno v `mt5-term-api-market-info.proto`)

### RPC

* **Služba:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Nízkoúrovňový klient (vygenerovaný):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Jen to podstatné

* **Co to je.** Získání jedné hodnoty vlastnosti typu integer pro symbol (DIGITS, SPREAD, TRADE_MODE atd.).
* **Proč to potřebujete.** Získání konkrétních celočíselných vlastností symbolu bez načítání všech dat symbolu.
* **Kdy to použít.** Pro více vlastností použijte `symbol_params_many()`. Tuto metodu použijte pro dotazy na jednu vlastnost.

---

## 🎯 Účel

Použijte to k dotazování na konkrétní celočíselné vlastnosti symbolu:

* Získání digits symbolu (desetinná místa)
* Kontrola aktuálního spreadu v points
* Dotazování na obchodní režimy a režimy provádění
* Získání časových značek (čas začátku, expirace)
* Kontrola parametrů objemu
* Získání úrovní trade stops a freeze
* Dotazování na nastavení swap rolloveru
* Sledování režimů pokynů a vyplňování

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [symbol_info_integer - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Signatura metody

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Zpráva požadavku:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Zpráva odpovědi:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 Vstup

| Parametr    | Typ                               | Popis                                     |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (povinné)                   | Název symbolu                             |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Vlastnost k získání (DIGITS, SPREAD atd.) |
| `deadline`    | `datetime` (volitelné)             | Deadline pro volání gRPC (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (volitelné) | Událost pro zrušení operace |

---

## ⬆️ Výstup

| Pole    | Typ     | Python Type | Popis                              |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | Celočíselná hodnota vlastnosti     |

**Návratová hodnota:** Metoda vrací objekt `SymbolInfoIntegerData` s polem `value`, které obsahuje požadovanou vlastnost.

---

## 🧱 Související enumy (z proto)

> **Poznámka:** V Python kódu použijte úplnou cestu enumu z modulu market_info.

### `SymbolInfoIntegerProperty`

Definováno v `mt5-term-api-market-info.proto`.

### Stav a zobrazení symbolu

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Příznak existence symbolu |
| `SYMBOL_SELECT` | 7 | Symbol vybrán v MarketWatch |
| `SYMBOL_VISIBLE` | 8 | Symbol viditelný v MarketWatch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Zpoždění odběru |
| `SYMBOL_CUSTOM` | 3 | Příznak custom symbolu |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Barva pozadí |
| `SYMBOL_CHART_MODE` | 5 | Režim grafu |

### Klasifikace

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Sektor |
| `SYMBOL_INDUSTRY` | 2 | Odvětví |

### Čas a přesnost

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Čas poslední kotace |
| `SYMBOL_TIME_MSC` | 16 | Čas poslední kotace v milisekundách |
| `SYMBOL_DIGITS` | 17 | Počet číslic za desetinnou čárkou |
| `SYMBOL_START_TIME` | 23 | Čas začátku symbolu |
| `SYMBOL_EXPIRATION_TIME` | 24 | Čas expirace symbolu |

### Spread a objem

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Hodnota spreadu v points |
| `SYMBOL_SPREAD_FLOAT` | 18 | Příznak plovoucího spreadu |
| `SYMBOL_VOLUME` | 12 | Objem posledního obchodu |
| `SYMBOL_VOLUMEHIGH` | 13 | Maximální objem za den |
| `SYMBOL_VOLUMELOW` | 14 | Minimální objem za den |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Maximální počet požadavků zobrazených v DOM |

### Data session

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Počet obchodů v aktuální session |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Počet nákupních pokynů |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Počet prodejních pokynů |

### Obchodní vlastnosti

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Režim výpočtu ceny kontraktu |
| `SYMBOL_TRADE_MODE` | 22 | Povolený obchodní režim pro symbol |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Minimální vzdálenost stops |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Vzdálenost pro freeze obchodních operací |
| `SYMBOL_TRADE_EXEMODE` | 27 | Režim provádění obchodů |

### Režimy pokynů a expirace

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Příznaky povolených režimů expirace |
| `SYMBOL_FILLING_MODE` | 32 | Příznaky povolených režimů vyplňování |
| `SYMBOL_ORDER_MODE` | 33 | Příznaky povolených typů pokynů |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Expirace čekajících pokynů v režimu GTC |

### Swap a marže

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Model výpočtu swapu |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Den v týdnu pro účtování trojnásobného swapu |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Výpočet hedgované marže pomocí větší legy |

### Opce

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Typ opce |
| `SYMBOL_OPTION_RIGHT` | 36 | Právo opce (Call/Put) |

**Použití v Pythonu:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Získání digits symbolu
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Digits: {digits_data.value}")

# Kontrola spreadu
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Vestavěná ochrana proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Výchozí timeout:** Pokud je `deadline` `None`, bude metoda čekat neomezeně dlouho (nebo do vypršení timeout serveru).
* **Přístup k hodnotě:** Vrácený objekt `SymbolInfoIntegerData` má pole `.value` obsahující celé číslo.
* **Obchodní režimy:** Vlastnosti režimů vracejí celočíselné příznaky - význam příznaků najdete v dokumentaci MT5.
* **Časové značky:** Vlastnosti TIME a TIME_MSC vracejí Unixové časové značky (sekundy nebo milisekundy).
* **Jednotky spreadu:** SYMBOL_SPREAD vrací spread v points, nikoliv v pips.
* **Logické příznaky:** Vlastnosti jako SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE vracejí 0 nebo 1.

---

## 🔗 Příklady použití

### 1) Získání digits a spreadu symbolu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Získání digits (desetinná místa)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")  # Výstup: Digits: 5

# Získání spreadu v points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Výstup: Spread: 10 points
```

### 2) Kontrola, zda je symbol vybrán v MarketWatch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Symbol je v MarketWatch")
else:
    print("Symbol NENÍ v MarketWatch")
```

### 3) Získání obchodního režimu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Mapování na názvy obchodních režimů
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Trade mode: {mode_name} (hodnota: {result.value})")
```

### 4) Získání časové značky poslední kotace

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Získání časové značky v sekundách
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Převod na datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Čas poslední kotace: {quote_time}")

# Nebo získání časové značky v milisekundách
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Čas poslední kotace (přesnost ms): {quote_time_msc}")
```

### 5) Kontrola úrovně stops před zadáním pokynu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Minimální úroveň stops: {stops_level} points")
print(f"SL/TP musí být alespoň {stops_level} points od aktuální ceny")
```

### 6) Získání úrovně freeze

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Úroveň freeze: {freeze_level} points")
    print(f"Pokyny nelze upravit, když je cena do {freeze_level} points")
else:
    print("Žádná úroveň freeze není nastavena")
```

### 7) Kontrola povolených typů pokynů

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE je bitové pole
order_flags = result.value

# Kontrola konkrétních typů pokynů (příklad hodnot příznaků)
if order_flags & 1:
    print("Market pokyny povoleny")
if order_flags & 2:
    print("Limit pokyny povoleny")
if order_flags & 4:
    print("Stop pokyny povoleny")
if order_flags & 8:
    print("Stop Limit pokyny povoleny")
```

---

## 📚 Viz také

* [symbol_info_double](./symbol_info_double.md) - Získání vlastností typu double
* [symbol_info_string](./symbol_info_string.md) - Získání vlastností typu string
* [symbol_params_many](./symbol_params_many.md) - Získání všech parametrů symbolu najednou
