(() => {
  let depth, frame
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const sea = document.getElementById('landscape')
  const bubbles = document.getElementById('bubbles')
  for(let i=0;i<48;i++){
    const bubble=document.createElement('i')
    const size=2+Math.random()**3*13
    Object.assign(bubble.style,{
      width:size+'px',height:size+'px',left:Math.random()*100+'%',
      animationDuration:9+Math.random()*24+'s',animationDelay:-Math.random()*30+'s',
      opacity:0.25+Math.random()*.6
    })
    bubbles.appendChild(bubble)
  }
  window.setOcean = target => {
    cancelAnimationFrame(frame)
    const start=depth??target
    const duration=motion.matches||start===target?0:1450
    const time=performance.now()
    function move(now) {
      const t=duration?Math.min(1,Math.max(0,(now-time)/duration)):1
      const eased=t*t*(3-2*t)
      depth=start+(target-start)*eased
      sea.style.transform='translate3d(0,'+(-depth/1000*100/2.0)+'%,0)'
      bubbles.style.transform='translateY('+(-Math.sin(t*Math.PI)*7)+'vh)'
      document.getElementById('marker').style.top=depth/10+'%'
      document.getElementById('depth').textContent=Math.round(depth)+' m'
      document.getElementById('zone').textContent=depth<200?'Sunlight zone':depth<1000?'Twilight zone':'Midnight zone'
      if(t<1) frame=requestAnimationFrame(move)
    }
    move(time)
  }
})()
