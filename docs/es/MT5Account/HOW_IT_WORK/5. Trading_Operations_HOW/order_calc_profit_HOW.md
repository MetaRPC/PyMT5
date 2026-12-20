## order_calc_profit — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método de bajo nivel `order_calc_profit()` para **calcular el beneficio o la pérdida potencial antes de ejecutar una operación**.

Importante: en este ejemplo **no se realiza ninguna operación de trading**. El método se usa únicamente para calcular, como una calculadora y no como una acción.

El objetivo principal es:

> calcular la relación riesgo/recompensa para evaluar la viabilidad de una operación antes de abrir una posición.

---

## Firma del método

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Puntos clave:

* el método es asíncrono;
* no abre operaciones;
* no reserva fondos;
* no modifica el estado de la cuenta;
* devuelve únicamente el valor calculado de beneficio o pérdida.

---

## 🧩 Ejemplo de código — Calcular la relación riesgo/recompensa

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # SL a 50 pips
        take_profit = 1.10100  # TP a 100 pips

        # Calcular la pérdida potencial si se alcanza el SL
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Calcular el beneficio potencial si se alcanza el TP
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print("[RISK/REWARD ANALYSIS]")
        print(f"  Entrada: {entry}")
        print(f"  SL: {stop_loss} (riesgo: ${risk:.2f})")
        print(f"  TP: {take_profit} (recompensa: ${reward:.2f})")
        print(f"  Relación R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Explicación detallada

---

### 1️⃣ Conexión y configuración

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

En este paso:

* se crea una instancia de `MT5Account` con los datos de conexión;
* se establece mediante gRPC la conexión con el terminal MetaTrader 5;
* se indica el símbolo base del gráfico para la inicialización.

Este es el procedimiento de conexión habitual, necesario antes de realizar operaciones.

---

### 2️⃣ Definir los parámetros de la operación

```python
entry = 1.10000
stop_loss = 1.09950  # SL a 50 pips
take_profit = 1.10100  # TP a 100 pips
```

Aquí:

* se define el precio de entrada previsto;
* se establece el Stop Loss 50 pips por debajo de la entrada;
* se establece el Take Profit 100 pips por encima.

Son **valores hipotéticos para planificar**. Todavía no se abre ninguna operación.

---

### 3️⃣ Calcular la pérdida potencial (riesgo)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

Ten en cuenta que:

* **no se abre la operación**;
* se calcula qué ocurriría si se alcanzara el Stop Loss;
* `open_price=entry` y `close_price=stop_loss` simulan ese escenario;
* se utiliza `abs()` porque la pérdida se devuelve como un valor negativo.

La solicitud describe una operación prevista, no una operación real.

---

### 4️⃣ Calcular el beneficio potencial (recompensa)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

En este paso:

* el servidor calcula el beneficio si se alcanza el Take Profit;
* se mantienen los mismos parámetros de operación (símbolo, volumen y tipo de orden);
* solo cambia `close_price`, que ahora corresponde al nivel de Take Profit;
* el resultado es un valor positivo que representa la ganancia potencial.

El estado de la cuenta no cambia.

---

### 5️⃣ Calcular la relación riesgo/recompensa

```python
rr_ratio = reward / risk
```

El código de la aplicación:

* divide la recompensa potencial por el riesgo potencial;
* obtiene la relación riesgo/recompensa;
* por ejemplo, expresa una recompensa de 100 $ y un riesgo de 50 $ como una relación R:R de 2 (o 1:2).

La API no interviene en este paso: es lógica de negocio.

---

### 6️⃣ Mostrar los resultados

```python
print("[RISK/REWARD ANALYSIS]")
print(f"  Entrada: {entry}")
print(f"  SL: {stop_loss} (riesgo: ${risk:.2f})")
print(f"  TP: {take_profit} (recompensa: ${reward:.2f})")
print(f"  Relación R:R: 1:{rr_ratio:.2f}")
```

Ejemplo de salida:

```
[RISK/REWARD ANALYSIS]
  Entrada: 1.1
  SL: 1.0995 (riesgo: $50.00)
  TP: 1.101 (recompensa: $100.00)
  Relación R:R: 1:2.00
```

Esto indica que por cada dólar arriesgado se podrían ganar dos: una relación riesgo/recompensa favorable de 1:2.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`order_calc_profit()`**:

* calcula el beneficio en el servidor;
* tiene en cuenta las propiedades del símbolo, el tamaño del lote y el movimiento del precio;
* no abre operaciones;
* no afecta a la cuenta.

**Código de la aplicación:**

* define la entrada, el Stop Loss y el Take Profit;
* realiza dos cálculos (riesgo y recompensa);
* interpreta el resultado;
* toma decisiones según la relación R:R.

---

## Resumen

Este ejemplo muestra un patrón de trading:

> **planificar la operación → calcular el riesgo → calcular la recompensa → evaluar la relación → decidir**

`order_calc_profit()` está pensado para la etapa de planificación y debe utilizarse **antes de abrir una operación**, no después.

Permite tomar decisiones con información sin poner en riesgo el estado de la cuenta.

Usos habituales:

* calcular la relación riesgo/recompensa antes de entrar en una operación;
* determinar si la configuración cumple las reglas de trading (por ejemplo, una R:R mínima de 1:2);
* calcular el valor del pip para distintos tamaños de lote;
* comparar la rentabilidad potencial de distintos símbolos;
* planificar estrategias de salida según el beneficio o la pérdida previstos.