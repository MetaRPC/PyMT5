# Výpočet velikosti pozice (`calculate_position_size`)

> **Sugar metoda:** Vypočítá optimální velikost pozice na základě procenta rizika účtu a stop loss.

**Informace o API:**

* **Metoda:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Vrací:** Velikost pozice v lots (float)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ano | - | Obchodní symbol (např. "EURUSD") |
| `risk_percent` | `float` | Ano | - | Riziko jako procento zůstatku (např. 2.0 pro 2 %) |
| `sl_pips` | `float` | Ano | - | Vzdálenost Stop Loss v pips |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `float` | Optimální velikost pozice v lots, upravená podle omezení symbolu |

---

## 🏛️ Základy

**Co dělá:**

- Vypočítá velikost pozice na základě pevného procenta rizika
- Používá standardní forexový vzorec řízení rizika
- Automaticky se přizpůsobí objemovým omezením symbolu
- Vrátí objem připravený k použití v pokynech

**Klíčové chování:**

- Vzorec: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Hodnota pip se počítá jako: `point × 10 × contract_size`
- Zaokrouhlí na volume_step symbolu
- Omezí na volume_min a volume_max
- Vychází z aktuálního zůstatku účtu

**Vzorec řízení rizika:**

1. Vypočítá výši rizika v měně účtu
2. Vypočítá hodnotu pip pro 1 lot
3. Vypočítá volume = risk_amount / (sl_pips × pip_value)
4. Zaokrouhlí a omezí podle omezení symbolu

---

## ⚡ Pod kapotou

```
MT5Sugar.calculate_position_size()
    ↓ volá
MT5Sugar.get_balance()
    ↓ volá
MT5Sugar.get_symbol_info(symbol)
    ↓ vypočítá:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ zaokrouhlí na volume_step
    ↓ omezí na volume_min/volume_max
    ↓ vrátí upravený objem
```

**Řetězec volání:**

1. Sugar volá get_balance() pro získání aktuálního zůstatku
2. Sugar volá get_symbol_info() pro parametry symbolu
3. Sugar vypočítá risk_amount ze zůstatku a risk_percent
4. Sugar vypočítá pip_value pomocí point a contract_size
5. Sugar vypočítá surový objem pomocí vzorce
6. Sugar zaokrouhlí objem na volume_step
7. Sugar omezí na volume_min a volume_max
8. Vrátí konečný objem

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Používá: get_balance (řádek 386), get_symbol_info (řádek 1615)

---

## Kdy použít

**Použijte `calculate_position_size()`, když:**

- Implementujete řízení rizika s pevným procentem
- Budujete automatizované obchodní systémy
- Počítáte bezpečné velikosti pozic
- Určujete velikost pozice podle rizika
- Dodržujete pravidla money managementu

**Nepoužívejte, když:**

- Používáte pevné velikosti lots
- Určujete velikost pozice ručně
- Nepoužíváte stop loss
- Potřebujete složitější výpočty rizika
- Velikost pozice je předem daná

---

## 🔗 Příklady

### Příklad 1: Základní 2% riziko na obchod

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Riziko 2 % na obchod
    sl_pips = 50  # 50 pip stop loss

    # Výpočet velikosti pozice
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Získání informací o účtu
    balance = await sugar.get_balance()

    print(f"Zůstatek účtu: ${balance:.2f}")
    print(f"Riziko na obchod: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Velikost pozice: {volume} lots")

    # Zadání pokynu s vypočítanou velikostí
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Pokyn zadán: {ticket}")

# Výstup:
# Zůstatek účtu: $10000.00
# Riziko na obchod: 2.0% = $200.00
# Stop loss: 50 pips
# Velikost pozice: 0.4 lots
# Pokyn zadán: 123456789
```

### Příklad 2: Různé úrovně rizika

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # Vyzkoušení různých úrovní rizika
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Velikosti pozic pro {symbol} s {sl_pips} pip SL:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% riziko: {volume} lots")

# Výstup:
# Velikosti pozic pro EURUSD s 30 pip SL:
#   0.5% riziko: 0.17 lots
#   1.0% riziko: 0.33 lots
#   2.0% riziko: 0.67 lots
#   5.0% riziko: 1.67 lots
```

### Příklad 3: Těsný vs. široký stop loss

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # Různé velikosti stop loss
    stop_losses = [20, 50, 100, 200]

    print(f"Velikosti pozic při {risk_percent}% riziku:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip SL: {volume} lots")

# Výstup:
# Velikosti pozic při 2.0% riziku:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## Časté chyby

**Chyba 1: Použití points místo pips**
```python
# CHYBA: sl_pips očekává pips, ne points
sl_points = 200  # 200 points = 20 pips pro EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Počítá pro 200 pips místo 20 pips, objem bude 10x menší
```

**Řešení:** Převeďte points na pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Chyba 2: Nekontrolování minimálního objemu**
```python
# Velmi těsný SL nebo nízké riziko může dát objem < minimum
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Vrátí volume_min (0.01), i když výpočet dává 0.001
```

**Řešení:** Zkontrolujte, co jste dostali
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Upozornění: Použit minimální objem {volume}")
    print("Zvažte zvýšení rizika v % nebo rozšíření stop loss")
```

**Chyba 3: Změna zůstatku během obchodování**
```python
# Objem vypočítán na základě počátečního zůstatku
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Po několika obchodech se zůstatek změnil
# Ale používá se starý výpočet objemu
await sugar.buy_market("EURUSD", volume=volume)  # Může riskovat více/méně než 2 %
```

**Řešení:** Přepočítejte před každým obchodem
```python
# Vždy počítejte znovu před každým obchodem
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Okamžitě jej použijte
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Pro tipy

**Tip 1: Bezpečný výpočet velikosti pozice s validací**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Výpočet velikosti pozice s validací."""
    # Výpočet
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Získání omezení
    info = await sugar.get_symbol_info(symbol)

    # Kontrola, zda je na minimu
    if volume == info.volume_min:
        print(f"UPOZORNĚNÍ: Na minimálním objemu {volume}")
        print(f"Skutečné riziko může být vyšší než {risk_pct}%")

    # Kontrola, zda je na maximu
    if volume == info.volume_max:
        print(f"UPOZORNĚNÍ: Na maximálním objemu {volume}")
        print(f"Riziko překračuje {risk_pct}% - snižte riziko nebo rozšiřte SL")

    return volume

# Použití
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Tip 2: Výpočet skutečného dolarového rizika**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Výpočet a zobrazení dolarového rizika."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Získání informací o symbolu
    info = await sugar.get_symbol_info(symbol)

    # Výpočet hodnoty pip
    pip_value = info.point * 10 * info.contract_size

    # Výpočet dolarového rizika
    dollar_risk = sl_pips * pip_value * volume

    print(f"Zůstatek: ${balance:.2f}")
    print(f"Riziko: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Objem: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Skutečné riziko: ${dollar_risk:.2f}")

# Použití
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Tip 3: Rozdělení rizika mezi více pozic**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Rozdělení celkového rizika mezi více pozic."""
    # Rovnoměrné rozdělení rizika
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# Použití
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Každá pozice riskuje 2 % (6 % / 3 pozice)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 Viz také

- [calculate_required_margin](calculate_required_margin.md) - Výpočet marže pro pozici
- [can_open_position](can_open_position.md) - Kontrola, zda lze pozici otevřít
- [get_balance](../2.%20Account_Properties/get_balance.md) - Získání zůstatku účtu
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Získání parametrů symbolu
