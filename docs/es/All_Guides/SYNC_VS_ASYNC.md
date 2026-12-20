# PyMT5 es asíncrono (y cómo crear una interfaz síncrona)

> **PyMT5 solo ofrece una API asíncrona.** Todos los métodos de `MT5Account`, `MT5Service` y `MT5Sugar` son corutinas que se llaman con `await`; no existen variantes síncronas. Esta guía explica el motivo y muestra cómo crear un wrapper para la API asíncrona si el proyecto necesita una interfaz bloqueante.

---

## ¿Por qué asíncrono?

El SDK se comunica con el terminal mediante **gRPC**, y la mayor parte del trabajo espera respuestas de la red. `asyncio` encaja bien con este modelo:

- **El streaming es continuo.** Los ticks, eventos de trading y actualizaciones del beneficio de posiciones llegan como streams. Un generador asíncrono (`async for`) permite atenderlos sin bloquear el hilo entre eventos.
- **Se pueden solapar varias llamadas.** Con `asyncio.gather`, las consultas de cotizaciones, órdenes y cuentas de varios símbolos pueden ejecutarse concurrentemente.
- **No hace falta un hilo por conexión.** Un único bucle de eventos puede gestionar muchas operaciones pendientes sin crear un pool de hilos.
- **Coincide con el transporte.** El SDK está construido sobre `grpc.aio`, por lo que usa un único modelo de ejecución de principio a fin.

Por eso el SDK ofrece una sola API asíncrona en lugar de mantener dos interfaces paralelas.

```python
summary = await service.get_account_summary()  # ✅ Espera la respuesta
summary = service.get_account_summary()        # ❌ Esto es un objeto corutina, no los datos
```


### Ejecutar código asíncrono desde un script normal

No necesitas un framework: ejecuta la corutina principal con `asyncio.run(...)`.

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Saldo: {summary.balance}, Patrimonio: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```


En Jupyter, el bucle ya está activo; puedes usar `await` directamente en una celda.

---

## Crear tu propio wrapper síncrono

Puede que tengas que llamar desde código síncrono, por ejemplo, desde una aplicación heredada, un framework web síncrono, una consola sencilla o una biblioteca que expone una API bloqueante. Puedes crear tu propio wrapper; el SDK no lo impide.

### ⚠️ Por qué no conviene llamar a `asyncio.run()` en cada operación

Cada llamada a `asyncio.run()` crea un bucle de eventos nuevo y lo cierra al terminar. El canal gRPC del SDK está vinculado al bucle donde se creó. Por tanto, no conectes con una llamada a `asyncio.run()` y luego reutilices ese objeto `account` desde otra llamada: se ejecutaría en otro bucle y el canal dejaría de funcionar.

`asyncio.run()` sí sirve para una única corutina autocontenida que conecta, trabaja y desconecta antes de terminar:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())  # Conectar, consultar y desconectar en una sola ejecución

balance = get_balance_once()
```


### ✅ Patrón reutilizable: bucle persistente en un hilo de fondo

Para conectarte una vez y realizar **varias** llamadas síncronas, ejecuta un único bucle de eventos en un hilo de fondo y envíale corutinas con `run_coroutine_threadsafe`. La conexión y las operaciones se ejecutan en el mismo bucle, así que el canal permanece asociado a él.

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Usa la API asíncrona de PyMT5 desde código síncrono con un bucle de fondo."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Envía una corutina al bucle de fondo y espera su resultado."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- Uso: la llamada parece síncrona, pero PyMT5 sigue siendo asíncrono ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))  # La conexión ocurre en el bucle de fondo
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())  # Llamada bloqueante
print(f"Saldo: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))  # Otra llamada bloqueante
print(f"Posición abierta: #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```


Cada llamada a `mt5.run(...)` espera hasta que termine la corutina y devuelve su resultado (o vuelve a generar la excepción). El resto del programa puede usar código síncrono normal.

### Cuándo conviene y cuándo no

- **Puede convenir:** para un script puntual, código de integración dentro de una aplicación síncrona o una pequeña función bloqueante para otros usuarios.
- **Evítalo con streaming:** los streams son generadores que se recorren con `async for`. Forzarlos a una interfaz síncrona bloquearía al llamador en cada evento. Consúmelos desde código asíncrono.
- **Evítalo si necesitas concurrencia de alto rendimiento:** el wrapper síncrono vuelve a serializar las llamadas. Si necesitas solapar operaciones, escribe código asíncrono.

---

## Resumen

- El SDK solo ofrece una API **asíncrona**: usa `await`; no hay métodos síncronos.
- En un script, usa **`asyncio.run(main())`**; dentro de una aplicación asíncrona o Jupyter, usa `await` directamente.
- Si necesitas llamadas bloqueantes, crea tu propio wrapper: `asyncio.run()` para una operación autocontenida o un **bucle persistente en segundo plano** con `run_coroutine_threadsafe` para reutilizar la conexión.
- Mantén el streaming y la concurrencia alta en código asíncrono.

## Véase también

- [Introducción](GETTING_STARTED.md): instalación y primera conexión.
- [Gestión del streaming gRPC](GRPC_STREAM_MANAGEMENT.md): suscripciones, cancelación y reconexión.
- [Tu primer proyecto](Your_First_Project.md): script completo ejecutable.
