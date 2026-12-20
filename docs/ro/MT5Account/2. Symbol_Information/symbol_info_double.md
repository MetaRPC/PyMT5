# Citirea unei proprietăți numerice a instrumentului

> Citește o proprietate de tip `double` pentru instrumentul ales.

**Date despre API:**

* **API de nivel jos:** `MT5Account.symbol_info_double(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.MarketInfo`
* **Definiție Protobuf:** `SymbolInfoDouble` (definit în `mt5-term-api-market-info.proto`)

### RPC

* **Serviciu:** `mt5_term_api.MarketInfo`
* **Metodă:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Client generat de nivel jos:** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Citește o singură valoare de tip `double`, de exemplu un preț Bid sau Ask.
* **De ce e utilă.** Poți interoga direct valoarea de care ai nevoie.
* **Când o folosești.** Pentru o singură proprietate. Dacă ai nevoie de mai multe, apelează `symbol_params_many()`.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* citi prețurile Bid și Ask;
* verifica volumele de tranzacționare;
* consulta cerințele de marjă;
* obține valorile swap;
* citi valoarea pasului de preț și mărimea contractului;
* urmări prețurile și limitele sesiunii.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [symbol_info_double— cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Semnătura metodei

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Mesajul cererii:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Mesajul răspunsului:**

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

## 🔽 Parametri

| Parametru   | Tip                             | Descriere                          |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol` | `str` (obligatoriu) | Numele instrumentului |
| `property` | `SymbolInfoDoubleProperty` (enumerare) | Proprietatea cerută (BID, ASK etc.) |
| `deadline`    | `datetime` (opțional)   | Termen-limită pentru apelul gRPC (dată și oră în UTC)              |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii                    |

---

## ⬆️ Rezultat - `SymbolInfoDoubleData`

| Câmp    | Tip      | Tip în Python | Descriere                          |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float` | Valoarea proprietății cerute |

**Valoare returnată:** Citește valoarea prin atributul `.value` al obiectului `SymbolInfoDoubleData`.

## 🧱 Enumerări din definițiile Protobuf

> În Python, folosește numele complet al enumerării din modulul Protobuf pentru informații de piață.

### `SymbolInfoDoubleProperty`

Definiție în `mt5-term-api-market-info.proto`.

### Prețuri

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Prețul Bid curent |
| `SYMBOL_BIDHIGH` | 1 | Cel mai mare Bid al zilei |
| `SYMBOL_BIDLOW` | 2 | Cel mai mic Bid al zilei |
| `SYMBOL_ASK` | 3 | Prețul Ask curent |
| `SYMBOL_ASKHIGH` | 4 | Cel mai mare Ask al zilei |
| `SYMBOL_ASKLOW` | 5 | Cel mai mic Ask al zilei |
| `SYMBOL_LAST` | 6 | Prețul ultimei execuții |
| `SYMBOL_LASTHIGH` | 7 | Cel mai mare preț de execuție al zilei |
| `SYMBOL_LASTLOW` | 8 | Cel mai mic preț de execuție al zilei |

### Volume

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Volumul real al zilei |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Volumul real maxim al zilei |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Volumul real minim al zilei |
| `SYMBOL_VOLUME_MIN` | 22 | Volumul minim al unei execuții |
| `SYMBOL_VOLUME_MAX` | 23 | Volumul maxim al unei execuții |
| `SYMBOL_VOLUME_STEP` | 24 | Pasul minim de variație a volumului |
| `SYMBOL_VOLUME_LIMIT` | 25 | Volumul cumulat maxim permis |

### Condiții de tranzacționare

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Mărimea unui punct de cotație |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Valoarea calculată a unui pas de preț pentru poziție |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Valoarea calculată a unui pas de preț pentru profit |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Valoarea calculată a unui pas de preț pentru pierdere |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Variația minimă a prețului |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Mărimea contractului |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Dobânda acumulată |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Valoarea nominală |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Coeficientul de lichiditate |

### Swap

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Swap pentru o poziție long |
| `SYMBOL_SWAP_SHORT` | 27 | Swap pentru o poziție short |
| `SYMBOL_SWAP_SUNDAY` | 28 | Multiplicatorul swap pentru duminică |
| `SYMBOL_SWAP_MONDAY` | 29 | Multiplicatorul swap pentru luni |
| `SYMBOL_SWAP_TUESDAY` | 30 | Multiplicatorul swap pentru marți |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Multiplicatorul swap pentru miercuri |
| `SYMBOL_SWAP_THURSDAY` | 32 | Multiplicatorul swap pentru joi |
| `SYMBOL_SWAP_FRIDAY` | 33 | Multiplicatorul swap pentru vineri |
| `SYMBOL_SWAP_SATURDAY` | 34 | Multiplicatorul swap pentru sâmbătă |

### Cerințe de marjă

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Marja inițială |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Marja de menținere |
| `SYMBOL_MARGIN_HEDGED` | 48 | Marja pentru poziții acoperite |

### Date despre sesiune

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Volumul total al sesiunii curente |
| `SYMBOL_SESSION_TURNOVER` | 38 | Rulajul total al sesiunii curente |
| `SYMBOL_SESSION_INTEREST` | 39 | Totalul pozițiilor deschise (open interest) |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Volumul curent al ordinelor de cumpărare |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Volumul curent al ordinelor de vânzare |
| `SYMBOL_SESSION_OPEN` | 42 | Prețul de deschidere al sesiunii curente |
| `SYMBOL_SESSION_CLOSE` | 43 | Prețul de închidere al sesiunii curente |
| `SYMBOL_SESSION_AW` | 44 | Prețul mediu ponderat |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Prețul de decontare al sesiunii curente |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Limita inferioară a prețului în sesiunea curentă |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Limita superioară a prețului în sesiunea curentă |

### Analiza prețului și opțiuni

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Prețul de exercitare al opțiunii |
| `SYMBOL_PRICE_CHANGE` | 49 | Variația prețului în procente |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Volatilitatea prețului în procente |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Prețul teoretic al opțiunii |
| `SYMBOL_PRICE_DELTA` | 52 | Delta opțiunii sau a warrantului |
| `SYMBOL_PRICE_THETA` | 53 | Theta opțiunii sau a warrantului |
| `SYMBOL_PRICE_GAMMA` | 54 | Gamma opțiunii sau a warrantului |
| `SYMBOL_PRICE_VEGA` | 55 | Vega opțiunii sau a warrantului |
| `SYMBOL_PRICE_RHO` | 56 | Rho al opțiunii sau al warrantului |
| `SYMBOL_PRICE_OMEGA` | 57 | Omega al opțiunii sau al warrantului |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Sensibilitatea opțiunii sau a warrantului |
| `SYMBOL_COUNT` | 59 | Numărul total de proprietăți |

**Utilizare în Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Accesează constantele pentru preț
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Transmite constanta la apel
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"Preț de vânzare (Bid): {bid_data.value}")
```

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Limită de timp:** Dacă `deadline` este `None`, apelul poate aștepta până la limita impusă de server, dacă există.
* **Disponibilitate:** Proprietățile disponibile pot varia în funcție de instrument și de broker.
* **Valoarea pasului de preț:** Folosește proprietățile `SYMBOL_TRADE_TICK_VALUE` la calculul profitului și al pierderii.
* **Limite de volum:** Verifică `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` și `SYMBOL_VOLUME_STEP` înainte de a plasa ordine.

---

## 🔗 Exemple de utilizare

### 1) Citește prețurile Bid și Ask

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Citește prețul Bid folosind numele scurt al constantei
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"Preț de vânzare (Bid): {bid_data.value}")

# Citește prețul Ask
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"Preț de cumpărare (Ask): {ask_data.value}")

# Calculează spread-ul
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Citește limitele de volum

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Citește limitele de volum ale instrumentului."""

    # Citește volumul minim
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Citește volumul maxim
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Citește pasul de volum
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Limite de volum pentru {symbol}:")
    print(f"  Minim: {min_vol_data.value:.2f} loturi")
    print(f"  Maxim: {max_vol_data.value:.2f} loturi")
    print(f"  Pas: {step_data.value:.2f} loturi")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Exemplu de utilizare:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Citește valorile swap

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Citește valorile swap pentru poziții long și short."""

    # Citește swap-ul pentru poziții long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Citește swap-ul pentru poziții short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap pentru {symbol}:")
    print(f"  Poziție long: {long_swap_data.value:.2f}")
    print(f"  Poziție short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Exemplu de utilizare:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Citește pasul de preț și mărimea contractului

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Citește pasul de preț și mărimea contractului."""

    # Citește variația minimă a prețului
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Citește mărimea contractului
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Citește mărimea punctului
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Condiții de tranzacționare pentru {symbol}:")
    print(f"  Pas de preț: {tick_size_data.value}")
    print(f"  Mărimea contractului: {contract_size_data.value}")
    print(f"  Mărimea punctului: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Exemplu de utilizare:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Verifică dacă prețul se încadrează în limitele sesiunii

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Verifică dacă prețul este admis în sesiunea curentă."""

    # Citește limitele de preț ale sesiunii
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
        print(f"[OK] Prețul {price} se încadrează în intervalul [{min_price}, {max_price}]")
        return True
    else:
        print(f"[EROARE] Prețul {price} este în afara intervalului [{min_price}, {max_price}]")
        return False

# Exemplu de utilizare:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Situații frecvente

### Validarea volumului înainte de plasarea ordinului

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Verifică dacă volumul respectă regulile instrumentului."""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Verifică intervalul
    if volume < min_vol or volume > max_vol:
        print(f"[EROARE] Volumul {volume} este în afara intervalului [{min_vol}, {max_vol}]")
        return False

    # Verifică pasul de volum
    if (volume - min_vol) % step != 0:
        print(f"[EROARE] Volumul {volume} nu respectă pasul {step}")
        return False

    return True
```

### Citirea prețului curent pentru un ordin la piață

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Citește prețul curent pentru cumpărare sau vânzare."""

    if side.upper() == "BUY":
        # Folosește prețul Ask pentru cumpărare
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Folosește prețul Bid pentru vânzare
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Vezi și

* [symbol_info_integer](./symbol_info_integer.md) — citește proprietăți întregi.
* [symbol_info_string](./symbol_info_string.md) — citește proprietăți text.
* [symbol_params_many](./symbol_params_many.md) — citește mai mulți parametri într-un singur apel.
