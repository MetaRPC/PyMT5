## symbol_name — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo obtener **nombres de símbolos de trading por índice** mediante el método asíncrono de bajo nivel `symbol_name()` y cómo crear de forma segura una lista de símbolos gestionando los errores.

El método `symbol_name()` es sencillo: devuelve el nombre del símbolo correspondiente a un índice. En la práctica, casi siempre se utiliza **junto con `symbols_total()`** y dentro de un bucle.

---

## Firma del método

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y se llama con `await`.
* `index`: índice del símbolo (empieza en `0`).
* `selected` determina de qué lista se obtiene el símbolo:

  * `True`: solo símbolos de Observación del mercado (Market Watch);
  * `False`: todos los símbolos disponibles.
* El método devuelve un objeto con el nombre del símbolo.

---

## 🧩 Ejemplo de código — Obtener la lista de símbolos de forma segura

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Error al obtener el símbolo del índice {i}: {e}")
                continue

        print(f"Se obtuvieron {len(symbols)} de {total} símbolos")

    except Exception as e:
        print(f"Error al obtener la cantidad de símbolos: {e}")

    return symbols
```

Este ejemplo muestra una forma tolerante a errores de recorrer la lista de símbolos.

---

## 🟢 Explicación detallada

---

### 1️⃣ Obtener la cantidad de símbolos

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

En este paso:

* se realiza una llamada independiente de bajo nivel;
* el servidor devuelve la cantidad total de símbolos;
* este valor se utiliza como límite del bucle.

Sin este paso, no se puede utilizar correctamente `symbol_name()` para recorrer la lista.

---

### 2️⃣ Recorrer los índices

```python
for i in range(total):
```

El código recorre todos los índices disponibles:

* cada índice corresponde a un símbolo;
* el servidor determina el orden.

Los índices no son identificadores estables de los símbolos.

---

### 3️⃣ Obtener el nombre del símbolo por índice

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

En este paso:

* se realiza una llamada asíncrona;
* el servidor devuelve el nombre del símbolo correspondiente al índice indicado;
* el nombre está en el campo `symbol_data.name`.

El método no devuelve información adicional sobre el símbolo.

---

### 4️⃣ Gestionar errores localmente

```python
except Exception as e:
    print(f"Error al obtener el símbolo del índice {i}: {e}")
    continue
```

Aquí se aplica una lógica de protección importante:

* un error al obtener un símbolo no interrumpe todo el proceso;
* se omite el índice problemático;
* el bucle continúa.

Esto es especialmente útil con listas de símbolos grandes.

---

### 5️⃣ Gestionar errores al obtener la cantidad de símbolos

```python
except Exception as e:
    print(f"Error al obtener la cantidad de símbolos: {e}")
```

Si no se puede obtener la cantidad total de símbolos:

* no es posible continuar el recorrido;
* la función devuelve una lista vacía.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`symbol_name()`**:

* devuelve el nombre del símbolo por índice;
* no conoce la cantidad total de símbolos;
* no gestiona el recorrido de la lista;
* no gestiona los errores de iteración.

**`get_symbols_safe()`**:

* obtiene la cantidad de símbolos;
* gestiona el bucle;
* gestiona los errores;
* construye la lista final.

---

## Resumen

Este ejemplo muestra el patrón habitual para trabajar con métodos de bajo nivel basados en índices:

> **obtener la cantidad → recorrer → gestionar errores → recopilar resultados**

`symbol_name()` proporciona acceso básico a los datos. El código de la aplicación se encarga del recorrido y de recuperarse de los errores.
