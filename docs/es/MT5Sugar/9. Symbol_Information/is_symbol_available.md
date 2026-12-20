# Comprobar si un símbolo está disponible (`is_symbol_available`)

> **Método de Sugar:** comprueba si el símbolo de trading existe y está disponible.

**Información de la API:**

* **Método:** `sugar.is_symbol_available(symbol)`
* **Devuelve:** un booleano que indica si el símbolo existe
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def is_symbol_available(self, symbol: str) -> bool
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `symbol` | `str` | Sí | - | Símbolo de trading que se comprobará, por ejemplo, "EURUSD" |

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `bool` | `True` si el símbolo existe y está disponible; `False` en caso contrario |

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Comprueba si el símbolo existe en el bróker.
- Verifica si el símbolo está disponible actualmente.
- Permite validar rápidamente el símbolo antes de operar.
- Devuelve un valor booleano (`True` o `False`).

**Comportamiento:**

- Devuelve `False` si el símbolo no existe.
- Devuelve `False` si el símbolo está deshabilitado.
- El nombre del símbolo distingue entre mayúsculas y minúsculas.
- Realiza una consulta individual rápida, no una consulta por lotes.
- No comprueba si se puede operar con el símbolo; solo comprueba si existe.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.is_symbol_available()
    ↓ llama a
MT5Service.symbol_exist(symbol)
    ↓ llama a
MT5Account.symbol_exist()
    ↓ solicitud gRPC con protobuf
MarketInfoService.SymbolExist()
    ↓ terminal MT5
    ↓ devuelve (exists: bool, _)
```


**Secuencia de llamadas:**

1. Sugar llama a `Service.symbol_exist()` con el nombre del símbolo.
2. Service reenvía la solicitud a `Account.symbol_exist()`.
3. Account envía una solicitud gRPC al terminal.
4. El terminal comprueba si existe el símbolo.
5. Devuelve una tupla `(exists: bool, unknown)`.
6. Sugar extrae y devuelve el valor booleano `exists`.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Cuándo usarlo

**Usa `is_symbol_available()` cuando:**

- Quieras validar los datos que introduce el usuario antes de operar.
- Necesites comprobar si existe un símbolo antes de consultar sus datos.
- Quieras prevenir errores en los bucles de trading.
- Necesites validar los símbolos de la configuración.
- Quieras crear una aplicación de trading más segura.

**No lo uses cuando:**

- Ya sepas que el símbolo existe y no necesites comprobarlo de nuevo.
- Necesites todos los datos del símbolo; usa `get_symbol_info()`.
- Quieras enumerar todos los símbolos; usa `get_all_symbols()`.
- El símbolo esté escrito en el código y sepas que es válido.

---

## 🔗 Ejemplos

### Ejemplo 1: validar el símbolo antes de operar

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Comprueba si existe el símbolo
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} está disponible")

        # Ya se puede intentar operar
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Orden enviada: {ticket}")
    else:
        print(f"{symbol} no está disponible en este bróker")

# Salida:
# EURUSD está disponible
# Orden enviada: 123456789
```


### Ejemplo 2: validar lo que introduce el usuario

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # El usuario introduce el símbolo
    user_symbol = input("Introduce el símbolo: ").upper()

    # Comprueba si es válido
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Error: '{user_symbol}' no está disponible")
        print("Comprueba el nombre del símbolo e inténtalo de nuevo")
        return

    # Continúa con el símbolo válido
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Interacción de ejemplo:
# Enter symbol: FAKEUSD
# Error: 'FAKEUSD' is not available
# Comprueba el nombre del símbolo y vuelve a intentarlo
```


### Ejemplo 3: validar una lista de símbolos

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lista de seguimiento del usuario
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Valida todos los símbolos
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Símbolos disponibles ({len(valid_symbols)}): {valid_symbols}")
    print(f"Símbolos no disponibles ({len(invalid_symbols)}): {invalid_symbols}")

# Salida:
# Valid symbols (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Invalid symbols (1): ['FAKEUSD']
```


---

## Errores frecuentes

**Error 1: no tener en cuenta las mayúsculas y minúsculas**
```python
# ERROR: el uso de mayúsculas y minúsculas importa
exists = await sugar.is_symbol_available("eurusd")
# Devuelve False si el bróker usa el nombre "EURUSD"
```


**Solución:** usa siempre el nombre en mayúsculas
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```


**Error 2: suponer que «disponible» significa que se puede operar**
```python
# El símbolo existe, pero quizá no se pueda operar en este momento
if await sugar.is_symbol_available("EURUSD"):
    # Puede que el mercado esté cerrado
    # Puede que el trading esté deshabilitado
    # Puede que el margen sea insuficiente
    await sugar.buy_market("EURUSD", volume=0.1)  # La operación aún puede fallar
```


**Solución:** gestiona por separado los errores de trading
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Error al operar: {e}")
```


**Error 3: comprobar el símbolo antes de cada operación**
```python
# Comprobaciones redundantes
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Ya valida el símbolo

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # También valida el símbolo
```


**Solución:** compruébalo una vez y continúa
```python
# Una sola validación
if await sugar.is_symbol_available("EURUSD"):
    # Las llamadas siguientes pueden continuar
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```


---

## Consejos avanzados

**Consejo 1: probar con un símbolo alternativo**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Prueba el símbolo principal y usa el alternativo si no está disponible."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} no está disponible; se usará {fallback}")
        return fallback
    else:
        raise ValueError(f"Ni {primary} ni {fallback} están disponibles")

# Uso
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```


**Consejo 2: crear una función auxiliar para validar varios símbolos**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Comprueba de forma eficiente si existen varios símbolos."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Uso
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Disponibles: {valid}")
print(f"No disponibles: {invalid}")
```


**Consejo 3: crear una función segura para obtener los datos del símbolo**
```python
async def get_symbol_info_safe(symbol: str):
    """Obtiene los datos del símbolo después de comprobar si existe."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"El símbolo '{symbol}' no está disponible")

    return await sugar.get_symbol_info(symbol)

# Uso
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Información obtenida: {info.name}")
except ValueError as e:
    print(f"Error: {e}")
```


---

## 📚 Véase también

- [get_symbol_info](get_symbol_info.md) - Obtener toda la información del símbolo
- [get_all_symbols](get_all_symbols.md) - Enumerar todos los símbolos disponibles
- [get_symbol_digits](get_symbol_digits.md) - Consultar el número de decimales
