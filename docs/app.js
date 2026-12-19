const $ = selector => document.querySelector(selector)
const camera = $('#cam'), slider = $('#scrub'), play = $('#play')
let series = tracks[40], method = 3
const descriptions = {
  40:'Watch the car beside the curb. It travels down the image as the drone flies forward. Its position on the road stays nearly fixed.',
  21:'This car moves downward in the image. Compare its path in the two panels to see how much of the apparent motion comes from the drone.',
  92:'This car crosses the junction. The diagonal path in the video becomes nearly horizontal in road coordinates.'
}
function switcher(name, action){
  const buttons = document.querySelectorAll(name+' button')
  buttons.forEach(b=>{
    b.setAttribute('aria-pressed', String(b===buttons[0]))
    b.onclick=()=>{
      buttons.forEach(other=>other.setAttribute('aria-pressed', String(b===other)))
      action(+b.dataset.id)
    }
  })
}
let frameIndex=0, animation=0
const end = () => series.at(-1)[0]/25
function draw(){
  const i=frameIndex
  camera.style.transform="translate("+(-10*(i%10))+"%,"+(-12.5*Math.floor(i/10))+"%)"
  const point = series[i]
  slider.value = i
  $('#time').textContent = (point[0]/25).toFixed(2)+' / '+end().toFixed(2)+' s'
  $('#err').textContent = point[method===3?9:10].toFixed(2)+' m from reference'
  const color = method===3?'#1689ff':'#ff8523'
  $('#selected').style.background = color
  $('#estimate').textContent = method===3?'GAVMap':'Baseline'
  function path(k,c,r){
    const xy = row=>[row[k]-160,row[k+1]-60]
    const [x,y] = xy(point)
    const points = series.slice(0,i+1).map(xy).join(' ')
    return `<polyline points="${points}" fill="none" stroke="#10263b" stroke-width="3.4"/><polyline points="${points}" fill="none" stroke="${c}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r}" stroke="white" stroke-width="1.25" fill="none"/><circle cx="${x}" cy="${y}" r="${r-1.7}" stroke="${c}" stroke-width="2.4" fill="none"/><circle cx="${x}" cy="${y}" r="1.65" fill="${c}"/>`
  }
  $('#left').innerHTML = path(1,color,10)
  $('#right').innerHTML = path(7,'#00cf91',5)+path(method,color,10)
}
function seek(i){frameIndex=i;draw()}
function pause(){
  cancelAnimationFrame(animation);animation=0
  play.textContent='▶';play.setAttribute('aria-label','Play track')
}
function start(){
  pause()
  if(frameIndex>=series.length-1)seek(0)
  const origin=performance.now()-frameIndex*160
  function tick(now){
    const i=Math.min(series.length-1,Math.max(0,Math.floor((now-origin)/160)))
    if(i!==frameIndex)seek(i)
    if(i===series.length-1){pause();return}
    animation=requestAnimationFrame(tick)
  }
  play.textContent='Ⅱ';play.setAttribute('aria-label','Pause track')
  animation=requestAnimationFrame(tick)
}
play.onclick=()=>animation?pause():start()
$('#reset').onclick=()=>{seek(0);start()}
slider.oninput=()=>{pause();seek(+slider.value)}
switcher('#vehicles',id=>{
  pause();series=tracks[id];slider.max=series.length-1;seek(0)
  $('#explain').textContent=descriptions[id]
})
switcher('#methods',id=>{method=id;draw()})
draw()
document.querySelectorAll('.compare input').forEach(input=>{
  input.oninput=()=>input.parentElement.style.setProperty('--spot',input.value+'%')
  input.oninput()
})
switcher('#sites',id=>document.querySelectorAll('#var img').forEach((img,i)=>img.src='var'+id+(2-i)+'.jpg'))
$('#copy').onclick=async()=>{
  const pre=$('pre')
  try{await navigator.clipboard.writeText(pre.textContent);$('#copy').textContent='Copied'}
  catch{window.getSelection().selectAllChildren(pre);$('#copy').textContent='Select and copy'}
}
