# Colocar BUY LIMIT con SL/TP (`buy_limit_with_sltp`)

> **Método de Sugar:** coloca una orden pendiente BUY LIMIT con Stop Loss y Take Profit.

**API:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)` devuelve el ticket de la orden (`int`). Capa: HIGH (MT5Sugar).

## Firma

```python
async def buy_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

## 🔽 Parámetros

| Parámetro | Tipo | Obligatorio | Predeterminado | Descripción |
|---|---|---|---|---|
| `symbol` | `Optional[str]` | No | `None` | Símbolo; usa el predeterminado si se omite |
| `volume` | `float` | No | `0.01` | Volumen en lotes |
| `price` | `float` | Sí | `0.0` | Precio BUY LIMIT; debe estar por debajo del ASK actual |
| `sl` / `tp` | `Optional[float]` | No | `None` | Precios absolutos de SL y TP |
| `sl_pips` / `tp_pips` | `Optional[float]` | No | `None` | Distancias en pips desde el precio de entrada |
| `comment` | `str` | No | `""` | Comentario visible en el terminal |
| `magic` | `int` | No | `0` | Número mágico para identificar la orden |

Devuelve el ticket de la orden. Genera `ValueError` si falta el símbolo y no hay uno predeterminado, o `RuntimeError` si el terminal rechaza la orden (`returned_code != 10009`).

## 🏛️ Conceptos esenciales

- Coloca una orden BUY LIMIT por debajo del ASK actual.
- Envía SL/TP con la orden pendiente; los niveles se definen respecto al precio de entrada indicado.
- En una BUY, normalmente el SL está por debajo de la entrada y el TP por encima.
- Puedes indicar precios absolutos o distancias en pips.
- La orden permanece pendiente hasta que se ejecute o se cancele.

## ⚡ Qué ocurre internamente

Si se indican pips, obtiene los datos del símbolo y calcula los niveles desde `price`. Luego crea `OrderSendRequest` con `TMT5_ORDER_TYPE_BUY_LIMIT` y los valores SL/TP, y la envía mediante Service y Account al terminal.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py:984`, `src/pymt5/mt5_service.py:929`, `package/MetaRpcMT5/helpers/mt5_account.py:1713`.

## Cuándo usarlo

Úsalo para preparar una compra a un precio inferior con niveles de riesgo definidos. Para entrar inmediatamente, usa `buy_market_with_sltp()`. No lo uses si no quieres que la orden quede pendiente.

## 🔗 Ejemplos

### Orden con distancias en pips

```python
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,
    tp_pips=100,
    comment="Buy dip with protection"
)
print(f"BUY LIMIT con SL/TP colocada: #{ticket}")
```

### Orden con niveles absolutos

```python
entry_price = 1.0840
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    volume=0.1,
    sl=entry_price - 0.0050,
    tp=entry_price + 0.0100
)
```

### Varias entradas escalonadas

```python
base_price = 1.0850
grid_step = 0.0010
tickets = []
for i in range(5):
    entry_price = base_price - i * grid_step
    ticket = await sugar.buy_limit_with_sltp(
        price=entry_price,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"Grid {i + 1} at {entry_price}"
    )
    tickets.append(ticket)
```

## Errores frecuentes

- **Calcular SL/TP desde el precio actual:** las distancias en pips se calculan desde el precio de entrada de la orden límite.
- **Colocar la entrada por encima del ASK:** BUY LIMIT debe estar por debajo del ASK actual.
- **Invertir SL y TP:** en BUY, sitúa normalmente SL bajo la entrada y TP sobre ella.
- **Confundir el ticket pendiente con una posición abierta:** al colocarla, aún puede no haber posición.

## Consejos

```python
# Comprueba si el ticket aparece entre las posiciones abiertas.
# Si no aparece, la orden puede seguir pendiente, haberse cancelado o no haberse ejecutado.
positions = await sugar._service.get_opened_orders()
is_open = any(pos.ticket == ticket for pos in positions.position_infos)
print("Posición abierta" if is_open else "No aparece como posición abierta")
```

## 📚 Véase también

- [sell_limit_with_sltp](sell_limit_with_sltp.md): SELL LIMIT con SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md): BUY a mercado con SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md): BUY LIMIT sin SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md): modificar SL/TP de una posición abierta
