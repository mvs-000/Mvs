# Melmelades Vila-Seca · Pura maduixa

Projecte de cicle formatiu de grau mitjà. L’empresa, les dades de contacte, els productes i les operacions comercials són ficticis.

## Com obrir el web

Descomprimeix el ZIP i obre **index.html** amb un navegador modern. Conserva a la mateixa carpeta els fitxers i el directori **img**. També pots obrir **MVS.html** tot sol. Conté el web en català i castellà amb les imatges, els estils i el codi integrats. Les dues versions funcionen sense connexió.

- Tria **CA** o **ES** a la capçalera. El català és l’idioma inicial. El canvi conserva la posició de la història, el sabor, la cistella i la vista prèvia de l’etiqueta.
- Desplaça’t cap avall per avançar en la història i cap amunt per retrocedir. Si deixes de desplaçar-te, la història s’atura.
- Prem **Reprodueix** per veure el recorregut sencer en uns 23 segons. Pots aturar-lo amb **Pausa**, desplaçar-te manualment i reprendre’l amb **Continua**.
- La línia de la cantonada inferior esquerra indica el progrés. Pots clicar-hi o fer servir les fletxes esquerra i dreta per triar una escena.
- A les pestanyes, fes servir les fletxes per canviar d’opció i les tecles **Inici** i **Fi** per saltar a la primera o a l’última. En un mòbil, llisca horitzontalment sobre els sabors. Prem **Esc** per tancar el panell.
- A **Col·lecció**, tria una de les sis fruites, fes servir les fletxes o llisca sobre la fotografia. La imatge, la tonalitat de fons i la descripció canvien amb el sabor. **Formats i preus** obre la fitxa corresponent.
- A **Personalitza l’etiqueta**, escriu un nom de fins a 30 caràcters i tria el color, la tipografia i el marc. Pots afegir un logotip PNG, JPG o WebP de fins a 5 MB i ajustar-ne la mida o mostrar-lo en un cercle. Prova el disseny als sis sabors i prem **Restableix** per recuperar l’etiqueta inicial. És una simulació independent de la cistella.
- **Qui som** presenta el projecte, l’avís de ficció, els formats per a empreses, el procés de distribució i les dades de contacte simulades.

## Fitxers per editar

| Fitxer | Contingut |
| --- | --- |
| index.html | Navegació, titulars de la història, descripcions accessibles i controls |
| estilo.css | Tipografia, llum, fons i composició en pantalles grans i petites |
| datos.js | Sabors, formats, preus, contacte i condicions de la col·lecció 2027 |
| idioma.js | Selector CA/ES, textos de la història i versió castellana del catàleg |
| moviment.js | Transicions dels panells, indicadors de pestanya, animacions i navegació amb teclat |
| tienda.js i tienda.css | Selector de fruita, etiquetes personalitzades, cistella, Qui som i condicions en tots dos idiomes |
| albara.js i albara.css | Albarà bilingüe, validació local, confirmació simulada i disseny per a mòbils |
| historia.js | Desplaçament, càmera, trajectòria del pot, transició al negre i plat |
| tarro.js | Volum del vidre, etiqueta, reflexos, tapa i moviment de la polpa cap a la boca del pot |
| flujo.js i pan.js | Caiguda de la melmelada, separació de la gota i extensió sobre la torrada |
| frutas.js | Contorns de les maduixes i les fulles |
| img/logo-mvs.png | Logotip original que es mostra al final de Qui som |
| fotos.js | Tres fotografies integrades per poder calcular les textures en local |
| empaquetar.cjs | Generador de les versions integrades |

Per canviar els preus, edita **datos.js**. Els imports s’expressen en cèntims d’euro, amb l’IVA inclòs. En cada format, **units** és la quantitat d’unitats per envàs, **unitPrice** és el preu unitari i **price** és el preu de l’envàs complet. La tarifa de transport depèn del subtotal dels productes.

Les fotografies **c27.jpg**, **c5.jpg** i **p11.jpg** aporten el pot, el pa, la fruita i les fulles. Les coordenades del dibuix depenen de les dimensions de les fotos. El pot i el doll utilitzen WebGL 2 quan està disponible i tenen una versió alternativa amb Canvas 2D. La llum i el moviment depenen de la posició del recorregut, tant si es controla manualment com si es reprodueix de manera automàtica.

## Moviment dels panells

Al principi d’**estilo.css**, ajusta les variables que comencen per `--mvs-`. La sortida dura 210 ms, l’entrada 245 ms i el retard entre els grups de contingut és de 70 ms. A la cistella buida és de 80 ms. Els colors i les corbes de moviment es defineixen al mateix bloc. El dibuix de la bossa és un SVG dins de la funció `emptyCart` de **tienda.js**.

La història manté les mateixes animacions amb qualsevol preferència del sistema. Amb moviment reduït, l’albarà i la confirmació només fan transicions d’opacitat. Pots aturar la reproducció de la història amb **Pausa**.

## Actualitzar el fitxer independent

Després de modificar el codi o les imatges, obre un terminal en aquesta carpeta i executa `node empaquetar.cjs` amb Node.js instal·lat. Es regeneraran **fotos.js** i **MVS.html**. La carpeta **img** conserva els recursos de l’edició anterior **c73.jpg** i **p106.png** com a referència. No es carreguen a la pàgina.

## Simulació de comandes

Tria un format i afegeix-lo a la cistella. Selecciona l’enviament o la recollida i prem **Tramitar comanda**. El document segueix el full **ALBARÀ** del llibre de referència. Manté les set columnes i genera una fila per cada combinació de sabor i format. S’hi mostra el preu per envàs, el subtotal i el total amb transport. Es simula el lliurament de totes les unitats.

Fes servir dades inventades. Escriu **SIM-1234** al NIF/CIF, inclou les cinc xifres del codi postal dins de l’adreça i fes servir un telèfon fictici de nou xifres. Per a la recollida, el document ja indica l’adreça de la botiga. Les observacions i l’àlies de qui rep la comanda són opcionals. No cal cap signatura real.

Prem **Esc** per descartar l’albarà sense buidar la cistella. **Envia (simulació)** comprova els camps i mostra una confirmació amb un número fictici. Després de confirmar, **Torna a la botiga** obre la col·lecció i **Esc** torna a la cistella buida.

La cistella, l’idioma i el disseny de l’etiqueta només es mantenen a la memòria de la pàgina. Es reinicien en recarregar-la. Les dades del formulari s’esborren en sortir de l’albarà o quan apareix la confirmació. No hi ha enviaments de dades, emmagatzematge persistent, pagaments ni comandes reals.

Les fitxes indiquen la fruita de cada varietat. El catàleg original no especifica la llista completa d’ingredients i al·lèrgens.
