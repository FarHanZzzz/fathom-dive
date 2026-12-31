'use strict'
const portraitReels = {Models:'media/runway.mp4','Adult Performers':'media/cinema.mp4'}
const portraits = [
  {"name":"Tyra Banks","genre":"Models","hook":"The judges have one photo left. The octopus is smizing with all eight arms.","text":"Who created America’s Next Top Model and played Eve in Life-Size?","aliases":[],"photo":"media/tyra.png","src":"https://commons.wikimedia.org/wiki/File:Tyra_Banks_2018_4.png","author":"Juice Group","license":"CC BY 3.0","licenseURL":"https://creativecommons.org/licenses/by/3.0"},
  {"name":"Cindy Crawford","genre":"Models","hook":"Our casting director drew a tiny beauty mark on every passport. Very helpful.","text":"Which ’90s supermodel starred in a famous Pepsi ad and is Kaia Gerber’s mother?","aliases":[],"photo":"media/cindy.jpg","src":"https://commons.wikimedia.org/wiki/File:Cindy_Crawford_at_WWD_Style_Awards_2026_(cropped).jpg","author":"Kevin Paul","license":"CC BY 4.0","licenseURL":"https://creativecommons.org/licenses/by/4.0"},
  {"name":"Heidi Klum","genre":"Models","hook":"The captain has a sewing machine, a fishing net and twelve minutes to impress her.","text":"Which German supermodel hosted Project Runway and Germany’s Next Topmodel?","aliases":[],"photo":"media/heidi.jpg","src":"https://commons.wikimedia.org/wiki/File:Heidi_Klum_Colleen_Sturtevant_Photography-3.jpg","author":"Colleen Sturtevant","license":"CC BY-SA 4.0","licenseURL":"https://creativecommons.org/licenses/by-sa/4.0"},
  {"name":"Sunny Leone","genre":"Adult Performers","hook":"The forecast calls for bright skies and a reality TV plot twist.","text":"Which Canadian-born former adult star became a Hindi film actor and MTV Splitsvilla host?","aliases":[],"photo":"media/sunny.jpg","src":"https://commons.wikimedia.org/wiki/File:Sunny_Leone_at_Ginna_press_meet_(1)_(cropped).jpg","author":"Verghese TK","license":"CC BY-SA 4.0","licenseURL":"https://creativecommons.org/licenses/by-sa/4.0"},
  {"name":"Gisele Bündchen","genre":"Models","hook":"Our seahorse has been practicing her signature “horse walk” for weeks.","text":"Which Brazilian supermodel topped Forbes’ model earnings list from 2005 to 2016?","aliases":[],"photo":"media/gisele.jpg","src":"https://commons.wikimedia.org/wiki/File:Gisele_Bundchen2.jpg","author":"Tiago Chediak","license":"CC BY 2.0","licenseURL":"https://creativecommons.org/licenses/by/2.0"},
  {"name":"Adriana Lima","genre":"Models","hook":"The wings cleared customs. The submarine door is proving trickier.","text":"Which Brazilian model spent 18 years as a Victoria’s Secret Angel, from 2000 to 2018?","aliases":[],"photo":"media/adriana.jpg","src":"https://commons.wikimedia.org/wiki/File:Adriana_Lima_at_80th_Venice_International_Film_Festival.jpg","author":"LucaFazPhoto","license":"CC BY-SA 4.0","licenseURL":"https://creativecommons.org/licenses/by-sa/4.0"},
  {"name":"Stormy Daniels","genre":"Adult Performers","hook":"The ship’s weather app keeps recommending a memoir.","text":"Which American director and adult performer wrote Full Disclosure and has a weather-inspired stage name?","aliases":[],"photo":"media/stormy.jpg","src":"https://commons.wikimedia.org/wiki/File:Stormy_Daniels_2015.jpg","author":"Glenn Francis (Toglenn)","license":"CC BY-SA 4.0","licenseURL":"https://creativecommons.org/licenses/by-sa/4.0"},
  {"name":"Lisa Ann","genre":"Adult Performers","hook":"The casting brief says “Alaska governor.” The radio booth says “on air.”","text":"Which retired adult star and radio personality famously parodied Sarah Palin?","aliases":[],"photo":"media/lisa.jpg","src":"https://commons.wikimedia.org/wiki/File:Lisa_Ann_2014_by_Glenn_Francis.jpg","author":"Glenn Francis (Toglenn)","license":"CC BY-SA 4.0","licenseURL":"https://creativecommons.org/licenses/by-sa/4.0"},
  {"name":"Naomi Campbell","genre":"Models","hook":"The crew booked a runway coach. She brought a recording contract too.","text":"Which British supermodel coached on The Face and released the album Babywoman?","aliases":[],"photo":"media/naomi.jpg","src":"https://commons.wikimedia.org/wiki/File:Naomi_Campbell_Cannes_2018.jpg","author":"Georges Biard","license":"CC BY-SA 4.0","licenseURL":"https://creativecommons.org/licenses/by-sa/4.0"},
  {"name":"Tori Black","genre":"Adult Performers","hook":"The trophy cabinet has a strict one-per-person rule. She broke it.","text":"Who was the first back-to-back AVN Female Performer of the Year winner, in 2010 and 2011?","aliases":[],"photo":"media/tori.jpg","src":"https://commons.wikimedia.org/wiki/File:Tori_Black_2014_(cropped).jpg","author":"Glenn Francis (Toglenn)","license":"CC BY-SA 3.0","licenseURL":"https://creativecommons.org/licenses/by-sa/3.0"},
  {"name":"Sasha Grey","genre":"Adult Performers","hook":"Our projector is stuck on the credits. The surname is somewhere between black and white.","text":"Which former adult performer played the lead in Steven Soderbergh’s The Girlfriend Experience?","aliases":["Sasha Gray"],"photo":"media/sasha.jpg","src":"https://commons.wikimedia.org/wiki/File:Sasha_Grey-December_2013.jpg","author":"Gabriel Saldana from Monterrey, Mexico","license":"CC BY-SA 2.0","licenseURL":"https://creativecommons.org/licenses/by-sa/2.0"},
  {"name":"Kendall Jenner","genre":"Models","hook":"The family group chat needs its own production crew.","text":"Which model from Keeping Up with the Kardashians is Kylie’s older sister?","aliases":[],"photo":"media/kendall.jpg","src":"https://commons.wikimedia.org/wiki/File:Kendall_Jenner_Venice_Film_Festival_2_(cropped).jpg","author":"Colleen Sturtevant","license":"CC BY-SA 4.0","licenseURL":"https://creativecommons.org/licenses/by-sa/4.0"},
  {"name":"Asa Akira","genre":"Adult Performers","hook":"The stage manager printed two A’s on the name card and went to lunch.","text":"Which performer and writer with the initials A. A. won AVN Female Performer of the Year in 2013?","aliases":[],"photo":"media/asa.jpg","src":"https://commons.wikimedia.org/wiki/File:Asa_Akira_2016_(cropped).jpg","author":"Baldwin Saintilus from USA","license":"CC BY 2.0","licenseURL":"https://creativecommons.org/licenses/by/2.0"},
  {"name":"Angela White","genre":"Adult Performers","hook":"We ordered a trophy shelf. She needed a third bracket.","text":"Which Australian director became the first three-time AVN Female Performer of the Year winner in 2020?","aliases":[],"photo":"media/angela.jpg","src":"https://commons.wikimedia.org/wiki/File:Angela_White_2019_by_Glenn_Francis.jpg","author":"Glenn Francis (Toglenn)","license":"CC BY-SA 4.0","licenseURL":"https://creativecommons.org/licenses/by-sa/4.0"},
  {"name":"Mia Khalifa","genre":"Adult Performers","hook":"The archivist found three months of film credits and years of headlines.","text":"Which Lebanese-American former adult performer shares a surname with Dubai’s tallest building?","aliases":[],"photo":"media/mia.png","src":"https://commons.wikimedia.org/wiki/File:Mia_Khalifa_in_2019.png","author":"Hey B*tch! Highlights","license":"CC BY 3.0","licenseURL":"https://creativecommons.org/licenses/by/3.0"},
  {"name":"Bella Hadid","genre":"Models","hook":"Our fashion correspondent just interviewed the wrong Hadid. Again.","text":"Which younger sister of Gigi won the British Fashion Council’s 2022 Model of the Year award?","aliases":[],"photo":"media/bella.jpg","src":"https://commons.wikimedia.org/wiki/File:Bella_Hadid_at_the_2026_Cannes_Film_Festival_01_(cropped).jpg","author":"Gabriel Hutchinson","license":"CC BY-SA 4.0","licenseURL":"https://creativecommons.org/licenses/by-sa/4.0"}
]
const nameKey = value=>key(value).normalize('NFD').replace(/\p{M}/gu,'').replaceAll(' ','')
const isPortrait = game=>Object.hasOwn(portraitReels,game.genre)

function portraitQuestion(game){
  const pool=portraits.filter(p=>p.genre===game.genre)
  if(!game.spec){
    const unused=pool.filter(p=>!game.results.some(r=>r.id===p.name))
    const recent=p=>store.themes.indexOf(p.name)
    const pick=shuffle(unused).sort((a,b)=>recent(a)-recent(b))[0]
    game.spec={id:pick.name,genre:game.genre,signature:'portrait/'+pick.name}
    remember(store.themes,pick.name,60)
  }
  const person=pool.find(p=>p.name===game.spec.id)
  const forms=[person.name,...person.aliases].map(nameKey)
  const hit={label:person.name,forms}
  return {...game.spec,person,text:person.text,hook:person.hook,rows:new Map(forms.map(k=>[k,hit]))}
}

// Suggest first names across the whole collection without tipping the answer.
function nameHints(q,prefix){
  const typed=nameKey(prefix)
  if(!typed)return []
  return portraits.filter(p=>p.genre===q.genre).map(p=>p.name.split(' ')[0])
    .filter(n=>nameKey(n).startsWith(typed)&&nameKey(n)!==typed).slice(0,3)
}

function portraitCard(id){
  const p=portraits.find(p=>p.name===id)
  return `<figure class="portrait">
    <img src="${p.photo}" alt="Portrait of ${p.name}">
    <figcaption><a target="_blank" rel="noopener" href="${p.src}">${escapeText(p.author)}</a> ·
    <a target="_blank" rel="noopener" href="${p.licenseURL}">${p.license}</a></figcaption>
  </figure>`
}

function prizeVideo(game,auto){
  const autoplay=auto&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  return `<video class="reel" src="${portraitReels[game.genre]}" aria-label="Perfect dive. Five stars and confetti celebrate five correct answers." controls muted playsinline ${autoplay?'autoplay':''}></video>`
}

function portraitResult(game,last){
  const n=game.results.length
  const won=game.results.filter(r=>r.metres).length
  return `<div class="result reward">
    <div class="kicker"><em>Round ${n} / 5</em> · ${won} portraits won</div>
    <div class="prizeLayout">
      ${last.answer?portraitCard(last.id):''}
      <div class="prizeInfo">
        <p class="gain">${last.answer?'+'+last.metres+' m':escapeText(last.reason)+' · The answer was'}</p>
        <h1>${escapeText(last.id)}</h1>
        ${won===5?prizeVideo(game,true):progress(n-1)}
        <button class="primary" id="next">${n===5?'See results':'Next question'} ${icon('down')}</button>
      </div>
    </div>
  </div>`
}

function gallery(game){
  const earned=game.results.filter(r=>r.metres)
  return `<div class="collection">${earned.map(r=>{
    const p=portraits.find(p=>p.name===r.id)
    return `<button data-card="${p.name}" aria-label="View ${p.name}"><img src="${p.photo}" alt=""></button>`
  }).join('')}</div>${earned.length===5?prizeVideo(game,false):''}`
}
