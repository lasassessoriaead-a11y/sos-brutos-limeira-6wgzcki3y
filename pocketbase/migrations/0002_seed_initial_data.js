migrate(
  (app) => {
    // Ver se já tem produtos
    const existingCount = app.countRecords('products')
    if (existingCount > 0) return

    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    const categories = app.findCollectionByNameOrId('categories')
    const products = app.findCollectionByNameOrId('products')
    const kits = app.findCollectionByNameOrId('kits')
    const banners = app.findCollectionByNameOrId('banners')
    const coupons = app.findCollectionByNameOrId('coupons')
    const settings = app.findCollectionByNameOrId('store_settings')

    // 1. Criar admin se necessário
    let hasAdmin = false
    try {
      app.findAuthRecordByEmail('_pb_users_auth_', 'luka2510@hotmail.com')
      hasAdmin = true
    } catch (_) {}

    if (!hasAdmin) {
      const adminRecord = new Record(users)
      adminRecord.setEmail('luka2510@hotmail.com')
      adminRecord.setPassword($security.randomString(32))
      adminRecord.setVerified(true)
      adminRecord.set('name', 'Administrador SOS')
      adminRecord.set('role', 'admin')
      adminRecord.set('user_type', 'pj')
      adminRecord.set('cpf_cnpj', '12.345.678/0001-90')
      adminRecord.set('phone', '(19) 99876-5432')
      app.save(adminRecord)
    }

    // 2. Categorias
    const catDefs = [
      {
        name: 'Brincos e Bases',
        slug: 'brincos-e-bases',
        order: 1,
        description: 'Bases de brincos, tarraxas, pinos e argolas brutas para montagem',
      },
      {
        name: 'Pingentes e Medalhas',
        slug: 'pingentes-e-medalhas',
        order: 2,
        description: 'Pingentes religiosos, signos, letras e geométricos em latão bruto',
      },
      {
        name: 'Correntes e Fios',
        slug: 'correntes-e-fios',
        order: 3,
        description: 'Correntes por metro, elo português, veneziana, grumet e cartier em latão',
      },
      {
        name: 'Fechos e Terminais',
        slug: 'fechos-e-terminais',
        order: 4,
        description: 'Fechos lagosta, bóia, gaveta, terminais e argolinhas de união',
      },
      {
        name: 'Anéis e Aro Brutos',
        slug: 'aneis-e-aro-brutos',
        order: 5,
        description: 'Aros reguláveis, caixas para pedras e modelos solitários em bruto',
      },
      {
        name: 'Pulseiras e Braceletes',
        slug: 'pulseiras-e-braceletes',
        order: 6,
        description: 'Bases de braceletes lisos, torcidos e pulseiras de elos no bruto',
      },
    ]

    const catMap = {}
    for (let i = 0; i < catDefs.length; i++) {
      const c = catDefs[i]
      let catId = ''
      try {
        const exist = app.findFirstRecordByData('categories', 'slug', c.slug)
        catId = exist.id
      } catch (_) {
        const r = new Record(categories)
        r.set('name', c.name)
        r.set('slug', c.slug)
        r.set('order', c.order)
        r.set('active', true)
        r.set('description', c.description)
        app.save(r)
        catId = r.id
      }
      catMap[c.slug] = catId
    }

    // 3. Produtos
    const prods = [
      {
        name: 'Base de Brinco Argola Fechada Lisa 15mm (Par)',
        sku: 'BR-ARG-15MM',
        barcode: '7891234000101',
        cat_slug: 'brincos-e-bases',
        subcategory: 'Argolas',
        material: 'Latão Fundido Alta Fusão',
        weight: 4.2,
        dimensions: '15mm x 2.5mm',
        unit: 'par',
        stock: 350,
        min_stock: 50,
        price_cost: 2.1,
        price_sale: 6.9,
        price_wholesale: 4.8,
        price_promo: 5.5,
        is_promo: true,
        is_featured: true,
        is_new: true,
        active: true,
        supplier: 'Metais Limeira Ind.',
        description:
          'Base de argola clássica para semijoias finas. Peça em latão especial sem impurezas, pronta para lixamento, polimento e banho galvânico de ouro ou prata.',
        images: JSON.stringify([
          'https://img.usecurling.com/p/600/600?q=jewelry%20findings&color=gray',
        ]),
        tiered_pricing: JSON.stringify([
          { min: 1, max: 9, price: 6.9 },
          { min: 10, max: 49, price: 5.2 },
          { min: 50, max: null, price: 4.4 },
        ]),
      },
      {
        name: 'Pino de Brinco Bolinha 4mm com Argola Fundida',
        sku: 'PIN-BOL-4MM',
        barcode: '7891234000102',
        cat_slug: 'brincos-e-bases',
        subcategory: 'Pinos',
        material: 'Latão Bruto Torneado',
        weight: 0.8,
        dimensions: '4mm diâmetro',
        unit: 'cento',
        stock: 120,
        min_stock: 20,
        price_cost: 14.0,
        price_sale: 38.0,
        price_wholesale: 28.0,
        price_promo: 0,
        is_promo: false,
        is_featured: true,
        is_new: false,
        active: true,
        supplier: 'Estamparia Paulista',
        description:
          'Cento de pino bolinha fundida em latão de primeira linha com argolinha soldada. Ideal para confecção de brincos pendentes e franjas.',
        images: JSON.stringify([
          'https://img.usecurling.com/p/600/600?q=earring%20studs&color=gray',
        ]),
        tiered_pricing: JSON.stringify([
          { min: 1, max: 4, price: 38.0 },
          { min: 5, max: 19, price: 32.0 },
          { min: 20, max: null, price: 27.5 },
        ]),
      },
      {
        name: 'Fecho Lagosta Reforçado 12mm em Latão Bruto',
        sku: 'FCH-LAG-12MM',
        barcode: '7891234000103',
        cat_slug: 'fechos-e-terminais',
        subcategory: 'Fechos',
        material: 'Latão Estampado Mola Inox',
        weight: 1.1,
        dimensions: '12mm x 7mm',
        unit: 'cento',
        stock: 85,
        min_stock: 15,
        price_cost: 22.0,
        price_sale: 54.0,
        price_wholesale: 42.0,
        price_promo: 47.9,
        is_promo: true,
        is_featured: true,
        is_new: false,
        active: true,
        supplier: 'Fechos & Componentes Limeira',
        description:
          'Fecho lagosta anatômico com mola interna em aço inox temperado. Perfeito para colares médios e pulseiras brutas de alta durabilidade.',
        images: JSON.stringify([
          'https://img.usecurling.com/p/600/600?q=lobster%20clasp&color=gray',
        ]),
        tiered_pricing: JSON.stringify([
          { min: 1, max: 4, price: 54.0 },
          { min: 5, max: 9, price: 46.0 },
          { min: 10, max: null, price: 39.9 },
        ]),
      },
      {
        name: 'Argolinha de União 5mm Fio 0.8mm Aberta',
        sku: 'ARG-UNI-5MM',
        barcode: '7891234000104',
        cat_slug: 'fechos-e-terminais',
        subcategory: 'Argolinhas',
        material: 'Fio Latão Macio',
        weight: 0.2,
        dimensions: '5mm diâmetro x 0.8mm fio',
        unit: 'cento',
        stock: 500,
        min_stock: 80,
        price_cost: 5.0,
        price_sale: 16.5,
        price_wholesale: 12.0,
        price_promo: 0,
        is_promo: false,
        is_featured: false,
        is_new: false,
        active: true,
        supplier: 'Metais Limeira Ind.',
        description:
          'Argolinhas para ligação e montagem de pingentes, fechos e correntes. Corte limpo e fácil fechamento com alicate sem marcas.',
        images: JSON.stringify(['https://img.usecurling.com/p/600/600?q=jump%20rings&color=gray']),
        tiered_pricing: JSON.stringify([
          { min: 1, max: 9, price: 16.5 },
          { min: 10, max: 49, price: 13.5 },
          { min: 50, max: null, price: 10.9 },
        ]),
      },
      {
        name: 'Pingente Medalha São Bento 18mm com Contra-argola',
        sku: 'PING-SB-18MM',
        barcode: '7891234000105',
        cat_slug: 'pingentes-e-medalhas',
        subcategory: 'Religiosos',
        material: 'Latão Estampado Frente e Verso',
        weight: 2.8,
        dimensions: '18mm diâmetro',
        unit: 'un',
        stock: 240,
        min_stock: 30,
        price_cost: 2.8,
        price_sale: 8.5,
        price_wholesale: 5.9,
        price_promo: 7.2,
        is_promo: true,
        is_featured: true,
        is_new: true,
        active: true,
        supplier: 'Gravuras & Cunhos Limeira',
        description:
          'Medalha com relevos nítidos em alta definição dos dois lados. Liga pura de latão livre de níquel, pronta para banho nobre.',
        images: JSON.stringify([
          'https://img.usecurling.com/p/600/600?q=metal%20medallion&color=gray',
        ]),
        tiered_pricing: JSON.stringify([
          { min: 1, max: 9, price: 8.5 },
          { min: 10, max: 49, price: 6.5 },
          { min: 50, max: null, price: 5.2 },
        ]),
      },
      {
        name: 'Corrente Veneziana 0.8mm Rolo com 10 Metros',
        sku: 'COR-VEN-10M',
        barcode: '7891234000106',
        cat_slug: 'correntes-e-fios',
        subcategory: 'Veneziana',
        material: 'Latão Soldado Automatizado',
        weight: 22.0,
        dimensions: '10 metros contínuos',
        unit: 'm',
        stock: 60,
        min_stock: 10,
        price_cost: 35.0,
        price_sale: 89.0,
        price_wholesale: 68.0,
        price_promo: 0,
        is_promo: false,
        is_featured: true,
        is_new: false,
        active: true,
        supplier: 'Correntes União Brasil',
        description:
          'Corrente fina e resistente modelo veneziana italiana. Malha fechada com acabamento liso e excelente caimento para colares femininos.',
        images: JSON.stringify(['https://img.usecurling.com/p/600/600?q=metal%20chain&color=gray']),
        tiered_pricing: JSON.stringify([
          { min: 1, max: 2, price: 89.0 },
          { min: 3, max: 9, price: 79.0 },
          { min: 10, max: null, price: 67.0 },
        ]),
      },
      {
        name: 'Tarraxa Borboleta Grande Reforçada em Latão',
        sku: 'TAR-BORB-G',
        barcode: '7891234000107',
        cat_slug: 'brincos-e-bases',
        subcategory: 'Tarraxas',
        material: 'Latão Mola Especial',
        weight: 0.6,
        dimensions: '8mm x 6mm',
        unit: 'cento',
        stock: 400,
        min_stock: 60,
        price_cost: 8.0,
        price_sale: 24.0,
        price_wholesale: 18.0,
        price_promo: 0,
        is_promo: false,
        is_featured: false,
        is_new: false,
        active: true,
        supplier: 'Metais Limeira Ind.',
        description:
          'Tarraxas grandes que conferem excelente sustentação para brincos pesados na orelha. Mola flexível de alta precisão que não afrouxa.',
        images: JSON.stringify([
          'https://img.usecurling.com/p/600/600?q=earring%20backs&color=gray',
        ]),
        tiered_pricing: JSON.stringify([
          { min: 1, max: 9, price: 24.0 },
          { min: 10, max: 49, price: 19.5 },
          { min: 50, max: null, price: 16.0 },
        ]),
      },
      {
        name: 'Bracelete Aro Liso Regulável Fio Quadrado 3mm',
        sku: 'BRAC-LISO-3MM',
        barcode: '7891234000108',
        cat_slug: 'pulseiras-e-braceletes',
        subcategory: 'Braceletes',
        material: 'Latão Trefilado Maleável',
        weight: 12.5,
        dimensions: '65mm diâmetro x 3mm espessura',
        unit: 'un',
        stock: 150,
        min_stock: 25,
        price_cost: 7.5,
        price_sale: 22.0,
        price_wholesale: 16.5,
        price_promo: 19.9,
        is_promo: true,
        is_featured: true,
        is_new: true,
        active: true,
        supplier: 'Estamparia Paulista',
        description:
          'Aro estruturado e resistente com flexibilidade para ajuste de pulso. Perfeito para gravação a laser ou aplicação de berloques soldados.',
        images: JSON.stringify([
          'https://img.usecurling.com/p/600/600?q=metal%20bangle&color=gray',
        ]),
        tiered_pricing: JSON.stringify([
          { min: 1, max: 9, price: 22.0 },
          { min: 10, max: 29, price: 18.0 },
          { min: 30, max: null, price: 14.9 },
        ]),
      },
    ]

    const prodRecs = {}
    for (let i = 0; i < prods.length; i++) {
      const p = prods[i]
      const r = new Record(products)
      r.set('name', p.name)
      r.set('sku', p.sku)
      r.set('barcode', p.barcode)
      r.set('category_id', catMap[p.cat_slug] || '')
      r.set('subcategory', p.subcategory)
      r.set('material', p.material)
      r.set('weight', p.weight)
      r.set('dimensions', p.dimensions)
      r.set('unit', p.unit)
      r.set('stock', p.stock)
      r.set('min_stock', p.min_stock)
      r.set('price_cost', p.price_cost)
      r.set('price_sale', p.price_sale)
      r.set('price_wholesale', p.price_wholesale)
      r.set('price_promo', p.price_promo)
      r.set('is_promo', p.is_promo)
      r.set('is_featured', p.is_featured)
      r.set('is_new', p.is_new)
      r.set('active', p.active)
      r.set('supplier', p.supplier)
      r.set('description', p.description)
      r.set('images', p.images)
      r.set('tiered_pricing', p.tiered_pricing)
      app.save(r)
      prodRecs[p.sku] = r.id
    }

    // 4. Kits
    const kit1 = new Record(kits)
    kit1.set('name', 'Kit Inicial Montador: 50 Pares de Brinco Argola + Tarraxas')
    kit1.set('sku', 'KIT-MONT-ARG50')
    kit1.set(
      'description',
      'Kit pronto para produção em alta escala com 50 pares da Argola Lisa 15mm + 1 Cento de Tarraxa Borboleta Grande. Economia de atacado garantida.',
    )
    kit1.set('price_sale', 249.0)
    kit1.set('price_promo', 219.0)
    kit1.set('is_promo', true)
    kit1.set('is_featured', true)
    kit1.set('active', true)
    kit1.set(
      'images',
      JSON.stringify(['https://img.usecurling.com/p/600/600?q=jewelry%20kit&color=gray']),
    )
    kit1.set(
      'components',
      JSON.stringify([
        {
          product_id: prodRecs['BR-ARG-15MM'] || '',
          sku: 'BR-ARG-15MM',
          product_name: 'Base de Brinco Argola Fechada Lisa 15mm (Par)',
          quantity: 50,
        },
        {
          product_id: prodRecs['TAR-BORB-G'] || '',
          sku: 'TAR-BORB-G',
          product_name: 'Tarraxa Borboleta Grande Reforçada em Latão',
          quantity: 1,
        },
      ]),
    )
    app.save(kit1)

    const kit2 = new Record(kits)
    kit2.set('name', 'Kit de Acabamento & Montagem: 1 Cento Fechos + 2 Centos Argolinhas')
    kit2.set('sku', 'KIT-ACAB-FCH-ARG')
    kit2.set(
      'description',
      'Pacote essencial de insumos de conexão para bancada de ourivesaria e montagem de semijoias: 1 Cento Fecho Lagosta 12mm + 2 Centos Argolinhas 5mm.',
    )
    kit2.set('price_sale', 79.9)
    kit2.set('price_promo', 69.9)
    kit2.set('is_promo', true)
    kit2.set('is_featured', true)
    kit2.set('active', true)
    kit2.set(
      'images',
      JSON.stringify(['https://img.usecurling.com/p/600/600?q=metal%20clasps&color=gray']),
    )
    kit2.set(
      'components',
      JSON.stringify([
        {
          product_id: prodRecs['FCH-LAG-12MM'] || '',
          sku: 'FCH-LAG-12MM',
          product_name: 'Fecho Lagosta Reforçado 12mm em Latão Bruto',
          quantity: 1,
        },
        {
          product_id: prodRecs['ARG-UNI-5MM'] || '',
          sku: 'ARG-UNI-5MM',
          product_name: 'Argolinha de União 5mm Fio 0.8mm Aberta',
          quantity: 2,
        },
      ]),
    )
    app.save(kit2)

    // 5. Banners
    const b1 = new Record(banners)
    b1.set('title', 'Peças Brutas Direto do Polo de Limeira')
    b1.set(
      'subtitle',
      'Componentes de alta precisão em latão selecionado para montadores e fabricantes de semijoias.',
    )
    b1.set('tag', 'O MAIOR POLO DO BRASIL')
    b1.set('button_text', 'Explorar Catálogo')
    b1.set('link', '/loja')
    b1.set('order', 1)
    b1.set('active', true)
    b1.set('image', 'https://img.usecurling.com/p/1200/500?q=jewelry%20workshop&color=gray')
    app.save(b1)

    const b2 = new Record(banners)
    b2.set('title', 'Preços Progressivos no Atacado')
    b2.set(
      'subtitle',
      'Compre em quantidade e pague até 40% menos. Lucratividade máxima para a sua marca.',
    )
    b2.set('tag', 'ATACADO FACILITADO')
    b2.set('button_text', 'Ver Ofertas de Atacado')
    b2.set('link', '/loja?ofertas=true')
    b2.set('order', 2)
    b2.set('active', true)
    b2.set('image', 'https://img.usecurling.com/p/1200/500?q=metal%20jewelry%20pieces&color=gray')
    app.save(b2)

    const b3 = new Record(banners)
    b3.set('title', 'Kits Prontos para Produção em Escala')
    b3.set(
      'subtitle',
      'Kits econômicos combinados com baixa automática de insumos. Agilidade na sua bancada.',
    )
    b3.set('tag', 'PRODUÇÃO ÁGIL')
    b3.set('button_text', 'Conhecer Kits')
    b3.set('link', '/loja?categoria=kits')
    b3.set('order', 3)
    b3.set('active', true)
    b3.set('image', 'https://img.usecurling.com/p/1200/500?q=craft%20jewelry&color=gray')
    app.save(b3)

    // 6. Cupons
    const c1 = new Record(coupons)
    c1.set('code', 'PRIMEIRACOMPRA')
    c1.set('discount_type', 'percentage')
    c1.set('value', 10)
    c1.set('min_order_value', 100)
    c1.set('max_discount', 100)
    c1.set('active', true)
    c1.set('uses_count', 0)
    c1.set('max_uses', 1000)
    app.save(c1)

    const c2 = new Record(coupons)
    c2.set('code', 'LIMEIRA50')
    c2.set('discount_type', 'fixed')
    c2.set('value', 50)
    c2.set('min_order_value', 500)
    c2.set('max_discount', 50)
    c2.set('active', true)
    c2.set('uses_count', 0)
    c2.set('max_uses', 500)
    app.save(c2)

    // 7. Configurações
    const s1 = new Record(settings)
    s1.set('key', 'store_info')
    s1.set(
      'data',
      JSON.stringify({
        name: 'SOS Brutos Limeira',
        slogan: 'Sua criatividade começa aqui',
        phone: '(19) 99876-5432',
        whatsapp: '5519998765432',
        email: 'contato@sosbrutoslimeira.com.br',
        address: 'Rua das Semijoias, 1000 - Centro, Limeira - SP',
        cnpj: '12.345.678/0001-90',
        min_order: 50.0,
      }),
    )
    app.save(s1)

    const s2 = new Record(settings)
    s2.set('key', 'shipping_rules')
    s2.set(
      'data',
      JSON.stringify({
        free_shipping_min: 600.0,
        sedex_flat: 32.0,
        pac_flat: 19.5,
        retirada_active: true,
      }),
    )
    app.save(s2)
  },
  (app) => {},
)
