const fs = require("node:fs");
const {createHash} = require("node:crypto");
const profile = require("../../profile.json");
const n = v => Math.round(v*100)/100;
const esc = v => v.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");

function sparkle(x, y, size, color) {
  return `<g transform="translate(${x} ${y}) scale(${size / 10})">
    <path class="spin" fill="${color}" d="M0-10Q1-1 10 0Q1 1 0 10Q-1 1-10 0Q-1-1 0-10"/>
  </g>`;
}

function wheel(teeth, color, detailed) {
  const pitch = 2 * Math.PI / teeth;
  const point = (angle, radius) => n(radius * Math.cos(angle)) + " " + n(radius * Math.sin(angle));
  const rim = Array.from({ length: teeth }, (_, i) => {
    const at = (phase, height) => point((i + phase) * pitch, 100 + height * 200 / teeth);
    return `${at(-0.39, -1.14)}Q${at(-0.29, -1.14)} ${at(-0.26, -0.75)}` +
      `L${at(-0.17, 0.53)}Q${at(-0.15, 0.82)} ${at(-0.07, 0.82)}` +
      `L${at(0.07, 0.82)}Q${at(0.15, 0.82)} ${at(0.17, 0.53)}` +
      `L${at(0.26, -0.75)}Q${at(0.29, -1.14)} ${at(0.39, -1.14)}`;
  }).join("L");
  const large = teeth === 20;
  const bore = detailed && large ? 28 : 39;
  const cutouts = detailed && large ? Array.from({ length: 6 }, (_, i) => {
    const a = i * Math.PI / 3;
    return `M${point(a, 57)}m-17 0a17 17 0 1 0 34 0a17 17 0 1 0-34 0Z`;
  }).join("") : "";
  return `<g class="${large ? "spin" : "spin-r"}">
    <path fill="${color}" fill-rule="evenodd" d="M${rim}Z M-${bore} 0a${bore} ${bore} 0 1 0 ${2*bore} 0a${bore} ${bore} 0 1 0 -${2*bore} 0Z${cutouts}"/>
  </g>`;
}

function mechanism(x, y, radius, angles, palette, detailed = false) {
  const scale = radius / 100;
  let s = `<g transform="translate(${x} ${y}) scale(${scale})">${wheel(20, palette.primary, detailed)}`;
  for (const [index, angle] of angles.entries()) {
    const rotation = (3 * angle + 18) % 36;
    s += `<g transform="rotate(${angle}) translate(151.5 0) rotate(${rotation - angle}) scale(.5)">${wheel(10, index ? palette.secondary : palette.tertiary, detailed)}</g>`;
  }
  return s + "</g>";
}

function link(theme, key, title) {
  const dark = theme === "dark";
  const colors = {
    telegram: ["#294376", "#a6c1ed"],
    mail: ["#543965", "#d6aed5"],
    feroku: ["#303774", "#a9b0ee"],
    modules: ["#453579", "#c2b1ed"]
  };
  const bg = colors[key][dark ? 0 : 1];
  const fg = dark ? "#faf9ff" : "#24295b";
  const accent = dark ? "#e6e2ff" : "#493e9c";
  const border = dark ? "#585f99" : "#909cd5";
  const icons = {
    feroku: "M7.5 6.5 2 12l5.5 5.5M16.5 6.5 22 12l-5.5 5.5M14.4 3l-4.8 18",
    mail: "M5 4.5h14q3 0 3 3v9q0 3-3 3H5q-3 0-3-3v-9q0-3 3-3ZM2.6 6.4l8.1 6q1.3 1 2.6 0l8.1-6",
    modules: "m12 2 9 5-9 5-9-5z M3 12l9 5 9-5 M3 17l9 5 9-5",
    telegram: "M21.7 3.2 2.8 10.6q-1.6.7.1 1.3l4.7 1.5 10.1-6.2-7.5 7.3 7.3 5.3q1.2.9 1.6-.7L22.5 4q.2-1.2-.8-.8Z",
  };
  const arrow="M225 34l12-12m-12 0h12v12";
  const end=`<path d="${arrow}" fill="none" stroke="${fg}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="264" height="56" viewBox="0 0 264 56" role="img" aria-label="${title}" font-family="Arial,sans-serif" font-size="18" font-weight="600"><title>${title}</title>
    <rect x=".5" y=".5" width="263" height="55" rx="18" fill="${bg}" stroke="${border}"/>
    <circle cx="30" cy="28" r="20" fill="${accent}" opacity=".14"/>
    <path transform="translate(16.8 14.8) scale(1.1)" d="${icons[key]}" fill="none" stroke="${fg}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="59" y="34" fill="${fg}">${title}</text>
    ${end}
  </svg>`;
}

function hero(theme, original) {
  const dark = theme === "dark";
  const bg = dark ? "#272957" : "#b8bfef";
  const fg = dark ? "#e0e5ff" : "#30345c";
  const primary = dark ? "#a695d1" : "#5d3b8e";
  const secondary = dark ? "#79afd1" : "#294f92";
  const tertiary = dark ? "#d194af" : "#86305f";
  const font = original.match(/@font-face\{[^}]+\}/)[0].replace("font-display:swap;", "").replace("@font-face{", "@font-face{font-display:swap;");
  const avatar = original.match(/<image [^>]*?href="(data:image\/[^"]+)"/)?.[1];
  const name = esc(profile.hero.name || profile.login);
  const chips = profile.hero.chips.flatMap(item => item.label.split(" · "));
  let x = 28;
  const tags = chips.map((label,i)=>{
    const width = Math.ceil(label.length*9)+29;
    const fill = i ? (dark ? "#202c5c" : "#eef0ff") : (dark ? "#5862ac" : "#b3befb");
    const tag = `<rect x="${x}" y="156" width="${width}" height="32" rx="12" fill="${fill}"/><text x="${x+width/2}" y="177" text-anchor="middle" font-size="16" font-weight="600" fill="${dark?"#e6e5ff":"#30335a"}">${esc(label)}</text>`;
    x+=width+8;
    return tag;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="216" viewBox="0 0 840 216" role="img" aria-label="${name}" font-family="G,Arial,sans-serif">
<title>${name}</title><style>${font}text{font-variation-settings:'ROND' 100}
@keyframes rotate{to{transform:rotate(360deg)}}
.spin{animation:rotate 16s linear infinite}.spin-r{animation:rotate 8s linear infinite reverse}
@media(prefers-reduced-motion:reduce){.spin,.spin-r{animation:none}}</style>
<rect x=".5" y=".5" width="839" height="215" rx="32" fill="${bg}" stroke="${dark?bg:"#e0e5ff"}"/>
<clipPath id="avatar"><rect x="30" y="28" width="114" height="114" rx="34"/></clipPath>
${avatar ? `<image href="${avatar}" x="30" y="28" width="114" height="114" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatar)"/>` : `<text x="43" y="100" fill="${primary}" font-size="58">EF</text>`}
<text x="170" y="82" font-size="56" font-weight="700" fill="${dark?"#f0eaff":"#3e3887"}">${name}</text>
<text x="172" y="121" fill="${fg}" font-size="23" font-weight="500">${esc(profile.hero.subtitle)}</text>
${tags}
${mechanism(711,107,56,[216,36],{primary,secondary,tertiary},true)}
${sparkle(711,107,12,primary)+sparkle(780,49,18,secondary)+sparkle(801,68,8,primary)+sparkle(637,157,14,primary)+sparkle(622,178,6,secondary)}
</svg>`;
}

const contacts = profile.socials.items;
const buttons = [
  ["telegram","Telegram",contacts.find(item=>item.icon==="brand:telegram").url],
  ["mail","Email",contacts.find(item=>item.icon==="mail").url],
  ["feroku","Feroku","https://github.com/i-execute/Feroku/tree/develop"],
  ["modules","Modules","https://github.com/i-execute/Modules"]
];
function picture(key,title,width,render) {
  function save(theme) {
    const file = `Storage/Readme/${key}-${theme}.svg`;
    const svg = render(theme,file);
    fs.writeFileSync(file,svg);
    return file+"?v="+createHash("sha256").update(svg).digest("hex").slice(0,12);
  }
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${save("dark")}"><img src="${save("light")}" width="${width}" alt="${esc(title)}"></picture>`;
}
const header = picture("hero",profile.login,840,(theme,file)=>hero(theme,fs.readFileSync(file,"utf8")));
const nav = buttons.map(([key,title,url],i)=>{
  const image = picture("social-"+(i+1),title,"48%",theme=>link(theme,key,title));
  return (i===2?"<br>":"")+`<a href="${esc(url)}">${image}</a>`;
}).join(" ");
const parts = fs.readFileSync("README.md","utf8").split("\n\n");
const output = parts.filter(part=>!part.includes("Storage/Readme/forge-dark.svg")).map(part=>{
  if(part.includes("Storage/Readme/hero-dark.svg")) return header;
  if(part.includes("Storage/Readme/social-1-dark.svg")) return nav;
  return part.replaceAll('width="100%"','width="840"');
});
function enlarge(svg,file) {
  if(svg.includes('data-layout="readable"')) return svg;
  const project=file.startsWith("project-");
  const sizes=project ? {12:14,13:16,16:19,18:20,26:29} :
    {12:16,13:16,14:17,16:19,17:20,18:21,20:22,24:30,34:38};
  let result=svg.replace("<svg ", '<svg data-layout="readable" ')
    .replace(/font-size:(\d+)px/g,(_,size)=>`font-size:${sizes[size] || size}px`)
    .replace(/translate\(37.0 57.0\) scale\(0.0229\)/g,"translate(34 60) scale(0.0292)")
    .replace(/translate\(43.0 (\d+).0\) scale\(0.0271\)/g,(_,y)=>`translate(41 ${Number(y)+2}) scale(0.03125)`)
    .replace(/translate\(31.5 31.5\) scale\(1.5833\)/g,"translate(28 28) scale(1.875)");
  if(file.startsWith("stack-")){
    result=result.replace(/<g class="pop"[^>]*><rect x="([\d.]+)" y="([\d.]+)"[^>]*height="41".*?<\/g>/g,(group,x,y)=>{
      const scale=1.14;
      return `<g transform="translate(${28*(1-scale)} ${(+y+20.5)*(1-scale)}) scale(${scale})">${group.replace("font-size:21px","font-size:18px")}</g>`;
    });
  }
  if(file.startsWith("streak-")) result=result.replaceAll('y="144.0"','y="138"').replaceAll('y="170.0"','y="174"');
  if(project){
    result=result.replace(/<g class="pop"[^>]*><rect [^>]*y="97"[^>]*>.*?<\/g>/g,group=>`<g transform="translate(24 0)">${group}</g>`)
      .replace(/(<rect x="24" y="184" width=")([\d.]+)/g,(_,prefix,width)=>prefix+(Number(width)+16))
      .replace(/font-size:20px/g,"font-size:20px;letter-spacing:-.25px")
      .replace(/y="136.0"/g,'y="142"').replace(/y="155.0"/g,'y="164"');
  }
  return result;
}

const surfaces = {
  "#1b1b21":"#1c2041", "#29292f":"#29315c", "#46464f":"#5964a3",
  "#f5f2fa":"#d4d8f6", "#eae7ef":"#c1c9f1", "#c7c5d0":"#909cd5"
};
for(const file of fs.readdirSync("Storage/Readme")){
  if(!/^(about|stack|stats|streak|project-.*)-(light|dark)\.svg$/.test(file)) continue;
  const path = "Storage/Readme/"+file;
  const svg = fs.readFileSync(path,"utf8");
  const tinted = enlarge(svg,file).replaceAll("font-size:24px","font-size:22px").replace(/(<rect\b[^>]*?fill=")(#[0-9a-f]{6})"/g,
    (match,prefix,color)=>surfaces[color] ? prefix+surfaces[color]+'"' : match);
  if(tinted!==svg) fs.writeFileSync(path,tinted);
}
const heroIndex = output.indexOf(header);
if(heroIndex >= 0){
  const logo = fs.readFileSync(__dirname+"/execute-forge.svg","utf8")
    .replace('width="512" height="512"', 'x="22" y="20" width="104" height="104"');
  const banner = picture("forge","Execute Forge · Selected projects",840,theme=>{
    const dark = theme==="dark";
    const font = fs.readFileSync("Storage/Readme/hero-"+theme+".svg","utf8").match(/@font-face\{[^}]+\}/)[0];
    const accent = dark ? "#f0eaff" : "#3e3887";
    return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="144" viewBox="0 0 840 144" font-family="G,Arial,sans-serif" role="img" aria-label="Execute Forge">
<title>Execute Forge</title><style>${font}</style>
<rect x=".5" y=".5" width="839" height="143" rx="32" fill="${dark?"#30284f":"#c7b9e8"}" stroke="${dark?"#30284f":"#ad9ed8"}"/>
${logo}
<text x="154" y="68" font-size="44" font-weight="700" fill="${accent}">Execute Forge</text>
<text x="156" y="105" font-size="23" fill="${dark?"#e0e5ff":"#30345c"}">Selected projects</text>
<g transform="translate(748 72)" fill="none" stroke="${accent}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M-25 -18l-20 18 20 18M25 -18l20 18-20 18"/><path d="M8 -29L-8 29" stroke="${dark?"#ffb5d6":"#a43b74"}"/></g>
</svg>`;
  });
  output.splice(heroIndex+1,0,banner);
}
fs.writeFileSync("README.md",output.join("\n\n"));
