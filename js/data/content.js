/* Nội dung game: quốc gia, tên, mẫu hội thoại, quy định, sự kiện, kết thúc, cửa hàng */
window.GAME = {};

GAME.START_DATE = [2027, 3, 1]; // ngày 1 của trò chơi

GAME.COUNTRIES = [
  {zh:'臺灣', vi:'Đài Loan', cities:['臺北','臺中','臺南','高雄'], local:true},
  {zh:'日本', vi:'Nhật Bản', cities:['東京','大阪','京都']},
  {zh:'美國', vi:'Mỹ', cities:['紐約','舊金山','洛杉磯']},
  {zh:'越南', vi:'Việt Nam', cities:['河內','胡志明市','峴港']},
  {zh:'韓國', vi:'Hàn Quốc', cities:['首爾','釜山']},
  {zh:'法國', vi:'Pháp', cities:['巴黎','里昂']},
  {zh:'加拿大', vi:'Canada', cities:['多倫多','溫哥華']},
  {zh:'宏都拉斯', vi:'Honduras', cities:['德古西加巴','汕埠']},
  {zh:'貓咪王國', vi:'Vương quốc Mèo (hư cấu)', cities:['喵喵市','魚乾港'], cat:true}
];

GAME.SURNAMES = ['王','李','張','陳','林','白','田','馬','高','黃','金','方','吳','周','許','謝'];
GAME.GIVEN = ['明','文','玉','天','美','玲','怡','偉','宇','平','永','東','安','華','君','如','月','雨','佳','心','英','春','國','志'];
GAME.CAT_NAMES = ['喵喵','阿肥','小虎','咪咪','大福','豆花','芋圓','湯圓'];
// Cặp chữ dễ nhầm — dùng để tạo lỗi "tên không khớp"
GAME.SIMILAR = {
  '王':'玉','玉':'王','白':'百','田':'由','林':'材','李':'季','張':'帳','陳':'陣','金':'全',
  '明':'朋','文':'丈','天':'夫','玲':'鈴','怡':'恰','偉':'衛','宇':'字','平':'乎','永':'水',
  '東':'束','月':'用','雨':'兩','佳':'住','君':'群','如':'奴','安':'按','華':'嘩','美':'羡',
  '心':'必','英':'瑛','春':'椿','國':'圓','志':'忘','高':'膏','方':'萬','吳':'誤','周':'週','許':'計','謝':'榭','黃':'廣','馬':'媽',
  '喵':'苗','肥':'把','虎':'處','咪':'米','福':'副','豆':'逗','花':'化','芋':'宇','圓':'園','湯':'場','阿':'啊','小':'少','大':'太'
};

GAME.NUM = ['零','一','二','三','四','五','六','七','八','九','十'];

GAME.PURPOSES = {
  '觀光':{vi:'du lịch', says:[
    ['我來臺灣玩。','Tôi đến Đài Loan chơi.'],
    ['我來旅行，想去夜市逛逛。','Tôi đi du lịch, muốn đi dạo chợ đêm.'],
    ['我來吃牛肉麵和臭豆腐！','Tôi đến ăn mì bò và đậu phụ thối!'],
    ['我想去日月潭看看。','Tôi muốn đi hồ Nhật Nguyệt xem thử.'],
    ['我來看風景，順便喝茶。','Tôi đến ngắm phong cảnh, tiện thể uống trà.']]},
  '讀書':{vi:'học tập', says:[
    ['我來學中文。','Tôi đến học tiếng Trung.'],
    ['我來念大學。','Tôi đến học đại học.'],
    ['我來臺灣讀書，我是學生。','Tôi đến Đài Loan học, tôi là sinh viên.'],
    ['我來學漢字和書法。','Tôi đến học chữ Hán và thư pháp.']]},
  '工作':{vi:'làm việc', says:[
    ['我來工作。','Tôi đến làm việc.'],
    ['我來打工，我教英文。','Tôi đến làm thêm, tôi dạy tiếng Anh.'],
    ['我的公司在臺灣，我來做生意。','Công ty tôi ở Đài Loan, tôi đến làm ăn.'],
    ['我在銀行工作。','Tôi làm việc ở ngân hàng.']]},
  '探親':{vi:'thăm người thân', says:[
    ['我來看我姐姐。','Tôi đến thăm chị gái.'],
    ['我的家人都在臺灣。','Người nhà tôi đều ở Đài Loan.'],
    ['我來看我爸爸媽媽。','Tôi đến thăm bố mẹ.'],
    ['我來參加我哥哥的婚禮。','Tôi đến dự đám cưới của anh trai.']]}
};
GAME.DURATIONS = [
  ['三天',3,'ba ngày'],['五天',5,'năm ngày'],['一個星期',7,'một tuần'],['兩個星期',14,'hai tuần'],
  ['一個月',30,'một tháng'],['兩個月',60,'hai tháng'],['三個月',90,'ba tháng'],['半年',180,'nửa năm']
];
GAME.COMPANIES = ['大安銀行','寶島咖啡公司','芒果手機公司','臺灣茶葉公司','夜市小吃公司','好吃餃子店'];
GAME.SCHOOLS = ['師範大學','臺灣大學','山上大學','寶島語言中心'];

/* Thoại của nhân viên cửa khẩu */
GAME.OFFICER = {
  hello1:['你好！請給我你的護照。','Xin chào! Xin đưa tôi hộ chiếu của bạn.'],
  hello2:['你好！請給我你的文件。','Xin chào! Xin đưa tôi giấy tờ của bạn.'],
  purpose:['你來臺灣做什麼？','Bạn đến Đài Loan làm gì?'],
  duration:['你要在臺灣住多久？','Bạn sẽ ở Đài Loan bao lâu?'],
  birthday:['你的生日是幾月幾號？','Sinh nhật của bạn là ngày mấy tháng mấy?'],
  feel:['你身體好嗎？','Bạn có khỏe không?'],
  company:['你在哪裡工作？','Bạn làm việc ở đâu?']
};
GAME.GREET = [['你好！','Xin chào!'],['您好！','Chào ngài!'],['你好，我叫{n}。','Xin chào, tôi tên {n}.'],['歡迎我吧！','Chào mừng tôi đi!'],['哈囉！','Hello!']];
GAME.CAT_GREET = [['喵～你好！','Meo~ xin chào!'],['喵喵！我是好貓。','Meo meo! Tôi là mèo ngoan.']];
GAME.SYMPTOMS = [
  ['我一直流鼻水，頭也很痛……','Tôi chảy nước mũi liên tục, đầu cũng rất đau...'],
  ['我發燒了，可是沒關係！','Tôi bị sốt rồi, nhưng không sao!'],
  ['我喉嚨很痛，肚子也不舒服。','Họng tôi rất đau, bụng cũng khó chịu.'],
  ['我昨天吐了三次，今天好一點了。','Hôm qua tôi nôn ba lần, hôm nay đỡ hơn chút rồi.']];
GAME.HEALTHY = [
  ['我很健康！','Tôi rất khỏe!'],['很好，謝謝！','Rất tốt, cảm ơn!'],['我身體很好，每天都運動。','Sức khỏe tôi rất tốt, ngày nào cũng tập thể dục.']];

/* Câu hỏi thẩm vấn (sắp xếp từ) và câu trả lời */
GAME.INTERRO = {
  NAME:{q:['你的','名字','為什麼','不','一樣','？'], vi:'Tại sao tên của bạn không giống nhau?', ans:[
    ['啊！那是我哥哥的護照，我們很像！','A! Đó là hộ chiếu của anh tôi, chúng tôi rất giống nhau!'],
    ['我媽媽寫字寫得不好……','Mẹ tôi viết chữ không đẹp lắm...'],
    ['我昨天改名字了，因為算命的說要改。','Hôm qua tôi đổi tên rồi, vì thầy bói bảo phải đổi.']]},
  EXPIRED:{q:['你的','護照','已經','過期','了','。'], vi:'Hộ chiếu của bạn đã hết hạn rồi.', ans:[
    ['真的嗎？我以為還可以用！','Thật sao? Tôi tưởng vẫn dùng được!'],
    ['護照也會過期？跟牛奶一樣嗎？','Hộ chiếu cũng hết hạn à? Giống sữa sao?']]},
  CITY:{q:['這個','城市','在','哪個','國家','？'], vi:'Thành phố này ở nước nào?', ans:[
    ['嗯……在我的心裡？','Ừm... ở trong tim tôi?'],
    ['地圖上沒有嗎？那我下載一個新的地圖。','Trên bản đồ không có à? Vậy tôi tải bản đồ mới.']]},
  PERMIT_NO:{q:['號碼','怎麼','不','一樣','？'], vi:'Sao số lại không giống nhau?', ans:[
    ['我不喜歡四，所以我改成八了。','Tôi không thích số 4, nên tôi đổi thành số 8.'],
    ['那是我的手機號碼，對不起！','Đó là số điện thoại của tôi, xin lỗi!']]},
  PERMIT_NAME:{q:['許可證','上','的','名字','不','對','。'], vi:'Tên trên giấy phép không đúng.', ans:[
    ['啊，那是我朋友的，他在後面。','À, cái đó của bạn tôi, anh ấy ở phía sau.'],
    ['我們的名字差不多，沒關係吧？','Tên chúng tôi gần giống nhau, không sao chứ?']]},
  PURPOSE:{q:['你','來','臺灣','做','什麼','？'], vi:'Bạn đến Đài Loan làm gì?', ans:[
    ['呃……我來……做什麼都可以！','Ờ... tôi đến... làm gì cũng được!'],
    ['我說錯了，其實我來吃臭豆腐。','Tôi nói nhầm, thật ra tôi đến ăn đậu phụ thối.']]},
  DURATION:{q:['你','要','住','多久','？'], vi:'Bạn sẽ ở bao lâu?', ans:[
    ['住到我吃完所有的小吃！','Ở đến khi tôi ăn hết mọi món ăn vặt!'],
    ['我忘了……時間過得好快。','Tôi quên rồi... thời gian trôi nhanh quá.']]},
  PERMIT_EXP:{q:['你的','許可證','過期','了','。'], vi:'Giấy phép của bạn hết hạn rồi.', ans:[
    ['沒想到！我昨天才看過。','Không ngờ! Hôm qua tôi mới xem mà.'],
    ['可是它還很新啊！','Nhưng nó vẫn còn mới mà!']]},
  DOB:{q:['你的','生日','是','幾月','幾號','？'], vi:'Sinh nhật của bạn là ngày mấy tháng mấy?', ans:[
    ['我有兩個生日，一個在臺灣，一個在家！','Tôi có hai sinh nhật, một ở Đài Loan, một ở nhà!'],
    ['我記得不太清楚……我那時候太小了。','Tôi không nhớ rõ lắm... lúc đó tôi còn nhỏ quá.']]},
  WORK:{q:['你','在','哪裡','工作','？'], vi:'Bạn làm việc ở đâu?', ans:[
    ['我在……我想想……很多地方！','Tôi làm ở... để tôi nghĩ... nhiều nơi lắm!'],
    ['我的公司換名字了，昨天換的。','Công ty tôi đổi tên rồi, đổi hôm qua.']]},
  STUDENT:{q:['你','在','哪個','學校','念書','？'], vi:'Bạn học ở trường nào?', ans:[
    ['我在網路上念書！','Tôi học trên mạng!'],
    ['學生證是我自己做的，好看嗎？','Thẻ sinh viên là tôi tự làm, đẹp không?']]},
  HEALTH:{q:['你','哪裡','不','舒服','？'], vi:'Bạn khó chịu ở đâu?', ans:[
    ['我……我只是喜歡流鼻水。','Tôi... tôi chỉ là thích chảy nước mũi thôi.'],
    ['醫生說我很健康，那個醫生是我自己。','Bác sĩ nói tôi rất khỏe, bác sĩ đó là chính tôi.']]},
  WEIGHT:{q:['你的','包','裡','有','什麼','東西','？'], vi:'Trong túi của bạn có đồ gì?', ans:[
    ['沒有東西！只有……我的心。','Không có gì! Chỉ có... trái tim tôi.'],
    ['那是我的肚子，我昨天吃太多了。','Đó là bụng tôi, hôm qua tôi ăn nhiều quá.']]},
  WANTED:{q:['請','給','我','你的','指紋','。'], vi:'Xin đưa tôi vân tay của bạn.', ans:[
    ['好啊，給你。我的手很乾淨！','Được thôi, đây. Tay tôi rất sạch!'],
    ['指紋？我沒有指紋，我是貓。','Vân tay? Tôi không có vân tay, tôi là mèo.']]},
  BIRTHDAY:{q:['你的','生日','是','幾月','幾號','？'], vi:'Sinh nhật của bạn là ngày mấy tháng mấy?', ans:[
    ['每天都是我的生日！','Ngày nào cũng là sinh nhật tôi!'],
    ['今天不是？那明天吧。','Hôm nay không phải à? Vậy ngày mai đi.']]}
};

/* Lý do (con dấu phụ, phiếu phạt) */
GAME.REASONS = {
  NAME:['名字不符','Tên không khớp'],
  EXPIRED:['護照過期','Hộ chiếu hết hạn'],
  CITY:['城市不對','Thành phố cấp không đúng'],
  NO_PERMIT:['文件不全','Thiếu giấy tờ'],
  PERMIT_NO:['資料不符','Thông tin không khớp'],
  PERMIT_NAME:['名字不符','Tên không khớp'],
  PURPOSE:['資料不符','Thông tin không khớp'],
  DURATION:['資料不符','Thông tin không khớp'],
  PERMIT_EXP:['文件過期','Giấy tờ hết hạn'],
  NO_ID:['文件不全','Thiếu giấy tờ'],
  DOB:['資料不符','Thông tin không khớp'],
  NO_WORK:['文件不全','Thiếu giấy tờ'],
  WORK:['名字不符','Tên không khớp'],
  COMPANY:['資料不符','Thông tin không khớp'],
  NO_STUDENT:['文件不全','Thiếu giấy tờ'],
  STUDENT:['資料不符','Thông tin không khớp'],
  BIRTHDAY:['資料不符','Thông tin không khớp'],
  HEALTH:['健康問題','Vấn đề sức khỏe'],
  WEIGHT:['違禁物品','Vật phẩm cấm'],
  WANTED:['通緝犯','Đối tượng truy nã'],
  BANNED:['今日禁止','Bị cấm hôm nay']
};
GAME.REASON_STAMPS = ['名字不符','護照過期','城市不對','文件不全','資料不符','文件過期','健康問題','違禁物品','通緝犯','今日禁止'];

/* Đồ vật trong máy quét cơ thể */
GAME.BODY_PARTS = [['頭','đầu'],['手','tay'],['肚子','bụng'],['背','lưng'],['腿','chân (đùi)'],['腳','bàn chân']];
GAME.SCAN_ITEMS = [
  {zh:'芒果',vi:'xoài',e:'🥭',banned:true},{zh:'西瓜',vi:'dưa hấu',e:'🍉',banned:true},{zh:'香蕉',vi:'chuối',e:'🍌',banned:true},
  {zh:'牛肉',vi:'thịt bò',e:'🥩',banned:true},{zh:'豬腳',vi:'chân giò',e:'🍖',banned:true},{zh:'鴿子',vi:'chim bồ câu',e:'🐦',banned:true},
  {zh:'書',vi:'sách',e:'📕',banned:false},{zh:'手機',vi:'điện thoại',e:'📱',banned:false},{zh:'茶',vi:'trà',e:'🍵',banned:false},
  {zh:'鳳梨酥',vi:'bánh dứa',e:'🍍',banned:false},{zh:'雨傘',vi:'ô',e:'☂️',banned:false},{zh:'麵包',vi:'bánh mì',e:'🥖',banned:false}
];

/* Đồ vật tào lao cần tịch thu */
GAME.SILLY_ITEMS = [
  {zh:'雨傘',vi:'cái ô',e:'☂️',why:'因為關員也沒有傘。',whyVi:'Vì nhân viên cũng không có ô.'},
  {zh:'臭豆腐',vi:'đậu phụ thối',e:'🧆',why:'因為太臭了，可是很好吃。',whyVi:'Vì thối quá, nhưng rất ngon.'},
  {zh:'麥克風',vi:'micro',e:'🎤',why:'因為大家都在KTV唱得太大聲。',whyVi:'Vì mọi người hát KTV to quá.'},
  {zh:'汽水罐',vi:'lon nước ngọt',e:'🥫',why:'為了環保，要回收！',whyVi:'Để bảo vệ môi trường, phải tái chế!'},
  {zh:'拖鞋',vi:'dép lê',e:'🩴',why:'因為阿嬤的拖鞋不見了。',whyVi:'Vì dép của bà bị mất rồi.'},
  {zh:'年糕',vi:'bánh tổ',e:'🍘',why:'因為關員想過年。',whyVi:'Vì nhân viên muốn ăn Tết.'}
];

/* Hối lộ / van xin hài hước */
GAME.BRIBES = [
  {zh:'一個紅包',vi:'một bao lì xì',e:'🧧',money:20,note:['紅包裡有二十塊和一張貓的照片。','Trong bao lì xì có 20 đồng và một tấm ảnh con mèo.']},
  {zh:'一盒鳳梨酥',vi:'một hộp bánh dứa',e:'🍍',money:0,food:true,note:['鳳梨酥很好吃，可是不能付房租。','Bánh dứa rất ngon, nhưng không trả được tiền nhà.']},
  {zh:'一杯珍奶',vi:'một ly trà sữa trân châu',e:'🧋',money:0,food:true,note:['半糖少冰，真懂你！','Nửa đường ít đá, thật hiểu bạn!']},
  {zh:'一張卡片',vi:'một tấm thiệp',e:'💌',money:0,note:['卡片上寫：「謝謝你，你是好人。」','Trên thiệp viết: "Cảm ơn bạn, bạn là người tốt."']},
  {zh:'五十塊',vi:'năm mươi đồng',e:'💰',money:50,note:['……這些錢有一點臭豆腐的味道。','...Số tiền này hơi có mùi đậu phụ thối.']}
];
GAME.PLEAS = [
  ['拜託！我的狗在機場等我，牠不會說中文！','Làm ơn! Con chó của tôi đang đợi ở sân bay, nó không biết nói tiếng Trung!'],
  ['我只是想去夜市吃一個雞排，一下就好！','Tôi chỉ muốn đi chợ đêm ăn một miếng gà rán, một chút thôi!'],
  ['我奶奶在臺灣等我包餃子，沒有我她包不完！','Bà tôi ở Đài Loan đợi tôi gói sủi cảo, không có tôi bà gói không xong!'],
  ['讓我過吧！我給你唱一首歌！','Cho tôi qua đi! Tôi hát tặng bạn một bài!'],
  ['我的珍奶快沒冰了，求求你！','Trà sữa của tôi sắp tan đá rồi, xin bạn đấy!']
];

/* Sự kiện an ninh hài hước (đóng cửa chớp / dép / pháo trân châu / hát) */
GAME.TOOLS = {
  shutter:{zh:'拉下鐵門',vi:'Kéo cửa sắt',e:'🚪'},
  slipper:{zh:'拖鞋發射器',vi:'Máy bắn dép lê',e:'🩴'},
  boba:{zh:'珍珠砲',vi:'Pháo trân châu',e:'🧋'},
  sing:{zh:'唱歌',vi:'Hát',e:'🎤'}
};
GAME.EVENTS = [
  {zh:'一群鴿子飛過來，要搶你的便當！牠們最怕拖鞋。', vi:'Một đàn bồ câu bay tới, muốn cướp hộp cơm của bạn! Chúng sợ dép nhất.', ok:'slipper',
   win:['鴿子都飛走了，便當還在！','Bồ câu bay hết rồi, hộp cơm vẫn còn!'], lose:['鴿子吃光了你的便當，還說謝謝。','Bồ câu ăn sạch hộp cơm của bạn, còn nói cảm ơn.']},
  {zh:'颱風來了！風很大，你的文件快要飛走了！', vi:'Bão đến rồi! Gió rất to, giấy tờ của bạn sắp bay mất!', ok:'shutter',
   win:['鐵門關好了，文件都在。','Cửa sắt đóng kỹ rồi, giấy tờ còn nguyên.'], lose:['文件飛到了臺南，現在是臺南的文件了。','Giấy tờ bay đến Đài Nam, giờ là giấy tờ của Đài Nam rồi.']},
  {zh:'跳舞的阿姨們要跳過關口！她們最喜歡聽歌。', vi:'Các cô nhảy múa muốn nhảy qua cửa khẩu! Họ thích nghe hát nhất.', ok:'sing',
   win:['阿姨們停下來聽你唱歌，還給你拍手。','Các cô dừng lại nghe bạn hát, còn vỗ tay cho bạn.'], lose:['阿姨們跳過去了，還帶走了你的椅子。','Các cô nhảy qua rồi, còn mang theo cái ghế của bạn.']},
  {zh:'一隻猴子拿走了你的印章！牠非常喜歡吃珍珠。', vi:'Một con khỉ lấy mất con dấu của bạn! Nó cực kỳ thích ăn trân châu.', ok:'boba',
   win:['猴子吃著珍珠，把印章還給你了。','Con khỉ vừa ăn trân châu vừa trả con dấu cho bạn.'], lose:['猴子在你的護照上蓋了一個「好吃」。','Con khỉ đóng dấu chữ "Ngon" lên hộ chiếu của bạn.']},
  {zh:'一個人拿著很臭的臭豆腐跑過來！好臭啊！快關門！', vi:'Một người cầm đậu phụ thối rất thối chạy tới! Thối quá! Mau đóng cửa!', ok:'shutter',
   win:['鐵門救了你的鼻子。','Cửa sắt đã cứu cái mũi của bạn.'], lose:['關口現在很臭，三天都很臭。','Cửa khẩu giờ thối lắm, thối suốt ba ngày.']},
  {zh:'有人在關口前面唱KTV，唱得很難聽！你得唱得比他好。', vi:'Có người hát KTV trước cửa khẩu, hát rất dở! Bạn phải hát hay hơn anh ta.', ok:'sing',
   win:['你唱得太好了，他哭著走了。','Bạn hát hay quá, anh ta vừa khóc vừa bỏ đi.'], lose:['你們一起唱了兩個鐘頭。','Hai người cùng hát hai tiếng đồng hồ.']},
  {zh:'外送員騎機車衝過來了！他很怕被珍珠打到。', vi:'Shipper chạy xe máy lao tới! Anh ta rất sợ bị trân châu bắn trúng.', ok:'boba',
   win:['外送員停下來了，原來是你的珍奶到了。','Shipper dừng lại rồi, hóa ra là trà sữa của bạn tới.'], lose:['外送員衝過去了，你的珍奶也跟著走了。','Shipper lao qua mất, trà sữa của bạn cũng đi theo.']},
  {zh:'一隻大狗追著垃圾車跑過來！牠很怕拖鞋。', vi:'Một con chó to đuổi theo xe rác chạy tới! Nó rất sợ dép.', ok:'slipper',
   win:['狗跑走了，垃圾車也走了。','Con chó chạy mất, xe rác cũng đi rồi.'], lose:['狗跑進來，睡在你的桌子上。','Con chó chạy vào, ngủ trên bàn của bạn.']}
];

/* Hội bí mật 芋圓會 (Hội Khoai Môn Viên) — thư mật mã */
GAME.SOCIETY = [
  {day:4, msg:'我們是芋圓會', vi:'Chúng tôi là Hội Khoai Môn Viên', intro:true,
   text:['有人在你的桌子上放了一張奇怪的卡片和一封信。','Có người để lại trên bàn bạn một tấm thẻ đục lỗ kỳ lạ và một lá thư.']},
  {day:8, msg:'讓說芋圓很甜的人過', vi:'Hãy cho người nói "khoai môn viên rất ngọt" đi qua', password:'芋圓很甜'},
  {day:13, msg:'沒收穿紅衣服的人的書', vi:'Hãy tịch thu sách của người mặc áo đỏ', task:'book'},
  {day:19, msg:'讓說芋圓很甜的人過', vi:'Hãy cho người nói "khoai môn viên rất ngọt" đi qua', password:'芋圓很甜'},
  {day:24, msg:'拘留叫豆花的那隻貓', vi:'Hãy tạm giữ con mèo tên Đậu Hoa', task:'detain'},
  {day:29, msg:'明天你要決定一切', vi:'Ngày mai bạn phải quyết định tất cả', final:true}
];

/* Lịch quy định theo ngày (tích lũy) */
GAME.RULES = [
  {day:1, key:'name', zh:'旅客的名字要跟護照上的名字一樣。', vi:'Tên của khách phải giống tên trên hộ chiếu.'},
  {day:1, key:'expiry', zh:'護照不可以過期。', vi:'Hộ chiếu không được hết hạn.'},
  {day:2, key:'city', zh:'護照的簽發城市要在那個國家。請看「國家和城市」。', vi:'Thành phố cấp hộ chiếu phải thuộc quốc gia đó. Xem trang "Quốc gia và thành phố".'},
  {day:3, key:'permit', zh:'外國人要有入境許可證。臺灣人不用。', vi:'Người nước ngoài phải có giấy phép nhập cảnh. Người Đài Loan không cần.'},
  {day:4, key:'permitNo', zh:'許可證上的名字和護照號碼要跟護照一樣。', vi:'Tên và số hộ chiếu trên giấy phép phải giống hộ chiếu.'},
  {day:5, key:'purpose', zh:'旅客說的目的要跟許可證一樣。', vi:'Mục đích khách nói phải giống trên giấy phép.'},
  {day:6, key:'idcard', zh:'臺灣人要有身分證。身分證上的出生日期要跟護照一樣。', vi:'Người Đài Loan phải có CMND. Ngày sinh trên CMND phải giống hộ chiếu.'},
  {day:7, key:'duration', zh:'旅客說的停留時間要跟許可證一樣。許可證也不可以過期。', vi:'Thời gian lưu trú khách nói phải giống giấy phép. Giấy phép cũng không được hết hạn.'},
  {day:8, key:'confiscate', zh:'看今天的「沒收規定」。要沒收的東西，請放進抽屜。', vi:'Xem "Quy định tịch thu" hôm nay. Đồ phải tịch thu, hãy cho vào ngăn kéo.'},
  {day:9, key:'work', zh:'來工作的人要有工作證。工作證上的名字要對。', vi:'Người đến làm việc phải có giấy phép lao động. Tên trên giấy phép lao động phải đúng.'},
  {day:10, key:'scan', zh:'不可以帶水果、肉和動物入境。體重跟護照不一樣的人，請用掃描機。', vi:'Không được mang trái cây, thịt và động vật nhập cảnh. Người có cân nặng khác hộ chiếu, hãy dùng máy quét.'},
  {day:12, key:'student', zh:'來讀書的人要有學生證。學生證不可以過期。', vi:'Người đến học phải có thẻ sinh viên. Thẻ sinh viên không được hết hạn.'},
  {day:13, key:'birthday', zh:'旅客說的生日要跟護照上的出生日期一樣。', vi:'Ngày sinh nhật khách nói phải giống ngày sinh trên hộ chiếu.'},
  {day:14, key:'wanted', zh:'名字在「通緝名單」上的人，要檢查指紋。指紋一樣就拘留。', vi:'Người có tên trong "Danh sách truy nã" phải kiểm tra vân tay. Vân tay giống thì tạm giữ.'},
  {day:15, key:'health', zh:'生病的人（發燒、流鼻水、喉嚨痛……）不可以入境，請他們去健康中心。', vi:'Người bị ốm (sốt, chảy nước mũi, đau họng...) không được nhập cảnh, hãy mời họ đến trung tâm y tế.'},
  {day:16, key:'reasons', zh:'拒絕入境的時候，要蓋「拒絕理由」章。', vi:'Khi từ chối nhập cảnh, phải đóng thêm dấu "Lý do từ chối".'},
  {day:17, key:'banned', zh:'看今天的「禁止入境」國家。', vi:'Xem quốc gia "Cấm nhập cảnh" hôm nay.'},
  {day:19, key:'company', zh:'旅客說的公司要跟工作證一樣。', vi:'Công ty khách nói phải giống trên giấy phép lao động.'}
];

/* Kế hoạch đặc biệt theo ngày: tịch thu / cấm */
GAME.DAY_SPECIAL = {
  8:{confiscatePassport:'美國'}, 9:{confiscateItem:'雨傘'}, 10:{confiscatePassport:'韓國'}, 11:{confiscateItem:'麥克風'},
  12:{confiscatePassport:'貓咪王國'}, 14:{confiscateItem:'臭豆腐'}, 16:{confiscateItem:'拖鞋'},
  17:{banned:'貓咪王國', bannedWhy:['因為貓咪們昨天吃光了關口的魚。','Vì hôm qua lũ mèo ăn sạch cá của cửa khẩu.']},
  18:{confiscatePassport:'法國'}, 20:{confiscateItem:'年糕'}, 21:{banned:'宏都拉斯', bannedWhy:['因為他們的足球隊贏了我們。','Vì đội bóng của họ thắng đội mình.']},
  22:{confiscateItem:'汽水罐'}, 23:{confiscatePassport:'日本'}, 25:{banned:'加拿大', bannedWhy:['因為他們的楓糖太好吃了，大家都不想回家。','Vì siro phong của họ ngon quá, ai cũng không muốn về nhà.']},
  26:{confiscateItem:'臭豆腐'}, 27:{confiscatePassport:'越南'}, 28:{banned:'貓咪王國', bannedWhy:['貓咪們又來偷魚了。','Lũ mèo lại đến trộm cá.']}, 30:{confiscateItem:'年糕'}
};

/* Kinh tế */
GAME.PAY_PER = 5;      // 5 đồng / người xử lý đúng (giữ như bản gốc)
GAME.PERFECT_BONUS = 10;
GAME.EXPENSES = [
  {key:'rent', zh:'房租', vi:'Tiền nhà', cost:15, must:true},
  {key:'food', zh:'便當', vi:'Cơm hộp', cost:10},
  {key:'power', zh:'電費', vi:'Tiền điện', cost:5},
  {key:'cat', zh:'阿肥的貓罐頭', vi:'Pate cho mèo A Phì', cost:5},
  {key:'grandma', zh:'阿嬤的茶葉', vi:'Trà cho bà nội', cost:5}
];
GAME.START_MONEY = 30;

/* Cửa hàng nâng cấp & trang trí */
GAME.SHOP = [
  {id:'cat', zh:'招財貓', vi:'Mèo thần tài — vẫy tay gọi khách', e:'🐱', price:30, deco:true},
  {id:'plant', zh:'小盆栽', vi:'Chậu cây nhỏ', e:'🪴', price:15, deco:true},
  {id:'pineapple', zh:'鳳梨公仔', vi:'Tượng dứa — "vượng lai"', e:'🍍', price:20, deco:true},
  {id:'bear', zh:'臺灣黑熊公仔', vi:'Tượng gấu đen Đài Loan', e:'🐻', price:35, deco:true},
  {id:'boba', zh:'珍奶抱枕', vi:'Gối ôm trà sữa', e:'🧋', price:25, deco:true},
  {id:'chicken', zh:'鹹酥雞模型', vi:'Mô hình gà rán muối tiêu', e:'🍗', price:20, deco:true},
  {id:'mango', zh:'跳舞的芒果', vi:'Quả xoài biết nhảy', e:'🥭', price:40, deco:true},
  {id:'tower', zh:'一〇一大樓模型', vi:'Mô hình tòa Taipei 101', e:'🗼', price:50, deco:true},
  {id:'stickers', zh:'貼紙包', vi:'Gói sticker cho sổ tay', e:'🎁', price:10, sticker:true},
  {id:'assistant', zh:'助理阿財', vi:'Trợ lý A Tài — gợi ý cho bạn, nhưng KHÔNG phải lúc nào cũng đúng!', e:'🧑‍💼', price:80, func:true},
  {id:'pinyin', zh:'拼音眼鏡', vi:'Kính pinyin — hiện pinyin trên giấy tờ', e:'👓', price:60, func:true},
  {id:'fastStamp', zh:'快速印章', vi:'Con dấu nhanh — nút đóng dấu ngay trên hộ chiếu', e:'⚡', price:40, func:true}
];
GAME.STICKERS = ['🍜','🧋','🥭','🐻','🐱','🍍','🏮','🧧','🗼','🌸','🐟','🍡','🥟','🏯','🚄','🌋','☔','🎐','🍵','🦐','🐢','🎋','🌙','🍉','🦚','🐒','🥢','🧆','🎤','🛵'];

/* 20 kết thúc */
GAME.ENDINGS = [
  {id:1, zh:'珍奶破產', vi:'Phá sản vì trà sữa', text:['你的錢都花光了。你現在在夜市當珍奶試喝員，每天喝一百杯，非常……開心？','Bạn tiêu hết sạch tiền. Giờ bạn làm người thử trà sữa ở chợ đêm, mỗi ngày uống 100 ly, rất... vui?']},
  {id:2, zh:'被炒魷魚', vi:'Bị đuổi việc', text:['主任說：「你的違規通知比你的薪水還多。」你被炒魷魚了，魷魚很好吃。','Trưởng phòng nói: "Phiếu phạt của bạn còn nhiều hơn tiền lương." Bạn bị "xào mực" (đuổi việc), mà mực xào thì ngon.']},
  {id:3, zh:'阿肥離家出走', vi:'Mèo A Phì bỏ nhà ra đi', text:['阿肥三天沒有貓罐頭，牠離家出走，現在是有一百萬粉絲的網紅貓。牠不回你的簡訊。','A Phì ba ngày không có pate, nó bỏ nhà đi, giờ là mèo KOL có một triệu fan. Nó không trả lời tin nhắn của bạn.']},
  {id:4, zh:'阿嬤廟口出道', vi:'Bà nội ra mắt ở cổng miếu', text:['阿嬤沒有茶葉喝，她去廟口跳舞，現在是全臺灣最紅的跳舞阿嬤。她說：「謝謝你，孫子。」','Bà nội không có trà uống, bà ra cổng miếu nhảy múa, giờ là bà nhảy nổi nhất Đài Loan. Bà nói: "Cảm ơn cháu."']},
  {id:5, zh:'紅包大王', vi:'Vua lì xì', text:['你收了太多紅包。主任發現了，他沒有生氣，他只是也想要一個。現在你們兩個都在牢裡。','Bạn nhận quá nhiều lì xì. Trưởng phòng phát hiện, ông không giận, ông chỉ muốn một cái. Giờ cả hai đều ở trong tù.']},
  {id:6, zh:'抓人狂', vi:'Kẻ nghiện bắt người', text:['你拘留了太多好人。警衛阿伯累得生病了。你被調去夜市夾娃娃機，每天「拘留」娃娃。','Bạn tạm giữ quá nhiều người tốt. Chú bảo vệ mệt đến đổ bệnh. Bạn bị điều đi trông máy gắp thú ở chợ đêm, mỗi ngày "tạm giữ" thú bông.']},
  {id:7, zh:'完美關員', vi:'Nhân viên hoàn hảo', text:['三十天，你幾乎沒有錯！主任給你一個金色的印章，上面寫：「好棒棒」。','Ba mươi ngày, bạn gần như không sai! Trưởng phòng tặng bạn một con dấu vàng, trên đó ghi: "Giỏi quá đi".']},
  {id:8, zh:'芋圓革命', vi:'Cách mạng Khoai Môn Viên', text:['芋圓會成功了！現在全臺灣的便當裡都有芋圓。大家都說：「芋圓很甜。」你是英雄。','Hội Khoai Môn Viên thành công! Giờ hộp cơm khắp Đài Loan đều có khoai môn viên. Ai cũng nói: "Khoai môn viên rất ngọt." Bạn là anh hùng.']},
  {id:9, zh:'芋圓叛徒', vi:'Kẻ phản bội Khoai Môn Viên', text:['你把芋圓會的信給了主任。主任把信吃了，因為上面有芋圓。芋圓會說：「我們記得你。」','Bạn đưa thư của Hội cho trưởng phòng. Ông ăn luôn lá thư, vì trên đó dính khoai môn viên. Hội nói: "Chúng tôi nhớ mặt bạn."']},
  {id:10, zh:'中文大師', vi:'Đại sư tiếng Trung', text:['你的生詞本有好多好多字！你現在說中文說得比關口的鸚鵡還流利。','Sổ từ vựng của bạn có rất rất nhiều từ! Giờ bạn nói tiếng Trung còn lưu loát hơn cả con vẹt ở cửa khẩu.']},
  {id:11, zh:'翻譯官依賴症', vi:'Hội chứng phụ thuộc phiên dịch viên', text:['你每一個字都問翻譯官。翻譯官累了，他辭職了，現在你得翻譯他的辭職信。','Chữ nào bạn cũng hỏi phiên dịch viên. Anh ta mệt quá xin nghỉ việc, giờ bạn phải dịch đơn xin nghỉ của anh ta.']},
  {id:12, zh:'拖鞋之神', vi:'Thần dép lê', text:['你用拖鞋打走了所有的敵人。全臺灣的媽媽都來跟你學功夫。','Bạn dùng dép đánh đuổi mọi kẻ địch. Các bà mẹ khắp Đài Loan đều đến học võ với bạn.']},
  {id:13, zh:'鴿子之王', vi:'Vua bồ câu', text:['你輸給了每一隻鴿子。現在鴿子們每天來關口上班，你在家吃便當。','Bạn thua mọi con bồ câu. Giờ lũ bồ câu ngày nào cũng đến cửa khẩu làm việc, còn bạn ở nhà ăn cơm hộp.']},
  {id:14, zh:'阿財上位', vi:'A Tài lên ngôi', text:['你太相信助理阿財了。現在阿財是主任，你是阿財的助理。他常常說錯，可是他是主任。','Bạn tin trợ lý A Tài quá mức. Giờ A Tài là trưởng phòng, bạn là trợ lý của A Tài. Ông ta hay nói sai, nhưng ông ta là sếp.']},
  {id:15, zh:'臭豆腐收藏家', vi:'Nhà sưu tầm đậu phụ thối', text:['你沒收了好多臭豆腐。你的抽屜現在是臺灣最臭的博物館，門票一百塊。','Bạn tịch thu quá nhiều đậu phụ thối. Ngăn kéo của bạn giờ là bảo tàng thối nhất Đài Loan, vé vào cửa 100 đồng.']},
  {id:16, zh:'夜市老闆', vi:'Ông chủ chợ đêm', text:['你存了很多錢，辭職開了一家夜市小吃店。第一位客人是……你以前拒絕入境的人。','Bạn tiết kiệm được nhiều tiền, nghỉ việc mở một quán ăn vặt ở chợ đêm. Vị khách đầu tiên là... người bạn từng từ chối nhập cảnh.']},
  {id:17, zh:'鳳梨酥收買', vi:'Bị mua chuộc bằng bánh dứa', text:['你吃了太多鳳梨酥，胖了十公斤，關口的門你走不出去了。你一直住在關口。','Bạn ăn quá nhiều bánh dứa, béo lên 10 cân, không lọt ra khỏi cửa khẩu nữa. Bạn sống luôn ở cửa khẩu.']},
  {id:18, zh:'變成公仔', vi:'Hóa thành tượng', text:['你工作得太認真，認真到變成了一個公仔。現在你在機場的禮品店，一個三百塊。','Bạn làm việc chăm chỉ quá, chăm đến mức biến thành một bức tượng. Giờ bạn ở cửa hàng quà tặng sân bay, 300 đồng một con.']},
  {id:19, zh:'颱風英雄', vi:'Anh hùng chống bão', text:['你關鐵門關得最快！氣象局請你去當颱風的經紀人。','Bạn đóng cửa sắt nhanh nhất! Cục khí tượng mời bạn làm quản lý cho cơn bão.']},
  {id:20, zh:'普通的一天', vi:'Một ngày bình thường', text:['三十天過去了。你還是關員，阿肥還是很胖，阿嬤還在喝茶。明天，又是普通的一天。','Ba mươi ngày trôi qua. Bạn vẫn là nhân viên cửa khẩu, A Phì vẫn béo, bà vẫn uống trà. Ngày mai, lại là một ngày bình thường.']}
];

/* Từ điển cho các từ trong game (tiếng Việt) — bổ sung ngoài từ vựng bài học */
GAME.GLOSSARY = `護照|hùzhào|hộ chiếu
入境|rùjìng|nhập cảnh
許可證|xǔkězhèng|giấy phép
入境許可證|rùjìng xǔkězhèng|giấy phép nhập cảnh
許可|xǔkě|cho phép
姓名|xìngmíng|họ tên
性別|xìngbié|giới tính
國籍|guójí|quốc tịch
出生日期|chūshēng rìqí|ngày sinh
出生|chūshēng|sinh ra
日期|rìqí|ngày tháng
簽發|qiānfā|cấp (giấy tờ)
簽發城市|qiānfā chéngshì|thành phố cấp
有效期限|yǒuxiào qíxiàn|thời hạn hiệu lực
有效|yǒuxiào|có hiệu lực
期限|qíxiàn|thời hạn
號碼|hàomǎ|số
護照號碼|hùzhào hàomǎ|số hộ chiếu
目的|mùdì|mục đích
觀光|guānguāng|du lịch, tham quan
讀書|dúshū|đi học
探親|tànqīn|thăm người thân
停留|tíngliú|lưu trú
停留期間|tíngliú qíjiān|thời gian lưu trú
期間|qíjiān|thời gian, kỳ hạn
身分證|shēnfènzhèng|chứng minh nhân dân, căn cước
地址|dìzhǐ|địa chỉ
工作證|gōngzuòzhèng|giấy phép lao động
學生證|xuéshēngzhèng|thẻ sinh viên
體重|tǐzhòng|cân nặng
公斤|gōngjīn|kilôgam
身高|shēngāo|chiều cao
公分|gōngfēn|xentimét
規則|guīzé|quy tắc
手冊|shǒucè|sổ tay
規則手冊|guīzé shǒucè|sổ tay quy định
沒收|mòshōu|tịch thu
抽屜|chōuti|ngăn kéo
准予|zhǔnyǔ|chấp thuận
准予入境|zhǔnyǔ rùjìng|chấp thuận nhập cảnh
拒絕|jùjué|từ chối
拒絕入境|jùjué rùjìng|từ chối nhập cảnh
拘留|jūliú|tạm giữ
審問|shěnwèn|thẩm vấn
檢查|jiǎnchá|kiểm tra
指紋|zhǐwén|vân tay
通緝|tōngjī|truy nã
通緝名單|tōngjī míngdān|danh sách truy nã
名單|míngdān|danh sách
掃描|sǎomiáo|quét
掃描機|sǎomiáojī|máy quét
證明|zhèngmíng|giấy chứng nhận
關員|guānyuán|nhân viên cửa khẩu
旅客|lǚkè|hành khách, du khách
關口|guānkǒu|cửa khẩu
寶島|Bǎodǎo|Bảo Đảo (biệt danh của Đài Loan)
鐵門|tiěmén|cửa sắt
拖鞋|tuōxié|dép lê
發射器|fāshèqì|máy bắn
珍珠|zhēnzhū|trân châu
砲|pào|pháo
鴿子|gēzi|chim bồ câu
便當|biàndāng|cơm hộp
猴子|hóuzi|con khỉ
阿姨|āyí|cô, dì
印章|yìnzhāng|con dấu
蓋|gài|đóng (dấu)
章|zhāng|con dấu
違規|wéiguī|vi phạm quy định
通知|tōngzhī|thông báo
違規通知|wéiguī tōngzhī|phiếu phạt
警告|jǐnggào|cảnh cáo
罰款|fákuǎn|tiền phạt, phạt tiền
理由|lǐyóu|lý do
不符|bùfú|không khớp
過期|guòqí|hết hạn
文件|wénjiàn|giấy tờ
不全|bùquán|không đầy đủ
資料|zīliào|thông tin, dữ liệu
一樣|yíyàng|giống nhau
為什麼|wèishénme|tại sao
待|dāi|ở lại
幾月|jǐ yuè|tháng mấy
幾號|jǐ hào|ngày mấy
下一位|xià yí wèi|người tiếp theo
珍奶|zhēnnǎi|trà sữa trân châu
芋圓|yùyuán|khoai môn viên
芋圓會|Yùyuán Huì|Hội Khoai Môn Viên
麥克風|màikèfēng|micro
鳳梨酥|fènglísū|bánh dứa
拜託|bàituō|làm ơn
狗|gǒu|con chó
貓|māo|con mèo
貓咪|māomī|mèo con
王國|wángguó|vương quốc
外送員|wàisòngyuán|shipper, người giao hàng
跳舞|tiàowǔ|nhảy múa
薪水|xīnshuǐ|tiền lương
電費|diànfèi|tiền điện
罐頭|guàntou|đồ hộp
貓罐頭|māo guàntou|pate cho mèo
阿嬤|āmà|bà (tiếng Đài)
茶葉|cháyè|lá trà
存款|cúnkuǎn|tiền tiết kiệm
男|nán|nam
女|nǚ|nữ
今天|jīntiān|hôm nay
今日|jīnrì|hôm nay
禁止|jìnzhǐ|cấm
物品|wùpǐn|đồ vật
違禁物品|wéijìn wùpǐn|vật phẩm cấm
通緝犯|tōngjīfàn|tội phạm truy nã
健康問題|jiànkāng wèntí|vấn đề sức khỏe
健康證明|jiànkāng zhèngmíng|giấy chứng nhận sức khỏe
文件過期|wénjiàn guòqí|giấy tờ hết hạn
名字不符|míngzi bùfú|tên không khớp
城市不對|chéngshì búduì|thành phố không đúng
資料不符|zīliào bùfú|thông tin không khớp
文件不全|wénjiàn bùquán|thiếu giấy tờ
今日禁止|jīnrì jìnzhǐ|bị cấm hôm nay
護照過期|hùzhào guòqí|hộ chiếu hết hạn
放進|fàngjìn|bỏ vào
動物|dòngwù|động vật
帶|dài|mang theo
奇怪|qíguài|kỳ lạ
卡片|kǎpiàn|tấm thẻ, thiệp
信|xìn|thư
英雄|yīngxióng|anh hùng
主任|zhǔrèn|trưởng phòng
警衛|jǐngwèi|bảo vệ
阿伯|ābó|chú, bác (tiếng Đài)
雞排|jīpái|gà rán miếng
算命|suànmìng|xem bói
改|gǎi|sửa, đổi
其實|qíshí|thật ra
所有|suǒyǒu|tất cả
大聲|dàshēng|to tiếng
牛奶|niúnǎi|sữa bò
心|xīn|tim, lòng
乾|gān|khô
魚|yú|cá
魚乾|yúgān|cá khô
喵|miāo|meo
楓糖|fēngtáng|siro phong
足球隊|zúqiúduì|đội bóng đá
贏|yíng|thắng
偷|tōu|trộm
敵人|dírén|kẻ địch
彩虹|cǎihóng|cầu vồng
冰淇淋|bīngqílín|kem
上班|shàngbān|đi làm
徵人|zhēngrén|tuyển người
清楚|qīngchǔ|rõ ràng
蟲|chóng|sâu bọ
件|jiàn|chiếc (lượng từ cho áo)
彩|cǎi|màu sắc
裡|lǐ|trong
上|shàng|trên
請他們|qǐng tāmen|mời họ
咳嗽|késòu|ho
拍手|pāishǒu|vỗ tay
魷魚|yóuyú|con mực
炒魷魚|chǎo yóuyú|bị đuổi việc (lóng)
牢|láo|nhà tù
粉絲|fěnsī|người hâm mộ
網紅|wǎnghóng|người nổi tiếng trên mạng
廟口|miàokǒu|cổng miếu
孫子|sūnzi|cháu
娃娃|wáwa|búp bê, thú bông
夾娃娃機|jiá wáwa jī|máy gắp thú
鸚鵡|yīngwǔ|con vẹt
辭職|cízhí|nghỉ việc
氣象局|qìxiàngjú|cục khí tượng
經紀人|jīngjìrén|người quản lý (nghệ sĩ)
禮品店|lǐpǐndiàn|cửa hàng quà tặng
公仔|gōngzǎi|tượng nhỏ, mô hình
博物館|bówùguǎn|bảo tàng
門票|ménpiào|vé vào cửa
認真|rènzhēn|chăm chỉ, nghiêm túc
成功|chénggōng|thành công
叛徒|pàntú|kẻ phản bội
革命|gémìng|cách mạng
依賴|yīlài|phụ thuộc
翻譯官|fānyìguān|phiên dịch viên
助理|zhùlǐ|trợ lý
好棒棒|hǎo bàngbàng|giỏi quá đi
金色|jīnsè|màu vàng kim
試喝員|shìhēyuán|người thử đồ uống
破產|pòchǎn|phá sản
離家出走|líjiā chūzǒu|bỏ nhà ra đi
出道|chūdào|ra mắt (nghệ sĩ)
收買|shōumǎi|mua chuộc
上位|shàngwèi|lên chức
收藏家|shōucángjiā|nhà sưu tầm
普通|pǔtōng|bình thường
颱風英雄|táifēng yīngxióng|anh hùng chống bão
生詞本|shēngcíběn|sổ từ vựng
雙胞胎|shuāngbāotāi|sinh đôi
決定|juédìng|quyết định
一切|yíqiè|tất cả
穿紅衣服的人|chuān hóng yīfú de rén|người mặc áo đỏ
很甜|hěn tián|rất ngọt
紐約|Niǔyuē|New York
舊金山|Jiùjīnshān|San Francisco
洛杉磯|Luòshānjī|Los Angeles
東京|Dōngjīng|Tokyo
大阪|Dàbǎn|Osaka
京都|Jīngdū|Kyoto
河內|Hénèi|Hà Nội
胡志明市|Húzhìmíng Shì|TP. Hồ Chí Minh
峴港|Xiàngǎng|Đà Nẵng
首爾|Shǒuěr|Seoul
釜山|Fǔshān|Busan
巴黎|Bālí|Paris
里昂|Lǐáng|Lyon
多倫多|Duōlúnduō|Toronto
溫哥華|Wēngēhuá|Vancouver
宏都拉斯|Hóngdūlāsī|Honduras
德古西加巴|Dégǔxījiābā|Tegucigalpa
汕埠|Shànbù|San Pedro Sula
喵喵市|Miāomiāo Shì|thành phố Meo Meo (hư cấu)
魚乾港|Yúgān Gǎng|cảng Cá Khô (hư cấu)
貓咪王國|Māomī Wángguó|Vương quốc Mèo (hư cấu)
臺北|Táiběi|Đài Bắc
臺中|Táizhōng|Đài Trung
高雄|Gāoxióng|Cao Hùng
師範大學|Shīfàn Dàxué|Đại học Sư phạm
臺灣大學|Táiwān Dàxué|Đại học Quốc lập Đài Loan
語言中心|yǔyán zhōngxīn|trung tâm ngôn ngữ
大安銀行|Dààn Yínháng|Ngân hàng Đại An (hư cấu)
茶葉公司|cháyè gōngsī|công ty trà
小吃公司|xiǎochī gōngsī|công ty đồ ăn vặt
餃子店|jiǎozi diàn|tiệm sủi cảo
加拿大|Jiānádà|Canada`;
