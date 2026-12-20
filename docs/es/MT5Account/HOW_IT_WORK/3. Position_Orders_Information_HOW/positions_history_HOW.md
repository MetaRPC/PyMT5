## positions_history — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método asíncrono de bajo nivel `positions_history()` para obtener **el historial de posiciones cerradas de un período** y exportar los datos a un archivo CSV.

En este caso, el método proporciona los datos históricos. El código de la aplicación se encarga del formato, los cálculos y el guardado del resultado.

---

## Firma del método

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y se llama con `await`.
* `open_from` y `open_to` delimitan el intervalo de apertura de las posiciones.
* `size=0` significa que todos los registros se devuelven en una sola respuesta.
* El método devuelve datos históricos sin agregarlos.

---

## 🧩 Ejemplo de código — Exportar el historial de posiciones a CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Exportar las posiciones cerradas a CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Símbolo', 'Hora de apertura', 'Hora de cierre',
            'Volumen', 'Precio de apertura', 'Precio de cierre',
            'Beneficio', 'Comisión', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Se exportaron {len(data.history_positions)} posiciones a {filename}")
```

Este ejemplo muestra un flujo completo de exportación de datos en el cliente basado en un método de bajo nivel.

---

## 🟢 Explicación detallada

---

### 1️⃣ Llamar al método positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

En este paso:

* se envía una solicitud asíncrona al servidor;
* el servidor filtra las posiciones históricas por hora de apertura;
* los datos se devuelven en la lista `history_positions`.

El método no realiza cálculos ni modifica los datos.

---

### 2️⃣ Preparar el archivo CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Todo esto forma parte de la lógica de la aplicación:

* elegir el formato (CSV);
* elegir la codificación;
* decidir cómo escribir los datos.

La API no interviene en este proceso.

---

### 3️⃣ Escribir la fila de encabezados

```python
writer.writerow([
    'Ticket', 'Símbolo', 'Hora de apertura', 'Hora de cierre',
    'Volumen', 'Precio de apertura', 'Precio de cierre',
    'Beneficio', 'Comisión', 'Swap', 'Total'
])
```

Encabezados de columna:

* los define la aplicación;
* reflejan el conjunto de campos elegido.

---

### 4️⃣ Recorrer las posiciones históricas

```python
for pos in data.history_positions:
```

Cada elemento `pos` representa una posición cerrada y contiene:

* identificadores;
* precios de apertura y cierre;
* métricas financieras.

---

### 5️⃣ Convertir las horas

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Los valores de hora:

* llegan en formato protobuf;
* se convierten a `datetime` para poder darles formato cómodamente.

---

### 6️⃣ Realizar cálculos en la aplicación

```python
total = pos.profit - pos.commission + pos.swap
```

El cálculo del resultado final de la posición:

* se realiza en el cliente;
* la API no calcula valores agregados.

---

### 7️⃣ Escribir una fila en el CSV

```python
writer.writerow([...])
```

En este paso:

* se seleccionan los campos necesarios de la posición;
* los datos se convierten a texto;
* se forma una fila del archivo CSV.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`positions_history()`:**

* devuelve el historial de posiciones según los filtros indicados;
* permite ordenar y filtrar por tiempo;
* no analiza ni da formato a los datos.

**Código de la aplicación:**

* define el formato de exportación;
* realiza los cálculos;
* gestiona la salida de los datos.

---

## Resumen

Este ejemplo muestra el patrón habitual para trabajar con datos históricos:

> **obtener el historial → transformar los datos → guardarlos en un formato externo**

`positions_history()` proporciona acceso a las posiciones históricas; el código de la aplicación implementa la exportación y el procesamiento de los datos.