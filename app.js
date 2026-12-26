
const categories = [
  ["xa-luan", "Xã luận", "🖋️", "Bài viết chính luận, thể hiện niềm tin, trách nhiệm và khát vọng của cán bộ, giảng viên."],
  ["10-su-kien", "10 sự kiện tiêu biểu 2026", "🏅", "Nhìn lại 10 dấu ấn nổi bật trong hoạt động của Khoa Sư phạm Quân sự năm 2026."],
  ["tan-van", "Tản văn", "🌸", "Những trang viết giàu cảm xúc về mùa xuân, mái trường, đồng chí, đồng đội và người lính."],
  ["guong-dien-hinh", "Gương điển hình", "🌟", "Giới thiệu Người thầy tận tâm, sáng tạo – tấm gương tiêu biểu trong công tác giảng dạy và cống hiến."],
  ["tho", "Thơ", "📜", "Những vần thơ về Đảng, Bác Hồ, quê hương, đất nước, mái trường và người lính."],
  ["bai-hat", "Bài hát", "🎼", "Ca khúc Khoa Sư phạm Quân sự vững bước – giai điệu tự hào về truyền thống và khát vọng phát triển của Khoa."],
  ["ve", "Vè", "🎋", "Những câu vè vui tươi, hóm hỉnh về đời sống công tác và sinh hoạt."],
  ["truyen-cuoi", "Truyện cười", "😄", "Những câu chuyện dí dỏm, tiếng cười trong sáng nơi mái trường quân đội."],
  ["cau-doi", "Câu đối", "🧧", "Nét đẹp văn hóa truyền thống, gửi gắm lời chúc và khát vọng đầu xuân."],
  ["loi-hay-y-dep", "Lời hay – ý đẹp", "💡", "Những thông điệp sâu sắc, bài học ý nghĩa trong cuộc sống và công tác."],
  ["ban-bien-tap", "Ban Biên tập", "✍️", "Giới thiệu Ban Biên tập và những người góp phần xây dựng số báo đặc biệt."]
];

const $ = s => document.querySelector(s);
const config = window.APP_CONFIG || {};
let supabaseClient = null;
let articles = [];
let favorites = JSON.parse(localStorage.getItem("spqs_favorites") || "[]");
const demo = [
 {id:"demo-1",title:"Chào mừng bạn đến với Báo tường điện tử Khoa SPQS",category:"xa-luan",excerpt:"Không gian văn hóa, sáng tạo và tri ân của cán bộ, giảng viên Khoa Sư phạm Quân sự.",content:"Đây là nội dung giới thiệu mẫu để Ban Biên tập hình dung cách hiển thị bài viết. Hãy đăng nhập trang quản trị để thay thế bằng bài viết chính thức của số báo.\n\nMỗi trang viết là một sắc màu, mỗi tác phẩm là một tình cảm gửi đến mái trường và đồng đội.",published:true,created_at:new Date().toISOString()},
 {id:"demo-2",title:"10 sự kiện tiêu biểu năm 2026",category:"10-su-kien",excerpt:"Cùng nhìn lại những dấu ấn đáng nhớ trong năm 2026.",content:"Ban Biên tập sẽ cập nhật nội dung 10 sự kiện tiêu biểu tại đây.",published:true,created_at:new Date().toISOString()},
 {id:"demo-3",title:"Sắc xuân nơi mái trường quân đội",category:"tan-van",excerpt:"Một góc nhìn về mùa xuân, tình đồng chí và niềm tin phía trước.",content:"Bài tản văn mẫu. Ban Biên tập có thể thay thế bằng tác phẩm chính thức.",published:true,created_at:new Date().toISOString()}
];
function catName(id){return categories.find(c=>c[0]===id)?.[1] || "Chuyên mục";}

function safeArticleHtml(value=""){
 const source=String(value||"");
 const looksHtml=/<\/?(p|h[1-6]|ul|ol|li|strong|em|u|blockquote|a|img|br|div)\b/i.test(source);
 if(!looksHtml) return source.split("\n").map(line=>`<p>${safeText(line)||"&nbsp;"}</p>`).join("");
 if(window.DOMPurify) return DOMPurify.sanitize(source,{USE_PROFILES:{html:true}});
 return safeText(source);
}
function renderCategories(){
 const html=categories.map(c=>`<a class="category-card" href="#${c[0]}" data-category="${c[0]}"><span class="cat-icon">${c[2]}</span><span class="cat-copy"><strong>${c[1]}</strong><small>${c[3]}</small></span><span class="cat-arrow">›</span></a>`).join("");
 $("#categoryGrid").innerHTML=html;
 $("#drawerCategories").innerHTML=categories.map(c=>`<a class="drawer-item" href="#${c[0]}" data-category="${c[0]}">${c[2]}　${c[1]}</a>`).join("");
}
function safeText(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderArticles(list=articles){
 const visible=list.filter(a=>a.published);
 $("#articleList").innerHTML=visible.length?visible.slice(0,12).map(a=>`<article class="article-card"><img src="${safeText(a.cover_url||"assets/article-placeholder.svg")}" alt="" onerror="this.src='assets/article-placeholder.svg'"><div class="article-copy"><span class="tag">${safeText(catName(a.category))}</span><h3>${safeText(a.title)}</h3><p>${safeText(a.excerpt||"Mở bài viết để đọc nội dung.")}</p><button class="read-btn" data-read="${safeText(a.id)}">ĐỌC BÀI VIẾT →</button></div></article>`).join(""):'<div class="empty-state">Chưa có bài viết được xuất bản. Ban Biên tập có thể thêm nội dung trong trang quản trị.</div>';
}
async function loadArticles(){
 if(config.SUPABASE_URL?.includes("YOUR-PROJECT") || !window.supabase){articles=demo;renderArticles();return;}
 try{
  supabaseClient=window.supabase.createClient(config.SUPABASE_URL,config.SUPABASE_ANON_KEY);
  const {data,error}=await supabaseClient.from("articles").select("*").eq("published",true).order("created_at",{ascending:false});
  if(error) throw error; articles=data||[]; renderArticles();
 }catch(e){console.warn(e);articles=demo;renderArticles();}
}
function openArticle(id) {
  const a = articles.find(x => String(x.id) === String(id));
  if (!a) return;

  const slug = String(a.title || "bai-viet")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  location.href = `article.html?id=${encodeURIComponent(String(a.id))}&title=${encodeURIComponent(slug)}`;
}
async function share(text){if(navigator.share){try{await navigator.share({title:"Báo tường điện tử – Khoa SPQS",text,url:location.href})}catch(e){}}else if(navigator.clipboard){await navigator.clipboard.writeText(text);alert("Đã sao chép nội dung chia sẻ.");}}
$("#menuToggle").onclick=()=>{$("#drawer").classList.add("open");$("#drawerBackdrop").classList.add("show")};
$("#closeDrawer").onclick=$("#drawerBackdrop").onclick=()=>{$("#drawer").classList.remove("open");$("#drawerBackdrop").classList.remove("show")};
$("#searchToggle").onclick=()=>{$("#searchPanel").hidden=false;$("#searchInput").focus()};
$("#closeSearch").onclick=()=>$("#searchPanel").hidden=true;
$("#searchInput").oninput=e=>{const q=e.target.value.toLocaleLowerCase("vi");renderArticles(articles.filter(a=>(a.title+" "+a.excerpt+" "+catName(a.category)).toLocaleLowerCase("vi").includes(q)))};
$("#closeArticle").onclick=()=>$("#articleDialog").close();
$("#shareButton").onclick=()=>share("Báo tường điện tử Khoa SPQS – Mừng Đảng, mừng Xuân Đinh Mùi 2027");
$("#allCategories").onclick=()=>document.querySelector(".category-grid").scrollIntoView({behavior:"smooth"});
document.addEventListener("click",e=>{const b=e.target.closest("[data-read]");if(b)openArticle(b.dataset.read);const c=e.target.closest("[data-category]");if(c){e.preventDefault();const id=c.dataset.category;const filtered=articles.filter(a=>a.category===id&&a.published);$("#articleList").innerHTML=`<div class="section-heading"><h2>${safeText(catName(id))}</h2><button class="text-btn" id="resetArticles">Tất cả bài viết</button></div>`+(filtered.length?filtered.map(a=>`<article class="article-card"><img src="${safeText(a.cover_url||"assets/article-placeholder.svg")}" alt=""><div class="article-copy"><span class="tag">${safeText(catName(id))}</span><h3>${safeText(a.title)}</h3><p>${safeText(a.excerpt||"")}</p><button class="read-btn" data-read="${safeText(a.id)}">ĐỌC BÀI VIẾT →</button></div></article>`).join(""):'<div class="empty-state">Chuyên mục này chưa có bài viết.</div>');$("#resetArticles").onclick=()=>renderArticles();document.querySelector(".featured").scrollIntoView({behavior:"smooth"});$("#drawer").classList.remove("open");$("#drawerBackdrop").classList.remove("show");}});
$("#favoritesNav").onclick=e=>{e.preventDefault();const list=articles.filter(a=>favorites.includes(String(a.id)));renderArticles(list);document.querySelector(".featured").scrollIntoView({behavior:"smooth"});};
const hero=$("#heroBanner");hero.onerror=()=>{hero.style.display="none";$("#heroFallback").style.display="block"};
renderCategories();loadArticles();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js").catch(console.warn));
