# Orquestador Position Scaler

> Añade volumen a una posición existente en niveles de precio predefinidos: puede aumentar una posición ganadora (pyramiding) o promediar una perdedora (averaging), respetando un límite de volumen total.

!!! warning "Solo demostración; no está listo para producción"
    Este orquestador muestra el concepto y las llamadas a la API. Un sistema real requiere dimensionamiento adecuado, control del deslizamiento, registros, supervisión y pruebas exhaustivas. Ejecútelo únicamente en una **cuenta demo**.

→ Código fuente: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Qué hace

Aumenta una posición base por etapas. Cuando el precio alcanza el siguiente nivel configurado, añade un tramo de volumen y registra que ese nivel ya se activó para no duplicarlo. El volumen total se limita a `max_total_volume`.

## Cómo funciona

1. Selecciona una posición base; si no se proporciona, la demostración abre posiciones de prueba. Recibe su P&L mediante `stream_position_profits()`.
2. En cada actualización mide la ganancia o pérdida en pips frente a `scale_levels_pips`.
3. Al alcanzar un nivel, añade `scale_volume_percent` del volumen base, siempre que el total no exceda `max_total_volume` y haya margen suficiente.
4. Cada nivel se activa una sola vez. El estado indica el volumen total y el número de niveles procesados.

### Modos

- **Pyramiding (añadir a una posición ganadora):** agrega volumen con ganancias, por ejemplo en +30/+60/+90 pips. Aumenta la exposición y depende de que continúe la tendencia.
- **Averaging (promediar una posición perdedora):** agrega volumen con pérdidas, por ejemplo en −30/−60/−90 pips. Puede aumentar las pérdidas con rapidez; use límites estrictos.

## Parámetros

| Parámetro | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Transmisión, cotizaciones y resumen de cuenta. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, utilidades de margen y símbolo, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` o `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Niveles en pips donde se añade volumen. |
| `scale_volume_percent` | `float` | `50.0` | Porcentaje del volumen base que se añade en cada nivel. |
| `max_total_volume` | `float` | `0.50` | Límite estricto del volumen combinado, en lotes. |
| `update_interval_ms` | `int` | `1000` | Intervalo de actualización de la transmisión, en milisegundos. |
| `dry_run` | `bool` | `False` | Simula los aumentos sin ejecutarlos. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` inicia el bucle. Si se omite `base_ticket`, la demostración abre posiciones de prueba.

## Ejemplo: pyramiding

Compra de EURUSD en 1.2000, volumen base `0.10`, niveles `+30/+60/+90`, aumento del 50 % (`0.05`) por nivel y límite de `0.30` lotes:

- Precio 1.2030 (+30 pips): añade 0.05; total 0.15.
- Precio 1.2060 (+60 pips): añade 0.05; total 0.20.
- Precio 1.2090 (+90 pips): añade 0.05; total 0.25.

## Ejecución

```bash
cd examples
python main.py scaler        # también: positionscaler o la opción [12] del menú
```


## Uso mínimo

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType está en el módulo del orquestador (12_position_scaler.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])
    orch = PositionScalerOrchestrator(
        service, sugar, scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0, max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)
    await account.disconnect()

asyncio.run(main())
```


## Métodos de la API utilizados

- **MT5Service:** `stream_position_profits()` (principal), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Notas

- Respeta `max_total_volume` y comprueba el margen libre antes de añadir volumen.
- El modo **Averaging** aumenta una posición que va perdiendo y conlleva más riesgo; mantenga bajo el límite `max_total_volume`.
- La demostración abre dos posiciones pequeñas de prueba, usa la primera como base y la segunda como respaldo, y al salir cierra únicamente las posiciones de prueba que creó.

## Véase también

- [Estrategias — descripción general](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
