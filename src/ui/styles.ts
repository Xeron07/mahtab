const light = `
--_bg:var(--mahtab-bg,#ffffff);--_raised:var(--mahtab-raised,#f4f2f7);--_ink:var(--mahtab-ink,#241c33);--_muted:var(--mahtab-muted,#655d74);
--_line:var(--mahtab-line,#e3dfea);--_sehri:var(--mahtab-sehri,#3f51c4);--_iftar:var(--mahtab-iftar,#c23a22);--_accent:var(--mahtab-accent,#3a2a63);--_on-accent:var(--mahtab-on-accent,#ffffff);
--_shadow:0 24px 60px -20px rgb(36 28 51/.35);color-scheme:light;`;
const dark = `
--_bg:var(--mahtab-bg,#1d1729);--_raised:var(--mahtab-raised,#2a2239);--_ink:var(--mahtab-ink,#f3eff9);--_muted:var(--mahtab-muted,#b3a9c4);
--_line:var(--mahtab-line,#3b3150);--_sehri:var(--mahtab-sehri,#aab7ff);--_iftar:var(--mahtab-iftar,#ff9c85);--_accent:var(--mahtab-accent,#d9ccff);--_on-accent:var(--mahtab-on-accent,#241c33);
--_shadow:0 24px 60px -20px rgb(0 0 0/.7);color-scheme:dark;`;

export const base = `
:host{${light}--_radius:var(--mahtab-radius,20px);display:block;font-family:var(--mahtab-font,inherit);color:var(--_ink);line-height:1.4;text-align:start;letter-spacing:normal}
:host([data-mode=dark]){${dark}}
@media(prefers-color-scheme:dark){:host([data-mode=auto]){${dark}}}
:host([hidden]){display:none}
*,*::before,*::after{box-sizing:border-box;min-width:0}
button,select{font:inherit;color:inherit}
button{cursor:pointer}
:focus-visible{outline:3px solid var(--_sehri);outline-offset:2px}
h2,h3,p,dl,dd,ul,ol{margin:0;padding:0;font-weight:inherit;font-size:inherit}
ul,ol{list-style:none}
svg{display:block}
.num{font-variant-numeric:tabular-nums;white-space:nowrap}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.btn{min-height:44px;padding:0 20px;border:0;border-radius:999px;background:var(--_accent);color:var(--_on-accent);font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:10px;transition:filter .15s,transform .15s}
.btn:hover{filter:brightness(1.12)}.btn:active{transform:scale(.98)}
.moon{flex:none}.moon-dark{fill:#4b4668}.moon-lit{fill:#f5dfa6}
.icon{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.btn .icon{width:18px;height:18px}
.icon-btn{width:44px;height:44px;border:0;border-radius:50%;background:transparent;display:grid;place-items:center;flex:none}
.icon-btn:hover{background:rgb(128 120 150/.18)}
.icon-btn svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
dialog{border:0;padding:0;color:inherit;background:transparent;max-width:none;max-height:none}
dialog::backdrop{background:rgb(20 14 32/.62)}
@media(prefers-reduced-motion:no-preference){dialog[open]>*{animation:rise .28s cubic-bezier(.2,.8,.3,1)}@keyframes rise{from{opacity:0;transform:translateY(16px)}}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
`;

/** A patch of night sky. `--lit` is the lit share of that night's moon, and `--at` is where it sits. */
const night = `
.night{--lit:.3;--at:85% 45%;position:relative;color:#fff;background:radial-gradient(circle at var(--at),rgb(178 168 255/calc(.12 + var(--lit)*.5)),transparent 60%),var(--mahtab-night,linear-gradient(135deg,#0d1433,#232a5e 50%,#46417f))}
.banner::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:calc(.85 - var(--lit)*.55);background:${[[4, 5, 0.9], [38, 9, 1], [52, 24, 1.2], [48, 60, 0.8], [30, 94, 0.9], [57, 93, 1], [96, 6, 1.1], [97, 93, 0.8]].map(([x, y, r]) => `radial-gradient(circle at ${x}% ${y}%,#fff ${r}px,transparent ${r! + 0.6}px)`).join()}}
.banner>*{position:relative}
.banner :focus-visible{outline-color:#fff}
.chosen{display:flex;align-items:center}.chosen .moon{filter:drop-shadow(0 0 16px rgb(255 232 180/.45))}
.chosen h3{font-size:20px;font-weight:600;line-height:1.25;letter-spacing:-.01em}.chosen p{font-size:14px;color:rgb(255 255 255/.85)}
.main{display:grid;grid-template-columns:1fr 1fr}.main dd{font-weight:600;letter-spacing:-.015em}
.main .sehri dd{color:#c3dcff}.main .iftar dd{color:#ffc79a}
.today .strip,.today .day{background:var(--mahtab-dusk,linear-gradient(135deg,#3a2263,#8f3f70 50%,#d9735a));color:#fff}
`;

export const timesCss = `
:host{container-type:inline-size;max-width:var(--mahtab-times-width,420px)}
.card{border-radius:var(--_radius);overflow:hidden;box-shadow:0 0 0 1px var(--_line)}
:host([embedded]) .card{border-radius:0;box-shadow:none}
.sky{--x:7%;--y:76%;--dock:104px;position:relative;isolation:isolate;height:416px;overflow:hidden;color:#fff}
.night{background:linear-gradient(#0b1430,#1d3560,#4d6f9c);--river:rgb(12 24 56/.8);--haze:#2a4470;--glow:rgb(190 210 255/.28)}
.dawn{background:linear-gradient(#131b47,#4b539a,#f2b59b);--river:rgb(53 42 92/.8);--haze:#94799c;--glow:rgb(255 214 200/.35)}
.day{background:linear-gradient(#0f4c86,#3580b8,#a9d5e6);--river:rgb(14 63 107/.8);--haze:#5d9cc2;--glow:rgb(255 250 225/.55)}
.dusk{background:linear-gradient(#2c1d55,#97406f,#f8a467);--river:rgb(69 26 64/.8);--haze:#a14c68;--glow:rgb(255 190 110/.6)}
.scene{position:absolute;inset:0;z-index:-1}
.land{position:absolute;inset:0 0 var(--dock)}
.stars{position:absolute;inset:0;width:100%;height:100%;fill:#fff}
.cloud{position:absolute;left:0;top:15%;width:128px;fill:rgb(255 255 255/.25)}.cloud+.cloud{top:52%;width:96px;opacity:.6}
.arc{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:#fff;stroke-width:1.5;stroke-dasharray:1 7;stroke-linecap:round;opacity:.35}
.arc path{vector-effect:non-scaling-stroke}
.arc.done{opacity:.9;clip-path:inset(0 calc(100% - var(--x)) 0 0)}
.glow,.orb{position:absolute;left:var(--x);top:var(--y);transform:translate(-50%,-50%)}
.glow{width:288px;height:288px;background:radial-gradient(closest-side,var(--glow),transparent)}
.orb{width:32px;height:32px}.orb i{position:absolute;inset:0;border-radius:50%}
.orb .halo{inset:-10px;background:rgb(255 255 255/.25)}.orb .sun{background:radial-gradient(#fff,#ffe9b0)}
.orb .moon{width:100%;height:100%;transform:scale(1.12);filter:drop-shadow(0 0 14px rgb(255 240 200/.6))}
.water{position:absolute;inset:87% 0 calc(var(--dock)*-1);background:rgb(18 18 47/.45)}
.city{position:absolute;inset:auto 0 0;width:100%;height:46%;overflow:visible}.far{fill:var(--haze)}.near{fill:#12122f}
.shimmer{position:absolute;top:88%;left:var(--x);transform:translateX(-50%)}
.shimmer i{display:block;height:2px;margin:6px auto 0;border-radius:2px;background:rgb(255 241 207/.6);width:36px}
.shimmer i:nth-child(2){width:22px}.shimmer i:nth-child(3){width:46px}.shimmer i:nth-child(4){width:16px}.shimmer i:nth-child(5){width:54px}.shimmer i:nth-child(6){width:28px}.shimmer i:nth-child(7){width:64px}.shimmer i:nth-child(8){width:20px}
.head{display:flex;justify-content:space-between;gap:16px;padding:20px;font-size:14px}
.head p:first-child{font-weight:600}.head p+p{text-align:end}.head span{display:block;color:rgb(255 255 255/.85)}
:host([embedded]) .head{padding-inline-end:60px}
.count{position:absolute;inset:31% 0 auto;text-align:center;font-size:16px;font-weight:500}
.big{font-size:60px;font-weight:300;line-height:1;letter-spacing:-.025em}
.digits span{display:inline-block}.digits .gap{width:.13em}.digits .sec{font-size:.5em;font-weight:400;color:rgb(255 255 255/.9)}
/* Glossy water: it blurs the reflections, and its sheen follows the sun. */
.gloss{position:absolute;inset:auto 0 0;height:calc(var(--dock) + 40px);background:var(--river);-webkit-backdrop-filter:blur(6px) saturate(1.5);backdrop-filter:blur(6px) saturate(1.5);-webkit-mask-image:linear-gradient(transparent,#000 45%);mask-image:linear-gradient(transparent,#000 45%)}
.sheen{position:absolute;inset:auto 0 0;height:calc(var(--dock) + 40px);background:radial-gradient(38% 50% at var(--x) 50%,rgb(255 240 215/.26),transparent)}
.dock{position:absolute;inset:auto 0 0;padding:0 8px 16px;text-align:center}
.dock dl{display:flex}.dock dl>div{position:relative;flex:1;padding:0 4px}
.dock dl>div+div::before{content:"";position:absolute;inset-block:4px;inset-inline-start:0;width:1px;background:linear-gradient(transparent,rgb(255 255 255/.45),transparent)}
.dock dt{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:14px;font-weight:500;line-height:1.25}
.dock dd{margin-top:2px;font-size:20px;font-weight:600;line-height:1.25;letter-spacing:-.02em;text-shadow:0 1px 12px rgb(0 0 0/.35)}
.dock .sehri dd,.dock .sehri .icon{color:#d3e5ff}.dock .iftar dd,.dock .iftar .icon{color:#ffd9b5}
.dock p{margin-top:8px;padding:0 16px;font-size:12px;color:rgb(255 255 255/.9)}
@container(min-width:672px){
.sky{--dock:112px;height:496px}
.glow{width:544px;height:544px}.orb{width:44px;height:44px}
.cloud{width:192px}.cloud+.cloud{width:144px}
.head{padding:28px;font-size:16px}.count{font-size:18px}.big{font-size:96px}
.dock{padding:0 24px 24px}.dock dt{flex-direction:row;gap:8px;font-size:16px}.dock dt .icon{width:18px;height:18px}.dock dd{font-size:36px;font-weight:500}.dock p{font-size:14px}
}
@media(prefers-reduced-motion:no-preference){
.stars circle{animation:twinkle 4s ease-in-out infinite}.stars circle:nth-child(3n){animation-delay:-1.4s}.stars circle:nth-child(3n+1){animation-delay:-2.7s}
.cloud{animation:drift 90s linear -28s infinite}.cloud+.cloud{animation-delay:-70s}
.halo{animation:breathe 5s ease-in-out infinite}
.shimmer i{animation:shimmer 6s ease-in-out infinite}.shimmer i:nth-child(2n){animation-delay:-1.7s}.shimmer i:nth-child(3){animation-delay:-3.4s}
.digits span{animation:tick .35s ease-out}
@keyframes twinkle{50%{opacity:.25}}
@keyframes drift{from{transform:translateX(-30cqw)}to{transform:translateX(110cqw)}}
@keyframes breathe{50%{transform:scale(1.14);opacity:.7}}
@keyframes shimmer{50%{transform:scaleX(1.5);opacity:.35}}
@keyframes tick{from{transform:translateY(.12em);opacity:.35}}
}
`;

export const calendarCss = `${night}
:host{container-type:inline-size}
.cal{background:var(--_bg);border-radius:var(--_radius);box-shadow:0 0 0 1px var(--_line);overflow:hidden}
:host([embedded]) .cal{border-radius:0;box-shadow:none}
.banner{--at:11% 62%;padding:18px}
header{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:14px 24px}
:host([embedded]) header{padding-inline-end:44px}
h2{font-size:26px;font-weight:600;line-height:1.2;letter-spacing:-.02em}
.sub{margin-top:2px;font-size:14px;color:rgb(255 255 255/.8)}
.place{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
select,.ghost{min-height:44px;max-width:100%;padding:0 14px;border:1px solid rgb(255 255 255/.3);border-radius:min(12px,var(--_radius));background-color:rgb(255 255 255/.1);color:#fff;font-size:16px}
option{background:var(--_bg);color:var(--_ink)}
.ghost{display:inline-flex;align-items:center;gap:8px;font-size:15px}
.ghost:hover,select:hover{background-color:rgb(255 255 255/.2)}
.ghost svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6}
.error{flex-basis:100%;font-size:14px}
.detail{display:grid;gap:16px;margin-top:16px}
.chosen{gap:16px}.chosen .moon{width:60px;height:60px}
.main{gap:24px}.main dt{display:flex;align-items:center;gap:6px;font-size:14px;color:rgb(255 255 255/.85)}.main dd{font-size:25px;line-height:1.3}
.all{display:grid;grid-template-columns:repeat(3,1fr);gap:8px 12px;padding:9px 16px;border-radius:min(12px,var(--_radius));background:rgb(255 255 255/.1)}
.all dt{font-size:12px;color:rgb(255 255 255/.8)}.all dd{font-size:14px;font-weight:600}
.body{padding:12px}
.week{display:none}
.grid{display:grid;gap:6px}
.cell{display:flex;width:100%;padding:0;overflow:hidden;text-align:start;border:1px solid var(--_line);border-radius:min(10px,var(--_radius));background:var(--_bg);transition:transform .2s,box-shadow .2s}
.cell:hover{transform:translateY(-2px);box-shadow:0 6px 14px -6px rgb(20 14 50/.4)}
.cell[aria-pressed=true]{box-shadow:0 0 0 2px var(--_bg),0 0 0 4px var(--_accent)}
.strip{display:flex;flex:none;width:80px;align-items:center;gap:6px;padding:6px 10px}
.strip b{font-size:16px;font-weight:600;line-height:1}.strip .moon{width:18px;height:18px;margin-inline-start:auto}
.strip .g{display:none;flex:1;font-size:11px;line-height:1.3;color:rgb(255 255 255/.9);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.info{flex:1;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 10px}
.date{font-size:13px;color:var(--_muted)}.date b{font-weight:600;color:var(--_ink)}
.t{display:grid;font-size:13px;font-weight:600;line-height:19px}
.t span,.key span{display:flex;align-items:center;gap:5px}.t .icon,.key .icon{width:12px;height:12px}
.info .sehri,.key .sehri{color:var(--_sehri)}.info .iftar,.key .iftar{color:var(--_iftar)}
.today .info{background:var(--_raised)}.today .cell{border-color:transparent}
.tentative .cell{border:1px dashed var(--_muted)}
.key{display:flex;flex-wrap:wrap;gap:4px 18px;padding:12px 4px 2px;font-size:13px;color:var(--_muted)}
@container(min-width:672px){
.banner{padding:20px 24px}.body{padding:16px}
select,.ghost{min-height:40px}
.detail{grid-template-columns:1fr auto}.main{gap:32px}.all{grid-column:1/-1;grid-template-columns:repeat(6,1fr)}
.week,.grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.week{padding-bottom:6px;font-size:13px;color:var(--_muted);text-align:center}
.cell{flex-direction:column}.strip{width:100%;padding:6px 8px}.strip .g{display:block}
.info{display:block;padding:6px 8px;width:100%}.date{display:none}
}
@container(max-width:671.9px){.first{grid-column:auto!important}}
`;

export const miniCalendarCss = `${night}
:host{max-width:var(--mahtab-mini-width,320px)}
.mini{background:var(--_bg);border-radius:var(--_radius);box-shadow:0 0 0 1px var(--_line);overflow:hidden}
:host([embedded]) .mini{border-radius:0;box-shadow:none}
.banner{--at:18% 48%;padding:16px}
header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:0 12px}
:host([embedded]) header{padding-inline-end:40px}
h2{font-size:16px;font-weight:600}header p{font-size:14px;color:rgb(255 255 255/.8)}
.chosen{gap:12px;margin-top:14px}.chosen .moon{width:54px;height:54px}
.main{gap:12px;margin-top:14px}.main dt{font-size:12px;color:rgb(255 255 255/.8)}.main dd{font-size:20px;line-height:1.3}
.body{padding:12px}
.week,ol{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.week{font-size:12px;color:var(--_muted);text-align:center;padding-bottom:4px}
.day{width:100%;height:48px;padding:0;border:1px solid transparent;border-radius:min(10px,var(--_radius));background:var(--_raised);display:grid;justify-items:center;align-content:center;gap:4px;font-size:12px;font-weight:600;line-height:1;transition:filter .15s}
.day:hover{filter:brightness(.94)}
.day[aria-pressed=true]{box-shadow:0 0 0 1px var(--_bg),0 0 0 3px var(--_accent)}
.day .moon{width:16px;height:16px}
.tentative .day{border:1px dashed var(--_muted);background:transparent}
.note{padding:10px 4px 0;font-size:13px;color:var(--_muted)}
`;

export const prayersCss = `
:host{container-type:inline-size}
.box{background:var(--_bg);border-radius:var(--_radius);box-shadow:0 0 0 1px var(--_line);padding:20px}
h2{font-size:24px;font-weight:600;line-height:1.25;letter-spacing:-.015em}.sub{font-size:14px;color:var(--_muted)}
ul{display:grid;gap:8px;margin-top:18px}
li{position:relative;display:flex;align-items:center;gap:12px;overflow:hidden;min-height:46px;padding:10px 16px;border-radius:min(14px,var(--_radius));color:#fff}
.fajr{background:linear-gradient(#141b4a,#5b5fa8)}.sunrise{background:linear-gradient(#4a4690,#b5605f)}.dhuhr{background:linear-gradient(#0f4c86,#2f7ab3)}
.asr{background:linear-gradient(#24608f,#a0622f)}.maghrib{background:linear-gradient(#3a1f5c,#b04f5f)}.isha{background:linear-gradient(#0b1430,#2f4b7c)}
li.current{box-shadow:0 0 0 2px var(--_bg),0 0 0 4px var(--_accent)}
.icon{width:20px;height:20px}.scene{display:none}
.name{flex:1;font-size:15px;font-weight:500}li b{font-size:18px;font-weight:600;line-height:1.25}
.badge{padding:2px 8px;border-radius:99px;background:rgb(255 255 255/.2);font-size:12px;font-weight:500}
@container(min-width:576px){
ul{grid-template-columns:repeat(6,minmax(0,1fr))}
li{flex-direction:column;align-items:flex-start;gap:0;min-height:140px;padding:14px}
li>.icon{width:24px;height:24px}.name{flex:none;margin-top:auto;font-size:14px}li b{font-size:clamp(16px,2.2cqi,20px)}
/* The same icon, large and faint, as the scene behind the time. */
.scene{display:block;position:absolute;inset:auto -20px -20px auto;opacity:.15}.scene .icon{width:96px;height:96px;stroke-width:1}
.badge{position:absolute;top:14px;inset-inline-end:10px}
}
`;

export const popupCss = `
:host{display:inline-block}
:host([headless]) .btn{display:none}
:host([floating]){position:fixed;z-index:var(--mahtab-z,2147480000);inset:auto max(20px,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) auto}
:host([floating=bottom-left]){inset:auto auto max(20px,env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left))}
:host([floating]) .btn{box-shadow:var(--_shadow)}
.btn span{white-space:nowrap}
dialog{margin:auto;width:min(980px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;border-radius:var(--_radius);overscroll-behavior:contain}
dialog.small{width:min(420px,calc(100vw - 24px))}
dialog.mini{width:min(320px,calc(100vw - 24px))}
.frame{position:relative;background:var(--_bg);border-radius:var(--_radius)}
.bar{position:sticky;top:0;z-index:2;height:0;display:flex;justify-content:flex-end}
.bar .icon-btn{margin:8px;width:40px;height:40px;color:#fff;background:rgb(23 21 58/.45)}.bar .icon-btn:hover{background:rgb(23 21 58/.75)}
.bar :focus-visible{outline-color:#fff;outline-offset:-3px}
@media(max-width:600px){dialog.small:not(.mini){margin-bottom:12px}}
`;

export const remindersCss = `${night}
.toasts{position:fixed;inset:auto 0 0 auto;margin:0;border:0;padding:16px;background:transparent;color:inherit;overflow:visible;width:min(400px,100vw);display:grid;gap:10px;z-index:var(--mahtab-z,2147480000)}
.toasts:empty{display:none}
.toast{display:flex;align-items:center;gap:14px;padding:12px 8px 12px 16px;background:var(--_bg);border-radius:18px;box-shadow:0 0 0 1px var(--_line),var(--_shadow)}
.patch{--at:50% 50%;flex:none;display:grid;place-items:center;width:48px;height:48px;border-radius:12px}.patch .moon{width:30px;height:30px}
.toast>div{flex:1}.toast p:first-child{font-weight:600;font-size:16px}.toast p+p{font-size:14px;color:var(--_muted)}
@media(prefers-reduced-motion:no-preference){.toast{animation:in .35s cubic-bezier(.2,.8,.3,1)}@keyframes in{from{opacity:0;transform:translateY(24px)}}}
dialog{margin:auto;width:min(440px,calc(100vw - 32px));border-radius:28px;overflow:hidden}
.alarm{padding:40px 28px 28px;text-align:center;color:#fff}
.alarm.sehri{background:linear-gradient(#141d45,#33508f 60%,#a87a93)}
.alarm.iftar{background:linear-gradient(#3a2459,#8d3a66 60%,#c95a4c)}
.alarm.prayer{background:linear-gradient(#101c36,#2b4a72)}
.alarm .moon{width:72px;height:72px;margin:0 auto 20px}.alarm .moon{filter:drop-shadow(0 0 20px rgb(255 232 180/.5))}
.alarm h2{font-size:30px;font-weight:600;line-height:1.15;letter-spacing:-.01em}
.alarm p{margin:8px 0 28px;font-size:18px}
.alarm button{width:100%;min-height:52px;border:0;border-radius:999px;background:#fff;color:#241c33;font-weight:600;font-size:17px}
.alarm :focus-visible{outline-color:#fff}
`;
