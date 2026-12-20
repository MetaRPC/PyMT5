# Tu primer proyecto en 10 minutos (Python)

> **Guía práctica de inicio rápido:** crea un script pequeño pero completo con PyMT5: conectar, leer una cotización, operar con dimensionamiento por riesgo e informar.

---

## Paso 0: Obtén tu clave de API

Para conectarte a los endpoints de MetaRPC (`mt5.mrpc.pro:443`), obtén tu clave de API:

1. Regístrate gratis en [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Genera tu token de API en tu panel en [https://mrpc.pro/my](https://mrpc.pro/my).
3. Ten el token a mano — pásalo mediante la variable de entorno `MRPC_API_KEY` (o usa el valor literal `TRIAL` para una primera prueba sin clave).

Define la variable en tu shell antes de ejecutar el script:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```


```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```


También necesitas una cuenta **demo** de MT5 (login / contraseña / servidor, p. ej. `MetaQuotes-Demo`) — consulta [MT5 para principiantes](MT5_For_Beginners.md) para crear una.

---

## Paso 1: Prepara tu proyecto

El SDK de tres capas (`MT5Account` → `MT5Service` → `MT5Sugar`) viene con el repositorio, así que clónalo e instala el cliente de bajo nivel:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```


Crea `main.py` en la raíz del repositorio. Todas las llamadas son asíncronas, así que el script completo se ejecuta dentro de `asyncio.run(...)`.

---

## Paso 2: Conexión

PyMT5 está organizado en **tres capas** que puedes combinar libremente: la capa de bajo nivel `MT5Account` (gRPC puro), la capa intermedia `MT5Service` (objetos tipados) y la capa de alto nivel `MT5Sugar` (ayudantes de una línea). Este proyecto usa la cómoda capa **Sugar**, que envuelve a las otras dos:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Construimos el cliente de bajo nivel (el id de sesión se genera y se adjunta automáticamente).
    account = MT5Account(
        user=591129415,                  # tu login de MT5
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # la dirección del gateway de MetaRPC
    )

    # Lo envolvemos en Service + Sugar, con un símbolo por defecto para cada ayudante.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Nos conectamos por nombre de bróker/clúster (usa las credenciales de arriba).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("¿conectado?", sugar.is_connected())
```


> ¿Prefieres no incrustar secretos? Lee `user` / `password` desde variables de entorno y pasa tu clave de API mediante `MRPC_API_KEY` (o `TRIAL` para una prueba rápida sin clave). Consulta [Primeros pasos → Clave de API](GETTING_STARTED.md).

---

## Paso 3: Consulta la cotización

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```


`get_price_info()` devuelve un `PriceInfo` con `.bid`, `.ask`, `.spread` (ask − bid, en unidades de precio) y `.time`.

---

## Paso 4: Opera con el tamaño de posición ajustado al riesgo

Deja que el SDK calcule el tamaño de la posición por ti — arriesga el 1% del balance sobre un stop de 20 pips, con un objetivo de 40 pips:

```python
    # Dimensiona la operación: arriesga el 1% del balance sobre un stop de 20 pips.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Comprobación previa antes de enviar nada al bróker.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"No se puede operar: {reason}")

    # BUY a mercado con SL/TP expresados en pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"Posición abierta: #{ticket} con {lots} lotes")
```


`can_open_position()` devuelve una tupla `(can_open, reason)`; `buy_market_with_pips()` devuelve el **ticket de la posición**.

---

## Paso 5: Gestiona las posiciones y revisa los resultados

```python
    print("Posiciones abiertas:", await sugar.count_open_positions())
    print("P/L flotante:", await sugar.get_total_profit())

    # Ordena todo tras la demo — cierra lo que hayamos abierto.
    await sugar.close_all_positions()

    # Resumen diario, directamente desde el historial de posiciones.
    stats = await sugar.get_daily_stats()
    print(f"Hoy: {stats.deals_count} operaciones, resultado neto {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```


`close_all_positions()` devuelve cuántas posiciones cerró; `get_daily_stats()` devuelve un `DailyStats` con `.deals_count`, `.profit`, `.volume`, `.commission` y `.swap`.

---

## Paso 6: Ejecútalo

```bash
python main.py
```


Deberías ver el indicador de conexión, la cotización en vivo, el ticket abierto y el resumen diario, p. ej.:

```
connected? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
opened #123456789 with 0.5 lots
open positions: 1
floating P/L: -0.17
today: 1 deals, net -0.02
```


---

## 🚀 Qué sigue

¡Enhorabuena! Has construido un ciclo completo de conectar → cotizar → operar → informar. A continuación:

- Transmite precios en vivo → **[Streaming gRPC](GRPC_STREAM_MANAGEMENT.md)**.
- Bucles de estrategia → **[Resumen de estrategias](../Strategies/Strategies.Master.Overview.md)**.
- Todos los ayudantes → **[API de MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 métodos + 7 propiedades).
- API completa del terminal → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 métodos).
