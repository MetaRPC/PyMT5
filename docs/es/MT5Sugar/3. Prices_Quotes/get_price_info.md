# Obtener toda la información de precios (`get_price_info`)

> **Método Sugar:** devuelve los datos completos de precio (BID, ASK, spread y marca de tiempo) en una sola llamada.

**Información de la API:**

* **Método:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Devuelve:** dataclass `PriceInfo` con bid, ask, spread, hora y símbolo.
* **Capa:** alta (`MT5Sugar`).

---

## Firma del método

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Nombre del símbolo. Si se omite, se utiliza el símbolo predeterminado. |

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

- Obtiene los datos completos del tick del terminal MT5.
- Calcula el spread.
- Devuelve un dataclass `PriceInfo` estructurado.
- Utiliza el símbolo predeterminado si no se especifica uno.

**Comportamiento:**

- Lanza `ValueError` si no se especifica un símbolo ni se ha configurado uno predeterminado.
- Devuelve una instantánea de los datos de mercado.
- Calcula el spread como `ask - bid`; no utiliza el campo de spread del terminal.

---

## ⚡ Funcionamiento interno

```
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

1. Sugar valida el símbolo; utiliza el predeterminado o lanza un error.
2. Service obtiene el tick a través de la capa Account.
3. Account envía una solicitud gRPC al terminal.
4. Sugar crea un dataclass `PriceInfo` y calcula el spread.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Cuándo utilizarlo

**Utiliza `get_price_info()` para:**

- obtener una instantánea completa de precios con su marca de tiempo;
- crear sistemas de supervisión de precios;
- registrar datos con la hora correspondiente;
- recibir datos estructurados en vez de hacer llamadas separadas.

**Utiliza otro método si:**

- solo necesitas BID o ASK: `get_bid()` o `get_ask()`;
- solo necesitas el spread: `get_spread()`;
- necesitas esperar a obtener un precio: consulta `wait_for_price()`; este método devuelve una respuesta puntual, no un flujo continuo de ticks.

---

## 🔗 Ejemplos

### Ejemplo 1: Consultar la información de precios

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Obtener todos los datos de precio
    price = await sugar.get_price_info()

    print(f"Símbolo: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Hora: {price.time}")

    await sugar.disconnect()

# Salida:
# Símbolo: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Hora: 2026-02-03 14:23:15
```


### Ejemplo 2: Obtener el precio de un símbolo concreto

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Consultar precios de varios símbolos
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"Spread de EURUSD: {eurusd.spread:.5f}")
    print(f"Spread de GBPUSD: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```


### Ejemplo 3: Registrar precios periódicamente

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Registrar precios cada 5 segundos
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```


---

## Errores frecuentes

**Error 1: No se configuró un símbolo predeterminado**
```python
# ERROR: no se indicó ningún símbolo
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Lanza ValueError
```


**Solución:** indica siempre el símbolo o configura uno predeterminado.
```python
# Opción 1: configurar el símbolo predeterminado
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Opción 2: indicar el símbolo explícitamente
price = await sugar.get_price_info("EURUSD")
```


**Error 2: Utilizar datos de precio desactualizados**
```python
# El precio es una instantánea, no se actualiza automáticamente
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Sigue siendo el precio obtenido hace 60 segundos
```


**Solución:** solicita una instantánea nueva antes de utilizar el precio.
```python
price = await sugar.get_price_info()
print(price.bid)  # Precio obtenido en esta llamada
```


---

## Consejos

**Consejo 1: Datos estructurados y fáciles de consultar**

```python
price = await sugar.get_price_info()

# Acceso sencillo a los campos
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```


**Consejo 2: Validar el precio**

```python
price = await sugar.get_price_info()

# Comprobar si el spread es demasiado amplio
if price.spread > 0.0005:  # 5 pips para EURUSD con esta convención
    print(f"Advertencia: spread amplio ({price.spread})")
```


**Consejo 3: Combinarlo con la información del símbolo**

```python
# Obtener el precio y consultar los datos del símbolo
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Utilizar la cantidad de decimales del símbolo para dar formato
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```


---

## 📚 Véase también

- [get_bid](get_bid.md): obtener solo el precio BID.
- [get_ask](get_ask.md): obtener solo el precio ASK.
- [get_spread](get_spread.md): obtener solo el spread.
- [wait_for_price](wait_for_price.md): esperar una respuesta de precio con tiempo límite.
