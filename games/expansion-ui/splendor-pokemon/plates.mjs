// Original vector field plates. Each silhouette is drawn here, not extracted from commercial cards.
const forms={
fox:{
 base:'M20 73Q5 68 11 51Q13 42 7 34Q25 37 28 52Q35 65 47 58Q57 51 69 53L75 48L75 26L86 39L101 25L98 47L111 51L101 59L87 60Q83 75 73 77L75 88L70 88L63 76L51 77L42 86L35 86L41 72Q31 77 20 73Z',
 inner:'M11 43Q19 49 20 54Q20 64 38 67Q25 67 20 62ZM78 32L83 42L77 45ZM97 32L93 44L88 43ZM86 53L107 52L96 58L87 59L79 66Z',line:'M40 68Q57 67 68 57M45 70Q58 68 63 64M73 54L79 51',eye:[92,49]},
ray:{base:'M9 29Q46 32 59 43Q72 21 105 14Q106 41 91 57Q75 74 56 70Q35 77 12 95Q22 75 49 65Q20 62 9 29Z',inner:'M18 35Q39 43 57 53L51 64Q31 59 18 35ZM68 48Q82 29 98 24Q90 43 67 63Z',line:'M22 42L44 59M81 34L71 51M67 61Q77 51 91 45',eye:[65,51]},
deer:{base:'M13 53L28 58Q46 49 65 53L74 46L79 32L77 25L83 27L91 23L90 31L106 35L110 40L98 44L87 41L81 61Q76 70 65 71L68 88L62 88L57 72L38 73L33 88L27 88L29 70Q21 64 13 53Z',inner:'M41 58Q56 53 68 57L61 64L44 67L34 63ZM82 36L97 37L101 41L85 42Z',line:'M82 29Q74 19 73 7M77 21L66 16M73 16L66 8M86 27Q89 16 91 8M88 19L97 13M90 15L86 8',eye:[90,34]},
owl:{base:'M20 75Q25 53 45 38L43 19L57 29Q68 24 79 30L93 19L89 41Q99 55 99 78L78 72L76 82L81 87L63 83L49 85L52 77Q33 79 20 75Z',inner:'M48 36Q57 29 64 39L67 45L70 38Q78 30 85 39L81 49L69 56L55 51ZM32 68Q41 54 51 52L51 68L37 73ZM80 53L94 68L84 65Z',line:'M55 59L61 65L65 61M62 69L67 74L71 68M73 56L78 60L81 55M50 43L58 43M72 42L80 40',eye:[57,43]},
moth:{base:'M57 49Q46 20 15 15Q11 35 29 55Q14 57 20 72Q31 88 55 67L64 87L69 80L64 63Q84 86 103 68Q112 57 98 49Q112 28 108 12Q85 13 65 44L61 42Z',inner:'M20 22Q41 30 50 47L34 46ZM100 20L76 44L90 40ZM28 61L48 59Q42 73 31 73ZM77 58L96 54L94 65Z',line:'M59 46L51 32M62 45L70 26M23 28L37 41M75 49L99 30M34 65L40 64',eye:[62,46]},
otter:{base:'M8 76Q24 75 37 62Q50 48 65 52Q70 49 76 40Q73 33 79 32Q83 31 86 36Q96 31 103 41Q112 43 113 49Q109 55 97 55Q93 66 79 68L80 77L71 78L63 72L53 77L47 83L39 82L41 75Q23 87 8 82Z',inner:'M69 58Q82 58 89 47Q96 42 104 46L110 49Q104 53 96 52Q89 67 72 67ZM16 80L39 68L32 77Z',line:'M52 63Q60 57 67 57M93 49L103 49M103 50L115 52M102 52L113 57',eye:[96,42]},
lynx:{base:'M17 58L23 52L34 61Q48 52 65 54L76 46L76 25L80 17L84 32L93 32L101 14L101 39L108 47L103 52L107 56L97 57L91 62L86 59L78 74L80 86L74 87L65 73L49 74L41 86L35 85L41 68L29 69Z',inner:'M79 32L82 42L78 44ZM98 26L97 40L93 39ZM88 49L103 48L99 55L91 58L83 55ZM44 61L52 56L50 64ZM57 58L63 56L61 62Z',line:'M50 69L63 64M82 50L86 48M93 49L98 46',eye:[97,46]},
ibis:{base:'M14 66Q29 53 48 57Q63 60 69 43Q67 24 79 21Q91 18 94 30Q108 32 115 47Q104 39 92 37Q83 36 85 49Q84 69 67 72L62 86L73 87L70 90L56 90L59 73L52 73L42 85L53 87L50 90L35 87L43 73Q27 73 14 66Z',inner:'M22 65Q43 58 56 63L66 57Q55 69 39 68ZM76 31Q81 22 87 27L83 30L78 36Z',line:'M30 64Q46 61 53 64M42 69L55 65M93 33Q102 35 111 43',eye:[87,29]},
gecko:{base:'M9 77Q14 59 31 60Q43 63 52 56L45 48L38 46L41 43L48 45L52 42L54 45L52 50L60 53Q67 49 76 46L79 35L73 32L76 29L82 32L86 29L88 32L85 36L85 43Q99 29 109 37L114 46L108 52L91 54L81 60L87 65L96 63L98 66L91 68L94 72L90 74L86 70L81 69L72 63L62 67L57 75L63 79L60 82L54 78L49 81L47 78L52 74L53 68Q39 73 28 68Q18 64 9 77Z',inner:'M30 63Q43 66 55 58L80 49L72 58L54 64Q39 68 30 63ZM90 49L105 40L110 45L104 50Z',line:'M65 55L66 59M71 52L72 56M78 50L80 53',eye:[102,40]},
whale:{base:'M9 39Q24 40 33 50Q31 33 40 27Q42 46 48 50Q57 42 78 40Q99 39 109 51Q120 67 106 75Q86 84 66 73L64 82L52 77L54 69Q39 64 33 57Q19 56 9 39Z',inner:'M48 57Q65 67 87 65Q102 64 111 57Q115 71 100 74Q80 78 67 69L62 72L59 66Z',line:'M75 69Q91 74 106 66M76 72Q90 77 100 72M57 48Q65 43 70 43',eye:[96,53]}
};
export const families=Object.keys(forms);
const P=(d,fill,other='')=>'<path d="'+d+'" fill="'+fill+'" '+other+'/>';
// Luminous painted contours and larger expressive eyes remain visible on small cards.
export function specimen(family,id,stage=1){
 const f=forms[family]||forms.fox;
 const eye=(x,y,r=2.3)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+(r+0.6)+'" ry="'+(r+0.85)+'" fill="#fff0cd" stroke="#294149" stroke-width=".55"/><ellipse cx="'+(x+.3)+'" cy="'+(y+.25)+'" rx="'+r+'" ry="'+(r+.15)+'" fill="#173640"/><circle cx="'+(x-.55)+'" cy="'+(y-.65)+'" r=".86" fill="#ffffff"/><circle cx="'+(x+.7)+'" cy="'+(y+.9)+'" r=".38" fill="#a0e0c6"/>';
 const markings={
  fox:'M56 61q6-4 11-3M49 65q5-3 10-3M80 53l3-2M97 54l4-2',
  ray:'M28 41q8 6 17 7M75 37q8-7 14-8M61 55l4-3',
  deer:'M43 57l2 1m5-2 2 1m4-2 2 1m4 1 2 1M82 33l4-1',
  owl:'M46 43q5-4 10-1M74 40q5-4 10-1M53 67l4 3m5 0 4-4m7 1 4-2',
  moth:'M25 29q5-4 10 3M34 36l6 4M90 25l-5 5M91 35l-7 6M36 65l5-2M85 63l5-2',
  otter:'M49 59q7-3 14-2M76 51l5-3M89 49l4-1',
  lynx:'M44 61l2-2m7-2 2 2m5-3 2 2M82 42q4-3 8-2M95 54l3 1',
  ibis:'M29 63q8-3 16-2M47 64l5-2M79 31l3-3',
  gecko:'M36 62l3 1m3-3 3 1m7-3 3 1m4-3 3 1M90 42l4-2',
  whale:'M60 51q8-4 15-3M80 49l3 1m4 0 2 1M97 61q5-1 7-3'
 };
 return '<g stroke-linejoin="round" stroke-linecap="round">'+P(f.base,'url(#'+id+'body)','stroke="#203d43" stroke-width="1.9"')+
 P(f.inner,'url(#'+id+'in)')+P(f.line,'none','stroke="#284b50" stroke-width="1.15"')+
 P(markings[family]||markings.fox,'none','stroke="#fff1cb" stroke-width="1.15" opacity=".73"')+
 eye(f.eye[0],f.eye[1],family==='owl'?2.8:2.05)+(family==='owl'?eye(77,41,2.8):'')+
 (stage>1?P('M64 49l4-6 4 5-4 9z','#dbffff','stroke="#4f7c7d" stroke-width=".6"'):'')+'</g>';
}
export const palettes={ember:['#653a43','#df886a','#ffdc93','#913b45','#e98b61'],tide:['#244b63','#73bfca','#cfefea','#23637d','#94d0d6'],leaf:['#315448','#92c799','#ecedaa','#39745f','#c1d597'],sun:['#6e563a','#e1b76b','#fff1ac','#946736','#f2ce82'],mist:['#484c67','#a6afd8','#f2e8ed','#665d88','#c8b6dc'],wild:['#534064','#ab9aca','#ffe2aa','#786391','#e8c3b5']};
export function inks(id,p){return '<linearGradient id="'+id+'body" x1="8%" y1="0%" x2="78%" y2="100%" gradientUnits="objectBoundingBox"><stop stop-color="'+p[2]+'"/><stop offset=".23" stop-color="'+p[4]+'"/><stop offset=".58" stop-color="'+p[1]+'"/><stop offset="1" stop-color="'+p[3]+'"/></linearGradient><linearGradient id="'+id+'in" x1="0%" y1="0%" x2="100%" y2="100%"><stop stop-color="#fff5c8"/><stop offset=".58" stop-color="'+p[2]+'"/><stop offset="1" stop-color="'+p[1]+'"/></linearGradient>'}
