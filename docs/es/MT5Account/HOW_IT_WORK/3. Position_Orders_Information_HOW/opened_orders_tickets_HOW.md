## opened_orders_tickets — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método asíncrono de bajo nivel `opened_orders_tickets()` para seguir **los cambios en el estado de la cuenta mediante identificadores (tickets)**.

A diferencia de `opened_orders()`, que devuelve información detallada, este método está pensado para una **supervisión ligera de los cambios**:

* aparición de órdenes o posiciones nuevas;
* cierre de las que ya existían.

Es especialmente útil para la supervisión en segundo plano y la lógica reactiva.

---

## Firma del método

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y se llama con `await`.
* No acepta parámetros de filtrado.
* Devuelve solo identificadores (tickets).
* No incluye información detallada de las órdenes ni de las posiciones.

---

## 🧩 Ejemplo de código — Supervisar los cambios mediante tickets

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Ticket nuevo: #{ticket}")
                for ticket in closed:
                    print(f"[-] Ticket cerrado: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Este ejemplo implementa un bucle de observación sencillo para seguir los cambios en el estado de trading.

---

## 🟢 Explicación detallada

---

### 1️⃣ Guardar el estado anterior

```python
previous_tickets = set()
```

* Se utiliza un `set` para comparar los valores rápidamente.
* Aquí se guardan los tickets de la iteración anterior.

---

### 2️⃣ Obtener la lista actual de tickets

```python
data = await account.opened_orders_tickets()
```

En este paso:

* se realiza una llamada asíncrona;
* el servidor devuelve:

  * `opened_orders_tickets`;
  * `opened_position_tickets`.

Son dos listas independientes de identificadores numéricos.

---

### 3️⃣ Combinar las órdenes y las posiciones

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

En este paso:

* se combinan las listas;
* se convierten en un `set`;
* se forma el estado actual de los tickets de la cuenta.

---

### 4️⃣ Comparar los estados

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Se utilizan operaciones habituales entre conjuntos:

* `new`: tickets que aparecieron desde la última consulta;
* `closed`: tickets que ya no aparecen.

---

### 5️⃣ Reaccionar a los cambios

```python
for ticket in new:
    print(f"[+] Ticket nuevo: #{ticket}")
```

El código de la aplicación:

* decide cómo reaccionar;
* puede registrar el cambio, actualizar la interfaz o activar otra lógica.

El método de la API no interpreta los cambios.

---

### 6️⃣ Actualizar el estado

```python
previous_tickets = current_tickets
```

El estado actual se guarda para compararlo en la siguiente iteración del bucle.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`opened_orders_tickets()`:**

* devuelve únicamente los identificadores de órdenes y posiciones;
* no incluye precios, volúmenes ni beneficios;
* no sigue los cambios a lo largo del tiempo.

**`monitor_tickets()`:**

* implementa el bucle de consulta;
* compara los estados;
* determina qué apareció o desapareció;
* toma las decisiones correspondientes.

---

## Resumen

Este ejemplo muestra el patrón de **supervisión ligera del estado**:

> **obtener identificadores → comparar estados → reaccionar a los cambios**

`opened_orders_tickets()` proporciona los datos mínimos para seguir los cambios; el código de la aplicación implementa la supervisión y la interpretación.