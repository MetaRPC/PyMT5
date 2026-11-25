# La familia de SDK de MetaRPC

> Qué lugar ocupa PyMT5 y cómo se complementa con el **copiador de operaciones** ([PyCopier](https://github.com/MetaRPC/PyCopier)) para replicar una estrategia entre cuentas.

MetaRPC ofrece dos familias de SDK. Comparten la **misma clave API de propietario**, el mismo transporte **gRPC sobre TLS** hacia `*.mrpc.pro`, el mismo [portal mrpc.pro](https://mrpc.pro/explorer/mt5-client) y el mismo proceso de incorporación demo, pero tienen funciones distintas.

| Familia | Función | Endpoint | SDK |
|---|---|---|---|
| **SDK de terminal** | Operar **una** cuenta: conectar, consultar datos, operar y recibir streams. | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 y variantes para MT4. |
| **SDK de copiador** | Replicar operaciones **entre** cuentas (maestra → seguidoras). | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, entre otros. |

**PyMT5 es un SDK de terminal.** Para replicar en otras cuentas lo que ocurre en una cuenta, usa el SDK de copiador; en Python, **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

## Relación entre PyMT5 y PyCopier

| | **PyMT5** (este SDK) | **PyCopier** |
|---|---|---|
| Alcance | Una cuenta | Pareja maestra → seguidora |
| Función | `quick_connect`, cotizaciones, `buy_market_with_sltp`, streams | `start`, `list`, `pause`, `remove` de un copiador |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Conceptos | ticks, posiciones y órdenes | tamaño según riesgo, pausa/reanudación, registros de copia |
| Estilo | Asíncrono (`await`) | Asíncrono (`await`) |

En resumen: PyMT5 genera y observa operaciones en una cuenta; PyCopier las distribuye a cuentas seguidoras. Ambos usan `asyncio`, por lo que pueden ejecutarse en el mismo bucle de eventos: puedes gestionar la cuenta maestra con PyMT5 y crear el copiador con PyCopier desde el mismo `async def main()`.

## Cómo conecta el copiador las cuentas

Un copiador registra dos cuentas, `master` y `slave`, cada una descrita por `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Campo | Significado |
|---|---|
| `type` | Ruta de cuenta: `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker) y variantes `*_MTAPI` / `*_MRPC`. La implementación debe tener habilitada la ruta. |
| `user` | Login (`int`). |
| `password` | Contraseña de la cuenta. |
| `server` | Servidor o clúster del bróker. |
| `id` | Identificador de terminal/sesión conectada. Solo es obligatorio para `CT` / `TL`; para MT5 déjalo vacío y el copiador se conecta con las credenciales. Si lo proporcionas, conserva el formato exacto. |

> PyCopier no incluye un auxiliar para enlazar GUIDs, como sí ocurre en algunos SDK relacionados. Para MT4/MT5, el copiador conecta por sí mismo las cuentas maestra y seguidora con `user`, `password` y `server`; no le pases un identificador de sesión de PyMT5.

## Instalar PyCopier

PyCopier se instala desde el código fuente (no necesita una descarga de runtime independiente) y requiere Python **3.10 o posterior**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Después, importa las clases:

```python
from pycopier import CopierService, StartRequest, Account
```

### Clave del propietario (`user_key`)

El copiador se autentica con tu **clave API de propietario**, que se pasa en `user_key` y se envía en los metadatos gRPC bajo el encabezado `apikey`:

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` es opcional y, si se omite, toma el valor de `user_key`.
- El copiador **no acepta `TRIAL`**: requiere una clave real de propietario en ASCII imprimible y sin espacios en blanco. Si `CopierService.start` recibe una clave vacía o `TRIAL`, genera `ValueError` en lugar de responder `ok=False`.

## Flujo completo: ejecutar una estrategia en la cuenta maestra y copiarla a una seguidora

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]  # Clave de propietario; el copiador no acepta TRIAL

async def main():
    # 1 · Opera la cuenta MAESTRA con PyMT5 (SDK de terminal, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... genera u observa operaciones en la cuenta maestra, por ejemplo:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Inicia el copiador MAESTRA → SEGUIDORA con PyCopier
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # o "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # cadena decimal: lotes o multiplicador
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"No se pudo iniciar el copiador: {rep.error}")
    print(f"Copiador #{rep.copier_id} en ejecución")

    # 3 · Administra el copiador
    await svc.pause(rep.copier_id, True)   # Pausa
    await svc.pause(rep.copier_id, False)  # Reanuda: no existe resume() separado
    # await svc.remove(rep.copier_id)      # Elimina el copiador del servidor
    await svc.close()

asyncio.run(main())
```

### El mismo flujo con el constructor encadenado (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # o .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

## Operaciones principales del copiador

Todos los métodos son asíncronos y devuelven objetos de respuesta sencillos:

| Llamada | Devuelve | Descripción |
|---|---|---|
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | Inicia la copia maestra → seguidora; tiempo de espera aproximado: 180 s. |
| `await svc.list()` | `ListReply(ok, copiers, error)` | Cada `CopierSummary` incluye `id`, `type` / `user` / `server` de ambas cuentas, `risk_type`, `risk_value`, `paused` y `pause_reason`. |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` pausa; `paused=False` reanuda. |
| `await svc.remove(copier_id)` | `SimpleReply` | Elimina el copiador. |
| `async for log in svc.stream_trade_logs(copier_id)` | Stream de `TradeLog` | Eventos de copia en directo. |
| `await svc.close()` | — | Cierra el canal local del cliente. |

### Tamaño según el riesgo (`risk_type`)

| `risk_type` | Significado de `risk_value` |
|---|---|
| `LotMultiplier` (predeterminado) | Multiplica el volumen de la operación maestra por este factor. |
| `FixedLot` | Abre siempre este número de lotes en la cuenta seguidora. |
| `FixedBalanceMultiplier` | Escala el volumen según la proporción de balances; establece `fixed_master_balance` como denominador. |

Hay otras dos políticas de tamaño que no se describen aquí.

## Aspectos que conviene tener en cuenta

- `start`, `list`, `pause` y `remove` convierten errores gRPC en respuestas `ok=False`. Los errores de configuración (clave incorrecta, vacía o `TRIAL`) generan excepciones; gestiona ambos casos.
- Cerrar el cliente no detiene el copiador en el servidor. Llama a `remove()` para eliminarlo; `close()` solo cierra el canal local.
- La facturación puede impedir la reanudación: `pause(id, False)` puede devolver `ok=False` y un `pause_reason`.
- La envoltura ofrece las operaciones principales (`start`, `list`, `pause`, `remove` y el stream de logs), no todas las rutas REST del servicio.

### Véase también

- **[PyCopier en GitHub](https://github.com/MetaRPC/PyCopier):** código fuente, ejemplos (`examples/list.py`, `examples/sizing_preview.py`) y referencia.
- [Introducción](./GETTING_STARTED.md) · [Tu primer proyecto](./Your_First_Project.md): uso de PyMT5, el SDK de terminal.
- [Explorador de la API cliente de MT5](https://mrpc.pro/explorer/mt5-client): clave de propietario y protobuf sin procesar.
