## symbol_info_session_quote — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo obtener **las sesiones de cotización** de un símbolo de trading mediante el método asíncrono de bajo nivel `symbol_info_session_quote()`.

El método permite determinar **en qué horarios el terminal publica cotizaciones** de un símbolo concreto en un día determinado de la semana.

Ten en cuenta que:

* esto se refiere a las cotizaciones, no a la disponibilidad para operar;
* las sesiones pueden variar según el día de la semana;
* un mismo día puede tener varias sesiones.

---

## Firma del método

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y debe llamarse con `await`.
* `symbol`: nombre del símbolo de trading (por ejemplo, `"EURUSD"`).
* `day_of_week`: día concreto de la semana.
* `session_index`: índice de la sesión dentro del día (empieza en `0`).
* El método devuelve un objeto con las horas de inicio y fin de la sesión.

---

## 🧩 Ejemplo de código — Obtener todas las sesiones semanales de cotización

```python
days = {
    market_info_pb2.SUNDAY: "domingo",
    market_info_pb2.MONDAY: "lunes",
    market_info_pb2.TUESDAY: "martes",
    market_info_pb2.WEDNESDAY: "miércoles",
    market_info_pb2.THURSDAY: "jueves",
    market_info_pb2.FRIDAY: "viernes",
    market_info_pb2.SATURDAY: "sábado"
}

print("Sesiones de cotización de EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} Sin sesión")
```

En este ejemplo se solicita **la primera sesión de cotización (`session_index = 0`)** para cada día de la semana.

---

## 🟢 Explicación detallada

---

### 1️⃣ Recorrer los días de la semana

```python
for day_enum, day_name in days.items():
```

El código recorre secuencialmente todos los días de la semana.

* `day_enum` se utiliza al llamar a la API.
* `day_name` se utiliza únicamente para dar formato a la salida.

Cada día se procesa por separado.

---

### 2️⃣ Solicitar una sesión de cotización

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

En este paso se realiza una llamada asíncrona.

El método responde a la pregunta:

> *¿Existe una sesión de cotización con índice 0 para este símbolo y este día?*

Si la sesión existe:

* se devuelve un objeto con las horas de inicio y fin.

Si no existe:

* el servidor devuelve un error;
* la ejecución pasa al bloque `except`.

---

### 3️⃣ Formato de la hora de la sesión

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

La hora de inicio y de fin de la sesión se devuelve como **una cantidad de segundos desde el comienzo del día**.

La conversión al formato `HH:MM` se realiza íntegramente en el código de la aplicación.

La API solo devuelve los valores de hora sin procesar.

---

### 4️⃣ Mostrar la información de la sesión

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Si existe la sesión:

* se muestra el día de la semana;
* se muestra el intervalo de cotización.

Esto solo da formato visual a los datos.

---

### 5️⃣ Gestionar la ausencia de una sesión

```python
except Exception:
    print(f"  {day_name:10s} Sin sesión")
```

Si no hay una sesión de cotización con índice `0` para ese día:

* se captura la excepción;
* se muestra el mensaje `Sin sesión`.

La ausencia de una sesión se considera una situación normal.

---

## Resumen

En este ejemplo, `symbol_info_session_quote()` obtiene información sobre las sesiones de cotización de un símbolo de trading.

El método devuelve las horas de inicio y fin de una sesión para el día y el índice indicados. El código que lo llama se encarga de recorrer los días, dar formato a las horas y gestionar la ausencia de sesiones.
