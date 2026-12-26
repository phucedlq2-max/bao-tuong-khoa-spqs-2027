const $ = s => document.querySelector(s);
const config = window.APP_CONFIG || {};
const favorites = () => JSON.parse(localStorage.getItem('spqs_favorites') || '[]');
const demoArticles = [
 {id:'demo-1',title:'Chào mừng bạn đến với Báo tường điện tử Khoa SPQS',category:'xa-luan',excerpt:'Không gian hội tụ những bài viết, sáng tác và tình cảm của cán bộ, giảng viên, học viên Khoa Sư phạm Quân sự.',content:'Đây là nội dung giới thiệu mẫu để Ban Biên tập hình dung cách hiển thị bài viết. Hãy đăng nhập trang quản trị để thay thế bằng bài viết chính thức của số báo.\n\nMỗi trang viết là một sắc màu, mỗi tác phẩm là một tình cảm gửi đến mái trường và đồng đội.',published:true,created_at:new Date().toISOString()},
 {id:'demo-2',title:'10 sự kiện tiêu biểu năm 2026',category:'10-su-kien',excerpt:'Cùng nhìn lại những dấu ấn đáng nhớ trong năm 2026.',content:'Ban Biên tập sẽ cập nhật nội dung 10 sự kiện tiêu biểu tại đây.',published:true,created_at:new Date().toISOString()},
 {id:'demo-3',title:'Sắc xuân nơi mái trường quân đội',category:'tan-van',excerpt:'Một góc nhìn về mùa xuân, tình đồng chí và niềm tin phía trước.',content:'Bài tản văn mẫu. Ban Biên tập có thể thay thế bằng tác phẩm chính thức.',published:true,created_at:new Date().toISOString()}
];
const categories = { 'xa-luan':'Xã luận','10-su-kien':'10 sự kiện tiêu biểu 2026','tan-van':'Tản văn','guong-dien-hinh':'Gương điển hình','tho':'Thơ','bai-hat':'Bài hát','ve':'Vè','truyen-cuoi':'Truyện cười','cau-doi':'Câu đối','loi-hay-y-dep':'Lời hay – ý đẹp','ban-bien-tap':'Ban Biên tập' };
function escapeHtml(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function safeHtml(value=''){
 const source=String(value||'');
 const looksHtml=/<\/?(p|h[1-6]|ul|ol|li|strong|em|u|blockquote|a|img|br|div)\b/i.test(source);
 if(!looksHtml)return source.split('\n').map(line=>`<p>${escapeHtml(line)||'&nbsp;'}</p>`).join('');
 if(window.DOMPurify)return DOMPurify.sanitize(source,{USE_PROFILES:{html:true}});
 return source.split('\n').map(line=>`<p>${escapeHtml(line)}</p>`).join('');
}
function shareArticle(article) {
    const shareUrl =
        `https://fuaxqvivfqeifpbemohk.supabase.co/functions/v1/share-article?id=${encodeURIComponent(article.id)}`;

    const facebookUrl =
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;

    window.open(
        facebookUrl,
        '_blank',
        'width=650,height=550'
    );
}
function render(article){
 document.title=`${article.title} – Báo tường điện tử Khoa SPQS`;
 const date=article.created_at?new Date(article.created_at).toLocaleDateString('vi-VN'):'';
 const category=categories[article.category]||'Bài viết';
 $('#readerArticle').innerHTML=`
  <p class="reader-meta">${escapeHtml(category)}${date?` • ${escapeHtml(date)}`:''}</p>
  <h1>${escapeHtml(article.title||'Bài viết')}</h1>
  ${article.cover_url?`<img class="reader-cover" src="${escapeHtml(article.cover_url)}" alt="Ảnh minh họa bài viết">`:''}
  ${article.audio_url?`<section class="reader-audio"><strong>🎧 Nghe thuyết minh bài viết</strong><small>${escapeHtml(article.audio_title||'Âm thanh thuyết minh')}</small><audio controls preload="metadata" src="${escapeHtml(article.audio_url)}">Trình duyệt không hỗ trợ phát âm thanh.</audio></section>`:''}
  ${article.excerpt?`<p class="reader-excerpt">${escapeHtml(article.excerpt)}</p>`:''}
  <div class="reader-body">${safeHtml(article.content||'')}</div>
  <div class="reader-actions"><button id="readerFavorite">${favorites().includes(String(article.id))?'♥ Đã lưu yêu thích':'♡ Lưu yêu thích'}</button><button id="readerShare">↗ Chia sẻ bài viết</button></div>`;
 $('#readerArticle').hidden=false;$('#readerStatus').hidden=true;
 $('#readerFavorite').onclick=()=>{const key=String(article.id);const list=favorites();const next=list.includes(key)?list.filter(x=>x!==key):[...list,key];localStorage.setItem('spqs_favorites',JSON.stringify(next));$('#readerFavorite').textContent=next.includes(key)?'♥ Đã lưu yêu thích':'♡ Lưu yêu thích';};
 $('#readerShare').onclick=()=>shareArticle(article);
 $('#readerShareTop').onclick=()=>shareArticle(article);
}
async function init(){
 const id=new URLSearchParams(location.search).get('id');
 if(!id){$('#readerStatus').textContent='Không tìm thấy mã bài viết. Anh/chị vui lòng quay lại trang báo.';return;}
 try{
  if(config.SUPABASE_URL&&!config.SUPABASE_URL.includes('YOUR-PROJECT')&&window.supabase){
   const client=window.supabase.createClient(config.SUPABASE_URL,config.SUPABASE_ANON_KEY);
   const {data,error}=await client.from('articles').select('*').eq('id',id).eq('published',true).maybeSingle();
   if(error)throw error;if(data){render(data);return;}
  }
  const demo=demoArticles.find(a=>String(a.id)===String(id));
  if(demo){render(demo);return;}
  $('#readerStatus').textContent='Không tải được bài viết. Bài có thể đã bị gỡ, chưa xuất bản hoặc dữ liệu chưa được cấp quyền đọc.';
 }catch(error){console.error(error);$('#readerStatus').textContent='Có lỗi khi tải bài viết. Vui lòng tải lại trang hoặc quay lại trang báo.';}
}
init();
