# Obter Todas as Posições Abertas (`get_open_positions`)

> **Método Sugar:** Retorna a lista de todas as posições atualmente abertas.

**Informações da API:**

* **Método:** `sugar.get_open_positions()`
* **Retorna:** Lista de objetos de posição
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def get_open_positions(self)
```

---

## 🔽 Parâmetros de Entrada

Nenhum

---

## Valor de Retorno

| Tipo | Descrição |
|------|-------------|
| `list[PositionInfo]` | Lista de todas as posições abertas (lista vazia se nenhuma) |

---

## 🏛️ Fundamentos

**O que faz:**

- Busca todas as posições atualmente abertas no terminal
- Retorna como uma lista Python
- Cada posição contém informações completas (ticket, símbolo, volume, lucro, etc.)
- Retorna uma lista vazia se não houver posições abertas

**Comportamentos principais:**

- Retorna objetos de posição reais (não um resumo)
- A lista pode estar vazia (sem posições)
- Cada posição tem: ticket, symbol, type, volume, price_open, profit, sl, tp, etc.
- Ordenada pelo modo de ordenação padrão (0)

---

## ⚡ Nos Bastidores

```
MT5Sugar.get_open_positions()
    ↓ chama
MT5Service.get_opened_orders(sort_mode=0)
    ↓ chama
MT5Account.opened_orders()
    ↓ protobuf gRPC
TradingHelperService.OpenedOrders()
    ↓ Terminal MT5
    ↓ retorna a lista position_infos
```

**Cadeia de chamadas:**

1. Sugar chama Service.get_opened_orders() com sort_mode=0
2. Service encaminha para Account.opened_orders()
3. Account envia a solicitação gRPC ao terminal
4. O terminal retorna todas as posições abertas
5. Sugar converte para uma lista Python a partir de position_infos
6. Retorna a lista (pode estar vazia)

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Quando Usar

**Use `get_open_positions()` quando:**

- Precisar iterar por todas as posições
- Verificar os detalhes das posições
- Construir filtros de posição personalizados
- Monitorar todas as negociações ativas

**Não use quando:**

- Precisar apenas da contagem de posições (use `count_open_positions()`)
- Apenas verificar se existem posições (use `has_open_position()`)
- Precisar apenas de uma posição específica (use `get_position_by_ticket()`)

---

## 🔗 Exemplos

### Exemplo 1: Listar Todas as Posições

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtém todas as posições
    positions = await sugar.get_open_positions()

    if not positions:
        print("Nenhuma posição aberta")
    else:
        print(f"Posições abertas: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Lucro: ${pos.profit:.2f}")

# Saída:
# Posições abertas: 3
# #123456: EURUSD 0.1 lots, Lucro: $12.50
# #123457: GBPUSD 0.05 lots, Lucro: -$5.30
# #123458: USDJPY 0.2 lots, Lucro: $25.80
```

### Exemplo 2: Calcular Estatísticas

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # Calcula as estatísticas
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Total de posições: {len(positions)}")
        print(f"Volume total: {total_volume} lots")
        print(f"Lucro total: ${total_profit:.2f}")
        print(f"Lucrativas: {profitable}, Com prejuízo: {losing}")
```

### Exemplo 3: Fechar Todas as Posições Lucrativas

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Fechada #{pos.ticket} com ${pos.profit:.2f} de lucro")

    print(f"Fechadas {closed_count} posições lucrativas")
```

---

## Armadilhas Comuns

**Armadilha 1: Assumir que a lista de posições nunca está vazia**
```python
# ERRO: Trava se não houver posições
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError se estiver vazia
```

**Solução:** Sempre verifique se a lista está vazia
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Nenhuma posição aberta")
```

**Armadilha 2: Modificar durante a iteração**
```python
# ERRO: Modificar a lista durante a iteração
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # A lista pode mudar durante a iteração
```

**Solução:** Itere sobre uma cópia ou colete os tickets primeiro
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Armadilha 3: Não tratar os tipos de posição**
```python
# Tratar todas as posições como BUY
for pos in positions:
    # pos.type pode ser SELL!
    pass
```

**Solução:** Verifique o tipo da posição
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"Posição BUY: {pos.symbol}")
    else:  # SELL
        print(f"Posição SELL: {pos.symbol}")
```

---

## Dicas Profissionais

**Dica 1: Filtrar por múltiplos critérios**
```python
positions = await sugar.get_open_positions()

# Obtém posições EUR grandes e lucrativas
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Encontradas {len(eur_profitable)} posições EUR grandes e lucrativas")
```

**Dica 2: Agrupar por símbolo**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Agrupa as posições por símbolo
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**Dica 3: Ordenar por lucro**

```python
positions = await sugar.get_open_positions()

# Ordena por lucro (decrescente)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Melhores desempenhos:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Veja Também

- [get_position_by_ticket](get_position_by_ticket.md) - Obtém uma posição específica
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filtra por símbolo
- [count_open_positions](count_open_positions.md) - Obtém a contagem de posições
- [has_open_position](has_open_position.md) - Verifica se existem posições
