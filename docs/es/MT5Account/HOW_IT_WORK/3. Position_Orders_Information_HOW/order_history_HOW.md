## order_history — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método asíncrono de bajo nivel `order_history()` para obtener **datos históricos de trading de un intervalo determinado** y realizar **un análisis personalizado de las operaciones en el cliente**.

En este caso, el método sirve como fuente de datos sin procesar para calcular:

* la cantidad de operaciones rentables;
* la cantidad de operaciones con pérdidas;
* el porcentaje de operaciones rentables;
* el beneficio y la pérdida totales.

Toda la lógica de análisis se implementa en el código de la aplicación.

---

## Firma del método

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y se llama con `await`.
* `from_dt` y `to_dt` delimitan el intervalo histórico solicitado.
* `items_per_page=0` desactiva la paginación y devuelve todos los datos de una vez.
* El método devuelve registros históricos sin analizarlos.

---

## 🧩 Ejemplo de código — Analizar operaciones rentables y con pérdidas

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analizar las operaciones rentables y las que tuvieron pérdidas"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("Estadísticas de trading:")
    print(f"  Total de operaciones: {total_trades}")
    print(f"  Rentables: {wins} ({win_rate:.1f}%)")
    print(f"  Con pérdidas: {losses}")
    print(f"  Beneficio de las rentables: ${total_win_profit:.2f}")
    print(f"  Resultado de las operaciones con pérdidas: ${total_loss_profit:.2f}")
    print(f"  Beneficio neto: ${result['net_profit']:+.2f}")

    return result
```

Este ejemplo muestra un flujo completo de análisis en el cliente basado en datos históricos sin procesar.

---

## 🟢 Explicación detallada

---

### 1️⃣ Llamar al método order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

En este paso:

* se realiza una solicitud asíncrona;
* el servidor devuelve todos los registros históricos del intervalo indicado;
* no se filtran, agregan ni clasifican los datos.

El resultado contiene **datos históricos de trading sin procesar**.

---

### 2️⃣ Inicializar los contadores y acumuladores

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Estas variables forman parte de la lógica de la aplicación:

* la API no lleva estadísticas de ganancias y pérdidas;
* los contadores se inicializan manualmente.

---

### 3️⃣ Recorrer los registros históricos

```python
for item in data.history_data:
```

`history_data` es una lista de registros históricos.

Cada registro puede representar una entidad distinta (una orden, una operación, etc.), así que el código de la aplicación decide qué procesar.

---

### 4️⃣ Filtrar solo las operaciones ejecutadas

```python
if item.history_deal:
```

En este ejemplo:

* solo se analizan las operaciones ejecutadas;
* se omiten los registros que no contienen una operación.

Esta regla de filtrado es propia de la aplicación.

---

### 5️⃣ Clasificar las operaciones según el resultado

```python
profit = item.history_deal.profit
```

A continuación, el valor del beneficio se clasifica:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

La API no define qué se considera una operación rentable o una operación con pérdidas.

---

### 6️⃣ Calcular las estadísticas finales

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Todos los cálculos estadísticos, incluido el tratamiento de casos límite, se realizan en el código de la aplicación.

---

### 7️⃣ Crear el objeto de resultado

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

El resultado del análisis se construye íntegramente en el cliente.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`order_history()`:**

* obtiene registros históricos;
* filtra por intervalo de tiempo;
* admite ordenación y paginación;
* no analiza ni agrega los datos.

**Código de la aplicación:**

* elige qué registros procesar;
* define cómo clasificar ganancias y pérdidas;
* calcula las estadísticas;
* genera el resultado analítico.

---

## Resumen

Este ejemplo muestra el patrón habitual para trabajar con datos históricos:

> **obtener el historial sin procesar → filtrar registros → analizar resultados → crear estadísticas**

`order_history()` proporciona acceso a los datos históricos; la lógica de análisis y toma de decisiones corresponde al código de la aplicación.