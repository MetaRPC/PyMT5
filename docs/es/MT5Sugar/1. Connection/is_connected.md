# Comprobar el estado de conexión (`is_connected`)

> **Método Sugar:** comprueba si el canal gRPC está en un estado en el que se pueden iniciar llamadas.

**Información de la API:**

* **Método:** `sugar.is_connected()`
* **Devuelve:** `True` si el canal está en estado READY o IDLE; `False` en caso contrario. Esto no confirma por sí solo que el servidor responda.
* **Capa:** alta (`MT5Sugar`).
* **Tipo:** método síncrono (no requiere `async` ni `await`).

---

## Firma del método

```python
def is_connected(self) -> bool
```


---

## 🔽 Parámetros de entrada

Ninguno.

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `bool` | `True` si el canal gRPC está en estado READY o IDLE; `False` en caso contrario. |

---

## 🏛️ Conceptos básicos

**Qué hace:**

- Comprueba el estado del canal gRPC, no la disponibilidad del servidor.
- Devuelve `True` para los estados READY o IDLE.
- Devuelve `False` si el canal no está disponible o se encuentra en estado de error.
- No intenta conectarse; es una comprobación no bloqueante.

**Comportamiento:**

- Es síncrono; no requiere `await`.
- Se puede llamar en cualquier momento y captura las excepciones.
- No modifica el estado de conexión.
- Devuelve `False` si se produce una excepción.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.is_connected()
    ↓ accede a
MT5Service.get_account()
    ↓ comprueba el estado del canal
 grpc.Channel.get_state(try_to_connect=False)
    ↓ devuelve
ChannelConnectivity enum (READY/IDLE/...)
```


**Secuencia de llamadas:**

1. Sugar accede al objeto `MT5Account` subyacente del servicio.
2. Comprueba si la cuenta tiene el atributo `channel`.
3. Llama a `channel.get_state()` con `try_to_connect=False`.
4. Compara el estado con READY o IDLE.
5. Devuelve `True` si está conectado y `False` en caso contrario.
6. Captura todas las excepciones y devuelve `False`.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Cuándo utilizarlo

**Utiliza `is_connected()` para:**

- comprobar la conexión antes de realizar operaciones;
- supervisar el estado de la conexión;
- validar el estado antes de operaciones críticas;
- implementar lógica de reintento de conexión.

**No lo utilices si:**

- quieres hacer ping al servidor (utiliza `ping()`);
- necesitas comprobar que el servidor responde realmente;
- quieres establecer una conexión (utiliza `quick_connect()`).

---

## 🔗 Ejemplos

### Ejemplo 1: Comprobación básica de conexión

```python
import asyncio
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Establecer conexión antes de comprobar el canal
    await sugar.quick_connect("FxPro-MT5 Demo")

    # No hace falta await: is_connected() es síncrono
    if sugar.is_connected():
        print("El canal está listo para realizar llamadas")
    else:
        print("El canal no está listo")

asyncio.run(main())
```


### Ejemplo 2: Operaciones condicionales

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Conectarse primero
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Comprobar antes de realizar la operación
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
    else:
        print("No se puede obtener el balance: no hay conexión")
```


### Ejemplo 3: Supervisar la conexión en un bucle

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Comprobar la conexión cada 10 segundos
    while True:
        if sugar.is_connected():
            print("Conexión correcta")
        else:
            print("Se perdió la conexión; intentando reconectar...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```


---

## Errores frecuentes

**Error 1: Confundirlo con ping**
```python
# is_connected() solo comprueba el estado del canal, no la disponibilidad del servidor
if sugar.is_connected():
    # El canal está abierto, pero es posible que el servidor no responda
    pass
```


**Solución:** utiliza `ping()` para comprobar que el servidor responde.
```python
# Comprobar el estado del canal
channel_ok = sugar.is_connected()

# Comprobar si responde el servidor
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Conexión activa y servidor disponible")
```


**Error 2: Utilizar await (el método es síncrono)**
```python
# ERROR: is_connected() no es asíncrono
connected = await sugar.is_connected()  # SyntaxError
```


**Solución:** llama al método sin `await`.
```python
# Correcto: llamada síncrona
connected = sugar.is_connected()
```


**Error 3: Suponer que False significa un fallo permanente**
```python
if not sugar.is_connected():
    print("La conexión se perdió definitivamente")
    # No necesariamente: quizá todavía se está inicializando
```


**Solución:** combínalo con una lógica de reintento.
```python
if not sugar.is_connected():
    print("Sin conexión; intentando conectar")
    await sugar.quick_connect("FxPro-MT5 Demo")
```


---

## Consejos

**Consejo 1: Comprobación rápida antes de empezar**
```python
# Comprobar antes de operaciones críticas
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Continuar con las operaciones
balance = await sugar.get_balance()
```


**Consejo 2: Utilizar una aserción para depurar**
```python
# Asegurarse de que hay conexión durante las pruebas
assert sugar.is_connected(), "Debe haber conexión antes de la prueba"

# Ejecutar las operaciones de prueba
await sugar.buy_market(volume=0.01)
```


**Consejo 3: Registrar los cambios en el estado de conexión**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Se restableció la conexión")
        else:
            print("Se perdió la conexión")

        previous_state = current_state

    await asyncio.sleep(5)
```


---

## 📚 Véase también

- [ping](ping.md): comprobar si responde el servidor.
- [quick_connect](quick_connect.md): conectarse al clúster MT5.

