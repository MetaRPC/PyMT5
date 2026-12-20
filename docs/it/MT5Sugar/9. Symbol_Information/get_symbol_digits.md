# Ottenere i decimali del simbolo (`get_symbol_digits`)

> **Metodo Sugar:** restituisce il numero di cifre decimali nel prezzo del simbolo.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_symbol_digits(symbol)`
* **Restituisce:** numero di cifre dopo la virgola decimale (intero)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sì | - | Simbolo di trading (es. "EURUSD") |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `int` | Numero di cifre decimali (es. 5 per EURUSD, 3 per USDJPY, 2 per XAUUSD) |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Ottiene la precisione decimale dei prezzi del simbolo
- Essenziale per la formattazione dei prezzi
- Usato nei calcoli dei prezzi
- Valore specifico del broker

**Comportamento principale:**

- Le major forex di solito hanno 5 cifre (EURUSD: 1.08432)
- Le coppie JPY di solito hanno 3 cifre (USDJPY: 149.385)
- I metalli di solito hanno 2 cifre (XAUUSD: 2043.50)
- Necessario per una corretta visualizzazione dei prezzi
- Usato nei calcoli di arrotondamento

---

## ⚡ Cosa succede internamente

```
MT5Sugar.get_symbol_digits()
    ↓ chiama
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ chiama
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ terminale MT5
    ↓ restituisce il valore digits
```

**Catena di chiamate:**

1. Sugar chiama Service.get_symbol_integer() con la proprietà SYMBOL_DIGITS
2. Service inoltra a Account.symbol_info_integer()
3. Account invia la richiesta gRPC con l'enum della proprietà
4. Il terminale recupera il valore digits per il simbolo
5. Restituisce un intero (numero di cifre decimali)

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Quando usarlo

**Usa `get_symbol_digits()` quando:**

- Formatti i prezzi per la visualizzazione
- Arrotondi i prezzi a una precisione valida
- Calcoli le differenze di prezzo
- Registri i valori di prezzo
- Crei la validazione dell'input dei prezzi

**Non usarlo quando:**

- Hai già SymbolInfo (usa info.digits)
- Simboli fissi con cifre note
- Non ti serve una formattazione precisa
- Lavori con i volumi (non con i prezzi)

---

## 🔗 Esempi

### Esempio 1: formattare i prezzi correttamente

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # Ottieni le cifre
        digits = await sugar.get_symbol_digits(symbol)

        # Ottieni il prezzo corrente
        bid = await sugar.get_bid(symbol)

        # Formatta con la precisione corretta
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} cifre)")

# Output:
# EURUSD: 1.08432 (5 cifre)
# USDJPY: 149.385 (3 cifre)
# XAUUSD: 2043.50 (2 cifre)
```

### Esempio 2: arrotondare il prezzo a una precisione valida

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # L'utente calcola un prezzo personalizzato
    calculated_price = 1.084567890123  # Troppi decimali

    # Ottieni la precisione valida
    digits = await sugar.get_symbol_digits(symbol)

    # Arrotonda a una precisione valida
    valid_price = round(calculated_price, digits)

    print(f"Calcolato: {calculated_price}")
    print(f"Arrotondato ({digits} cifre): {valid_price:.{digits}f}")

    # Ora è sicuro usarlo nell'ordine
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Output:
# Calcolato: 1.084567890123
# Arrotondato (5 cifre): 1.08457
```

### Esempio 3: calcolare il valore del pip

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Ottieni due prezzi
    price1 = 1.08432
    price2 = 1.08567

    # Ottieni le cifre per determinare la dimensione del pip
    digits = await sugar.get_symbol_digits(symbol)

    # Calcola la differenza
    diff = abs(price2 - price1)

    # Converti in pips in base alle cifre
    if digits == 5 or digits == 3:
        # Prezzi a 5 cifre: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # Prezzi a 4 cifre: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} cifre):")
    print(f"Prezzo 1: {price1:.{digits}f}")
    print(f"Prezzo 2: {price2:.{digits}f}")
    print(f"Differenza: {pips:.1f} pips")

# Output:
# EURUSD (5 cifre):
# Prezzo 1: 1.08432
# Prezzo 2: 1.08567
# Differenza: 13.5 pips
```

---

## Insidie comuni

**Insidia 1: scrivere le cifre in modo fisso**
```python
# ERRORE: le cifre possono variare da broker a broker
price = 1.08432
formatted = f"{price:.5f}"  # Presuppone 5 cifre

# Funziona per alcuni broker, fallisce per altri
```

**Soluzione:** recupera sempre dinamicamente
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Insidia 2: confondere digits con point**
```python
# ERRORE: digits != valore point
digits = await sugar.get_symbol_digits("EURUSD")  # Restituisce 5

# NON è lo stesso di point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Soluzione:** usa SymbolInfo per point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Insidia 3: usare il separatore decimale sbagliato**
```python
# Il locale di sistema potrebbe usare la virgola
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Potrebbe stampare "1,08432" in alcuni locale

# MT5 si aspetta il punto, non la virgola
```

**Soluzione:** forza il separatore punto
```python
# Usa sempre il punto per MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# Oppure usa una formattazione esplicita
formatted = "{:.{}f}".format(price, digits)
```

---

## Consigli utili

**Consiglio 1: funzione per formattare i prezzi**
```python
async def format_price(sugar, symbol, price):
    """Formatta il prezzo con la precisione corretta per il simbolo."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Utilizzo
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Consiglio 2: validatore di prezzo**
```python
async def validate_price_precision(sugar, symbol, price):
    """Controlla se il prezzo ha una precisione valida."""
    digits = await sugar.get_symbol_digits(symbol)

    # Arrotonda a una precisione valida
    rounded = round(price, digits)

    # Controlla se è cambiato
    if rounded != price:
        print(f"Attenzione: prezzo {price} arrotondato a {rounded:.{digits}f}")
        return rounded

    return price

# Utilizzo
price = 1.084567890  # Troppi decimali
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Consiglio 3: tabella prezzi multi-simbolo**
```python
async def price_table(sugar, symbols):
    """Mostra i prezzi formattati per più simboli."""
    print(f"{'Simbolo':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# Utilizzo
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Output:
# Simbolo    BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Vedi anche

- [get_symbol_info](get_symbol_info.md) - Ottiene le informazioni complete del simbolo (incluse le cifre)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - Ottiene il prezzo BID corrente
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - Ottiene il prezzo ASK corrente
