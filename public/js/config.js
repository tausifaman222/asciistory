/* Things you may want to change. */
const SITE={
  name:'ASCII Story',
  hashtag:'#ASCIIStory',
  author:'Tausif',
  /* Shown small at the end of films and in share text. The live address is used once the site is hosted. */
  credit:()=>/claude|localhost|127\.0|netlify\.app--/.test(location.hostname)||!location.hostname?'ASCII Story':location.hostname.replace(/^www\./,''),
  url:()=>/claude/.test(location.hostname)?'':location.origin+'/',
};
/* Heavy, rarely changing files come from the free jsDelivr CDN on the live site, which saves Netlify bandwidth.
   unpkg is the spare. The local copies are only for localhost and Claude: the live build leaves them out, so bots cannot
   use up the hosting by downloading them again and again. */
const LOCAL=/claude|localhost|127\.0/.test(location.hostname)||!location.hostname;
const CDN='https://cdn.jsdelivr.net/npm/',SPARE='https://unpkg.com/';
/* The app this page is shown in, when it is not a real browser. */
const INAPP=[['Instagram',/Instagram/],['Threads',/Barcelona/],['Facebook',/FBAN|FBAV|FB_IAB/],['LinkedIn',/LinkedInApp/],['Snapchat',/Snapchat/],['TikTok',/TikTok|musical_ly|BytedanceWebview/]].find(a=>a[1].test(navigator.userAgent))?.[0]||'';
let crowded=false;                                     // set by live.js when very many people are here at once
/* Fingerprints of the two CDN scripts. The browser refuses a file that was changed. */
const SRI={'human.js':'sha384-vASLsXJSh9FIgw41jM2fwBSF2MoEPlegwV4SO9G3NeyRMcWf7XjSdYvU6MlwOfQl','mp4-muxer.js':'sha384-wr0AQH9RBAKio/g7bHM5245MBCU5B/b0Y9u42cTxRYQQJXKEijZvWEJKL9JG26hs'};
const HEAVY={
  human:[!LOCAL&&CDN+'@vladmandic/human@3.3.6/dist/human.js',LOCAL?'lib/human.js':SPARE+'@vladmandic/human@3.3.6/dist/human.js'],
  muxer:[!LOCAL&&CDN+'mp4-muxer@5.2.1/build/mp4-muxer.js',LOCAL?'lib/mp4-muxer.js':SPARE+'mp4-muxer@5.2.1/build/mp4-muxer.js'],
};
