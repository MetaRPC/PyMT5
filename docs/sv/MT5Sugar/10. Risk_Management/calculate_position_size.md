# Beräkna positionsstorlek (`calculate_position_size`)

> **Sugar-metod:** Beräknar optimal positionsstorlek baserat på kontots riskprocent och stop loss.

**API-information:**

* **Metod:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Returnerar:** Positionsstorlek i lots (float)
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (t.ex. "EURUSD") |
| `risk_percent` | `float` | Ja | - | Risk som procentandel av saldot (t.ex. 2.0 för 2 %) |
| `sl_pips` | `float` | Ja | - | Stop loss-avstånd i pips |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `float` | Optimal positionsstorlek i lots, justerad till symbolens begränsningar |

---

## 🏛️ Grundläggande

**Vad den gör:**

- Beräknar positionsstorlek baserat på fast riskprocent
- Använder standardformel för forex-riskhantering
- Justeras automatiskt till symbolens volymbegränsningar
- Returnerar en volym som är redo att användas i order

**Viktiga beteenden:**

- Formel: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Pip-värdet beräknas som: `point × 10 × contract_size`
- Avrundar till symbolens volume_step
- Begränsar till volume_min och volume_max
- Baserat på kontots aktuella saldo

**Formel för riskhantering:**

1. Beräkna riskbeloppet i kontovalutan
2. Beräkna pip-värdet för 1 lot
3. Beräkna volume = risk_amount / (sl_pips × pip_value)
4. Avrunda och begränsa till symbolens begränsningar

---

## ⚡ Bakom kulisserna

```
MT5Sugar.calculate_position_size()
    ↓ anropar
MT5Sugar.get_balance()
    ↓ anropar
MT5Sugar.get_symbol_info(symbol)
    ↓ beräknar:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ avrundar till volume_step
    ↓ begränsar till volume_min/volume_max
    ↓ returnerar justerad volym
```

**Anropskedja:**

1. Sugar anropar get_balance() för att hämta aktuellt saldo
2. Sugar anropar get_symbol_info() för symbolens parametrar
3. Sugar beräknar risk_amount från balance och risk_percent
4. Sugar beräknar pip_value med point och contract_size
5. Sugar beräknar råvolymen med formeln
6. Sugar avrundar volymen till volume_step
7. Sugar begränsar till volume_min och volume_max
8. Returnerar den slutliga volymen

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Använder: get_balance (rad 386), get_symbol_info (rad 1615)

---

## När du ska använda den

**Använd `calculate_position_size()` när:**

- Du implementerar riskhantering med fast procentandel
- Du bygger automatiserade handelssystem
- Du beräknar säkra positionsstorlekar
- Du dimensionerar positioner baserat på risk
- Du följer regler för money management

**Använd den inte när:**

- Du använder fasta lotstorlekar
- Du dimensionerar positioner manuellt
- Du inte använder stop loss
- Du behöver mer komplexa riskberäkningar
- Positionsstorleken är förutbestämd

---

## 🔗 Exempel

### Exempel 1: Grundläggande 2 % risk per affär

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
    risk_percent = 2.0  # Riskera 2 % per affär
    sl_pips = 50  # Stop loss på 50 pip

    # Beräkna positionsstorlek
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Hämta kontoinformation
    balance = await sugar.get_balance()

    print(f"Kontosaldo: ${balance:.2f}")
    print(f"Risk per affär: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Positionsstorlek: {volume} lots")

    # Lägg order med beräknad storlek
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Order lagd: {ticket}")

# Output:
# Kontosaldo: $10000.00
# Risk per affär: 2.0% = $200.00
# Stop loss: 50 pips
# Positionsstorlek: 0.4 lots
# Order lagd: 123456789
```

### Exempel 2: Olika risknivåer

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

    # Prova olika risknivåer
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Positionsstorlekar för {symbol} med {sl_pips} pip SL:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% risk: {volume} lots")

# Output:
# Positionsstorlekar för EURUSD med 30 pip SL:
#   0.5% risk: 0.17 lots
#   1.0% risk: 0.33 lots
#   2.0% risk: 0.67 lots
#   5.0% risk: 1.67 lots
```

### Exempel 3: Snäv kontra bred stop loss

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

    # Olika stop loss-storlekar
    stop_losses = [20, 50, 100, 200]

    print(f"Positionsstorlekar vid {risk_percent}% risk:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip SL: {volume} lots")

# Output:
# Positionsstorlekar vid 2.0% risk:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## Vanliga fallgropar

**Fallgrop 1: Använda points i stället för pips**
```python
# FEL: sl_pips förväntar sig pips, inte points
sl_points = 200  # 200 points = 20 pips för EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Beräknar för 200 pips i stället för 20 pips, volymen blir 10x för liten
```

**Lösning:** Konvertera points till pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Fallgrop 2: Att inte kontrollera minsta volym**
```python
# Mycket snäv SL eller låg risk kan ge volym < minimum
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Returnerar volume_min (0.01) även om beräkningen ger 0.001
```

**Lösning:** Kontrollera vad du får
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Varning: Använder minsta volym {volume}")
    print("Överväg att öka risk% eller bredda stop loss")
```

**Fallgrop 3: Saldot ändras under handeln**
```python
# Beräknad volym baserad på startsaldot
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Efter flera affärer har saldot ändrats
# Men använder den gamla volymberäkningen
await sugar.buy_market("EURUSD", volume=volume)  # Kan riskera mer/mindre än 2 %
```

**Lösning:** Räkna om före varje affär
```python
# Beräkna alltid på nytt före varje affär
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Använd den omedelbart
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Proffstips

**Tips 1: Säker positionsberäknare med validering**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Beräkna positionsstorlek med validering."""
    # Beräkna
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Hämta begränsningar
    info = await sugar.get_symbol_info(symbol)

    # Kontrollera om vid minimum
    if volume == info.volume_min:
        print(f"VARNING: Vid minsta volym {volume}")
        print(f"Faktisk risk kan vara högre än {risk_pct}%")

    # Kontrollera om vid maximum
    if volume == info.volume_max:
        print(f"VARNING: Vid största volym {volume}")
        print(f"Risken överstiger {risk_pct}% - minska risken eller bredda SL")

    return volume

# Användning
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Tips 2: Beräkna faktisk dollarrisk**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Beräkna och visa dollarrisken."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Hämta symbolinformation
    info = await sugar.get_symbol_info(symbol)

    # Beräkna pip-värdet
    pip_value = info.point * 10 * info.contract_size

    # Beräkna dollarrisken
    dollar_risk = sl_pips * pip_value * volume

    print(f"Saldo: ${balance:.2f}")
    print(f"Risk: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volym: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Faktisk risk: ${dollar_risk:.2f}")

# Användning
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Tips 3: Riskallokering för flera positioner**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Fördela total risk över flera positioner."""
    # Dela risken lika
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

# Användning
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Varje position riskerar 2 % (6 % / 3 positioner)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 Se även

- [calculate_required_margin](calculate_required_margin.md) - Beräkna marginal för position
- [can_open_position](can_open_position.md) - Kontrollera om en position kan öppnas
- [get_balance](../2.%20Account_Properties/get_balance.md) - Hämta kontosaldo
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Hämta symbolparametrar
