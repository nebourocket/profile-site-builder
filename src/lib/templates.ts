import type { TemplateId } from './profile'

const google = (family: string) => `https://fonts.googleapis.com/css2?family=${family}&display=swap`

export const FONT_URLS: Record<TemplateId, string> = {
  meishi: google('Zen+Kaku+Gothic+New:wght@400;700'),
  tategaki: google('Shippori+Mincho:wght@400;600'),
  poster: google('M+PLUS+1p:wght@400;700;900'),
}

/** 3つのテンプレートは同じHTMLを共有し、CSSだけで組み替える */
export const BASE_CSS = `
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%}
body{color:#1b1b1f;background:#fff;line-height:1.9;font-size:1rem;overflow-wrap:anywhere}
img{display:block;max-width:100%}
ul,ol{list-style:none}
h1,h2,h3{line-height:1.4;font-weight:inherit}
p{white-space:pre-line}
a{color:inherit;text-underline-offset:.25em;text-decoration-thickness:1px}
a:hover{text-decoration-thickness:2px}
a:focus-visible{outline:3px solid var(--accent-text);outline-offset:3px}
`

export const TEMPLATE_CSS: Record<TemplateId, string> = {
  // 色の台の上に、実物と同じ91:55の名刺を1枚置く
  meishi: `
body{font-family:"Zen Kaku Gothic New","Hiragino Sans","Yu Gothic",sans-serif}
.hero{background:var(--accent);display:grid;place-items:center;min-height:78vh;padding:3rem 1.25rem}
.card{background:#fff;width:min(100%,40rem);aspect-ratio:91/55;padding:clamp(1.25rem,6vw,3rem);display:flex;justify-content:space-between;align-items:flex-end;gap:1.5rem;box-shadow:0 1px 0 rgb(0 0 0/.25)}
.id{flex:1;min-width:0}
h1{font-size:min(clamp(1.6rem,6vw,2.75rem),calc(24rem/var(--name-width)));font-weight:700;letter-spacing:.08em}
.role{line-height:1.6;margin-top:.25rem;font-size:clamp(.85rem,2.5vw,1rem)}
.photo{width:30%;aspect-ratio:4/5;object-fit:cover;align-self:flex-start}
main{max-width:52rem;margin:0 auto;padding:clamp(3rem,8vw,6rem) 1.25rem;display:grid;gap:clamp(3rem,7vw,5rem)}
section{display:grid;gap:1rem}
h2,h3{font-weight:700}
h2{font-size:1rem;color:var(--accent-text)}
.works ul{display:grid;gap:2.5rem}
.works img{width:100%;margin-bottom:1rem}
.works h3{font-size:1.25rem}
.skills ul{display:flex;flex-wrap:wrap;gap:.25rem 1.5rem}
.career ol{display:grid;gap:1.5rem}
.contact li{margin-top:.5rem}
@media(min-width:44rem){section{grid-template-columns:9rem 1fr;gap:2rem}h2{line-height:1.9}.career li{display:grid;grid-template-columns:9rem 1fr;gap:1rem}.career h3{line-height:1.9}}
`,
  // 名前と見出しを縦書きにし、本文は右の見出しから左へ読む
  tategaki: `
body{font-family:"Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif;line-height:2.1}
.card{display:flex;flex-direction:row-reverse;justify-content:space-between;gap:1.5rem;padding:2rem 1.5rem;border-right:1rem solid var(--accent)}
.id{writing-mode:vertical-rl;flex:none;max-width:60%;height:26rem;max-height:80vh}
h1{font-size:min(4rem,calc(24rem/var(--name-width)),calc(76vh/var(--name-width)));font-weight:600;line-height:1.25;white-space:nowrap}
.role{line-height:1.7;text-align:end;margin-right:.75rem}
.photo{flex:0 1 20rem;min-width:0;height:auto;object-fit:cover;align-self:flex-start}
main{padding:2rem 1.5rem 5rem;display:grid;gap:4.5rem}
section{display:flex;flex-direction:row-reverse;justify-content:space-between;gap:1.75rem}
.body{flex:1;min-width:0}
h2{writing-mode:vertical-rl;font-size:1.25rem;font-weight:600;letter-spacing:.2em;color:var(--accent-text);flex:none;white-space:nowrap}
h3{font-size:1.2rem;font-weight:600}
.works ul{display:grid;gap:3rem}
.works img{width:100%;margin-bottom:1rem}
.career ol{display:grid;gap:1.75rem}
.contact li{margin-top:.25rem}
@media(min-width:56rem){
body{display:grid;grid-template-columns:minmax(0,1fr) 40%;align-items:start}
.hero{grid-column:2;grid-row:1;position:sticky;top:0}
.card{height:100vh;padding:4rem 3.5rem 4rem 1.5rem;border-right-width:1.75rem}
.id{height:100%;max-height:none}
h1{font-size:min(7rem,calc((100vh - 9rem)/var(--name-width)))}
.photo{align-self:flex-end}
main{grid-column:1;grid-row:1;padding:4rem 3rem 7rem 5rem;gap:6rem}
section{gap:3rem;justify-content:flex-end}
.body{flex:0 1 34rem}
}
`,
  // 名前を画面幅いっぱいに組む
  poster: `
body{font-family:"M PLUS 1p","Hiragino Sans","Yu Gothic",sans-serif}
.hero{background:var(--accent);color:var(--on-accent)}
.card{min-height:92vh;padding:1.25rem 4vw 3vw;display:flex;flex-direction:column-reverse;justify-content:space-between;gap:2rem}
h1{font-size:min(calc(90vw/var(--name-width)),44vh);font-weight:900;line-height:1.1;margin-left:-.04em}
.role{font-weight:700;font-size:clamp(1.1rem,2.6vw,2rem);line-height:1.5;margin-top:.5rem}
.photo{width:clamp(9rem,28vw,24rem);aspect-ratio:1;object-fit:cover;align-self:flex-end}
main{padding:clamp(3rem,8vw,7rem) 4vw;display:grid;gap:clamp(4rem,9vw,8rem)}
h2{font-size:clamp(2rem,5vw,3.75rem);font-weight:900;line-height:1.2;margin-bottom:1.5rem}
h3{font-size:1.35rem;font-weight:700}
.about p{font-size:clamp(1.1rem,2vw,1.5rem);max-width:38em}
.works ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr));gap:3rem 4vw}
.works img{width:100%;aspect-ratio:4/3;object-fit:cover;margin-bottom:1rem}
.works li{border-top:.5rem solid var(--accent);padding-top:1rem}
.skills li{font-size:clamp(1.25rem,3vw,2.25rem);font-weight:700;line-height:1.6}
.career ol{display:grid;gap:1.75rem}
.contact .email{font-size:clamp(1.25rem,3.5vw,2.75rem);font-weight:700}
.contact ul{display:flex;flex-wrap:wrap;gap:.5rem 2rem;margin-top:1rem}
@media(min-width:44rem){.career li{display:grid;grid-template-columns:12rem 1fr;gap:1.5rem}}
`,
}
