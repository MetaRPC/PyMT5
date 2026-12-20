# Beregn posisjonsstørrelse (`calculate_position_size`)

> **Sugar-metode:** beregner optimal posisjonsstørrelse ut fra kontorisiko i prosent og stop loss.

**API-informasjon:**

* **Metode:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Returverdi:** posisjonsstørrelse i lot (float)
* **Lag:** høyt (MT5Sugar)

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

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |
| `risk_percent` | `float` | Ja | - | Risiko som prosent av saldo (f.eks. 2.0 for 2 %) |
| `sl_pips` | `float` | Ja | - | Stop Loss-avstand i pip |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Optimal posisjonsstørrelse i lot, justert til symbolbegrensningene |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Beregner posisjonsstørrelse ut fra fast risikoprosent
- Bruker standard formel for valutarisikostyring
- Justerer automatisk til symbolenes volumbegrensninger
- Returnerer volum som er klart til bruk i ordre

**Viktig oppførsel:**

- Formel: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Pip-verdi beregnes som: `point × 10 × contract_size`
- Avrunder til symbolets volume_step
- Begrenser til volume_min og volume_max
- Basert på gjeldende kontosaldo

**Formel for risikostyring:**

1. Beregn risikobeløp i kontovaluta
2. Beregn pip-verdi for 1 lot
3. Beregn volum = risk_amount / (sl_pips × pip_value)
4. Avrund og begrens til symbolbegrensningene

---

## ⚡ Under panseret

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**Kallkjede:**

1. Sugar kaller get_balance() for å hente gjeldende saldo
2. Sugar kaller get_symbol_info() for symbolparametere
3. Sugar beregner risk_amount fra saldo og risk_percent
4. Sugar beregner pip_value med point og contract_size
5. Sugar beregner råvolum med formelen
6. Sugar avrunder volumet til volume_step
7. Sugar begrenser til volume_min og volume_max
8. Returnerer endelig volum

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Bruker: get_balance (linje 386), get_symbol_info (linje 1615)

---

## Når du bruker den

**Bruk `calculate_position_size()` når:**

- du implementerer risikostyring med fast prosent
- du bygger automatiserte handelssystemer
- du beregner trygge posisjonsstørrelser
- du dimensjonerer posisjoner ut fra risiko
- du følger regler for kapitalforvaltning

**Ikke bruk den når:**

- du bruker faste lot-størrelser
- du dimensjonerer posisjoner manuelt
- du ikke bruker stop loss
- du trenger mer komplekse risikoberegninger
- posisjonsstørrelsen er bestemt på forhånd

---

## 🔗 Eksempler

### Eksempel 1: grunnleggende 2 % risiko per handel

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
    risk_percent = 2.0  # Risiker 2 % per handel
    sl_pips = 50  # 50 pip stop loss

    # Beregn posisjonsstørrelse
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Hent kontoinfo
    balance = await sugar.get_balance()

    print(f"Kontosaldo: ${balance:.2f}")
    print(f"Risiko per handel: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pip")
    print(f"Posisjonsstørrelse: {volume} lot")

    # Legg inn ordre med beregnet størrelse
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Ordre lagt inn: {ticket}")

# Utdata:
# Kontosaldo: $10000.00
# Risiko per handel: 2.0% = $200.00
# Stop loss: 50 pip
# Posisjonsstørrelse: 0.4 lot
# Ordre lagt inn: 123456789
```

### Eksempel 2: ulike risikonivåer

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

    # Prøv ulike risikonivåer
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Posisjonsstørrelser for {symbol} med {sl_pips} pip SL:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% risiko: {volume} lot")

# Utdata:
# Posisjonsstørrelser for EURUSD med 30 pip SL:
#   0.5% risiko: 0.17 lot
#   1.0% risiko: 0.33 lot
#   2.0% risiko: 0.67 lot
#   5.0% risiko: 1.67 lot
```

### Eksempel 3: tett mot bred stop loss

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

    # Ulike stop loss-størrelser
    stop_losses = [20, 50, 100, 200]

    print(f"Posisjonsstørrelser ved {risk_percent}% risiko:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip SL: {volume} lot")

# Utdata:
# Posisjonsstørrelser ved 2.0% risiko:
#   20 pip SL: 1.0 lot
#   50 pip SL: 0.4 lot
#   100 pip SL: 0.2 lot
#   200 pip SL: 0.1 lot
```

---

## Vanlige feil

**Feil 1: bruke punkter i stedet for pip**
```python
# FEIL: sl_pips forventer pip, ikke punkter
sl_points = 200  # 200 punkter = 20 pip for EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Beregner for 200 pip i stedet for 20 pip, volumet blir 10x for lite
```

**Løsning:** konverter punkter til pip
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pip

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Feil 2: ikke sjekke minste volum**
```python
# Svært tett SL eller lav risiko kan gi volum < minimum
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Returnerer volume_min (0.01) selv om beregningen gir 0.001
```

**Løsning:** sjekk hva du får
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Advarsel: Bruker minste volum {volume}")
    print("Vurder å øke risiko% eller utvide stop loss")
```

**Feil 3: saldoen endrer seg under handel**
```python
# Beregnet volum basert på startsaldo
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Etter flere handler har saldoen endret seg
# Men den gamle volumberegningen brukes
await sugar.buy_market("EURUSD", volume=volume)  # Kan risikere mer/mindre enn 2 %
```

**Løsning:** beregn på nytt før hver handel
```python
# Beregn alltid på nytt før hver handel
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Bruk det umiddelbart
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Tips

**Tips 1: trygg posisjonsberegning med validering**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Beregn posisjonsstørrelse med validering."""
    # Beregn
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Hent begrensninger
    info = await sugar.get_symbol_info(symbol)

    # Sjekk om den er på minimum
    if volume == info.volume_min:
        print(f"ADVARSEL: På minste volum {volume}")
        print(f"Faktisk risiko kan være høyere enn {risk_pct}%")

    # Sjekk om den er på maksimum
    if volume == info.volume_max:
        print(f"ADVARSEL: På største volum {volume}")
        print(f"Risikoen overstiger {risk_pct}% - reduser risiko eller utvid SL")

    return volume

# Bruk
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Tips 2: beregn faktisk dollarrisiko**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Beregn og vis dollarrisiko."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Hent symbolinfo
    info = await sugar.get_symbol_info(symbol)

    # Beregn pip-verdi
    pip_value = info.point * 10 * info.contract_size

    # Beregn dollarrisiko
    dollar_risk = sl_pips * pip_value * volume

    print(f"Saldo: ${balance:.2f}")
    print(f"Risiko: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volum: {volume} lot")
    print(f"SL: {sl_pips} pip")
    print(f"Faktisk risiko: ${dollar_risk:.2f}")

# Bruk
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Tips 3: fordel risiko på flere posisjoner**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Fordel samlet risiko på flere posisjoner."""
    # Del risikoen likt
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

# Bruk
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Hver posisjon risikerer 2 % (6 % / 3 posisjoner)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lot")
```

---

## 📚 Se også

- [calculate_required_margin](calculate_required_margin.md) — beregn margin for posisjon
- [can_open_position](can_open_position.md) — sjekk om posisjonen kan åpnes
- [get_balance](../2.%20Account_Properties/get_balance.md) — hent kontosaldo
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) — hent symbolparametere
