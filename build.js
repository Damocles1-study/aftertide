const fs=require('fs')
const dest='余潮.app/Contents/Resources/'
fs.mkdirSync(dest,{recursive:true})
const src=k=>fs.readFileSync('src/'+k,'utf8')
const pack=(names,ext)=>names.split(' ').map(n=>src(n+'.'+ext)).join('\n')
const assets=new Set()
const html=src('index.html')
 .replace('/*STYLE*/',()=>pack('style stage action town voyage lake chart relay sail','css'))
 .replace('/*ENGINE*/',()=>pack('game routes flow town sea reach beacon skipper relay retina wing delta wild trade induction shoal','js'))
 .replace('/*VIEW*/',()=>pack('score motion branches river action harbour voyage lake-paint lake chart helm water manifest pearls sail view','js'))
 .replace(/@([a-z-]+)@/g,(_,k)=>{
  if(k==='eyeplate')return 'data:image/webp;base64,'+fs.readFileSync('art/reach.webp').toString('base64')
  const file=k+(['cover','lake','title','cards'].includes(k)?'.jpg':'.webp')
  assets.add(file)
  return file
 })
new Function(html.split('<script>')[1].split('</script>')[0])
for(const file of assets)fs.copyFileSync('art/'+file,dest+file)
fs.writeFileSync(dest+'game.html',html)
