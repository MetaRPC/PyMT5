## symbol_info_tick — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método asíncrono de bajo nivel `symbol_info_tick()` para obtener el tick actual de un símbolo y realizar **una validación personalizada de los datos de mercado antes de operar**.

Un tick es la información de mercado más reciente disponible (Bid, Ask, hora, etc.). Por sí solo, no garantiza que los datos sean adecuados para operar; por eso, el ejemplo muestra cómo validarlos en el código de la aplicación.

---

## Firma del método

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y se llama con `await`.
* `symbol`: nombre del símbolo de trading.
* El método devuelve un objeto con el último tick conocido.
* El método no comprueba si los datos son correctos.

---

## 🧩 Ejemplo de código — Validar el tick antes de operar

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Precios no válidos: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread no válido: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"El tick es demasiado antiguo: {age} segundos")
                return False

        print("Validación del tick correcta")
        return True

    except Exception as e:
        print(f"Error de validación: {e}")
        return False
```

Este ejemplo muestra una comprobación de seguridad habitual que se realiza **antes de enviar operaciones de trading**.

---

## 🟢 Explicación detallada

---

### 1️⃣ Obtener el último tick

```python
tick = await account.symbol_info_tick(symbol)
```

En este paso:

* se realiza una llamada asíncrona;
* el terminal devuelve el último tick conocido del símbolo;
* el objeto `tick` contiene los precios y la hora.

El método devuelve los datos tal como están, sin interpretarlos.

---

### 2️⃣ Comprobar los precios Bid y Ask

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Se comprueba que haya precios válidos:

* los valores menores o iguales a `0` indican que no hay cotizaciones válidas;
* esos datos no se pueden utilizar para operar.

---

### 3️⃣ Comprobar el spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Aquí se comprueba que los precios sean coherentes:

* Ask debe ser mayor que Bid;
* el spread debe ser positivo.

---

### 4️⃣ Comprobar la antigüedad del tick

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

Se compara la hora del tick con la hora actual:

* `tick.time_utc` es una marca de tiempo Unix;
* la antigüedad del tick se calcula en segundos.

```python

if age > 10:
```
El ejemplo aplica una regla propia:

* un tick de más de 10 segundos se considera demasiado antiguo para operar.

---

Esta no es una regla de la API, sino una decisión del código de la aplicación.

---

### 5️⃣ Validación correcta

```python
print("Validación del tick correcta")
return True
```

Si se superan todas las comprobaciones, el tick se considera válido.

---

### 6️⃣ Gestión de errores

```python
except Exception:
    return False
```

Cualquier error al obtener o comprobar el tick impide operar según la lógica de este ejemplo.

---

## Responsabilidad del método de bajo nivel

La división de responsabilidades es clara:

**`symbol_info_tick()`**:

* devuelve el último tick;
* no comprueba si es válido;
* no evalúa la antigüedad de los datos.

**`validate_tick()`**:

* comprueba los precios;
* comprueba el spread;
* comprueba la antigüedad del tick;
* decide si se permite operar.

---

## Resumen

Este ejemplo ilustra el patrón básico para trabajar con una API de bajo nivel:

> **datos de bajo nivel → validación personalizada → decisión de trading**

`symbol_info_tick()` proporciona datos de mercado sin procesar. El código de la aplicación se encarga de interpretarlos y validarlos.
