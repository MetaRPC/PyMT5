## symbol_info_session_trade — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo determinar **si se permite operar con un símbolo en ese momento** mediante el método asíncrono de bajo nivel `symbol_info_session_trade()`.

A diferencia de las sesiones de cotización, las sesiones de trading responden a otra pregunta:

> *¿Se pueden **abrir y cerrar operaciones** con este símbolo ahora mismo?*

Es una comprobación de seguridad habitual antes de enviar órdenes.

---

## Firma del método

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y se llama con `await`.
* `symbol`: nombre del símbolo de trading.
* `day_of_week`: día para el que se comprueba la sesión de trading.
* `session_index`: índice de la sesión dentro del día (empieza en `0`).
* El método devuelve un objeto con las horas de inicio y fin de la sesión de trading.

---

## 🧩 Ejemplo de código — Comprobar si se permite operar ahora

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # domingo
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

En este ejemplo, el método se utiliza para comprobar **una única sesión de trading** en el momento actual.

---

## 🟢 Explicación detallada

---

### 1️⃣ Determinar el día actual de la semana

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Aquí se preparan los datos para la llamada a la API.

* `datetime.weekday()` devuelve un número del `0` (lunes) al `6` (domingo).
* El enum `DayOfWeek` de MT5 utiliza:

  * `0`: domingo;
  * `1`: lunes;
  * y así sucesivamente.

El código convierte el valor al formato que espera `symbol_info_session_trade()`.

---

### 2️⃣ Solicitar la sesión de trading

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

En este paso se realiza una llamada asíncrona.

El método responde a la pregunta:

> *¿Existe una sesión de trading con índice 0 para este símbolo y este día?*

Si existe:

* se devuelve un objeto con las horas de inicio y fin de la sesión.

Si no existe:

* el servidor devuelve un error;
* la ejecución pasa al bloque `except`.

---

### 3️⃣ Convertir la hora actual al formato de la API

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

La hora de la sesión de trading se devuelve como **una cantidad de segundos desde el comienzo del día**.

Para comparar correctamente la hora actual con los límites de la sesión, se convierte al mismo formato.

---

### 4️⃣ Comprobar si la hora está dentro del intervalo

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Esta es la comprobación principal del ejemplo:

* si la hora actual está dentro de la sesión;
* se considera que se permite operar.

Si la hora actual queda fuera del intervalo, el trading está cerrado.

---

### 5️⃣ Gestionar la ausencia de una sesión de trading

```python
except Exception:
    return False
```

Si:

* la sesión no existe;
* el día no es hábil;
* no está disponible el índice de la sesión.

La función devuelve `False`.

La ausencia de una sesión de trading se considera una situación normal.

---

## Resumen

En este ejemplo, `symbol_info_session_trade()` comprueba si se permite operar con el símbolo en el momento actual.

El método devuelve los límites horarios de una sesión de trading. El código que lo llama se encarga de determinar la hora actual, compararla con esos límites e interpretar el resultado.
