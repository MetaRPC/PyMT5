# Hacer ping al servidor MT5 (`ping`)

> **Método Sugar:** comprueba si el servidor responde mediante una solicitud ligera.

**Información de la API:**

* **Método:** `sugar.ping(timeout: float = 5.0)`
* **Devuelve:** `True` si responde el servidor; `False` en caso contrario.
* **Capa:** alta (`MT5Sugar`).

---

## Firma del método

```python
async def ping(self, timeout: float = 5.0) -> bool
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `timeout` | `float` | No | `5.0` | Tiempo máximo, en segundos, para intentar hacer ping. |

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `bool` | `True` si el servidor responde dentro del tiempo límite; `False` en caso contrario. |

---

## 🏛️ Conceptos básicos

**Qué hace:**

- Envía una solicitud ligera al servidor MT5.
- Espera una respuesta durante el intervalo indicado.
- Comprueba que el servidor responda realmente, no solo el estado del canal.
- Devuelve `False` si se agota el tiempo o se produce un error.

**Comportamiento:**

- Utiliza `get_symbols_total()` como solicitud de ping.
- El tiempo de espera predeterminado es de 5 segundos.
- Captura `TimeoutError` y otras excepciones.
- No modifica ningún estado.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.ping()
    ↓ ejecuta dentro de asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ llama a
MT5Account.symbols_total()
    ↓ solicitud protobuf por gRPC
MarketInfoService.SymbolsTotal()
    ↓ terminal MT5
```


**Secuencia de llamadas:**

1. Sugar envuelve la solicitud en un contexto `asyncio.timeout`.
2. Llama a `Service.get_symbols_total()` con `selected_only=True`.
3. El servicio reenvía la llamada a `Account.symbols_total()`.
4. La cuenta envía una solicitud gRPC al terminal.
5. Si llega una respuesta dentro del tiempo límite, devuelve `True`.
6. Si se agota el tiempo o se produce una excepción, devuelve `False`.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Cuándo utilizarlo

**Utiliza `ping()` para:**

- comprobar si el servidor responde realmente;
- validar la conexión después de un tiempo de espera;
- realizar comprobaciones de estado en sistemas de supervisión;
- comprobar la conexión antes de operaciones críticas.

**No lo utilices si:**

- solo necesitas conocer el estado del canal (utiliza `is_connected()`);
- vas a realizar una operación normal, que no requiere un ping previo;
- necesitas hacer comprobaciones muy frecuentes, porque añaden carga.

---

## 🔗 Ejemplos

### Ejemplo 1: Ping básico al servidor

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hacer ping al servidor
    responsive = await sugar.ping()

    if responsive:
        print("El servidor responde")
    else:
        print("El servidor no responde")

# Salida:
# El servidor responde
```


### Ejemplo 2: Ping con un tiempo de espera personalizado

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping rápido con un tiempo límite de 2 segundos
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("El servidor respondió en menos de 2 segundos")
    else:
        print("El servidor tarda demasiado o no responde")
```


### Ejemplo 3: Supervisar el estado de la conexión

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # Comprobar tanto el canal como el servidor
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Estado: correcto")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Estado: ERROR ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Reconectando...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```


---

## Errores frecuentes

**Error 1: Hacer ping antes de cada operación**
```python
# MAL: hacer ping antes de cada operación
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # ¡Demasiada carga!
```


**Solución:** haz ping periódicamente, no antes de cada operación.
```python
# Hacer ping una vez al inicio
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Después, realizar las operaciones sin hacer ping cada vez
for _ in range(100):
    balance = await sugar.get_balance()
```


**Error 2: Usar un tiempo de espera demasiado corto**
```python
# ERROR: un tiempo límite de 0,1 segundos es demasiado corto
responsive = await sugar.ping(timeout=0.1)
# Puede fallar aunque la conexión funcione bien
```


**Solución:** usa un intervalo razonable (2-5 segundos).
```python
# Dar tiempo suficiente al viaje de ida y vuelta por la red
responsive = await sugar.ping(timeout=3.0)
```


**Error 3: No gestionar el resultado False**
```python
# No se hace nada si falla el ping
if not await sugar.ping():
    pass  # ¿Y ahora qué?
```


**Solución:** implementar lógica de recuperación.
```python
if not await sugar.ping():
    print("Falló el ping; intentando reconectar")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Falló la reconexión: {e}")
```


---

## Consejos

**Consejo 1: Combinarlo con is_connected para una comprobación completa**

```python
# Comprobación completa de la conexión
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Comprobación rápida del canal
    server_ok = await sugar.ping()     # Comprobación real del servidor

    return channel_ok and server_ok

# Utilizar antes de operaciones críticas
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```


**Consejo 2: Utilizar tiempos de espera progresivos**
```python
# Probar primero un ping rápido y luego uno más largo
async def smart_ping(sugar):
    # Primer intento rápido (1 segundo)
    if await sugar.ping(timeout=1.0):
        return True

    # Segundo intento, más largo (5 segundos)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```


**Consejo 3: Registrar la latencia del ping**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f} ms")
    else:
        print("Ping: tiempo de espera agotado")

    return responsive
```


---

## 📚 Véase también

- [is_connected](is_connected.md): comprobar el estado del canal.
- [quick_connect](quick_connect.md): conectarse al clúster MT5.
