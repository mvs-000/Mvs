// Melmelades Vila-Seca · Catálogo comercial 2027, págs. 2–10.
// Todos los importes están en céntimos de euro, con IVA incluido.
// La cantidad del pedido cuenta envases de venta completos (tarros, cajas o lotes).
window.MVS = {
  brand: "Melmelades Vila-Seca",
  year: 2027,
  tagline: "La fruita, a cullerades.",
  about: "Som Melmelades Vila-Seca. Des de Vila-seca, al Tarragonès, seleccionem i distribuïm melmelades artesanes de petits elaboradors de Catalunya. Volem que la fruita de proximitat arribi tant a la taula de casa com als esmorzars dels hotels, les escoles i els restaurants.",
  ingredientsNote: "Les fitxes són il·lustratives. El projecte no disposa d’una llista completa d’ingredients i al·lèrgens.",
  products: [
    {
      images: {hero:"c27",tarro:"c29",cocina:"c30",terrina:"c28"}, id: "fresa", name: "Maduixa",
      fruit: "Maduixa", note: "Llavors a la vista",
      description: "Unta-la sobre una llesca de pa acabada de torrar o acompanya-la amb un tall de formatge fresc.",
      formats: ["tarro", "cocina", "terrina"]
    },
    {
      images: {hero:"c34",tarro:"c36",cocina:"c37",terrina:"c35"}, id: "melocoton", name: "Préssec",
      fruit: "Préssec", note: "Polpa daurada",
      description: "Pinta les tartaletes de fruita amb una capa fina de melmelada per donar-los brillantor.",
      formats: ["tarro", "cocina", "terrina"]
    },
    {
      images: {hero:"c41",tarro:"c43",cocina:"c45",terrina:"c42",medida:"c44"}, id: "naranja", name: "Taronja",
      fruit: "Taronja", note: "Toc cítric",
      description: "Prova-la amb pa de sègol i uns encenalls de xocolata negra. El toc cítric hi lliga de meravella.",
      formats: ["tarro", "cocina", "terrina", "medida"]
    },
    {
      images: {hero:"c49",tarro:"c51",cocina:"c52",terrina:"c50"}, id: "albaricoque", name: "Albercoc",
      fruit: "Albercoc", note: "Bocins de fruita",
      description: "Afegeix-ne una cullerada al iogurt natural o serveix-la amb mató.",
      formats: ["tarro", "cocina", "terrina"]
    },
    {
      images: {hero:"c56",tarro:"c58",cocina:"c59",terrina:"c57"}, id: "higo", name: "Figa",
      fruit: "Figa", note: "Textura granulosa",
      description: "La dolçor de la figa contrasta amb el punt salat dels formatges curats.",
      formats: ["tarro", "cocina", "terrina"]
    },
    {
      images: {hero:"c63",tarro:"c65",cocina:"c66",terrina:"c64"}, id: "bosque", name: "Fruites del bosc",
      fruit: "Fruites del bosc", note: "Color granat",
      description: "Acaba cada tall de pastís de formatge amb una cullerada de melmelada de fruites del bosc.",
      formats: ["tarro", "cocina", "terrina"]
    }
  ],
  // units = unidades por envase de venta. price = precio de ese envase.
  formats: {
    tarro: {
      name: "Pot de vidre", weight: "250 g", units: 1, unitPrice: 440, price: 440,
      pack: "pot", plural: "pots", label: "Pot de vidre · 250 g"
    },
    cocina: {
      name: "Pot de cuina", weight: "1 kg", units: 1, unitPrice: 950, price: 950,
      pack: "pot", plural: "pots", label: "Pot de cuina · 1 kg"
    },
    terrina: {
      name: "Terrina individual", weight: "20 g", units: 48, unitPrice: 30, price: 1440,
      pack: "caixa", plural: "caixes", label: "Caixa de 48 terrines de 20 g"
    },
    medida: {
      name: "Recepta a mida", weight: "250 g", units: 24, unitPrice: 440, price: 10560,
      pack: "lot", plural: "lots", label: "Recepta a mida · 24 × 250 g"
    }
  },
  contact: {
    email: "pedidos@melmeladesvilaseca.cat", phone: "+34 977 39 48 26",
    address: "Carrer de la Confitura, 6, 43480 Vila-seca (Tarragonès)",
    hours: "De dilluns a divendres, de 9 a 17 h", pickup: "Recollida amb cita prèvia",
    website: "melmeladesvilaseca.cat", social: "@melmeladesvilaseca"
  },
  shipping: {
    cost: 590, freeFrom: 7500,
    area: "Espanya peninsular", delivery: "De 3 a 5 dies feiners, segons la disponibilitat."
  },
  terms: {
    tariff: "Tarifa vigent de l’1 de gener al 31 de desembre de 2027. IVA del 10 % inclòs.",
    minimum: "La comanda mínima és d’un pot, una caixa o un lot, segons el format. La personalització es pressuposta a part.",
    order: "Indica el sabor, el format, la quantitat i el codi postal. Revisa l’import total i la data de lliurament abans de confirmar la comanda.",
    quote: "Indica les quantitats, el lloc i la data de lliurament. Per a les etiquetes personalitzades, adjunta el logotip. Et respondrem en dos dies feiners. El pressupost té una validesa de 15 dies naturals.",
    payment: "Targeta o transferència. Pagament a 30 dies per a empreses amb crèdit aprovat.",
    incidents: "Indica’ns el número de comanda i el lot. En cas de defecte, t’oferim una substitució o un reemborsament, segons correspongui.",
    returns: "En les compres a distància, els particulars disposen de 14 dies naturals per desistir de la compra, amb les excepcions legals. Les despeses de devolució van a càrrec del client.",
    privacy: "La simulació funciona només en memòria. No s’envia ni es desa cap dada. En sortir de l’albarà, s’esborren els camps. En recarregar la pàgina, es reinicien la cistella, l’idioma i l’etiqueta."
  }
};
