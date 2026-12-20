# Beregn positionsstørrelse (`calculate_position_size`)

> **Sugar-metode:** Beregner den optimale positionsstørrelse ud fra kontoens risikoprocent og stop loss.

**API-information:**

* **Metode:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Returnerer:** Positionsstørrelse i lots (float)
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |
| `risk_percent` | `float` | Ja | - | Risiko som procent af saldoen (f.eks. 2.0 for 2%) |
| `sl_pips` | `float` | Ja | - | Stop Loss-afstand i pips |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Optimal positionsstørrelse i lots, justeret til symbolets begrænsninger |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Beregner positionsstørrelse ud fra en fast risikoprocent
- Bruger standardformlen for forex-risikostyring
- Justerer automatisk til symbolets volumenbegrænsninger
- Returnerer en volumen, der er klar til brug i ordrer

**Vigtige adfærdstræk:**

- Formel: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Pip-værdi beregnet som: `point × 10 × contract_size`
- Rundes til symbolets volume_step
- Begrænses til volume_min og volume_max
- Baseret på den aktuelle kontosaldo

**Formel for risikostyring:**

1. Beregn risikobeløbet i kontovaluta
2. Beregn pip-værdien for 1 lot
3. Beregn volume = risk_amount / (sl_pips × pip_value)
4. Rund og begræns til symbolets begrænsninger

---

## ⚡ Under motorhjelmen

```
MT5Sugar.calculate_position_size()
    ↓ kalder
MT5Sugar.get_balance()
    ↓ kalder
MT5Sugar.get_symbol_info(symbol)
    ↓ beregner:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ runder til volume_step
    ↓ begrænser til volume_min/volume_max
    ↓ returnerer den justerede volumen
```

**Kaldekæde:**

1. Sugar kalder get_balance() for at hente den aktuelle saldo
2. Sugar kalder get_symbol_info() for symbolets parametre
3. Sugar beregner risk_amount ud fra saldo og risk_percent
4. Sugar beregner pip_value ved hjælp af point og contract_size
5. Sugar beregner den rå volumen ved hjælp af formlen
6. Sugar runder volumen til volume_step
7. Sugar begrænser til volume_min og volume_max
8. Returnerer den endelige volumen

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Bruger: get_balance (linje 386), get_symbol_info (linje 1615)

---

## Hvornår skal den bruges

**Brug `calculate_position_size()`, når:**

- Du implementerer risikostyring med fast procent
- Du bygger automatiserede handelssystemer
- Du beregner sikre positionsstørrelser
- Du dimensionerer positioner ud fra risiko
- Du følger money management-regler

**Brug den ikke, når:**

- Du bruger faste lot-størrelser
- Du dimensionerer positioner manuelt
- Du ikke bruger stop loss
- Du har brug for mere komplekse risikoberegninger
- Positionsstørrelsen er forudbestemt

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende 2% risiko pr. handel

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
    risk_percent = 2.0  # Risikér 2% pr. handel
    sl_pips = 50  # 50 pip stop loss

    # Beregn positionsstørrelse
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Hent kontooplysninger
    balance = await sugar.get_balance()

    print(f"Kontosaldo: ${balance:.2f}")
    print(f"Risiko pr. handel: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Positionsstørrelse: {volume} lots")

    # Placér ordre med den beregnede størrelse
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Ordre placeret: {ticket}")

# Output:
# Kontosaldo: $10000.00
# Risiko pr. handel: 2.0% = $200.00
# Stop loss: 50 pips
# Positionsstørrelse: 0.4 lots
# Ordre placeret: 123456789
```

### Eksempel 2: Forskellige risikoniveauer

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

    # Prøv forskellige risikoniveauer
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Positionsstørrelser for {symbol} med {sl_pips} pip SL:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% risiko: {volume} lots")

# Output:
# Positionsstørrelser for EURUSD med 30 pip SL:
#   0.5% risiko: 0.17 lots
#   1.0% risiko: 0.33 lots
#   2.0% risiko: 0.67 lots
#   5.0% risiko: 1.67 lots
```

### Eksempel 3: Tæt vs. bred stop loss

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

    # Forskellige stop loss-størrelser
    stop_losses = [20, 50, 100, 200]

    print(f"Positionsstørrelser ved {risk_percent}% risiko:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip SL: {volume} lots")

# Output:
# Positionsstørrelser ved 2.0% risiko:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## Almindelige faldgruber

**Faldgrube 1: At bruge points i stedet for pips**
```python
# FEJL: sl_pips forventer pips, ikke points
sl_points = 200  # 200 points = 20 pips for EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Beregner for 200 pips i stedet for 20 pips, volumen bliver 10x for lille
```

**Løsning:** Konvertér points til pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Faldgrube 2: Ikke at tjekke minimumsvolumen**
```python
# Meget tæt SL eller lav risiko kan give volumen < minimum
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Returnerer volume_min (0.01), selv hvis beregningen giver 0.001
```

**Løsning:** Tjek, hvad du får
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Advarsel: Bruger minimumsvolumen {volume}")
    print("Overvej at øge risk% eller udvide stop loss")
```

**Faldgrube 3: Saldoen ændrer sig under handel**
```python
# Beregnet volumen baseret på startsaldoen
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Efter flere handler er saldoen ændret
# Men bruger stadig den gamle volumenberegning
await sugar.buy_market("EURUSD", volume=volume)  # Kan risikere mere/mindre end 2%
```

**Løsning:** Genberegn før hver handel
```python
# Beregn altid på ny før hver handel
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Brug den med det samme
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Pro Tips

**Tip 1: Sikker positionsdimensionering med validering**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Beregn positionsstørrelse med validering."""
    # Beregn
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Hent begrænsninger
    info = await sugar.get_symbol_info(symbol)

    # Tjek, om vi er ved minimum
    if volume == info.volume_min:
        print(f"ADVARSEL: Ved minimumsvolumen {volume}")
        print(f"Den faktiske risiko kan være højere end {risk_pct}%")

    # Tjek, om vi er ved maksimum
    if volume == info.volume_max:
        print(f"ADVARSEL: Ved maksimumsvolumen {volume}")
        print(f"Risikoen overstiger {risk_pct}% - reducér risikoen eller udvid SL")

    return volume

# Brug
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Tip 2: Beregn det faktiske dollar-risikobeløb**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Beregn og vis dollar-risikoen."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Hent symbolinfo
    info = await sugar.get_symbol_info(symbol)

    # Beregn pip-værdi
    pip_value = info.point * 10 * info.contract_size

    # Beregn dollar-risiko
    dollar_risk = sl_pips * pip_value * volume

    print(f"Saldo: ${balance:.2f}")
    print(f"Risiko: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volumen: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Faktisk risiko: ${dollar_risk:.2f}")

# Brug
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Tip 3: Risikofordeling på tværs af flere positioner**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Fordel den samlede risiko på tværs af flere positioner."""
    # Fordel risikoen ligeligt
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

# Brug
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Hver position risikerer 2% (6% / 3 positioner)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 Se også

- [calculate_required_margin](calculate_required_margin.md) - Beregn margin for en position
- [can_open_position](can_open_position.md) - Tjek, om en position kan åbnes
- [get_balance](../2.%20Account_Properties/get_balance.md) - Hent kontosaldoen
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Hent symbolparametre
