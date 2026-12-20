# Guia do Sandbox de Código do Usuário

## O que é isto?

Este é **o seu sandbox** para escrever código de trading personalizado em MT5 com Python. A configuração da conexão já está pronta - você só precisa adicionar a sua lógica de trading!

## 🏁 Início rápido

1. **Case já ativo em main.py**
   - Abra `examples/main.py`
   - O case "17" para o sandbox de código do usuário está pronto para uso

2. **Abra `examples/5_usercode/17_usercode.py`**
   - Escreva seu código ou descomente os exemplos

3. **Execute:**
   ```bash
   cd examples
   python main.py usercode
   ```

É isso! Seu código será executado com a conexão completa ao MT5.

## Como usar

### Opção 1: Descomente os exemplos

O arquivo contém 5 exemplos prontos para uso:

```python
# Exemplo 1: Obter o saldo da conta (Sugar - o mais fácil)
# balance = await sugar.get_balance()
# print(f"Saldo: {balance:.2f}")
```

Basta remover o `#` para ativar!

### Opção 2: Escreva seu próprio código

Adicione sua lógica entre os marcadores:

```python
# =================================================================
# SEU CÓDIGO AQUI
# =================================================================

# Sua estratégia de trading aqui...

# TODO: Escreva sua lógica de trading aqui
```

## Comandos disponíveis

Execute seu código com:

```bash
# A partir do diretório examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## O que já está configurado

+ **Conexão** - terminal MT5 conectado via gRPC

+ **Configuração** - carregada de `examples/0_common/settings.json`

+ **account** - cliente gRPC de baixo nível (MT5Account)

+ **service** - wrapper de nível intermediário (MT5Service)

+ **sugar** - Sugar API de alto nível (MT5Sugar)

+ **async/await** - todos os métodos são assíncronos

## 🧩 Posso misturar os níveis de API?

**Sim!** Você pode usar os três níveis no mesmo arquivo:

```python
# Baixo nível (gRPC protobuf direto)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Nível intermediário (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# Alto nível (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

As três variáveis estão disponíveis simultaneamente:

- `account` - para controle total (gRPC protobuf)
- `service` - para métodos convenientes (camada Service)
- `sugar` - para o uso mais simples (Sugar API)

## Referência rápida

### Obter informações da conta

```python
# Sugar API (o mais fácil)
balance = await sugar.get_balance()
print(f"Saldo: {balance:.2f}")

# Service API (mais detalhes)
account_info = await service.get_account_summary()
print(f"Saldo: {account_info.balance:.2f} {account_info.currency}")
print(f"Patrimônio líquido:  {account_info.equity:.2f}")

# Account API (controle total)
summary = await account.account_summary()
print(f"Saldo: {summary.account_balance:.2f}")
```

### Obter o preço atual

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Abrir uma ordem a mercado

```python
# Sugar API (o mais fácil)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ordem aberta: #{ticket}")
except Exception as e:
    print(f"Falha na ordem: {e}")

# Com SL/TP em pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Calcular o tamanho da posição com base no risco (2% com SL de 50 pips)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Colocar uma ordem pendente

```python
# Buy Limit com preço absoluto e SL/TP em pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop com preço absoluto
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit com preço absoluto e SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Obter as posições abertas

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Posições abertas: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Lucro: {pos.profit:.2f}")

# Service API com filtros
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Fechar posições

```python
# Fechar uma posição específica
await sugar.close_position(ticket)

# Fechar todas as posições do símbolo
await sugar.close_all_positions("EURUSD")

# Fechar todas as posições (todos os símbolos)
await sugar.close_all_positions()
```

### Modificar uma posição

```python
# Modificar SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Modificar apenas o Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Modificar apenas o Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Calcular o tamanho da posição

```python
# Calcular o tamanho da posição com base no risco
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volume para 2% de risco com SL de 20 pips: {volume:.2f} lot")

# Depois use o volume calculado
ticket = await sugar.buy_market("EURUSD", volume)
```

## Códigos de retorno (RetCodes)

**Sempre verifique returned_code após operações de trading!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Montar a solicitação
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Ordem a mercado (o preço será preenchido pelo broker)
    # ... outros campos
)

result = await service.place_order(request)

# Verificar o RetCode
if result.returned_code == 10009:  # Sucesso para ordens a mercado
    print(f"[OK] Ordem aberta: #{result.order}")
elif result.returned_code == 10008:  # Sucesso para ordens pendentes
    print(f"[OK] Ordem pendente colocada: #{result.order}")
else:
    print(f"[X] Falha na ordem: {result.comment} (código {result.returned_code})")
```

**RetCodes comuns:**

- `10009` - Ordem a mercado executada com sucesso
- `10008` - Ordem pendente colocada com sucesso
- `10019` - Dinheiro insuficiente (margem insuficiente)
- `10016` - Stops inválidos (SL/TP muito próximos do preço)
- `10018` - Mercado fechado

Lista completa: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Tratamento de erros

O PyMT5 usa exceções do Python para o tratamento de erros:

### 1. Erros de conexão/rede

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Erro de conexão ou de rede: {e}")
    return
```

### 2. Erros de operação de trading (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade rejeitado: {result.comment}")
```

**Sempre verifique OS DOIS!**

### Padrão recomendado:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Sucesso: Ordem #{result.order}")
    else:
        print(f"[X] Falhou: {result.comment} (código: {result.returned_code})")

except Exception as e:
    print(f"[X] Erro: {e}")
```

## 📝 Documentação

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) - Referência completa da API (43 métodos)
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) - Wrapper de nível intermediário (37 métodos)
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) - Sugar API de alto nível (62 métodos + 7 propriedades)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) - Todos os ENUMs em um só lugar

## 🔑 Configuração

A configuração é lida de `examples/0_common/settings.json` por `load_settings()` — essa é a única configuração que os exemplos usam (não há camada `.env`).

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

Obrigatórios: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` é opcional — ele recorre à variável de ambiente `MRPC_API_KEY` e, em seguida, a `"TRIAL"`.

Veja [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) para o loader.

## Dicas

1. **Comece simples** - descomente um exemplo de cada vez

2. **Use a Sugar API** - métodos como `buy_market_with_pips()` e 
`calculate_position_size()` são mais fáceis do que o baixo nível

3. **Verifique returned_code** - sempre valide as operações de trading (10009 = sucesso)

4. **Teste em demo** - certifique-se de estar usando primeiro uma conta demo!

5. **Leia a documentação** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) explica todos os códigos de erro

6. **Use async/await** - todos os métodos são assíncronos

7. **Type hints** - use o autocomplete da IDE para uma melhor experiência de desenvolvimento

8. **Veja os exemplos** - confira a pasta `examples/` com mais de 15 exemplos funcionais

## Erros comuns

[X] **Esqueceu de usar await**
```python
balance = sugar.get_balance()  # NÃO esqueça o await!
```

[+] **Sempre use await**
```python
balance = await sugar.get_balance()
```

[X] **Não tratar exceções**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Sem try/except!
```

[+] **Sempre trate as exceções**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ordem aberta: #{ticket}")
except Exception as e:
    print(f"Erro: {e}")
```

[X] **Não verificar returned_code**
```python
result = await service.place_order(request)
# Presumindo que deu certo!
```

[+] **Verifique returned_code nas operações de trading**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Falha no trade: {result.comment}")
    return
```

## Obtendo ajuda

- **Tipos protobuf**: confira a pasta `package/MetaRpcMT5/` para todas as definições protobuf
- **Códigos de erro**: veja [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Exemplos**: confira a pasta `examples/` para código funcional
- **Documentação da API**: veja a pasta docs para a referência completa

## Exemplo: Estratégia de trading completa

Aqui está um exemplo completo demonstrando o tratamento adequado de erros:

```python
async def run_user_code():
    """Sua função de sandbox - escreva seu código aqui!"""

    try:
        # Carregar a configuração
        config = load_settings()
    except Exception as e:
        print(f"Erro de configuração: {e}")
        return

    try:
        # Conectar ao MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Erro de conexão: {e}")
        return

    # Criar os wrappers service e sugar
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Obter as informações da conta
    try:
        balance = await sugar.get_balance()
        print(f"Saldo: {balance:.2f}")
    except Exception as e:
        print(f"Erro ao obter saldo: {e}")
        return

    # Calcular o tamanho da posição com base no risco (1% com SL de 50 pips)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Erro no dimensionamento da posição: {e}")
        return

    # Abrir a posição com o volume calculado
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Posição aberta: #{ticket} com {volume:.2f} lot")
    except Exception as e:
        print(f"Erro na ordem: {e}")
        return

    print("Execução da estratégia concluída!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Bom trading!**
