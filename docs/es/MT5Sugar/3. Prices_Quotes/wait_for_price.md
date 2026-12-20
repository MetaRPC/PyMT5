# Consultar un precio con tiempo límite (`wait_for_price`)

> **Método Sugar:** solicita información de precio con un tiempo de espera configurable.

**Información de la API:**

* **Método:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Devuelve:** un dataclass `PriceInfo` si la solicitud responde dentro del tiempo límite.
* **Capa:** alta (`MT5Sugar`).

---

## Firma del método

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Nombre del símbolo; si se omite, se utiliza el valor predeterminado. |
| `timeout` | `float` | No | `5.0` | Tiempo máximo de espera, en segundos. |

---

## Valor devuelto

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `symbol` | `str` | Nombre del símbolo. |
| `bid` | `float` | Precio BID actual (precio de venta). |
| `ask` | `float` | Precio ASK actual (precio de compra). |
| `spread` | `float` | Spread actual (`ask - bid`). |
| `time` | `datetime` | Marca de tiempo del precio. |

---

## 🏛️ Conceptos básicos

**Qué hace:**

- Llama a `get_price_info()` dentro de un límite de tiempo `asyncio.timeout`.
- Devuelve un `PriceInfo` si la llamada responde a tiempo.
- Lanza `TimeoutError` si la llamada tarda más que el límite.

**Comportamiento:**

- Lanza `ValueError` si no se indica un símbolo ni hay uno predeterminado.
- El tiempo límite predeterminado es de 5 segundos.
- Es una consulta puntual; **no espera a que llegue un tick nuevo ni inicia un flujo de actualizaciones**.
- Un timeout indica que la llamada no respondió a tiempo; no demuestra por sí solo que el mercado esté cerrado.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.wait_for_price()
    ↓ aplica un tiempo límite
MT5Sugar.get_price_info()
    ↓ llama a
MT5Service.get_symbol_tick()
    ↓ llama a
MT5Account.symbol_info_tick()
    ↓ protobuf por gRPC
MarketInfoService.SymbolInfoTick()
    ↓ terminal MT5
```


**Secuencia de llamadas:**

1. Sugar ejecuta `get_price_info()` dentro de un contexto `asyncio.timeout`.
2. Si la consulta responde dentro del tiempo límite, devuelve `PriceInfo`.
3. Si se agota el tiempo, lanza `TimeoutError` con un mensaje descriptivo.
4. El tiempo límite evita que la llamada espere indefinidamente.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Llamada interna a `get_price_info()`: `src/pymt5/mt5_sugar.py:530`

---

## Cuándo utilizarlo

**Utiliza `wait_for_price()` para:**

- limitar el tiempo de espera de una consulta al precio;
- comprobar que se puede obtener información de precio del símbolo;
- controlar el tiempo de espera en la lógica de inicio de la aplicación.

**Utiliza otro enfoque si:**

- solo quieres consultar una instantánea y no necesitas un timeout: `get_price_info()`;
- necesitas actualizaciones continuas: este método no es un flujo de ticks.

---

## 🔗 Ejemplos

### Ejemplo 1: Conectarse y consultar un precio con límite de tiempo

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Esperar como máximo 10 segundos a que responda la consulta
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Consulta de precio correcta. BID: {price.bid}")

    except TimeoutError as e:
        print(f"La consulta de precio superó el tiempo límite: {e}")
    finally:
        await sugar.disconnect()
```


### Ejemplo 2: Consultar varios símbolos

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: consulta correcta (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: no se recibió respuesta a tiempo")

    await sugar.disconnect()
```


### Ejemplo 3: Reintentar con espera progresiva

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Consulta correcta en el intento {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Falló el intento {attempt + 1}; se volverá a intentar...")
            timeout *= 2  # Aumentar progresivamente el tiempo límite

            if attempt == max_attempts - 1:
                print("Fallaron todos los intentos")

    await sugar.disconnect()
```


---

## Errores frecuentes

**Error 1: Tiempo límite demasiado corto**
```python
# ERROR: el tiempo límite puede ser demasiado corto en una conexión lenta
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # La llamada puede tardar más de 0,1 segundos
    pass
```


**Solución:** utiliza un tiempo razonable (por ejemplo, 5-10 segundos).
```python
price = await sugar.wait_for_price(timeout=10.0)
```


**Error 2: Interpretar el timeout como prueba de que el mercado está cerrado**
```python
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # El timeout por sí solo no demuestra que el mercado esté cerrado
    pass
```


**Solución:** gestiona el timeout como un fallo de respuesta y comprueba por separado el horario del mercado si es necesario.
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("No se recibió respuesta de precio dentro del tiempo límite")
```


**Error 3: No gestionar TimeoutError**
```python
# INCORRECTO: una excepción no gestionada puede detener el programa
price = await sugar.wait_for_price(timeout=3.0)
```


**Solución:** envuelve la llamada en `try/except`.
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    logger.error(f"Se agotó el tiempo de espera del precio: {e}")
```


---

## Consejos

**Consejo 1: Comprobar que la consulta funciona después de conectarse**
```python
await sugar.quick_connect("YourBroker-Demo")

try:
    await sugar.wait_for_price(timeout=10.0)
    print("La consulta de precio respondió")
except TimeoutError:
    print("La conexión se estableció, pero la consulta de precio no respondió a tiempo")
```


**Consejo 2: Interpretar correctamente el resultado**
```python
try:
    await sugar.wait_for_price(timeout=2.0)
    request_responded = True
except TimeoutError:
    request_responded = False

print(f"¿Respondió la consulta?: {request_responded}")
```


**Consejo 3: Combinarlo con la selección del símbolo**
```python
# Seleccionar el símbolo antes de consultar su precio
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"La consulta de {symbol} respondió; BID: {price.bid}")
except TimeoutError:
    print(f"No se recibió respuesta de precio para {symbol} a tiempo")
```


---

## 📚 Véase también

- [get_price_info](get_price_info.md): obtener una instantánea de precio sin tiempo límite.
- [get_bid](get_bid.md): obtener solo el precio BID.
- [get_ask](get_ask.md): obtener solo el precio ASK.
- [get_spread](get_spread.md): obtener solo el spread.
