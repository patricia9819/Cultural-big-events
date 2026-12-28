// 花園客人：誰會來、什麼時候來、喜歡哪些花、說些什麼。只有資料與純函式，畫面在 world/guests.js
// when 任一項成立就會來（phase 時刻、weather 天氣、decor 花園裡擺著的造景）；ok 是牠不怕的壞天氣；like 是喜歡的花
// say 裡的 {f} 會換成把牠吸引過來的那朵花；tell 是好感夠了才會說的悄悄話；bq 是收到花束時說的話
import { BY_ID } from '../flora/index.js';

export const GUESTS = {
  rabbit: {
    name: '兔子小姐', seed: 'bunnyear', like: ['daisy', 'lilyvalley', 'cosmos', 'clover', 'dandelion', 'anemone'], when: [{ phase: ['dawn', 'day'] }], hint: '清晨和白天會提著籃子出來散步。喜歡白白小小的花。',
    bio: '每天提著籃子繞花園走一圈。耳朵一高一低的時候，表示牠正在認真聽你說話。',
    say: ['你好呀。我聞到{f}的味道，就一路跳過來了。', '今天的風很軟，適合把耳朵放下來。', '籃子裡的胡蘿蔔是午餐，可是我已經被花香填飽了。', '累的時候就坐一下，花不會跑掉的。'],
    ask: '我想把窗邊的瓶子插滿。這幾朵花，可以跟你訂嗎？', part: '已經有花可以抱回去了。剩下的，我坐著等就好。',
    wait: '上次說的花不急，我只是順路來看看它們長多高了。', late: '等不到也沒關係，花有花的時間。我改天再來。',
    thanks: '要給我嗎？我會把它插在窗邊，每天跟它說早安。', bq: '整整一束？我要抱著它慢慢走回家，讓整條路都聞得到。', card: '來散步，你不在。我把耳朵借給你的花，聽它們聊了一會兒。',
    letter: '「這是我從家裡帶來的種子。聽說它長大以後，會一直豎著耳朵聽你說話。」', tell: ['其實左邊那隻耳朵是小時候摺到的。媽媽說，那是彩虹的形狀。', '你澆水的每一個早上，我都畫在籃子的格子裡。快要畫滿了。'],
  },
  hedgehog: {
    name: '刺蝟太太', seed: 'strawberry', like: ['calendula', 'poppy', 'ranunculus', 'camellia', 'carnation', 'cyclamen'], when: [{ phase: ['dusk', 'night'] }], hint: '天色暗下來以後才出門。喜歡暖暖的橘色和紅色。',
    bio: '傍晚才出門，手上總是端著剛做好的草莓蛋糕。看起來刺刺的，其實最怕別人沒吃飽。',
    say: ['晚安。{f}開得真好，配蛋糕剛剛好。', '不要怕刺，我出門前都梳順了。', '今天辛苦了吧？先吃一口甜的，再想別的事。', '第一顆草莓，要留給喜歡的人。'],
    ask: '明天的蛋糕，想用真的花來擺盤。可以請你幫我留幾朵嗎？', part: '有這些就很漂亮了，剩下的，我再空一個位子給它。',
    wait: '蛋糕還在烤，花慢慢開就好。', late: '這次先用草莓裝飾。下次再麻煩你，好嗎？',
    thanks: '這麼漂亮的花，我要放在蛋糕旁邊，捨不得切了。', bq: '好多花……我先抱一下。放心，刺都收起來了。', card: '敲了敲花園的門，沒有人在。蛋糕邊邊我先吃了，甜的留給你。',
    letter: '「蛋糕吃完就沒有了，花會一直開。記得把最甜的一口留給自己。」', tell: ['我年輕的時候抱破過一個氣球。後來我就改抱蛋糕了。', '每一根刺的尖端，我都抹了一點點奶油，這樣碰到誰都不會痛。'],
  },
  squirrel: {
    name: '松鼠先生', seed: 'acornbell', like: ['calendula', 'cosmos', 'fritillary', 'dahlia', 'sunflower', 'chrysanthemum'], when: [{ phase: ['day'] }], hint: '白天到處找東西。喜歡秋天顏色的花。',
    bio: '戴著橡果帽，記性不太好，卻記得每一個對牠好的人。',
    say: ['請問這裡是……啊，{f}！對，我就是來找它的。', '我把過冬的橡果藏在三十七個地方，目前想起來兩個。', '尾巴可以借你靠一下，剛曬過太陽，很蓬。', '忘記也沒關係，忘記的地方都會長出小樹。'],
    ask: '我把想要的花寫在橡果上了。啊，找到了，就是這些。', part: '收到一些了！我數數看……嗯，還差一點點。',
    wait: '我記得喔，我有跟你訂花。這件事我沒有忘。', late: '我等到忘記自己在等什麼了。沒關係，我再想一次就好。',
    thanks: '這次我一定不會忘記放在哪裡。我把它別在帽子上。', bq: '這麼大一束，我一定不會忘記藏在哪裡。因為我不想藏。', card: '我來過了。我想我來過了。總之，這些是要給你的。',
    letter: '「翻口袋的時候找到這顆種子，想了很久，決定它應該是要給你的。」', tell: ['其實我全部都記得。我只是喜歡到處問人，這樣就有理由來找你。', '冬天最冷的那一天，我會把尾巴繞三圈，想像自己在你的花園裡。'],
  },
  fox: {
    name: '狐狸郵差', seed: 'foxtail', like: ['lily', 'poppy', 'tulip', 'snapdragon', 'amaryllis', 'gloriosa'], when: [{ phase: ['dusk'] }, { decor: 'mailbox' }], hint: '黃昏送完信會繞過來。擺了花信信箱，其他時候也可能會來。',
    bio: '負責送整座森林的信。送完最後一封，會繞遠路來看花，假裝是順路。',
    say: ['有你的信。沒有？那就是我自己想來看{f}。', '信可以晚一點到，晚霞不行。', '這個時候的光最好，我的毛看起來特別好看，你說是不是。', '寫不出來的話，寄一朵花也可以，我會幫你送到。'],
    ask: '有位收件人想收到花，可以請你準備嗎？地址我會自己找。', part: '先送這幾朵，剩下的算第二批，郵資我出。',
    wait: '包裹還差幾朵花。我先去送別的信，等一下再繞過來。', late: '這一趟的郵件要出發了。下次繞過來，再跟你訂。',
    thanks: '收件人寫的是我嗎？這是我第一次收到包裹。', bq: '這是掛號等級的心意。我親自收，不用蓋章。', card: '掛號信，無人簽收。花我幫你看過了，都很好。',
    letter: '「送了這麼多年的信，這一封是我寫的。不用回信，記得看它開花就好。」', tell: ['地址寫錯的信，我都會唸給花聽，這樣就不算白寫了。', '我其實可以走捷徑的。可是捷徑不會經過你這裡。'],
  },
  duck: {
    name: '鴨鴨弟弟', seed: 'rainboots', like: ['daffodil', 'cornflower', 'hydrangea', 'iris', 'waterlily', 'calla'], ok: ['rain'], when: [{ weather: ['rain'] }, { decor: 'pond' }], hint: '下雨天一定會來踩水。擺了錦鯉池塘，平常也可能會來。',
    bio: '下雨天的代表。穿著雨衣和雨靴，把每一個水窪都踩過一遍才肯回家。',
    say: ['嘎！你看你看，{f}也在洗澡！', '這一灘水我踩過了，那一灘留給你。', '雨傘是姊姊的，蕾絲很漂亮對不對？不要跟她說我拿來裝水。', '烏雲只是吃太飽了，等一下就會舒服了。'],
    ask: '我想要花！姊姊說要有禮貌，所以……可以請你給我花嗎？', part: '有花了有花了！我先拿去給水窪看！',
    wait: '花開了沒？開了沒？沒關係，我再去踩一圈水！', late: '我要回家吃飯了。下次一定要留給我喔！',
    thanks: '給我的？我要把它種在雨靴裡！', bq: '哇！比我的雨傘還大！下雨的時候，換我幫它撐傘！', card: '雨停了我就先回家了。我在你的花園踩了二十個水花，每一個都很大！',
    letter: '「我的舊雨靴穿不下了，我把它種在土裡，結果結出這顆種子！送你！」', tell: ['其實我會怕打雷。可是穿上雨靴的時候，就比較不怕。', '我長大以後要當水窪保護員。你可以當隊長。'],
  },
  owl: {
    name: '貓頭鷹博士', seed: 'quill', like: ['lavender', 'hyacinth', 'allium', 'eveningprimrose', 'queennight', 'muscari'], when: [{ phase: ['night'] }], hint: '只在夜晚出現。喜歡紫色和夜裡才開的花。',
    bio: '夜裡才來，抱著一本厚厚的書。研究題目是「花在晚上為什麼比較安靜」，已經寫了七年。',
    say: ['嗯，{f}。我的書裡寫了三頁，都沒有本人好看。', '還沒睡嗎？我唸一段給你聽，通常唸到第二行大家就睡著了。', '夜裡的花不說話，是因為它們在聽。', '想不通的事，放到明天。這是我研究最久的結論。'],
    ask: '研究還缺幾個樣本。這些花，方便的話請替我留著。', part: '樣本收到一部分。先寫前言，也是可以的。',
    wait: '不急。好的研究，有一半的時間都在等。', late: '天要亮了，我先回去。沒等到的花，我會在書裡留一頁空白。',
    thanks: '謝謝。我會把它夾進書裡，放在最常翻的那一頁。', bq: '嗯。書裡的花束我讀過很多，這是第一次有人給我。', card: '夜訪未遇。花園安靜，適合讀書，也適合想起誰。',
    letter: '「我掉了一根羽毛，種下去，竟然結了種子。學術上無法解釋，所以送給你。」', tell: ['眼鏡其實沒有度數。可是戴上以後，大家比較願意慢慢說。', '我的研究終於寫完了。結論只有一句：因為有人在旁邊陪著。'],
  },
  fawn: {
    name: '小鹿妹妹', seed: 'antlerplum', like: ['lilyvalley', 'sweetpea', 'snowdrop', 'foxglove', 'cherry', 'magnolia'], when: [{ phase: ['dawn'] }, { weather: ['fog'] }], hint: '天剛亮，或是起霧的時候才敢出來。喜歡安靜的花。',
    bio: '天剛亮的時候才會出現，走路一點聲音也沒有。角上的梅花，是今年第一次開。',
    say: ['……早安。我可以看一下{f}嗎？一下下就好。', '霧很大的時候，我比較敢出來。', '你走路也很輕，我喜歡。', '慢慢來沒關係，太陽也是慢慢起來的。'],
    ask: '那個……如果有多的，可以給我這些花嗎？沒有也沒關係。', part: '真的給我了……我會慢慢走，不讓它們掉下來。',
    wait: '我沒有在催你，我只是想在這裡站一下。', late: '霧散了，我得回去了。花開的時候，我會聞到的。',
    thanks: '真、真的可以嗎？我會把它戴在角上，小心地走回去。', bq: '是、是給我的嗎……我會走得很慢很慢，一片花瓣都不掉。', card: '我有來。你還沒醒，就沒有叫你。花都醒了，它們說早安。',
    letter: '「冬天的時候，角上掉下一個小小的芽，我把它暖了很久。現在它想住在你這裡。」', tell: ['我以前很怕別人看我。後來發現，看花的時候，大家的眼睛都很溫柔。', '明年角會長得更高。到時候，我想第一個給你看。'],
  },
  sheep: {
    name: '綿羊奶奶', seed: 'cotton', like: ['lavender', 'hydrangea', 'gypsophila', 'scabiosa', 'freesia', 'gardenia'], ok: ['snow'], when: [{ phase: ['dusk'] }, { weather: ['cloudy'] }], hint: '黃昏，或是多雲的日子會來坐坐。喜歡蓬蓬軟軟的花。',
    bio: '走到哪裡織到哪裡，圍巾已經比花園的步道還長。誰看起來冷，就往誰的身上披。',
    say: ['來，坐這邊。{f}旁邊最暖和。', '織錯了沒關係，拆掉再來，毛線不會生氣的。', '你有沒有好好吃飯？', '慢慢織，總會織到春天的。'],
    ask: '想在圍巾上織幾朵花，看著真的花才織得像。幫奶奶留幾朵好嗎？', part: '先織這幾朵。剩下的，奶奶等你。',
    wait: '你忙你的。奶奶織一排，花就長高一點。', late: '天黑了，先回家。花沒趕上不要緊，飯要記得吃。',
    thanks: '哎呀，好香。我把它織進圍巾裡，這樣冬天也有花。', bq: '哎呀，這顏色配得真好，像織了好久的圍巾。', card: '你不在，我就坐著織了一會兒。天冷，記得多穿一件。',
    letter: '「剪下來的毛有一小撮飛到土裡，長出了這個。軟軟的，跟你很像。」', tell: ['這條圍巾沒有要給誰。只是手上有事做，心就不會亂跑。', '其實圍巾早就夠長了。我只是還想多坐一會兒。'],
  },
  penguin: {
    name: '企鵝旅人', seed: 'icecream', like: ['pansy', 'daisy', 'bluepoppy', 'snowdrop', 'hellebore', 'poinsettia'], ok: ['snow'], when: [{ weather: ['snow'] }, { decor: 'snowglobe' }], hint: '飄雪的日子會路過。擺了雪花水晶球，平常也可能會來。',
    bio: '從很南很南的地方走來，背包裡只有一張地圖。說要去看雪，可是牠的家鄉就是雪。',
    say: ['請問這裡是北極嗎？不是啊。可是有{f}，那就到了。', '下雪的時候，每個地方都有一點像家。', '走得慢的好處是，每一朵花都看得到。', '冰淇淋不會融，我保證。要不要吃一口？'],
    ask: '想寄幾朵花回南方，那裡的朋友沒有看過。你可以幫我準備嗎？', part: '背包空出一個角落，先放這幾朵，剛剛好。',
    wait: '我走得很慢，你的花可以長得更慢。', late: '船要開了，我先走。沒帶到的花，我會跟朋友說它長什麼樣子。',
    thanks: '旅行的人不能帶太多東西。可是這一朵，我帶得動。', bq: '背包裝不下。沒關係，我抱著它走完這趟旅行。', card: '路過。雪很好，花更好。我留了一排腳印，它們會自己不見。',
    letter: '「這顆種子從南方陪我走到這裡。它想留下來，我覺得它很會選地方。」', tell: ['地圖上沒有你的花園。我用鉛筆自己畫了一個，旁邊寫：很好睡。', '我大概不走了。我是說，今天。'],
  },
  bear: {
    name: '小熊烘焙師', seed: 'icingcookie', like: ['rose', 'cosmos', 'peony', 'hollyhock', 'lupin', 'honeysun'], ok: ['snow'], when: [{ phase: ['day'] }, { decor: 'teatable' }], hint: '白天出爐第一盤的時候會來。擺了下午茶桌，晚一點也可能會來。',
    bio: '廚師帽比頭還高。每天出爐的第一盤都拿來送人，所以店裡永遠說「賣完了」。',
    say: ['剛出爐的，小心燙。配著{f}一起看，熱量就不算。', '失敗的餅乾我也留著，它們只是長得比較有個性。', '等麵糰發起來的時候什麼都不用做，那是最好的時間。', '你今天也發得很好，很蓬。'],
    ask: '新的糖霜，想照著花的顏色調。可以跟你訂幾朵來看嗎？', part: '有這些就能先調一鍋了。剩下的顏色，等你。',
    wait: '麵糰還在睡，花也還在睡。大家都慢慢來。', late: '烤箱叫了，我得先回去。這次先做原味的，下次再加花。',
    thanks: '這個顏色……我知道明天的糖霜要調成什麼了。', bq: '店裡最好的位子要空出來了。今天的麵包都會有花香。', card: '餅乾放在門口，被螞蟻客人收下了。我留了別的給你。',
    letter: '「有一次糖霜滴到土裡，隔天長出了一片小餅乾。種子給你，可是先說好，不能吃喔。」', tell: ['我第一次烤的餅乾硬到可以蓋房子。那間房子還在，住著一隻蝸牛。', '店名其實叫「等你來再說」。'],
  },
  mouse: {
    name: '裁縫小老鼠', seed: 'buttonlace', like: ['pansy', 'cornflower', 'sweetpea', 'columbine', 'clematis', 'nigella'], when: [{ phase: ['day', 'dusk'] }], hint: '白天到黃昏，光線還夠穿針的時候會來。喜歡花瓣邊緣很細緻的花。',
    bio: '戴著頂針當帽子，手上的針比自己還高。專門修補別人捨不得丟的東西。',
    say: ['借我量一下{f}……嗯，剛好是一個擁抱那麼寬。', '破洞不用藏起來，繡一朵花就好了。', '我最喜歡衣服的第二顆鈕扣，那裡離心最近。', '線打結的時候不要用力拉，先放一放。'],
    ask: '有件洋裝想縫上花。照著真的花縫，才會合身。可以給我幾朵嗎？', part: '先縫這幾朵。針腳我會留鬆一點，等剩下的來。',
    wait: '我在旁邊穿線就好，你的花慢慢開。', late: '光線暗了，穿不了針。那個位置，我先縫上一顆鈕扣。',
    thanks: '這花瓣的邊，縫得真好。我要帶回去當樣本。', bq: '紙摺得真整齊，緞帶也打得好。我捨不得拆開來學。', card: '量了一下你的花園，很大，很暖，不用改。',
    letter: '「每一件修好的衣服，都會剩下一顆鈕扣。我把它們種在一起，就開花了。」', tell: ['這條皮尺只有一百公分，可是我用它量過月亮。', '我替你縫了一個口袋，心情不好的時候可以用。看不見，可是有。'],
  },
  robin: {
    name: '知更鳥太太', seed: 'nest', like: ['hyacinth', 'daffodil', 'bluebell', 'campanula', 'delphinium', 'forgetmenot'], when: [{ phase: ['dawn'] }, { phase: ['day'], weather: ['sunny', 'rainbow'] }], hint: '清晨，或是晴朗的白天會帶孩子來。喜歡藍色的花。',
    bio: '戴著草帽，抱著整個家出門。三顆蛋每天都要聽歌，唱錯了還會滾來滾去抗議。',
    say: ['噓——小聲一點，孩子們剛睡著。我帶牠們來看{f}。', '春天不是等來的，是一根一根樹枝銜來的。', '唱走音也沒關係，早晨會原諒你。', '你幫我看一下好嗎？我只去喝一口露水。'],
    ask: '孩子們快出生了，想在窩邊圍一圈花。可以幫我留幾朵嗎？', part: '圍了半圈了，孩子們在蛋裡轉過來看呢。',
    wait: '不急不急，牠們也還在蛋裡慢慢長。', late: '孩子們想睡了，我先帶牠們回去。下次再來跟你要花。',
    thanks: '鋪在窩裡剛剛好，孩子們會夢到花園。', bq: '孩子們，過來看，有人把整個春天包起來送我們了。', card: '帶孩子來認識你的花。牠們在蛋裡踢了兩下，表示很喜歡。',
    letter: '「有一根樹枝在窩裡自己發了芽，我想它也想當一個家。交給你了。」', tell: ['藍色的蛋殼是天空染的。出太陽的日子，顏色會深一點點。', '等孩子們學會飛，第一站就來你這裡，我跟牠們說好了。'],
  },
};
export const GUEST_IDS = Object.keys(GUESTS), GUEST_MAX = 2;
const MIN = 60e3, HOUR = 3600e3;
// STAY 待多久、GAP 隔多久再來一位、REST 同一位客人多久以後才會再來、CARD 沒遇到時留下的露水幣、SEED 每幾顆心送一顆種子
export const STAY = [2 * HOUR, 3.5 * HOUR], GAP = [1 * HOUR, 2.25 * HOUR], REST = 5 * HOUR, CARD = 6, CARDS = 4, SEED = 4, TELL = [2, 6];
export const GREET = 5; // 打招呼得到的露水幣

const BAD = ['rain', 'snow'];
// 現在這樣的天色與造景，這位客人會不會來
export function comes(id, sky, has = () => false) { const G = GUESTS[id]; if (BAD.includes(sky.weather) && !(G.ok || []).includes(sky.weather)) return false; return G.when.some((w) => (!w.phase || w.phase.includes(sky.phase)) && (!w.weather || w.weather.includes(sky.weather)) && (!w.decor || has(w.decor))); }
// 送這位客人來的種子是誰的（圖鑑的「怎麼遇見它」用）
export const guestOf = (seed) => GUEST_IDS.find((id) => GUESTS[id].seed === seed);
export const freshGuests = () => ({ cur: [], next: 0, card: 0, seen: {} });
export function mendGuests(q) {
  const d = freshGuests(); if (!q || typeof q !== 'object') return d; const seen = {}; for (const id of GUEST_IDS) { const s = q.seen && q.seen[id]; if (s) seen[id] = { n: Math.max(0, Math.floor(+s.n || 0)), v: Math.max(0, Math.floor(+s.v || 0)), t: +s.t || 0, last: +s.last || 0 }; }
  return { cur: (Array.isArray(q.cur) ? q.cur : []).filter((c) => c && GUESTS[c.id] && Number.isFinite(c.until) && Number.isFinite(c.at) && Number.isInteger(c.i) && c.i >= 0 && c.i < 32).filter((c, i, L) => L.findIndex((e) => e.id === c.id) === i).slice(0, GUEST_MAX).map((c) => (c.bq && !(Array.isArray(c.bq.f) && c.bq.f.length && c.bq.f.every((f) => BY_ID[f]) && c.bq.w && c.bq.r) ? { ...c, bq: 1 } : c)), next: +q.next || 0, card: +q.card || 0, seen };
}

/* 時間走一小步：該回家的回家、該來的來。g 是 Game；回傳值沒有用到，事情都用 g.emit 說出去
   guest { id } 來了；guestgo { id, hi, coins } 回家了（沒遇到你就留下一點露水幣和一張小卡片） */
export function visit(g, sky, t) {
  const s = g.s, q = s.guest; for (const c of [...q.cur]) if (t >= c.until) { q.cur = q.cur.filter((e) => e !== c); (q.seen[c.id] ||= { n: 0, v: 1, t: c.at, last: 0 }).last = t; let coins = 0; if (!c.hi && q.card < CARDS) { q.card++; coins = CARD; s.coins += coins; } g.emit('guestgo', { id: c.id, hi: !!c.hi, coins }); }
  if (t < q.next) return; const wait = (a, b) => { q.next = t + a + g.rnd() * (b - a); }; if (q.cur.length >= GUEST_MAX) return wait(30 * MIN, 50 * MIN);
  const open = []; for (let i = 0; i < 32; i++) if (s.cells[i] && s.cells[i].g >= 1) open.push(i); const vase = s.bqt.list.flatMap((b) => (b.p ? b.f : [])), D = open.length ? g.decors().map((d) => d.id) : [], has = (id) => D.includes(id), L = []; let sum = 0;
  if (open.length) for (const id of GUEST_IDS) { const e = q.seen[id]; if (q.cur.some((c) => c.id === id) || (e && t - e.last < REST) || !comes(id, sky, has)) continue; const love = open.filter((i) => GUESTS[id].like.includes(s.cells[i].id)), w = (love.length ? 3 : 0.5) * (!e ? 2.2 : e.n < SEED ? 1.6 : 1) * (vase.some((f) => GUESTS[id].like.includes(f)) ? 1.8 : 1); L.push([id, love.length ? love : open, w]); sum += w; }
  if (!L.length) return wait(20 * MIN, 35 * MIN); let k = g.rnd() * sum, pick = L[0]; if (Object.keys(q.seen).length) for (const e of L) { pick = e; k -= e[2]; if (k <= 0) break; } // 第一位客人照順序來
  const [id, at] = pick, i = at[Math.min(at.length - 1, Math.floor(g.rnd() * at.length))], e = (q.seen[id] ||= { n: 0, v: 0, t, last: 0 }); e.v++; q.cur.push({ id, at: t, until: t + (STAY[0] + g.rnd() * (STAY[1] - STAY[0])) * (g.stay || 1), i, f: s.cells[i].id, hi: 0 }); wait(...GAP); g.emit('guest', { id, first: e.n === 0 });
}
// 多 k 顆心；每四顆心帶來一顆牠自己的種子
export function heart(g, id, k = 1) { const s = g.s, e = (s.guest.seen[id] ||= { n: 0, v: 1, t: s.last, last: 0 }), sp = GUESTS[id].seed; let seed = null; for (; k > 0; k--) if (++e.n % SEED === 0) seed = sp; if (!seed) return { n: e.n, seed }; const first = !s.got[sp]; g.give(sp, 1); return { n: e.n, seed, first }; }
// 打招呼：每次來訪算一次
export function greet(g, id) { const c = g.s.guest.cur.find((q) => q.id === id); if (!c || c.hi) return null; c.hi = 1; g.s.coins += GREET; g.s.stat.guest++; const r = { coins: GREET, ...heart(g, id) }; g.did(); return r; }
