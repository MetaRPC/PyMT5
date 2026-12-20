# Získání vlastnosti symbolu typu double

> **Požadavek:** získejte hodnotu vlastnosti typu double pro symbol.

**Informace o API:**

* **Nízkoúrovňové API:** `MT5Account.symbol_info_double(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.MarketInfo`
* **Definice proto:** `SymbolInfoDouble` (definováno v `mt5-term-api-market-info.proto`)

### RPC

* **Služba:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Nízkoúrovňový klient (vygenerovaný):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Jen to podstatné

* **Co to je.** Získání jedné hodnoty vlastnosti typu double pro symbol (BID, ASK, VOLUME atd.).
* **Proč to potřebujete.** Získání konkrétních číselných vlastností symbolu bez načítání všech dat symbolu.
* **Kdy to použít.** Pro více vlastností použijte `symbol_params_many()`. Tuto metodu použijte pro dotazy na jednu vlastnost.

---

## 🎯 Účel

Použijte to k dotazování na konkrétní vlastnosti symbolu typu double:

* Získání aktuálních cen BID/ASK
* Kontrola obchodních objemů
* Získání požadavků na marži
* Získání swap sazeb
* Dotazování na hodnoty ticku a velikosti kontraktů
* Sledování cen a limitů session

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [symbol_info_double - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Signatura metody

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Zpráva požadavku:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Zpráva odpovědi:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 Vstup

| Parametr    | Typ                             | Popis                                |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (povinné)                 | Název symbolu                        |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Vlastnost k získání (BID, ASK atd.) |
| `deadline`    | `datetime` (volitelné)   | Deadline pro volání gRPC (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (volitelné) | Událost pro zrušení operace                    |

---

## ⬆️ Výstup - `SymbolInfoDoubleData`

| Pole    | Typ      | Python Type | Popis                                |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | Hodnota požadované vlastnosti        |

**Návratová hodnota:** Metoda vrací objekt `SymbolInfoDoubleData`. Číselnou hodnotu získáte přes atribut `.value`.

## 🧱 Související enumy (z proto)

> **Poznámka:** V Python kódu použijte úplnou cestu enumu z modulu market_info.

### `SymbolInfoDoubleProperty`

Definováno v `mt5-term-api-market-info.proto`.

### Cenové vlastnosti

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Aktuální cena Bid |
| `SYMBOL_BIDHIGH` | 1 | Maximální Bid za den |
| `SYMBOL_BIDLOW` | 2 | Minimální Bid za den |
| `SYMBOL_ASK` | 3 | Aktuální cena Ask |
| `SYMBOL_ASKHIGH` | 4 | Maximální Ask za den |
| `SYMBOL_ASKLOW` | 5 | Minimální Ask za den |
| `SYMBOL_LAST` | 6 | Cena posledního obchodu |
| `SYMBOL_LASTHIGH` | 7 | Maximální Last za den |
| `SYMBOL_LASTLOW` | 8 | Minimální Last za den |

### Objemové vlastnosti

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Reálný objem za den |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Maximální reálný objem za den |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Minimální reálný objem za den |
| `SYMBOL_VOLUME_MIN` | 22 | Minimální objem obchodu |
| `SYMBOL_VOLUME_MAX` | 23 | Maximální objem obchodu |
| `SYMBOL_VOLUME_STEP` | 24 | Minimální krok změny objemu |
| `SYMBOL_VOLUME_LIMIT` | 25 | Maximální povolený souhrnný objem |

### Obchodní vlastnosti

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Hodnota point symbolu |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Vypočtená cena ticku pro pozici |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Vypočtená cena ticku pro zisk |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Vypočtená cena ticku pro ztrátu |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Minimální změna ceny |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Velikost obchodního kontraktu |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Naběhlý úrok |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Nominální hodnota |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Míra likvidity |

### Swap sazby

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Hodnota long swapu |
| `SYMBOL_SWAP_SHORT` | 27 | Hodnota short swapu |
| `SYMBOL_SWAP_SUNDAY` | 28 | Hodnota swapu za neděli |
| `SYMBOL_SWAP_MONDAY` | 29 | Hodnota swapu za pondělí |
| `SYMBOL_SWAP_TUESDAY` | 30 | Hodnota swapu za úterý |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Hodnota swapu za středu |
| `SYMBOL_SWAP_THURSDAY` | 32 | Hodnota swapu za čtvrtek |
| `SYMBOL_SWAP_FRIDAY` | 33 | Hodnota swapu za pátek |
| `SYMBOL_SWAP_SATURDAY` | 34 | Hodnota swapu za sobotu |

### Požadavky na marži

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Počáteční marže |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Udržovací marže |
| `SYMBOL_MARGIN_HEDGED` | 48 | Hedgovaná marže |

### Vlastnosti session

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Souhrnný objem aktuální session |
| `SYMBOL_SESSION_TURNOVER` | 38 | Souhrnný obrat aktuální session |
| `SYMBOL_SESSION_INTEREST` | 39 | Souhrnný otevřený úrok |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Aktuální objem nákupních pokynů |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Aktuální objem prodejních pokynů |
| `SYMBOL_SESSION_OPEN` | 42 | Otevírací cena aktuální session |
| `SYMBOL_SESSION_CLOSE` | 43 | Zavírací cena aktuální session |
| `SYMBOL_SESSION_AW` | 44 | Průměrná vážená cena |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Vypořádací cena aktuální session |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Minimální cena aktuální session |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Maximální cena aktuální session |

### Cenová analytika a opce

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Realizační cena opce (strike) |
| `SYMBOL_PRICE_CHANGE` | 49 | Změna ceny v % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Volatilita ceny v % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Teoretická cena opce |
| `SYMBOL_PRICE_DELTA` | 52 | Delta opce/warrantu |
| `SYMBOL_PRICE_THETA` | 53 | Theta opce/warrantu |
| `SYMBOL_PRICE_GAMMA` | 54 | Gamma opce/warrantu |
| `SYMBOL_PRICE_VEGA` | 55 | Vega opce/warrantu |
| `SYMBOL_PRICE_RHO` | 56 | Rho opce/warrantu |
| `SYMBOL_PRICE_OMEGA` | 57 | Omega opce/warrantu |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Citlivost opce/warrantu |
| `SYMBOL_COUNT` | 59 | Celkový počet vlastností |

**Použití v Pythonu:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Přístup k cenovým konstantám
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Použití ve volání metody
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Vestavěná ochrana proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Výchozí timeout:** Pokud je `deadline` `None`, bude metoda čekat neomezeně dlouho (nebo do vypršení timeout serveru).
* **Dostupnost vlastností:** Ne všechny vlastnosti jsou dostupné pro všechny symboly. Vlastnosti specifické pro symbol najdete v dokumentaci brokera.
* **Hodnoty ticku:** Pro přesné výpočty zisku/ztráty použijte vlastnosti `SYMBOL_TRADE_TICK_VALUE`.
* **Objemové limity:** Před zadáním pokynů vždy zkontrolujte `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` a `SYMBOL_VOLUME_STEP`.

---

## 🔗 Příklady použití

### 1) Získání cen BID a ASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Získání ceny BID (krátký formát - doporučeno)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# Získání ceny ASK
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Výpočet spreadu
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Získání objemových limitů pro obchodování

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Získá objemová omezení pro symbol"""

    # Získání minimálního objemu
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Získání maximálního objemu
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Získání kroku objemu
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Objemové limity pro {symbol}:")
    print(f"  Min: {min_vol_data.value:.2f} lots")
    print(f"  Max: {max_vol_data.value:.2f} lots")
    print(f"  Step: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Použití:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Získání swap sazeb

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Získá long a short swap sazby"""

    # Získání long swapu
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Získání short swapu
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap pro {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Použití:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Získání velikosti ticku a velikosti kontraktu

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Získá velikost ticku a velikost kontraktu pro přesné výpočty"""

    # Získání velikosti ticku (minimální změna ceny)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Získání velikosti kontraktu
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Získání hodnoty point
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Obchodní specifikace pro {symbol}:")
    print(f"  Tick size: {tick_size_data.value}")
    print(f"  Contract size: {contract_size_data.value}")
    print(f"  Point value: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Použití:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Kontrola, zda je cena v limitech session

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Zkontroluje, zda je cena v limitech aktuální session"""

    # Získání cenových limitů session
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] Cena {price} je v limitech [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Cena {price} je mimo limity [{min_price}, {max_price}]")
        return False

# Použití:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Běžné vzory

### Ověření objemu před pokynem

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Ověří, že objem splňuje požadavky symbolu"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Kontrola rozsahu
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Objem {volume} mimo rozsah [{min_vol}, {max_vol}]")
        return False

    # Kontrola kroku
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Objem {volume} neodpovídá kroku {step}")
        return False

    return True
```

### Získání aktuální tržní ceny

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Získá aktuální tržní cenu pro nákup nebo prodej"""

    if side.upper() == "BUY":
        # Pro nákupní pokyny použijte cenu ASK
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Pro prodejní pokyny použijte cenu BID
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Viz také

* [symbol_info_integer](./symbol_info_integer.md) - Získání vlastností typu integer
* [symbol_info_string](./symbol_info_string.md) - Získání vlastností typu string
* [symbol_params_many](./symbol_params_many.md) - Získání všech parametrů symbolu najednou
