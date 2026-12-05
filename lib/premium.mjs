import {services,brandStories} from './client-content.mjs';
import {validBi,safeUrl} from './validate.mjs';
const bi=(en,zh)=>({en,zh});
const img=x=>'/images/'+x+'.webp';
export const navigationKeys=['destinations','tours','journal','gallery','about','contact'];
export const homeKeys=['experiences','destinations','tours','planner','custom','process','journal','faq','closing'];
export const premiumDefaults={
 services,brandStories,showServices:true,
 homeOrder:homeKeys,
 slides:[
 {image:img('nile'),title:bi('Follow the timeless Nile.','沿著永恆的尼羅河。'),description:bi('Discover riverside landscapes, temple cities and the rhythm of southern Egypt.','探索河岸風光、神殿古城與埃及南方的生活節奏。'),caption:bi('Nile Valley · AI illustration','尼羅河谷・AI 示意圖'),route:'tours'},
 {image:img('luxor'),title:bi('A journey through ancient worlds.','穿越古老文明的旅程。'),description:bi('Explore the heritage of Luxor, from monumental sanctuaries to the west bank.','從宏偉神殿到尼羅河西岸，探索路克索的文化遺產。'),caption:bi('Luxor · AI illustration','路克索・AI 示意圖'),route:'destinations'}
 ],
 nav:navigationKeys.filter(k=>k!=='contact'),
 facebook:'',youtube:'',tiktok:'',phone:'',
 floatContact:true,
 experiences:[
 {image:img('giza'),title:bi('Ancient wonders','古文明奇蹟'),body:bi('From the pyramids of Giza to the monuments of Saqqara.','從吉薩金字塔到薩卡拉遺跡。'),query:'giza'},
 {image:img('nile'),title:bi('Nile landscapes','尼羅河風光'),body:bi('Explore riverside towns, islands and temples at your own pace.','以自己的步調探索河畔城鎮、島嶼與神殿。'),query:'nile'},
 {image:img('siwa'),title:bi('Desert escapes','沙漠秘境'),body:bi('Discover oasis landscapes, desert routes and quiet moments.','探索綠洲風景、沙漠路線與靜謐時光。'),query:'siwa'}
 ],
 blocks:[
 {key:'experiences',visible:true,title:bi('Find your Egypt','尋找你的埃及'),body:bi('Choose the kind of experience that inspires you.','選擇最令你嚮往的旅行體驗。')},
 {key:'planner',visible:true,title:bi('Design your journey','設計你的旅程'),body:bi('Find suggested itineraries by destination and duration. Final arrangements are confirmed individually.','依目的地及天數尋找建議行程。最終安排將個別確認。')},
 {key:'process',visible:true,title:bi('From curiosity to your own journey','從探索到專屬旅程'),body:bi('A simple way to share your travel ideas and request a tailored quote.','輕鬆分享旅行想法，詢問客製化報價。')},
 {key:'closing',visible:true,title:bi('Egypt is waiting to be explored.','埃及，等待你的探索。'),body:bi('Start with your dates, interests and travel companions.','從你的日期、興趣與旅伴開始規劃。')}
 ],
 steps:[
 {title:bi('Share your travel plans','分享旅行計畫'),body:bi('Tell us your dates, interests and group size.','告訴我們日期、興趣與旅客人數。')},
 {title:bi('Review your itinerary','檢視行程'),body:bi('Discuss route, transport, language preferences and optional experiences.','討論路線、交通、語言偏好與選購體驗。')},
 {title:bi('Confirm your arrangements','確認旅行安排'),body:bi('Confirm availability, inclusions and final pricing before booking.','訂位前確認供應情況、包含項目及最終價格。')}
 ],
 aboutSections:[
 {title:bi('Travel with curiosity','帶著好奇心旅行'),body:bi('Egypt combines ancient heritage, living neighborhoods and extraordinary natural landscapes. Explore the places that interest you, rather than rushing through a checklist.','埃及融合古老文化遺產、充滿生活氣息的街區及非凡的自然景觀。依照你的興趣探索，不必匆忙完成景點清單。')},
 {title:bi('Planning for travelers from Taiwan','為台灣旅客規劃'),body:bi('Explore our Traditional Chinese and English travel information. Share your preferred language and requirements when requesting an itinerary. Guide availability will be confirmed separately.','透過繁體中文與英文旅遊資訊了解埃及。提出行程需求時，可提供偏好的語言及其他需求；導覽人員供應情況將另行確認。')}
 ],
 footerHeading:bi('Your next chapter begins in Egypt.','你的下一段故事，從埃及開始。'),
 footerLinks:['destinations','tours','journal','gallery','about','contact','faq','privacy']
};
export function withPremium(s){return {...s,premium:{...premiumDefaults,...(s.premium||{})}};}
export function validPremium(p){
 if(!p||typeof p!=='object')return false;
 const texts=x=>x&&validBi(x.title)&&validBi(x.body);
 const list=(v,max,fn)=>Array.isArray(v)&&v.length<=max&&v.every(fn);
 const keys=(v,allowed)=>list(v,allowed.length,x=>allowed.includes(x))&&new Set(v).size===v.length;
 return typeof p.showServices==='boolean'&&list(p.services,10,x=>texts(x)&&['guide','transport','hotel','flight','route','compass'].includes(x.icon))&&list(p.brandStories,8,x=>texts(x)&&safeUrl(x.source))&&keys(p.homeOrder,homeKeys)&&p.homeOrder.length===homeKeys.length&&list(p.slides,6,x=>x&&safeUrl(x.image)&&validBi(x.title)&&validBi(x.description)&&validBi(x.caption)&&navigationKeys.includes(x.route))&&keys(p.nav,navigationKeys)&&keys(p.footerLinks,[...navigationKeys,'faq','privacy'])&&
 ['facebook','youtube','tiktok'].every(k=>typeof p[k]==='string'&&(!p[k]||safeUrl(p[k])))&&typeof p.phone==='string'&&(!p.phone||/^\+?[0-9 ()-]{5,25}$/.test(p.phone))&&typeof p.floatContact==='boolean'&&
 list(p.experiences,8,x=>texts(x)&&safeUrl(x.image)&&typeof x.query==='string'&&x.query.length<=100)&&
 list(p.blocks,4,x=>texts(x)&&['experiences','planner','process','closing'].includes(x.key)&&typeof x.visible==='boolean')&&p.blocks.length===4&&new Set(p.blocks.map(x=>x.key)).size===4&&
 list(p.steps,6,texts)&&list(p.aboutSections,8,texts)&&validBi(p.footerHeading);
}
