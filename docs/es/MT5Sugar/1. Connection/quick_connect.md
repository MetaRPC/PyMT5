# Conectarse rápidamente al clúster MT5 (`quick_connect`)

> **Método Sugar:** la forma más sencilla de conectarse al servidor MT5 por nombre de clúster.

**Información de la API:**

* **Método:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Devuelve:** nada; lanza una excepción si falla.
* **Capa:** alta (`MT5Sugar`).

---

## Firma del método

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `cluster_name` | `str` | Sí | — | Identificador del clúster MT5 (por ejemplo, `"FxPro-MT5 Demo"`). |
| `timeout_seconds` | `int` | No | `30` | Segundos que se espera a que el terminal esté listo. |
| `**kwargs` | — | No | — | Reservado para opciones de conexión compatibles con futuras versiones. |

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `None` | No devuelve ningún valor si tiene éxito; lanza una excepción si falla. |

**Excepciones:**

- `RuntimeError` si no se puede acceder a las credenciales de `MT5Account`.
- `Exception` si falla la conexión con el clúster.

---

## 🏛️ Conceptos básicos

**Qué hace:**

- Se conecta al servidor MT5 mediante el nombre del clúster.
- Utiliza las credenciales guardadas en `MT5Account`.
- Valida la conexión con el terminal.
- Espera hasta 30 segundos a que el terminal esté listo.
- Actualiza el GUID de sesión con el valor recibido del servidor.

**Comportamiento:**

- Es el método de conexión más sencillo: solo hace falta indicar el nombre del clúster.
- Internamente utiliza `connect_by_server_name()`.
- Espera hasta que el terminal esté listo o se agote el tiempo límite.
- Resulta útil para reconectarse o cambiar de cuenta.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.quick_connect()
    ↓ valida las credenciales
    ↓ llama a
MT5Account.connect_by_server_name()
    ↓ protobuf por gRPC
AccountHelperService.ConnectEx()
    ↓ terminal MT5
    ↓ espera a que el terminal esté listo (límite de 30 s)
    ↓ actualiza el GUID de sesión
```


**Secuencia de llamadas:**

1. Sugar accede al objeto `MT5Account` subyacente.
2. Comprueba que existan los atributos `user` y `password`.
3. Llama a `Account.connect_by_server_name()` con el nombre del clúster.
4. La cuenta envía al terminal una solicitud gRPC `ConnectEx`.
5. El terminal valida las credenciales y establece la conexión.
6. Se espera a que `terminal_is_alive` responda, con un límite de 30 segundos.
7. Se actualiza el GUID de sesión con la respuesta del servidor.
8. Si tiene éxito, el método termina; si falla, lanza una excepción.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Cuándo utilizarlo

**Utiliza `quick_connect()` para:**

- conectarte por primera vez al servidor MT5;
- reconectarte después de una desconexión;
- cambiar entre clústeres demo y live;
- conectarte sin configuración compleja.

**No lo utilices si:**

- necesitas parámetros de conexión personalizados;
- no conoces el nombre del clúster;
- necesitas una conexión no bloqueante.

---

## 🔗 Ejemplos

### Ejemplo 1: Conexión básica

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Crear una cuenta con las credenciales
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Conectarse al clúster demo de FxPro
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Conexión establecida correctamente")

    # Comprobar la conexión
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
```


### Ejemplo 2: Conectarse con un tiempo de espera personalizado

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Esperar hasta 60 segundos a que el terminal esté listo
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Conexión establecida")
```


### Ejemplo 3: Reconectarse automáticamente si falla la conexión

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"Intento de conexión {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Conexión establecida correctamente")
            break

        except Exception as e:
            print(f"Falló el intento {attempt}: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 segundos
                print(f"Se volverá a intentar en {wait_time} segundos...")
                await asyncio.sleep(wait_time)
            else:
                print("Fallaron todos los intentos de conexión")
                raise

    # Verificar la conexión
    if await sugar.ping():
        print("El servidor responde")
```


---

## Errores frecuentes

**Error 1: Nombre de clúster incorrecto**
```python
# ERROR: el clúster no existe o el nombre está mal escrito
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Guion incorrecto
except Exception as e:
    print(e)  # Falló la conexión
```


**Solución:** utiliza el nombre exacto del clúster indicado por el bróker.
```python
# Consultar el nombre del clúster en la documentación del bróker
await sugar.quick_connect("FxPro-MT5 Demo")  # Correcto
```


**Error 2: No se configuraron las credenciales**
```python
# ERROR: se creó MT5Account sin credenciales
account = MT5Account(id_=uuid4())  # Sin user ni password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```


**Solución:** utiliza siempre `create()` con las credenciales.
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```


**Error 3: No gestionar los fallos de conexión**

```python
# No se gestionan los errores
await sugar.quick_connect("FxPro-MT5 Demo")
# Si falla, el programa termina con una excepción
```


**Solución:** envuelve la llamada en un bloque `try/except`.
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Conexión establecida")
except Exception as e:
    print(f"Falló la conexión: {e}")
    # Gestionar el error de forma controlada
```


---

## Consejos

**Consejo 1: Guardar el nombre del clúster en la configuración**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```


**Consejo 2: Verificar la conexión después de conectarse**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Comprobar tanto el canal como el servidor
assert sugar.is_connected(), "El canal no está conectado"
assert await sugar.ping(), "El servidor no responde"

print("Conexión establecida y verificada")
```


**Consejo 3: Cambiar entre demo y live**
```python
# Conectarse al entorno demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Operando en DEMO")

# Más adelante, conectarse al entorno live (con otra cuenta)
# Nota: hay que crear otro MT5Account con las credenciales live
# quick_connect() utiliza las credenciales ya configuradas
```


**Consejo 4: Utilizar un contexto para limpiar automáticamente**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # Ejecutar operaciones de trading
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    finally:
        # Realizar la limpieza necesaria
        print("Sesión finalizada")
```


---

## 📚 Véase también

- [is_connected](is_connected.md): comprobar el estado de la conexión.
- [ping](ping.md): comprobar si responde el servidor.
