# Close Position Completely (`close_position`)

> **Método Sugar:** Fecha uma posição aberta pelo número do ticket em uma única chamada.

**Informações da API:**

* **Método:** `sugar.close_position(ticket: int)`
* **Retorna:** `True` se fechada com sucesso, `False` caso contrário
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Parâmetros de Entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Sim | - | Número do ticket da posição a fechar |

---

## Valor de Retorno

| Tipo | Descrição |
|------|-------------|
| `bool` | `True` se a posição foi fechada (return_code == 10009), `False` caso contrário |

---

## 🏛️ Essencial

**O que faz:**

- Fecha a posição inteira pelo número do ticket
- Cria uma ordem de mercado oposta automaticamente (BUY→SELL, SELL→BUY)
- Retorna o status booleano de sucesso
- Valida o código de retorno do terminal

**Comportamentos principais:**

- Posições BUY são fechadas com SELL no preço BID
- Posições SELL são fechadas com BUY no preço ASK
- Retorna False se o fechamento falhar (sem exceção)
- A posição é removida do terminal em caso de sucesso

---

## ⚡ Nos Bastidores

```
MT5Sugar.close_position()
    ↓ monta OrderCloseRequest
MT5Service.close_order()
    ↓ chama
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar cria OrderCloseRequest com o ticket
2. O Sugar chama Service.close_order()
3. O Service encaminha para Account.order_close()
4. O Account envia a solicitação gRPC ao terminal
5. O terminal cria uma ordem de mercado oposta para fechar a posição
6. O Sugar verifica return_code == 10009 (TRADE_RETCODE_DONE)
7. Retorna True em caso de sucesso, False em caso de falha

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Quando Usar

**Use `close_position()` quando:**

- Precisar sair completamente de uma posição
- Realizar lucro ou cortar perdas manualmente
- Fechamento de emergência de posição
- Limpeza de fim de sessão de trading

**Não use quando:**

- Quiser um fechamento parcial (use `close_position_partial()`)
- Quiser fechar todas as posições (use `close_all_positions()`)
- A posição já estiver fechada

---

## 🔗 Exemplos

### Exemplo 1: Fechamento Básico de Posição

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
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
    print(f"Posição aberta: #{ticket}")

    # Fecha a posição
    success = await sugar.close_position(ticket)

    if success:
        print(f"Posição #{ticket} fechada com sucesso")
    else:
        print(f"Falha ao fechar a posição #{ticket}")
```

### Exemplo 2: Fechar com Verificação de Lucro

```python
async def close_with_profit_check():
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

    # Monitora o lucro
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Lucro atual: ${profit:.2f}")

        # Fecha se o lucro >= $50 ou o prejuízo >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Posição fechada em ${profit:.2f}")
                break
            else:
                print("Falha no fechamento, tentando novamente...")

        await asyncio.sleep(5)
```

### Exemplo 3: Fechar Múltiplas Posições

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre múltiplas posições
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Posição {i+1}: #{ticket}")

    # Fecha cada posição
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Fechada #{ticket}")
        else:
            print(f"Falha #{ticket}")
```

---

## Armadilhas Comuns

**Armadilha 1: Não verificar o valor de retorno**
```python
# RUIM: Assumir que o fechamento sempre tem sucesso
await sugar.close_position(ticket)
# A posição pode continuar aberta se o fechamento falhar!
```

**Solução:** Sempre verifique o valor de retorno
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Falha ao fechar a posição {ticket}")
    # Trate a falha (tentar novamente, alertar, etc.)
```

**Armadilha 2: Tentar fechar uma posição já fechada**
```python
# Fecha a posição
await sugar.close_position(ticket)

# ERRO: Tentar fechar novamente
await sugar.close_position(ticket)  # Retorna False
```

**Solução:** Rastreie as posições fechadas
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Depois: verifique antes de fechar
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Armadilha 3: Ignorar as condições de mercado**
```python
# Mercado fechado no fim de semana
success = await sugar.close_position(ticket)  # Retorna False
```

**Solução:** Verifique o horário de mercado ou trate com cuidado
```python
success = await sugar.close_position(ticket)

if not success:
    # Pode ser mercado fechado, problema de conexão, etc.
    print("Falha no fechamento - verifique o status do mercado")
```

---

## Dicas Profissionais

**Dica 1: Use com try-except para maior robustez**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Posição fechada")
    else:
        print("Fechamento retornou False")

except Exception as e:
    print(f"Exceção durante o fechamento: {e}")
```

**Dica 2: Combine com a verificação do lucro da posição**
```python
# Obtém o lucro final antes de fechar
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Fechada com lucro: ${profit:.2f}")
```

**Dica 3: Feche posições por magic number**
```python
# Obtém todas as posições
positions_data = await sugar._service.get_opened_orders()

# Fecha apenas as posições com um magic específico
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Fechada magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 Veja Também

- [close_all_positions](close_all_positions.md) - Fechar todas as posições abertas
- [close_position_partial](close_position_partial.md) - Fechar posição parcialmente
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Abrir posição BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Abrir posição SELL
