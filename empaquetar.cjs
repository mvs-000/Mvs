// Utilidad opcional. Con Node instalado ejecuta  node empaquetar.cjs
// El sitio se abre directamente con index.html y no necesita este paso.
const fs = require('node:fs');
const path = require('node:path');
const local = name => path.join(__dirname,name);
const read = name => fs.readFileSync(local(name),'utf8');

function dataURL(file) {
  const mime = file.endsWith('.png') ? 'image/png' : 'image/jpeg';
  return 'data:'+mime+';base64,'+fs.readFileSync(local('img/'+file)).toString('base64');
}

// Conservem les peces de l'edició anterior al ZIP, però no pesen a la web.
const archive = new Set(['c73.jpg','p106.png']);
const files = fs.readdirSync(local('img')).filter(n=>/\.(jpg|png)$/.test(n)&&!archive.has(n));
const bank = Object.fromEntries(files.map(n=>[path.parse(n).name,dataURL(n)]));
// Canvas necesita los píxeles de estas tres imágenes incluso bajo file://.
const scene = {c5: bank.c5, c27: bank.c27, p11: bank.p11};
const embed = images => 'window.FOTOS='+JSON.stringify(images)+';';
fs.writeFileSync(local('fotos.js'),embed(scene));

const standalone = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_,file)=>'<style>\n'+read(file)+'\n</style>')
  .replace(/<script src="([^"]+)"><\/script>/g, (_,file)=>{
    const code = file==='fotos.js' ? embed(bank) : read(file);
    return '<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>';
  })
  .replace('href="img/p6.png"',()=>'href="'+bank.p6+'"')
  .replace('src="img/c27.jpg"','data-reserva="c27"');

fs.writeFileSync(local('MVS.html'),standalone);
console.log('S’han inclòs '+files.length+' imatges a MVS.html.');
