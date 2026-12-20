# Propiedad balance (`balance`)

> **Propiedad asíncrona:** sintaxis alternativa para `get_balance()`.

**Información de la API:**

* **Propiedad:** `await sugar.balance`
* **Devuelve:** balance actual como `float`.
* **Capa:** alta (`MT5Sugar`).

---

## Firma de la propiedad

```python
@property
async def balance(self) -> float
```


---

## ℹ️ Entrada y salida

| Entrada | Tipo | Descripción |
|---------|------|-------------|
| *Ninguna* | — | No se requieren parámetros. |

| Salida | Tipo | Descripción |
|--------|------|-------------|
| `balance` | `float` | Balance actual de la cuenta. |

---

## 🏛️ Conceptos básicos

* **Qué es:** sintaxis de propiedad de Python para obtener el balance.
* **Para qué sirve:** ofrece una sintaxis más concisa y propia de Python que `get_balance()`.
* **Diferencia:** `await sugar.balance` y `await sugar.get_balance()` devuelven el mismo resultado.

---

## ⚡ Funcionamiento interno

```
await sugar.balance
    ↓ llama internamente a
sugar.get_balance()
    ↓ llama a
MT5Service.get_account_summary()
    ↓ llama a
MT5Account.account_summary()
    ↓ protobuf por gRPC
Terminal MT5
```


**Qué ocurre:**

1. La propiedad reenvía la llamada a `get_balance()`.
2. La secuencia es la misma que al llamar directamente al método.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Cuándo utilizarla

- **Sintaxis más concisa:** si prefieres acceder al valor como propiedad.
- **Acceso rápido:** para escribir menos al comprobar el balance.
- **Estilo Python:** cuando te resulte más natural la sintaxis de propiedades.

---

## 🔗 Ejemplos de uso

### 1) Sintaxis de propiedad y de método

```python
# Con la propiedad (más conciso)
balance = await sugar.balance
print(f"Saldo: ${balance:.2f}")

# Con el método (forma tradicional)
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")

# Ambas formas son equivalentes
```


### 2) Utilizarla en expresiones

```python
# La sintaxis de propiedad es más concisa
if await sugar.balance < 1000:
    print("Balance bajo")

# Equivalente con la sintaxis de método
if await sugar.get_balance() < 1000:
    print("Balance bajo")
```


### 3) Consultar varias propiedades

```python
# Sintaxis concisa con propiedades
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Saldo: ${balance:.2f}")
print(f"Capital: ${equity:.2f}")
print(f"Beneficio: ${profit:+.2f}")
```


---

## Propiedades relacionadas

**Otras propiedades asíncronas:**

* `equity`: capital actual.
* `margin`: margen utilizado.
* `free_margin`: margen libre.
* `margin_level`: nivel de margen, en porcentaje.
* `profit`: beneficio o pérdida flotante.

**Métodos equivalentes:**

* `get_balance()`: mismo resultado, sintaxis de método.
* `get_account_info()`: obtener todos los datos de la cuenta de una vez.

---

## Errores frecuentes

### 1) Olvidar await

```python
# INCORRECTO: falta await
balance = sugar.balance  # Devuelve una corrutina

# CORRECTO: utiliza await con la propiedad asíncrona
balance = await sugar.balance
```


### 2) Intentar asignar un valor a la propiedad

```python
# INCORRECTO: la propiedad es de solo lectura
sugar.balance = 10000  # No está permitido

# Las propiedades sirven para LEER valores
balance = await sugar.balance  # Correcto
```


---

## Consejos

1. **Elige el estilo que prefieras:** propiedades y métodos ofrecen el mismo resultado.
2. **Sigue siendo asíncrona:** debes utilizar `await`, igual que con los métodos.
3. **Solo lectura:** no puedes asignar valores mediante estas propiedades.
4. **Compatibilidad con el IDE:** aparecen en el autocompletado.
5. **Utiliza `get_account_info()`:** es más práctico si necesitas varios valores.

---

## 📚 Véase también

- [get_balance](get_balance.md): acceder al balance mediante un método.
- [get_equity](get_equity.md): obtener el capital (balance más P/L flotante).
