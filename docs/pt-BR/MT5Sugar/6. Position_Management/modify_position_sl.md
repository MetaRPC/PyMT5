# Modify Position Stop Loss Only (`modify_position_sl`)

> **Método Sugar:** Método de conveniência para modificar apenas o Stop Loss de uma posição.

**Informações da API:**

* **Método:** `sugar.modify_position_sl(ticket, sl)`
* **Retorna:** `True` se modificada com sucesso, `False` caso contrário
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Parâmetros de Entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Sim | - | Número do ticket da posição |
| `sl` | `float` | Sim | - | Novo preço de Stop Loss |

---

## Valor de Retorno

| Tipo | Descrição |
|------|-------------|
| `bool` | `True` se a modificação for bem-sucedida (return_code == 10009), `False` caso contrário |

**Lança:**
- `ValueError` se a posição com o ticket fornecido não for encontrada

---

## 🏛️ Essencial

**O que faz:**

- Modifica apenas o preço do Stop Loss
- Mantém o Take Profit inalterado
- Wrapper de conveniência em torno de `modify_position_sltp()`
- Sintaxe mais limpa para modificações apenas de SL

**Comportamentos principais:**

- O Take Profit permanece inalterado
- Deve respeitar o nível mínimo de stop do broker
- O SL deve ser válido para a direção da posição
- Internamente chama `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ Nos Bastidores

```
MT5Sugar.modify_position_sl()
    ↓ chama
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ obtém a posição
MT5Service.get_opened_orders()
    ↓ monta OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar chama modify_position_sltp() com o parâmetro sl e tp=None
2. Veja [modify_position_sltp](modify_position_sltp.md) para a cadeia completa
3. O valor do Take Profit é preservado da posição atual

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Chamada interna: `src/pymt5/mt5_sugar.py:1196`

---

## Quando Usar

**Use `modify_position_sl()` quando:**

- Precisar alterar apenas o Stop Loss
- Implementar trailing stops
- Mover o SL para break-even
- O Take Profit deve permanecer inalterado

**Não use quando:**

- Precisar modificar tanto SL quanto TP (use `modify_position_sltp()`)
- Quiser modificar apenas o TP (use `modify_position_tp()`)

---

## 🔗 Exemplos

### Exemplo 1: Mover o SL para Break-Even

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre a posição em 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Aguarda 30 pips de lucro
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Move o SL para break-even (TP permanece no alvo original)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL movido para break-even: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Exemplo 2: Apertar o Stop Loss

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre com SL de 50 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"SL inicial: {initial_sl}")

    # Depois de algum tempo, aperta para 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL apertado para: {new_sl}")

```

### Exemplo 3: Trailing Stop Simples

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre a posição
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # SL inicial
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Acompanha o stop (trail)
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Só move o SL para cima
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL acompanhado até: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Armadilhas Comuns

**Armadilha 1: Esquecer que o TP permanece inalterado**
```python
# Se a posição tinha TP em 1.0950, ele permanece em 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# O TP continua em 1.0950, não foi removido
```

**Solução:** Para modificar também o TP, use modify_position_sltp()
```python
# Modifica ambos
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Armadilha 2: Direção errada do SL**
```python
# Posição BUY em 1.0850
ticket = await sugar.buy_market()

# ERRO: SL acima do preço de entrada
await sugar.modify_position_sl(ticket, sl=1.0900)  # Direção errada
```

**Solução:** Lembre-se de BUY: SL abaixo da entrada
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Correto
```

**Armadilha 3: Não verificar o valor de retorno**
```python
# A modificação pode falhar (limites do broker, etc.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# O SL pode não ter mudado se falhou
```

**Solução:** Verifique o valor de retorno
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("Falha na modificação do SL")
```

---

## Dicas Profissionais

**Dica 1: Remova o SL definindo-o como 0**
```python
# Remove o Stop Loss (mantém o TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Dica 2: Modifique o SL em lote para todas as posições**
```python
# Move todas as posições para break-even
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Move o SL para o preço de entrada
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Posição #{pos.ticket} movida para break-even")
```

**Dica 3: Aperto incremental do SL**
```python
# Aperta o SL gradualmente conforme o preço se move
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Progressivamente mais apertado

for new_sl in stops:
    # Aguarda o preço justificar um SL mais apertado
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL apertado para {new_sl}")
```

---

## 📚 Veja Também

- [modify_position_tp](modify_position_tp.md) - Modificar apenas o Take Profit
- [modify_position_sltp](modify_position_sltp.md) - Modificar SL e TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Abrir com SL/TP
- [close_position](close_position.md) - Fechar posição
