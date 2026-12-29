# Continuidade da SOS Brutos Limeira

Base: projeto existente no GitHub. Esta branch é somente de desenvolvimento; não publicar automaticamente nem alterar a branch main, o domínio, o ambiente atual ou os dados de produção. Manter um catálogo e um banco de dados oficiais.

## Escopo aprovado
- Venda de peças brutas, com catálogo técnico e imagens fiéis aos produtos.
- Mínimo de 3 unidades por modelo de correntaria, configurável por produto; quantidades maiores não precisam ser múltiplos de 3.
- Pedido rápido com seleção de vários modelos, estoque disponível, quantidade e totais; usar o carrinho e cadastro existentes.
- Preços unitários definidos no cadastro. Não expandir preços progressivos nem incluir calculadora de banho nesta fase. Preservar dados históricos e tratar as regras de preços já existentes antes da publicação.
- Fotografias e cadastro de peças serão preparados separadamente; preservar IDs, registros, estoque e fotos existentes.
- Nenhum serviço pago ou cobrança real sem autorização.

## Etapas
1. Inventário do código, dependências, hospedagem e integração com banco existente; confirmar ambiente, backup e recuperação.
2. Preparar migração de frontend para Sites com configuração de ambiente adequada e validação de rotas; não criar outro catálogo ou banco oficial.
3. Quantidade mínima por produto, validação no carrinho e no servidor, incluindo estoque insuficiente.
4. Pedido rápido responsivo integrado ao catálogo existente, busca por SKU/nome, seleção múltipla e feedback claro.
5. Cadastro técnico, fotos, categorias, cores, medidas, peso, estoque e filtros; paginação de catálogo.
6. Checkout com valores validados no servidor, confirmação de pedido e registro confiável das movimentações.
7. Pagamento, frete e rastreamento: integrar provedores somente após escolha e autorização; testar em modo de testes.
8. Painel administrativo, acesso por perfil, estoque, pedidos, custos internos, financeiro e relatórios.
9. Testes em ambiente isolado: acesso, segurança, integridade dos dados, concorrência, recuperação, navegação mobile e desempenho.
10. Migração controlada, verificação do catálogo e pedidos, teste de ponta a ponta, plano de retorno e troca de hospedagem somente após validação.

## Critérios de liberação
- Uma única fonte oficial de produtos, clientes, pedidos e estoque.
- Nenhuma perda de registros, fotos, histórico ou funcionalidades existentes.
- Confirmar o acesso autorizado ao PocketBase e suas configurações sem armazenar segredos no GitHub.
- Testes de compra mínima (1/2 bloqueadas, 3/4 permitidas quando disponíveis), seleção de vários modelos e cálculo de totais.
- Confirmar que pedidos e estoque são consistentes mesmo em reenvios e operações simultâneas.
- Validar permissões de cliente e administração no servidor e manter dados privados protegidos.
- Não gerar pedidos reais nem alterar a produção durante os testes.
- Manter a hospedagem atual até comprovar a continuidade; não sincronizar alterações em duas direções sem fluxo definido.
