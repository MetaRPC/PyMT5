# Introducción a PyMT5

> **Configuración rápida y descripción general:** empieza a automatizar el trading con PyMT5 (Python para MetaTrader 5) en minutos.

---

## 🎯 ¿Qué es PyMT5?

**PyMT5** es una biblioteca cliente de Python de nivel industrial y con tipado seguro para interactuar con terminales **MetaTrader 5** mediante **gRPC** de alto rendimiento. Elimina los complejos wrappers de DLL en C++ y ofrece un trading programático directo y fiable.

Está organizada en **tres capas** que puedes combinar libremente:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — gRPC puro, protobuf de entrada/salida, control total.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — objetos tipados, argumentos simples.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — ayudantes de una línea.

Consulta el [Mapa del proyecto](PROJECT_MAP.md) para ver cómo encajan.

### 🌟 Ventajas clave

-  **Alto rendimiento**: streaming gRPC nativo para ticks de precio y ejecución de operaciones en menos de un milisegundo.
-  **Arquitectura de tres capas**: gRPC de bajo nivel (`MT5Account`), wrappers tipados (`MT5Service`) y comodidad de alto nivel (`MT5Sugar`).
-  **Conexión resiliente**: reconexión automática, retroceso exponencial y recuperación transparente del canal.
-  **Cobertura completa**: toda la API del terminal MT5 — cuenta, datos de mercado, trading y streaming en tiempo real — a través de las tres capas.

---

## 📦 Instalación y descargas

Hay dos formas de usar PyMT5: clona **nuestro proyecto listo para usar** o descarga **solo los stubs de protobuf** y construye tu propio cliente.

### 1 · Clona nuestro proyecto (recomendado)

Todo lo que construimos, completo: las tres capas (`MT5Sugar` / `MT5Service` / `MT5Account`), los wrappers tipados y los stubs generados — todo conectado entre sí. El SDK de tres capas viene **con el repositorio**, así que clónalo e instala el cliente de bajo nivel desde `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # instala MetaRpcMT5 (MT5Account + stubs de protobuf)
python examples/read_account.py     # primera ejecución de solo lectura
```


Esto te da `MT5Account` (bajo nivel) del paquete `MetaRpcMT5` instalado, **además de** `MT5Service` y `MT5Sugar` (las capas media/alta en `src/pymt5/`) y los `examples/` ejecutables.

> 🎓 **¿Nuevo por aquí? Empieza con el repositorio completo (el `git clone` de arriba).** Es la mejor forma de empezar: tienes las **tres capas** una al lado de la otra (`MT5Account` → `MT5Service` → `MT5Sugar`) y **ejemplos que usan cada una** y que puedes ejecutar y consultar. Familiarízate primero con el SDK; cuando lo conozcas bien, podrás plantearte crear tu propio cliente directamente a partir de los protos (opción 2).

> Ambas formas de importación funcionan: `from MetaRpcMT5 import MT5Account` y `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Descarga solo los protos y crea tu cliente (gRPC directo)

**Para uso avanzado — después de conocer el SDK.** Sáltate nuestras capas y habla con el gateway directamente desde los stubs generados. Los stubs vienen en la carpeta **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` y los helpers).

**Descarga solo la carpeta `package/`** (no todo el repositorio) — por ejemplo:

```bash
# A) lo más rápido — obtener solo la subcarpeta (sin historial de git)
npx degit MetaRPC/PyMT5/package package

# B) git puro — sparse-checkout de solo package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```


Luego instala el runtime de gRPC + protobuf junto a ella:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```


Las fuentes **`.proto`** en crudo (para regenerar los stubs para otro lenguaje o versión) están en el **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Los stubs no funcionan de forma independiente: descarga la carpeta `package/MetaRpcMT5/` entera, no archivos sueltos.** Cada `*_pb2.py` importa de forma cruzada a sus vecinos y la subcarpeta `helpers/`. Esta vía te da acceso **directo a gRPC, sin el SDK de tres capas** — consulta el [Inspector de protobuf](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 Clave de API y autenticación

Conectarse a los endpoints de producción de MetaRPC (`mt5.mrpc.pro:443`) requiere una clave de API:

1. **Regístrate**: crea una cuenta gratis en [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Genera la clave de API**: en tu panel de MetaRPC Portal en [https://mrpc.pro/my](https://mrpc.pro/my), ve a **API Keys** para generar y copiar tu token de API personal.
3. **Configura la conexión**: pasa tu clave / token de API junto con la dirección del servidor (`mt5.mrpc.pro:443`) en los ajustes de conexión — o define la variable de entorno `MRPC_API_KEY` en lugar de incrustarla en el código.

> 💡 **`TRIAL` / sin clave.** ¿Aún no tienes cuenta? Pasa el valor literal `TRIAL` como clave para conectarte y echar un primer vistazo. Tu propia clave — gratis al registrarte — es para el uso normal.

También necesitas una cuenta **demo** de MT5 (login / contraseña / servidor, p. ej. `MetaQuotes-Demo`) — consulta [MT5 para principiantes](MT5_For_Beginners.md) para crear una (en un clic por $1, o gratis vía el terminal MT5).

### 🆔 El ID de sesión es automático

Nunca llamas a `GetId` ni proporcionas una cabecera `id`. En `Connect` / `ConnectEx` el servidor genera un GUID de sesión del terminal (`terminalInstanceGuid`) y el SDK lo adjunta — junto con tu `APIKey` — a cada petición y stream posterior de forma automática.

---

## 🔌 Conectar y leer la cuenta

El cliente de bajo nivel es todo lo que necesitas para conectar y leer:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Saldo: {summary.account_balance}, Patrimonio: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```


---

## 💸 Una primera operación (demo)

Envuelve la cuenta en **Sugar** para operar en una línea sobre tu cuenta demo:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # posición demo diminuta
print("opened #", ticket)
await sugar.close_position(ticket)
```


Los ayudantes de trading lanzan una excepción si el bróker rechaza la operación — envuélvelos en `try/except`. Consulta [Códigos de retorno y el modelo de errores](RETURN_CODES_REFERENCE.md).

---

## 🪜 Bajar una capa

Sugar envuelve a Service, y Service envuelve a Account — recurre a una capa inferior cuando necesites algo que la superior no expone:

```python
service = sugar.service          # MT5Service — objetos tipados
account = service.get_account()  # MT5Account — protobuf puro

quote = await service.get_symbol_tick("EURUSD")   # tick tipado → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # *Data protobuf puro
```


---

## 🗺️ Hoja de ruta de la documentación

Para sacar el máximo partido a PyMT5, sigue este orden de lectura sugerido:

1.  **[Tu primer proyecto](Your_First_Project.md)** — construye y ejecuta un proyecto funcional en 10 minutos.
2.  **[Mapa del proyecto](PROJECT_MAP.md)** — comprende las 3 capas arquitectónicas y el flujo de interacción.
3.  **[Glosario](GLOSSARY.md)** — terminología esencial de MetaTrader 5 y trading algorítmico.
4.  **[MT5 para principiantes](MT5_For_Beginners.md)** — configuración paso a paso del terminal y la cuenta demo.
5.  **[Streaming gRPC](GRPC_STREAM_MANAGEMENT.md)** — suscríbete a ticks, operaciones, profundidad de mercado (DOM) y actualizaciones de posiciones.
6.  **[Códigos de retorno](RETURN_CODES_REFERENCE.md)** — referencia completa de los códigos de retorno del bróker y el gateway.
7.  **[Ecosistema del SDK](SDK_Ecosystem.md)** — cómo PyMT5 se combina con el **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) para replicar operaciones entre cuentas.
