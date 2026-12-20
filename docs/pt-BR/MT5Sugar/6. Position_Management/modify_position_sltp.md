# Modify Position SL/TP (`modify_position_sltp`)

> **Método Sugar:** Modifica o Stop Loss e/ou o Take Profit de uma posição aberta.

**Informações da API:**

* **Método:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Retorna:** `True` se modificada com sucesso, `False` caso contrário
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Parâmetros de Entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Sim | - | Número do ticket da posição |
| `sl` | `Optional[float]` | Não | `None` | Novo preço de Stop Loss (None para manter o atual) |
| `tp` | `Optional[float]` | Não | `None` | Novo preço de Take Profit (None para manter o atual) |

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

- Obtém a posição atual pelo ticket
- Modifica o Stop Loss e/ou o Take Profit
- Preserva os valores não modificados
- Valida a modificação com o terminal

**Comportamentos principais:**

- Passe `None` para manter o SL ou o TP atual inalterado
- Deve respeitar o nível mínimo de stop do broker
- SL/TP devem ser válidos para a direção da posição
- Retorna False se a modificação falhar

---

## ⚡ Nos Bastidores

```
MT5Sugar.modify_position_sltp()
    ↓ obtém a posição
MT5Service.get_opened_orders()
    ↓ encontra a posição, preserva SL/TP atuais
    ↓ monta OrderModifyRequest
MT5Service.modify_order()
    ↓ chama
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar obtém todas as posições via Service.get_opened_orders()
2. O Sugar procura a posição com o ticket correspondente
3. Se não encontrada, lança ValueError
4. O Sugar preserva o SL/TP atual se os novos valores forem None
5. O Sugar cria OrderModifyRequest com o ticket e o novo SL/TP
6. O Sugar chama Service.modify_order()
7. O Service encaminha para Account.order_modify()
8. Retorna True se returned_code == 10009, False caso contrário

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Quando Usar

**Use `modify_position_sltp()` quando:**

- Ajustar o Stop Loss após a posição entrar em lucro
- Definir o Take Profit após abrir a posição
- Implementar estratégias de trailing stop
- Ajustes de gestão de risco

**Não use quando:**

- Quiser modificar apenas o SL (use `modify_position_sl()` por clareza)
- Quiser modificar apenas o TP (use `modify_position_tp()` por clareza)
- A posição já estiver fechada

---

## 🔗 Exemplos

### Exemplo 1: Adicionar SL/TP a uma Posição Existente

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre a posição sem SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Posição aberta: #{ticket}")

    # Adiciona SL/TP após a abertura
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss em 1.0800
        tp=1.0950   # Take Profit em 1.0950
    )

    if success:
        print("SL/TP adicionados com sucesso")
    else:
        print("Falha ao adicionar SL/TP")

```

### Exemplo 2: Mover o Stop Loss para Break-Even

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre posição BUY em 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # SL inicial de 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Monitora a posição
    while True:
        current_price = await sugar.get_bid()

        # Move o SL para break-even quando estiver com 30 pips de lucro
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Move o SL para a entrada (break-even)
                tp=None          # Mantém o TP inalterado
            )

            if success:
                print("Stop Loss movido para break-even")
                break

        await asyncio.sleep(5)

```

### Exemplo 3: Trailing Stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre posição BUY
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # SL inicial de 50 pips

    # Define o SL inicial
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Acompanha o stop (trail)
    while True:
        current_price = await sugar.get_bid()

        # Atualiza o melhor preço
        if current_price > best_price:
            best_price = current_price

            # Calcula o novo SL
            new_sl = best_price - trailing_distance

            # Só move o SL para cima, nunca para baixo
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL acompanhado até {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Armadilhas Comuns

**Armadilha 1: Direção errada do SL/TP**
```python
# Posição BUY aberta em 1.0850
ticket = await sugar.buy_market()

# ERRO: SL acima da entrada, TP abaixo da entrada (invertidos!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # ERRADO: SL acima da entrada
    tp=1.0800   # ERRADO: TP abaixo da entrada
)
# A modificação provavelmente falhará
```

**Solução:** Lembre-se de BUY: SL abaixo, TP acima
```python
# Posição BUY em 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Correto: SL abaixo da entrada
    tp=1.0950   # Correto: TP acima da entrada
)
```

**Armadilha 2: Não tratar posição não encontrada**
```python
# Posição já fechada ou ticket inválido
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Solução:** Verifique primeiro se a posição existe
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Posição {ticket} não encontrada")
```

**Armadilha 3: SL/TP próximos demais do preço atual**
```python
# O broker exige um nível mínimo de stop de 10 pips
bid = await sugar.get_bid()  # 1.0850

# ERRO: SL a apenas 2 pips de distância (o mínimo do broker é 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Próximo demais!
)
# Retorna False
```

**Solução:** Respeite o nível mínimo de stop do broker
```python
bid = await sugar.get_bid()

# Use pelo menos o mínimo do broker (ex.: 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips de distância
)
```

---

## Dicas Profissionais

**Dica 1: Modifique apenas o que você precisa**
```python
# Modifica apenas o SL, mantém o TP inalterado
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Modifica apenas o TP, mantém o SL inalterado
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Modifica ambos
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Dica 2: Remova SL/TP definindo-os como 0**
```python
# Remove o Stop Loss e o Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Dica 3: Modifique múltiplas posições em lote**
```python
# Modifica o SL de todas as posições
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Move o SL para break-even em todas as posições lucrativas
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Preço de entrada
            tp=None
        )
        print(f"Posição #{pos.ticket} movida para break-even")
```

---

## 📚 Veja Também

- [modify_position_sl](modify_position_sl.md) - Modificar apenas o Stop Loss
- [modify_position_tp](modify_position_tp.md) - Modificar apenas o Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Abrir com SL/TP
- [close_position](close_position.md) - Fechar posição completamente
