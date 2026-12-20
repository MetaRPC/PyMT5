# Získání minimální úrovně Stop Level (`get_min_stop_level`)

> **Sugar metoda:** Vrací minimální povolenou vzdálenost pro Stop Loss a Take Profit v points.

**Informace o API:**

* **Metoda:** `sugar.get_min_stop_level(symbol)`
* **Vrací:** Minimální stop level v points (celé číslo)
* **Vrstva:** VYSOKÁ (MT5Sugar)

---

## Signatura metody

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ano | - | Obchodní symbol (např. "EURUSD") |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `int` | Minimální stop level v points (0 znamená žádné omezení) |

---

## 🏛️ Jen to podstatné

**Co dělá:**

- Získává minimální povolenou vzdálenost mezi cenou a SL/TP
- Vrací hodnotu v points (ne v pips)
- Používá se k ověření umístění SL/TP
- Omezení definované brokerem

**Klíčové chování:**

- Vrací 0, pokud není žádné minimální omezení
- Hodnota je v points (EURUSD: 1 point = 0.00001)
- Stejné minimum platí pro SL i TP
- Měří se od aktuální ceny, ne od otevírací ceny
- Porušení tohoto pravidla způsobí zamítnutí obchodu

---

## ⚡ Pod kapotou

```
MT5Sugar.get_min_stop_level()
    ↓ volá
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ volá
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ terminál MT5
    ↓ vrací minimální stop level
```

**Řetězec volání:**

1. Sugar volá Service.get_symbol_integer() s vlastností SYMBOL_TRADE_STOPS_LEVEL
2. Service předává volání Account.symbol_info_integer()
3. Account odesílá gRPC požadavek s enum vlastnosti
4. Terminál získá minimální stop level pro symbol
5. Vrací celočíselnou hodnotu v points

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Kdy použít

**Použijte `get_min_stop_level()`, když:**

- Ověřujete SL/TP před zadáním pokynu
- Počítáte bezpečné vzdálenosti SL/TP
- Vytváříte logiku ověřování pokynů
- Předcházíte chybám v automatizovaném obchodování
- Přizpůsobujete SL/TP požadavkům brokera

**Nepoužívejte, když:**

- Broker nemá žádná omezení (stejně vrací 0)
- Minimální úroveň už znáte
- V pokynech nepoužíváte SL/TP
- Zadáváte pouze market pokyny bez SL/TP

---

## 🔗 Příklady

### Příklad 1: Kontrola minimálního stop level

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Získání minimálního stop level
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: Žádné omezení minimálního stop level")
    else:
        print(f"{symbol}: Minimální stop level = {min_level} points")

        # Získání informací o symbolu pro převod points na cenu
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Minimální vzdálenost SL/TP: {min_distance:.{info.digits}f}")

# Výstup:
# EURUSD: Minimální stop level = 20 points
# Minimální vzdálenost SL/TP: 0.00020
```

### Příklad 2: Ověření SL/TP před pokynem

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Získání aktuální ceny a minimální úrovně
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Požadovaný SL 10 points od ceny
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Ověření
    if min_level > 0 and desired_sl_points < min_level:
        print(f"CHYBA: SL je příliš blízko ceny")
        print(f"Požadováno: {desired_sl_points} points")
        print(f"Minimum: {min_level} points")

        # Přizpůsobení na minimum
        adjusted_sl = bid - (min_level * info.point)
        print(f"Upravený SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"Ověření SL prošlo")

        # Bezpečné zadat pokyn
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Výstup:
# CHYBA: SL je příliš blízko ceny
# Požadováno: 10 points
# Minimum: 20 points
# Upravený SL: 1.08412
```

### Příklad 3: Kalkulačka bezpečného SL/TP

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Získání požadavků
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Uživatel chce 50 pips SL/TP
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # Kontrola proti minimu
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Upraveno z {desired_pips} na {actual_points/10} pips (minimum brokera)")

    # Výpočet SL/TP pro BUY pokyn
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Vstup: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # Zadání pokynu
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Pokyn zadán: {ticket}")
```

---

## Časté chyby

**Úskalí 1: Záměna points a pips**
```python
# CHYBA: min_level je v points, ne v pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Vrací 20 (points), ne 2 (pips)

# Nastavení SL 20 pips daleko místo 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # ŠPATNĚ! Příliš daleko
```

**Řešení:** Použijte points přímo
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Správně: min_level je už v points
sl = bid - (min_level * info.point)
```

**Úskalí 2: Nekontrolování nuly**
```python
# Předpoklad, že minimum vždy existuje
min_level = await sugar.get_min_stop_level("EURUSD")

# Pokud vrací 0, není vyžadováno žádné minimum
# Vaše ověřovací logika může selhat
if desired_points < min_level:  # Vždy False, pokud min_level=0
    print("Příliš blízko")
```

**Řešení:** Kontrolujte nulu explicitně
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Příliš blízko, minimum je {min_level} points")
```

**Úskalí 3: Použití otevírací ceny místo aktuální ceny**
```python
# CHYBA: Minimum se měří od AKTUÁLNÍ ceny, ne od otevírací ceny
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Pokud se aktuální cena pohnula, tento SL může porušit minimum
```

**Řešení:** Vždy používejte aktuální tržní cenu
```python
# Pro BUY pozici (kontrola proti BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# Pro SELL pozici (kontrola proti ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Pro tipy

**Tip 1: Pomocná metoda pro ověření SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Ověří, zda SL/TP splňují požadavek na minimální vzdálenost."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Žádné omezení

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Kontrola SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL příliš blízko: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Kontrola TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP příliš blízko: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Použití
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Tip 2: Automatické přizpůsobení na minimum**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Zajistí, že SL/TP splňují minimální požadavek."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Použít větší z požadovaného nebo minima
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Upraveno z {desired_points} na {actual_points} points (minimum brokera)")

    return actual_points

# Použití
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Tip 3: Pomocná metoda pro převod points na cenu**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Vypočítá ceny SL/TP se zajištěním minimální vzdálenosti."""
    # Získání minima a přizpůsobení
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# Použití
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Vstup: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Viz také

- [get_symbol_info](get_symbol_info.md) - Získání parametrů symbolu včetně hodnoty point
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Otevření BUY se SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Úprava SL/TP na pozici
