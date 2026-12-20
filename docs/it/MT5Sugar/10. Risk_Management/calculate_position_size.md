# Calcolare la dimensione della posizione (`calculate_position_size`)

> **Metodo Sugar:** calcola la dimensione ottimale della posizione in base alla percentuale di rischio del conto e allo stop loss.

**Informazioni sull'API:**

* **Metodo:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Restituisce:** dimensione della posizione in lots (float)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sì | - | Simbolo di trading (es. "EURUSD") |
| `risk_percent` | `float` | Sì | - | Rischio come percentuale del saldo (es. 2.0 per 2%) |
| `sl_pips` | `float` | Sì | - | Distanza dello Stop Loss in pips |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `float` | Dimensione ottimale della posizione in lots, adattata ai vincoli del simbolo |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Calcola la dimensione della posizione in base a una percentuale di rischio fissa
- Usa la formula standard di gestione del rischio forex
- Si adatta automaticamente ai vincoli di volume del simbolo
- Restituisce un volume pronto all'uso negli ordini

**Comportamento principale:**

- Formula: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Valore del pip calcolato come: `point × 10 × contract_size`
- Arrotonda al volume_step del simbolo
- Limita a volume_min e volume_max
- Basato sul saldo corrente del conto

**Formula di gestione del rischio:**

1. Calcola l'importo di rischio nella valuta del conto
2. Calcola il valore del pip per 1 lot
3. Calcola volume = risk_amount / (sl_pips × pip_value)
4. Arrotonda e limita ai vincoli del simbolo

---

## ⚡ Cosa succede internamente

```
MT5Sugar.calculate_position_size()
    ↓ chiama
MT5Sugar.get_balance()
    ↓ chiama
MT5Sugar.get_symbol_info(symbol)
    ↓ calcola:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ arrotonda a volume_step
    ↓ limita a volume_min/volume_max
    ↓ restituisce il volume adattato
```

**Catena di chiamate:**

1. Sugar chiama get_balance() per ottenere il saldo corrente
2. Sugar chiama get_symbol_info() per i parametri del simbolo
3. Sugar calcola risk_amount da balance e risk_percent
4. Sugar calcola pip_value usando point e contract_size
5. Sugar calcola il volume grezzo con la formula
6. Sugar arrotonda il volume a volume_step
7. Sugar limita a volume_min e volume_max
8. Restituisce il volume finale

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Usa: get_balance (riga 386), get_symbol_info (riga 1615)

---

## Quando usarlo

**Usa `calculate_position_size()` quando:**

- Implementi una gestione del rischio a percentuale fissa
- Crei sistemi di trading automatico
- Calcoli dimensioni di posizione sicure
- Dimensionamento delle posizioni basato sul rischio
- Segui regole di money management

**Non usarlo quando:**

- Usi dimensioni di lot fisse
- Dimensionamento manuale delle posizioni
- Non usi lo stop loss
- Ti servono calcoli di rischio più complessi
- La dimensione della posizione è predeterminata

---

## 🔗 Esempi

### Esempio 1: rischio base del 2% per operazione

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
    risk_percent = 2.0  # Rischia il 2% per operazione
    sl_pips = 50  # stop loss di 50 pip

    # Calcola la dimensione della posizione
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Ottieni le info del conto
    balance = await sugar.get_balance()

    print(f"Saldo account: ${balance:.2f}")
    print(f"Rischio per operazione: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Dimensione della posizione: {volume} lots")

    # Crea l'ordine con la dimensione calcolata
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Ordine creato: {ticket}")

# Output:
# Account balance: $10000.00
# Rischio per operazione: 2.0% = $200.00
# Stop loss: 50 pips
# Dimensione della posizione: 0.4 lots
# Ordine creato: 123456789
```

### Esempio 2: diversi livelli di rischio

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

    # Prova diversi livelli di rischio
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Dimensioni della posizione per {symbol} con SL di {sl_pips} pip:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  rischio {risk_pct}%: {volume} lots")

# Output:
# Dimensioni della posizione per EURUSD con SL di 30 pip:
#   rischio 0.5%: 0.17 lots
#   rischio 1.0%: 0.33 lots
#   rischio 2.0%: 0.67 lots
#   rischio 5.0%: 1.67 lots
```

### Esempio 3: Stop Loss stretto vs ampio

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

    # Diverse dimensioni di stop loss
    stop_losses = [20, 50, 100, 200]

    print(f"Dimensioni della posizione con rischio {risk_percent}%:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  SL di {sl_pips} pip: {volume} lots")

# Output:
# Dimensioni della posizione con rischio 2.0%:
#   SL di 20 pip: 1.0 lots
#   SL di 50 pip: 0.4 lots
#   SL di 100 pip: 0.2 lots
#   SL di 200 pip: 0.1 lots
```

---

## Insidie comuni

**Insidia 1: usare i points invece dei pips**
```python
# ERRORE: sl_pips si aspetta pips, non points
sl_points = 200  # 200 points = 20 pips per EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Calcola per 200 pips invece di 20 pips, il volume sarà 10 volte troppo piccolo
```

**Soluzione:** converti i points in pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Insidia 2: non controllare il volume minimo**
```python
# Uno SL molto stretto o un rischio basso potrebbero dare volume < minimo
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Restituisce volume_min (0.01) anche se il calcolo dà 0.001
```

**Soluzione:** controlla cosa ottieni
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Attenzione: uso il volume minimo {volume}")
    print("Valuta di aumentare il rischio% o allargare lo stop loss")
```

**Insidia 3: il saldo cambia durante il trading**
```python
# Volume calcolato in base al saldo iniziale
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Dopo diverse operazioni, il saldo è cambiato
# Ma usando il vecchio calcolo del volume
await sugar.buy_market("EURUSD", volume=volume)  # Potrebbe rischiare più/meno del 2%
```

**Soluzione:** ricalcola prima di ogni operazione
```python
# Calcola sempre di nuovo prima di ogni operazione
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Usalo subito
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Consigli utili

**Consiglio 1: dimensionatore di posizione sicuro con validazione**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Calcola la dimensione della posizione con validazione."""
    # Calcola
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Ottieni i vincoli
    info = await sugar.get_symbol_info(symbol)

    # Controlla se è al minimo
    if volume == info.volume_min:
        print(f"ATTENZIONE: al volume minimo {volume}")
        print(f"Il rischio effettivo potrebbe essere maggiore di {risk_pct}%")

    # Controlla se è al massimo
    if volume == info.volume_max:
        print(f"ATTENZIONE: al volume massimo {volume}")
        print(f"Il rischio supera {risk_pct}% - riduci il rischio o allarga lo SL")

    return volume

# Utilizzo
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Consiglio 2: calcola il rischio effettivo in dollari**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Calcola e mostra il rischio in dollari."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Ottieni le info del simbolo
    info = await sugar.get_symbol_info(symbol)

    # Calcola il valore del pip
    pip_value = info.point * 10 * info.contract_size

    # Calcola il rischio in dollari
    dollar_risk = sl_pips * pip_value * volume

    print(f"Saldo: ${balance:.2f}")
    print(f"Rischio: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volume: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Rischio effettivo: ${dollar_risk:.2f}")

# Utilizzo
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Consiglio 3: allocazione del rischio su più posizioni**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Alloca il rischio totale su più posizioni."""
    # Dividi il rischio in parti uguali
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

# Utilizzo
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Ogni posizione rischia il 2% (6% / 3 posizioni)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 Vedi anche

- [calculate_required_margin](calculate_required_margin.md) - Calcola il margine per una posizione
- [can_open_position](can_open_position.md) - Controlla se una posizione può essere aperta
- [get_balance](../2.%20Account_Properties/get_balance.md) - Ottiene il saldo del conto
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Ottiene i parametri del simbolo
