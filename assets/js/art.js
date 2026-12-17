/* Drawings for the shelf. Each is the inside of a 180x190 SVG whose bottom edge sits on the plank.
   Classes do the moving (see "When picked up" in site.css): .up rises, .sheet feeds out, .beam levels,
   .bird nods, .bar grows, .flash blinks. The lamp is 150x190. */
window.SHELF_ART = {
lawbooks:`
 <rect class="o" x="14" y="158" width="152" height="31" rx="4" fill="#2f5c3a"/><path class="o" d="M150 163h14v21h-14z" fill="#f3ead6"/><path d="M34 159v29M44 159v29" stroke="#d9a441" stroke-width="3"/>
 <rect class="o" x="26" y="131" width="132" height="27" rx="4" fill="#b4532a"/><path class="o" d="M28 136h13v17H28z" fill="#f3ead6"/><path d="M128 132v25M138 132v25" stroke="#f0cf8d" stroke-width="3"/>
 <path class="o" d="M68 131c0-9 10-11 22-11s22 2 22 11Z" fill="#d9a441"/><path class="o" d="M87 120V46h6v74Z" fill="#d9a441"/>
 <g class="beam"><path class="o" d="M34 47h112v6H34z" fill="#d9a441"/><path class="o" d="M38 52 20 92M38 52l18 40M142 52l-18 40M142 52l18 40" fill="none" style="stroke-width:1.8"/><path class="o" d="M14 92h48c-2 12-12 17-24 17s-22-5-24-17ZM118 92h48c-2 12-12 17-24 17s-22-5-24-17Z" fill="#e8bd62"/></g>
 <circle class="o" cx="90" cy="46" r="8" fill="#e8bd62"/>`,
fax:`
 <g class="sheet"><path class="o" d="M46 62h66v80H46z" fill="#fffdf7"/><path d="M56 78h46M56 89h38M56 100h44M56 111h26" stroke="#a99c86" stroke-width="3"/></g>
 <path class="o" d="M16 142c0-8 5-12 12-12h124c7 0 12 4 12 12l6 36c0 7-4 11-10 11H20c-6 0-10-4-10-11Z" fill="#e7dcc5"/>
 <path class="o" d="M40 131h78v10H40z" fill="#2b2620"/>
 <path class="o" d="M22 146c-4 0-5 4-5 8l-1 20c0 5 3 7 7 7h7c4 0 6-2 6-6v-22c0-5-2-7-6-7Z" fill="#b4532a"/>
 <g fill="#2b2620"><rect x="52" y="152" width="10" height="7" rx="2"/><rect x="67" y="152" width="10" height="7" rx="2"/><rect x="82" y="152" width="10" height="7" rx="2"/><rect x="52" y="165" width="10" height="7" rx="2"/><rect x="67" y="165" width="10" height="7" rx="2"/><rect x="82" y="165" width="10" height="7" rx="2"/></g>
 <rect class="o" x="106" y="151" width="46" height="20" rx="3" fill="#9fc29a"/>
 <g class="bird"><path class="o" d="M147 112l17 34-19-10Z" fill="#c8333f"/><path class="o" d="M122 92c0-22 11-34 25-34s21 11 19 28-10 45-24 45-20-17-20-39Z" fill="#3f8f4f"/><path class="o" d="M143 92c12-3 19 2 18 12s-8 19-15 22c-6-10-8-24-3-34Z" fill="#2f6fa3"/><path class="o" d="M126 72c-10-2-15 5-13 16 4-4 9-5 13-5Z" fill="#e8a93a"/><circle cx="137" cy="74" r="6" fill="#fff"/><circle cx="136" cy="74" r="3" fill="#2b2620"/><path d="M131 131v6M141 131v6" stroke="#2b2620" stroke-width="3"/></g>`,
monitor:`
 <path class="o" d="M60 60 42 24M112 60l22-32" fill="none"/><circle class="o" cx="42" cy="23" r="5" fill="#b4532a"/><circle class="o" cx="135" cy="27" r="5" fill="#b4532a"/>
 <path class="o" d="M36 176h108l8 13H28Z" fill="#a89a80"/>
 <rect class="o" x="12" y="58" width="156" height="119" rx="16" fill="#e7dcc5"/>
 <rect class="o" x="26" y="72" width="102" height="90" rx="12" fill="#173021"/>
 <g fill="#8fe0a0"><rect class="bar" x="38" y="118" width="11" height="32"/><rect class="bar" x="54" y="98" width="11" height="52"/><rect class="bar" x="70" y="110" width="11" height="40"/><rect class="bar" x="86" y="86" width="11" height="64"/><rect class="bar" x="102" y="104" width="11" height="46"/></g>
 <circle class="o" cx="148" cy="86" r="9" fill="#b4532a"/><circle class="o" cx="148" cy="112" r="9" fill="#d9a441"/><path d="M140 136h16M140 144h16M140 152h16" stroke="#2b2620" stroke-width="3" stroke-linecap="round"/>`,
box:`
 <path class="o" d="M32 120 12 98l62 8 16 14ZM148 120l20-22-62 8-16 14Z" fill="#b98e5e"/>
 <path d="M30 120h120v12H30z" fill="#5d4227"/>
 <g class="up"><path class="o" d="M52 142c-2-34 2-52 20-52s24 18 22 52Z" fill="#8c93a3"/><path class="o" d="M60 82c0 34 4 46 13 46s14-12 14-46Z" fill="#f4f0e6"/><circle class="o" cx="73" cy="74" r="14" fill="#e0aa80"/><circle cx="68" cy="74" r="2" fill="#2b2620"/><circle cx="78" cy="74" r="2" fill="#2b2620"/><path d="M62 81c4 10 18 10 22 0l-4 20H67Z" fill="#f4f0e6"/><path class="o" d="M46 64c18-7 36-7 54 0L84 56 78 20 62 56Z" fill="#6f7789"/></g>
 <g class="up" style="transition-delay:.08s"><path class="o" d="M124 92c-12-22-26-18-22-4 2 8 12 10 22 6 10 4 20 2 22-6 4-14-10-18-22 4Z" fill="#d9a441"/><path class="o" d="M124 94c-10 2-14 14-6 18 5 2 6-8 6-14 0 6 1 16 6 14 8-4 4-16-6-18Z" fill="#b4532a"/><path class="o" d="M124 82v28" /></g>
 <path class="o" d="M30 130h120v59H30z" fill="#cda270"/><path d="M82 131h16v57H82z" fill="#e3c79b"/><path class="o" d="M32 130l-22 16 18 10M148 130l22 16-18 10" fill="#b98e5e"/>`,
camera:`
 <path class="o" d="M20 62h24v127H20z" fill="#2f5c3a"/><path d="M21 78h22M21 84h22M21 172h22" stroke="#d9a441" stroke-width="3"/>
 <path class="o" d="M44 78h20v111H44z" fill="#d9a441"/><path d="M45 96h18M45 168h18" stroke="#2b2620" stroke-width="2.5"/>
 <path class="o" d="M64 54h28v135H64z" fill="#8d3442"/><path d="M78 76v60" stroke="#f3ead6" stroke-width="5" stroke-linecap="round"/>
 <path class="o" d="m92 82 22-5 24 109-22 4Z" fill="#37627d"/>
 <path class="o" d="M82 132h16l6-10h26l6 10h26c6 0 8 3 8 8v41c0 5-3 8-8 8H82c-6 0-8-3-8-8v-41c0-5 2-8 8-8Z" fill="#2b2620"/><path d="M75 146h94v26H75z" fill="#8a6a48"/>
 <circle class="o" cx="118" cy="160" r="23" fill="#d8d2c4"/><circle class="o" cx="118" cy="160" r="15" fill="#22313b"/><circle cx="112" cy="154" r="4" fill="#9cc3d6"/><rect x="148" y="137" width="13" height="7" rx="2" fill="#f3ead6"/>
 <g class="flash"><circle cx="155" cy="138" r="40" fill="#fff6cf"/></g>`,
toolbox:`
 <g class="up"><path class="o" d="M42 140V64h11v76Z" fill="#b98e5e"/><path class="o" d="M26 46h38c6 0 10 5 10 12l-12 6H26Z" fill="#8f979f"/>
 <path class="o" d="M120 142l-4-66c-12-5-15-22-5-31l3 18 11 1 6-16c11 8 9 23-2 29l5 65Z" fill="#aab2b8"/>
 <path class="o" d="M84 142V92h6V62h6v30h6v50Z" fill="#d9a441"/></g>
 <path class="o" d="M16 130h148v59H16z" fill="#b4532a"/><path class="o" d="M10 118h160v18H10z" fill="#cf6a3c"/><path class="o" d="M76 130h28v20H76z" fill="#d8d2c4"/><circle cx="90" cy="141" r="3.5" fill="#2b2620"/><path d="M28 176h124" stroke="#8d3c19" stroke-width="4" stroke-linecap="round"/>`,
lamp:`
 <path d="M75 0V58" stroke="#2b2620" stroke-width="3"/>
 <circle class="bulb o" cx="75" cy="112" r="15"/>
 <path class="o" d="M62 58h26l5 14c22 6 36 22 38 40H19c2-18 16-34 38-40Z" fill="#2f5c3a"/>
 <path d="M34 102c4-11 13-19 25-23" fill="none" stroke="#6d9a78" stroke-width="4" stroke-linecap="round"/>
 <g class="cord"><path d="M106 112v62" stroke="#b4532a" stroke-width="2.5"/><circle class="o" cx="106" cy="180" r="7" fill="#d9a441"/></g>`
};
