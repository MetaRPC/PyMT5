## opened_orders — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método asíncrono de bajo nivel `opened_orders()` para obtener **una instantánea del estado actual de la cuenta de trading**:

* la lista de órdenes pendientes;
* la lista de posiciones abiertas.

El método sirve para supervisar la cuenta, mostrar el estado de trading y tomar decisiones posteriores.

---

## Firma del método

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y se llama con `await`.
* `sort_mode` afecta **solo al orden de las órdenes pendientes**.
* Las posiciones se devuelven sin ordenar.
* El método devuelve un único objeto con el estado agregado.

---

## 🧩 Ejemplo de código — Obtener las órdenes pendientes y las posiciones abiertas

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Órdenes pendientes: {len(data.opened_orders)}")
print(f"Posiciones abiertas: {len(data.position_infos)}")

# Mostrar las posiciones
for pos in data.position_infos:
    print(
        f"Posición #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lotes @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Mostrar las órdenes
for order in data.opened_orders:
    print(
        f"Orden #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lotes @ {order.price_open}"
    )
```

Este ejemplo muestra cómo trabajar con el resultado sin aplicar filtros ni transformaciones adicionales.

---

## 🟢 Explicación detallada

---

### 1️⃣ Llamar al método opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

En este paso:

* se realiza una solicitud asíncrona;
* el servidor forma el estado actual de trading de la cuenta;
* los datos se devuelven en un único objeto.

Este objeto representa **una instantánea del estado en un momento concreto**.

---

### 2️⃣ Estructura del resultado

La respuesta contiene dos listas independientes:

```python
data.opened_orders     # órdenes pendientes
data.position_infos    # posiciones abiertas
```

Son entidades distintas:

* las posiciones son operaciones que ya se han abierto;
* las órdenes son instrucciones pendientes de ejecución.

Se devuelven juntas porque reflejan el estado de la cuenta en el mismo momento.

---

### 3️⃣ Contar las órdenes y las posiciones

```python
len(data.opened_orders)
len(data.position_infos)
```

En este paso:

* el servidor ya ha formado las listas;
* el cliente solo cuenta sus elementos.

El método no filtra ni oculta datos.

---

### 4️⃣ Recorrer las posiciones abiertas

```python
for pos in data.position_infos:
```

Cada elemento de la lista de posiciones contiene campos como:

* `ticket`: identificador de la posición;
* `symbol`: instrumento de trading;
* `volume`: volumen de la posición;
* `price_open`: precio de apertura;
* `profit`: beneficio o pérdida actual.

El código de la aplicación:

* elige los campos que necesita;
* decide cómo mostrarlos;
* decide cuáles son importantes.

---

### 5️⃣ Recorrer las órdenes pendientes

```python
for order in data.opened_orders:
```

Las órdenes pendientes:

* no tienen beneficio actual;
* utilizan `volume_initial` en lugar de `volume`;
* son entidades distintas de las posiciones.

Por eso el método devuelve dos listas diferentes.

---

### 6️⃣ Función del parámetro sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Ten en cuenta que:

* la ordenación se aplica **solo a las órdenes pendientes**;
* las posiciones no se ordenan;
* la ordenación se realiza en el servidor.

El cliente recibe la lista de órdenes ya ordenada.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`opened_orders()`:**

* devuelve el estado actual de las órdenes y las posiciones;
* agrega los datos en el servidor;
* no filtra ni analiza los datos;
* no toma decisiones de trading.

**Código de la aplicación:**

* decide qué campos utilizar;
* decide cómo mostrar los datos;
* decide qué acciones realizar después.

---

## Resumen

Este ejemplo muestra el patrón básico para trabajar con métodos agregados de bajo nivel:

> **obtener una instantánea del estado → analizar los datos → decidir**

`opened_orders()` proporciona el estado actual de trading. El análisis y las acciones posteriores corresponden al código de la aplicación.