# Close All Positions (`close_all_positions`)

> **Método Sugar:** Fecha todas as posições abertas, opcionalmente filtradas por símbolo.

**Informações da API:**

* **Método:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Retorna:** Número de posições fechadas (`int`)
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Parâmetros de Entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Não | `None` | Se especificado, fecha apenas as posições deste símbolo |

---

## Valor de Retorno

| Tipo | Descrição |
|------|-------------|
| `int` | Número de posições fechadas com sucesso |

---

## 🏛️ Essencial

**O que faz:**

- Obtém todas as posições abertas do terminal
- Fecha cada posição uma a uma
- Opcionalmente filtra por símbolo
- Continua fechando mesmo que algumas falhem

**Comportamentos principais:**

- Retorna a contagem de posições fechadas com sucesso
- Filtra por símbolo se fornecido
- Continua em caso de falhas individuais (erro registrado em log)
- Seguro para uma lista de posições vazia (retorna 0)

---

## ⚡ Nos Bastidores

```
MT5Sugar.close_all_positions()
    ↓ obtém todas as posições
MT5Service.get_opened_orders()
    ↓ itera e fecha cada uma
MT5Sugar.close_position() (para cada)
    ↓ chama
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar chama Service.get_opened_orders() para obter todas as posições
2. O Sugar itera pela lista position_infos
3. Se um filtro de símbolo for fornecido, pula as posições que não correspondem ao símbolo
4. Para cada posição, chama close_position() internamente
5. Conta os fechamentos bem-sucedidos (onde close_position retornou True)
6. Continua mesmo que fechamentos individuais falhem (registra o erro em log)
7. Retorna a contagem total de fechamentos bem-sucedidos

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Fechamento interno: `src/pymt5/mt5_sugar.py:1141`

---

## Quando Usar

**Use `close_all_positions()` quando:**

- Limpeza de fim de dia/sessão de trading
- Saída de emergência de todas as posições
- Reinício ou reset da estratégia
- Gestão de risco em toda a conta

**Não use quando:**

- Quiser fechar uma posição específica (use `close_position()`)
- Precisar de fechamentos parciais (use `close_position_partial()`)
- Quiser manter algumas posições abertas

---

## 🔗 Exemplos

### Exemplo 1: Fechar Todas as Posições (Sem Filtro)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre várias posições
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Posições abertas: #{ticket1}, #{ticket2}, #{ticket3}")

    # Fecha todas as posições
    closed_count = await sugar.close_all_positions()

    print(f"{closed_count} posições fechadas")

# Saída:
# Posições abertas: #123456, #123457, #123458
# 3 posições fechadas
```

### Exemplo 2: Fechar Posições de um Símbolo Específico

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Abre posições em diferentes símbolos
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Fecha apenas as posições de EURUSD
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"{eurusd_closed} posições de EURUSD fechadas")
    print("Posição de GBPUSD ainda aberta")

# Saída:
# 2 posições de EURUSD fechadas
# Posição de GBPUSD ainda aberta
```

### Exemplo 3: Limpeza de Fim de Dia

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Lógica de trading ao longo do dia...
    # (abrir posições, monitorar, etc.)

    # Às 17h, fecha todas as posições
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 17:00

        if now >= close_time:
            print("Fim do dia - fechando todas as posições")

            closed_count = await sugar.close_all_positions()
            print(f"{closed_count} posições fechadas")

            # Mostra o saldo final
            balance = await sugar.get_balance()
            print(f"Saldo final: ${balance}")

            break

        await asyncio.sleep(60)  # Verifica a cada minuto
```

---

## Armadilhas Comuns

**Armadilha 1: Esperar que todas as posições fechem**
```python
# Algumas posições podem falhar ao fechar
closed = await sugar.close_all_positions()

# Se você tinha 5 posições, closed pode ser 4 ou 3
# (algumas podem falhar devido a condições de mercado, etc.)
```

**Solução:** Verifique o valor de retorno e confirme
```python
# Obtém a contagem antes de fechar
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Fecha todas
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Aviso: apenas {closed_count}/{initial_count} fechadas")
    # Tentar novamente ou investigar
```

**Armadilha 2: Fechar posições com ordens pendentes**
```python
# close_all_positions() fecha apenas POSIÇÕES, não ORDENS PENDENTES
await sugar.buy_limit(price=1.0840)  # Ordem pendente
await sugar.buy_market()              # Posição aberta

closed = await sugar.close_all_positions()  # Fecha apenas a posição
# Ordem pendente ainda ativa!
```

**Solução:** Cancele as ordens pendentes separadamente
```python
# Fecha as posições
await sugar.close_all_positions()

# Nota: close_all_positions() fecha apenas posições abertas; ordens pendentes
# não são afetadas e devem ser canceladas pela camada service/account.
```

**Armadilha 3: Não tratar falhas parciais**
```python
# Se 1 de 5 falhar, você pode não perceber
closed = await sugar.close_all_positions()
# Continua silenciosamente, retorna 4 em vez de 5
```

**Solução:** Registre em log e verifique
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Falha ao fechar {initial - closed} posições")

    # Verifica quais posições restam
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Posição #{pos.ticket} ainda aberta")
```

---

## Dicas Profissionais

**Dica 1: Obtenha o lucro total antes de fechar**
```python
# Verifica o lucro/prejuízo total antes de fechar todas
total_profit = await sugar.get_floating_profit()

print(f"P&L total: ${total_profit:.2f}")

# Fecha todas as posições
closed = await sugar.close_all_positions()

print(f"{closed} posições fechadas com ${total_profit:.2f} de P&L")
```

**Dica 2: Feche por símbolo em sequência**
```python
# Fecha as posições símbolo por símbolo para melhor controle
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: {count} posições fechadas")
    total_closed += count

print(f"Total fechado: {total_closed}")
```

**Dica 3: Tente novamente em caso de falha parcial**
```python
# Tenta novamente fechar as posições restantes
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Todas as posições fechadas")
        break

    print(f"Tentativa {attempt + 1}: fechando {remaining} posições")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Todas as posições fechadas")
        break

    await asyncio.sleep(2)  # Aguarda antes de tentar novamente
```

---

## 📚 Veja Também

- [close_position](close_position.md) - Fechar posição específica por ticket
- [close_position_partial](close_position_partial.md) - Fechar posição parcialmente
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Obter o lucro não realizado total
