// Keep the original game and leaderboard values in English. Translate only for display.
const maruayLanguage = (() => {
  const languages = {'en-GB':'EN', th:'ไทย', 'zh-Hans':'中文'};
  const key = 'maruay:language';
  let current = 'en-GB';
  try {
    const saved = localStorage.getItem(key);
    if (Object.prototype.hasOwnProperty.call(languages,saved)) current = saved;
  } catch {}
  const phrases = new Map([
    ["Language", ["ภาษา", "语言"]],
    ["Close", ["ปิด", "关闭"]],
    ["BINT’S BIRTHDAY ARCADE", ["เกมวันเกิดบิ๊นท์", "Bint 的生日游戏厅"]],
    ["BINT’S PRACTICE ARCADE", ["โหมดฝึกของบิ๊นท์", "Bint 的练习场"]],
    ["Version 1.2", ["เวอร์ชัน 1.2", "版本 1.2"]],
    ["Music", ["เพลง", "音乐"]],
    ["♫ Music on", ["♫ เปิดอยู่", "♫ 音乐开"]],
    ["♫ Music off", ["♫ ปิดอยู่", "♫ 音乐关"]],
    ["♫ Play music", ["♫ เล่นเพลง", "♫ 播放音乐"]],
    ["Maruay Stole My Crown!", ["มารวยขโมยมงกุฎฉัน!", "Maruay 偷走了我的皇冠！"]],
    ["Game information", ["ข้อมูลเกม", "游戏信息"]],
    ["🎮 How to play", ["🎮 วิธีเล่น", "🎮 玩法说明"]],
    ["Fly.", ["วิธีบิน", "飞行"]],
    ["Hold the play area to climb. Lift your finger to dive. On a keyboard, hold and release Space.", ["แตะจอเกมค้างไว้เพื่อบินขึ้น ปล่อยนิ้วเพื่อบินลง ถ้าใช้คีย์บอร์ด ให้กดสเปซบาร์ค้างไว้แล้วปล่อย", "按住游戏画面向上飞，松开向下俯冲。用键盘时，按住空格键上升，松开下降。"]],
    ["Watch your lives.", ["ระวังหัวใจหมด", "留意爱心"]],
    ["The hearts above the play area show how many hits you can take. Each collision costs one heart. Three targets in a row restore one missing heart.", ["หัวใจด้านบนบอกจำนวนครั้งที่ยังชนได้ ชนหนึ่งครั้งเสียหนึ่งดวง เก็บเป้าหมายติดกัน 3 ครั้งจะได้คืน 1 ดวง", "画面上方的爱心代表剩余生命。每次碰撞扣一颗心，连续收集三个目标可补回一颗心。"]],
    ["Follow the counter.", ["ดูตัวนับ", "查看目标"]],
    ["At the top left of the play area, the timer shows how long is left. Just below it, the target counter shows your progress. Use the hanging crown to hit 2 cannons in Level 1, 3 lotuses in Level 2, 4 gifts in Level 3, 4 mortar bowls in Level 4 and 5 stars in Level 5.", ["มุมซ้ายบนแสดงเวลาที่เหลือและจำนวนที่เก็บได้ แกว่งมงกุฎให้โดนเป้าหมาย ด่าน 1 ปืนยิงกระดาษ 2 กระบอก ด่าน 2 ดอกบัว 3 ดอก ด่าน 3 ของขวัญ 4 กล่อง ด่าน 4 ครกยา 4 ใบ ด่าน 5 ดาว 5 ดวง", "左上角显示剩余时间和收集进度。用悬挂的皇冠碰到目标。第 1 关收集 2 个礼花筒，第 2 关 3 朵莲花，第 3 关 4 份礼物，第 4 关 4 个药臼，第 5 关 5 颗星星。"]],
    ["Drop the crown.", ["ปล่อยมงกุฎ", "放下皇冠"]],
    ["Clear Level 10 with at least 6 pink light sticks. When its timer reaches zero, you’ll see DROP NOW. Tap the gold button inside the play area within 6 seconds. On a keyboard, press Enter.", ["ด่าน 10 เก็บแท่งไฟสีชมพูอย่างน้อย 6 อัน เมื่อหมดเวลาและเห็นคำว่า “ปล่อยเลย” ให้แตะปุ่มสีทองในจอเกมหรือกด Enter ภายใน 6 วินาที", "第 10 关至少收集 6 根粉色应援棒。倒计时结束后会出现“现在放下”，请在 6 秒内点击画面里的金色按钮或按回车键。"]],
    ["Ten-level chase.", ["ไล่ตามให้ครบ 10 ด่าน", "闯过十关"]],
    ["Each cleared level updates your run on the Worldwide Top 20 if it qualifies. Your last score includes the Level 10 landing bonus.", ["ทุกครั้งที่ผ่านด่าน เกมจะอัปเดตคะแนนบนกระดานโลกหากติด 20 อันดับแรก คะแนนสุดท้ายรวมโบนัสสวมมงกุฎในด่าน 10", "每过一关，达到前 20 名的成绩就会更新到全球排行榜。最终得分包含第 10 关的加冕奖励。"]],
    ["Close this guide to resume.", ["ปิดวิธีเล่นเพื่อเล่นต่อ", "关闭说明即可继续。"]],
    ["🏆 Top 20", ["🏆 ท็อป 20", "🏆 前 20 名"]],
    ["Worldwide Top 20", ["20 อันดับแรกของโลก", "全球前 20 名"]],
    ["Player", ["ผู้เล่น", "玩家"]],
    ["Score", ["คะแนน", "得分"]],
    ["Targets", ["เป้า", "目标"]],
    ["Finish", ["ผล", "结果"]],
    ["Public nickname", ["ชื่อที่จะแสดง", "公开昵称"]],
    ["Export earlier photos", ["บันทึกรูปเก่า", "导出旧照片"]],
    ["Clear earlier photos from this browser", ["ลบรูปเก่าออกจากเบราว์เซอร์นี้", "清除此浏览器中的旧照片"]],
    ["LEVEL CLEAR", ["ผ่านด่านแล้ว", "过关啦"]],
    ["Fly on ▸", ["บินต่อ ▸", "继续飞 ▸"]],
    ["Flight game. Hold the screen or Space to fly higher. Release to dive.", ["แตะหน้าจอหรือกดสเปซบาร์ค้างไว้เพื่อบินขึ้น ปล่อยเพื่อบินลง", "按住屏幕或空格键向上飞，松开俯冲。"]],
    ["Bint crying", ["บิ๊นท์ร้องไห้", "哭泣的 Bint"]],
    ["Try again ▸", ["ลองอีกครั้ง ▸", "再试一次 ▸"]],
    ["Tap Maruay 👆", ["แตะมารวย 👆", "点一下 Maruay 👆"]],
    ["4 DEC", ["4 ธ.ค.", "12月4日"]],
    ["BINT TURNS 33", ["บิ๊นท์ครบ 33 ปี", "Bint 33 岁啦"]],
    ["Dear Bint,", ["ถึงบิ๊นท์", "亲爱的 Bint，"]],
    ["I borrowed your crown for the party.", ["ขอยืมมงกุฎไปงานปาร์ตี้หน่อยนะ", "我借了你的皇冠去参加派对。"]],
    ["Catch me if you want it back!", ["อยากได้คืนก็ตามให้ทันสิ!", "想拿回去，就来追我吧！"]],
    ["Love, Maruay", ["รักนะ มารวย", "爱你的 Maruay"]],
    ["Snatch the crown ▸", ["ชิงมงกุฎคืน ▸", "夺回皇冠 ▸"]],
    ["Drop the crown 👑", ["ปล่อยมงกุฎ 👑", "放下皇冠 👑"]],
    ["Hold to flap · Release to dive", ["แตะค้างเพื่อบินขึ้น · ปล่อยเพื่อบินลง", "按住上升 · 松开俯冲"]],
    ["Fly again", ["บินอีกครั้ง", "再飞一次"]],
    ["📸 Game photo", ["📸 ถ่ายรูป", "📸 游戏拍照"]],
    ["Meme face", ["เปลี่ยนหน้า", "换头像"]],
    ["Bint’s meme face", ["เปลี่ยนหน้าบิ๊นท์", "Bint 的表情头像"]],
    ["Cancel", ["ยกเลิก", "取消"]],
    ["Face preview. Use the arrow keys to move your photo.", ["ตัวอย่างใบหน้า ใช้ปุ่มลูกศรเพื่อเลื่อนรูป", "头像预览。用方向键移动照片。"]],
    ["Choose photo", ["เลือกรูป", "选择照片"]],
    ["Your photo stays on this device.", ["รูปจะอยู่ในเครื่องนี้เท่านั้น", "照片只保留在此设备上。"]],
    ["Zoom", ["ซูม", "缩放"]],
    ["Reset crop", ["จัดรูปใหม่", "重置裁剪"]],
    ["Use original", ["ใช้รูปเดิม", "恢复原图"]],
    ["Use this face", ["ใช้รูปนี้", "使用此头像"]],
    ["Close nickname prompt", ["ปิดหน้าต่างตั้งชื่อ", "关闭昵称窗口"]],
    ["Shown if you reach the Worldwide Top 20.", ["ชื่อนี้จะแสดงเมื่อติด 20 อันดับแรกของโลก", "进入全球前 20 名时会显示此昵称。"]],
    ["e.g. BintFan", ["เช่น BintFan", "例如 BintFan"]],
    ["Start game", ["เริ่มเกม", "开始游戏"]],
    ["Play as Maruay", ["เล่นในชื่อมารวย", "以 Maruay 的名字玩"]],
    ["Birthday photo", ["รูปวันเกิด", "生日照片"]],
    ["Your snapshot from Bint’s birthday arcade", ["รูปของคุณจากเกมวันเกิดบิ๊นท์", "你在 Bint 生日游戏里的照片"]],
    ["Save Image", ["บันทึกรูป", "保存图片"]],
    ["Back to game", ["กลับไปเล่นต่อ", "返回游戏"]],
    ["Unofficial birthday fan game ·", ["เกมวันเกิดที่แฟน ๆ ทำขึ้น ·", "粉丝自制生日游戏 ·"]],
    ["@hcfoo on X", ["@hcfoo บน X", "X 上的 @hcfoo"]],
    ["Practice level", ["เลือกด่านฝึก", "练习关卡"]],
    ["Preview ending", ["ดูตอนจบ", "预览结局"]],
    ["Start practice", ["เริ่มฝึก", "开始练习"]],
    ["Ending preview", ["ตัวอย่างตอนจบ", "结局预览"]],
    ["Practice · {0}", ["ฝึก · {0}", "练习 · {0}"]],
    ["Practice mode.", ["โหมดฝึก", "练习模式"]],
    ["Choose any level to practise. Practice scores stay off the leaderboard.", ["เลือกฝึกได้ทุกด่าน คะแนนฝึกจะไม่ขึ้นกระดานจัดอันดับ", "可自由选择关卡练习，练习成绩不会计入排行榜。"]],
    ["Crown Runway", ["รันเวย์มงกุฎ", "皇冠秀场"]],
    ["Mae Kru’s Moon Garden", ["สวนจันทร์ของแม่ครู", "老师的月光花园"]],
    ["Birthday Balloon Bash", ["ลูกโป่งวันเกิด", "生日气球派对"]],
    ["Bint’s Pharmacy Shift", ["ร้านยาของบิ๊นท์", "Bint 的药房"]],
    ["Orbit of the Crown", ["มงกุฎท่องอวกาศ", "皇冠太空之旅"]],
    ["Bint’s Dressing Room", ["ห้องแต่งตัวบิ๊นท์", "Bint 的化妆间"]],
    ["Bint’s First Guitar Lesson", ["บิ๊นท์หัดเล่นกีตาร์", "Bint 的第一堂吉他课"]],
    ["Bint’s Fanmeet Photo Call", ["ถ่ายรูปกับบิ๊นท์", "Bint 的见面会拍照时间"]],
    ["The Spicy Som Tam Sprint", ["ส้มตำรสแซ่บ", "青木瓜沙拉大挑战"]],
    ["Bint’s Birthday Fanmeet", ["แฟนมีตวันเกิดบิ๊นท์", "Bint 的生日见面会"]],
    ["cannons", ["ปืนยิงกระดาษ", "礼花筒"]],
    ["lotuses", ["ดอกบัว", "莲花"]],
    ["gifts", ["ของขวัญ", "礼物"]],
    ["mortar bowls", ["ครกยา", "药臼"]],
    ["stars", ["ดาว", "星星"]],
    ["lipsticks", ["ลิปสติก", "口红"]],
    ["picks", ["ปิ๊กกีตาร์", "吉他拨片"]],
    ["cameras", ["กล้อง", "相机"]],
    ["ingredients", ["วัตถุดิบ", "食材"]],
    ["light sticks", ["แท่งไฟ", "应援棒"]],
    ["Fly below the lamps. Swing the crown into the pink cannons.", ["บินลอดโคมไฟ แกว่งมงกุฎให้โดนปืนยิงกระดาษสีชมพู", "从吊灯下方飞过，用皇冠碰粉色礼花筒。"]],
    ["The lanterns bob up and down. Brush the glowing lotuses with the crown.", ["หลบโคมไฟที่ลอยขึ้นลง ใช้มงกุฎแตะดอกบัวเรืองแสง", "避开上下飘动的灯笼，用皇冠轻触发光的莲花。"]],
    ["Balloons rise from below. Fly over them and dip the crown into the gifts.", ["บินข้ามลูกโป่งที่ลอยขึ้นมา แล้วลดมงกุฎลงแตะกล่องของขวัญ", "飞过升起的气球，降低皇冠去碰礼物。"]],
    ["Gather the mortar bowls. Steer around the bouncing delivery crates.", ["เก็บครกยา หลบลังส่งของที่กระเด้งไปมา", "收集药臼，避开弹跳的货箱。"]],
    ["Gravity is lighter here. Dodge the asteroids and catch gold stars.", ["แรงโน้มถ่วงน้อยลง หลบดาวเคราะห์น้อยแล้วเก็บดาวทอง", "这里重力较小。避开小行星，收集金色星星。"]],
    ["Catch Bint’s red lipsticks with the crown. Dive under hanging clothes. After halfway, climb over floor racks too.", ["ใช้มงกุฎเก็บลิปสติกสีแดงของบิ๊นท์ บินลอดเสื้อผ้าที่แขวนไว้ ครึ่งหลังต้องบินข้ามราวตั้งพื้นด้วย", "用皇冠收集 Bint 的红色口红。从衣服下方飞过，后半段还要飞越落地衣架。"]],
    ["Catch the gold guitar picks and dodge the speakers. Picks sway after halfway. Catch one on the beat for +50.", ["เก็บปิ๊กสีทอง หลบลำโพง ครึ่งหลังปิ๊กจะขยับ เก็บให้ตรงจังหวะได้เพิ่ม 50 คะแนน", "收集金色拨片，避开音箱。后半段拨片会摆动，踩准节拍收集可加 50 分。"]],
    ["Touch the gold cameras with the crown to snap photos. Keep Maruay clear of the microphones.", ["ใช้มงกุฎแตะกล้องสีทองเพื่อถ่ายรูป พามารวยหลบไมค์", "用皇冠碰金色相机拍照，别让 Maruay 撞到麦克风。"]],
    ["Match your crown to the ingredient on the recipe card. Dodge the baskets with Maruay. A wrong ingredient breaks your combo and costs a heart after halfway.", ["ใช้มงกุฎเก็บวัตถุดิบตามสูตร พามารวยหลบตะกร้า เก็บผิดจะเสียคอมโบ ครึ่งหลังจะเสียหัวใจด้วย", "用皇冠按食谱收集食材，避开篮子。选错会中断连击，后半段还会扣一颗心。"]],
    ["Catch 6 pink light sticks with the crown. Dodge red spotlights.", ["ใช้มงกุฎเก็บแท่งไฟสีชมพู 6 อัน หลบไฟสปอตไลต์สีแดง", "用皇冠收集 6 根粉色应援棒，避开红色聚光灯。"]],
    ["Catch pink heart light sticks with the crown. Dodge red spotlights.", ["ใช้มงกุฎเก็บแท่งไฟรูปหัวใจสีชมพู หลบไฟสปอตไลต์สีแดง", "用皇冠收集粉色爱心应援棒，避开红色聚光灯。"]],
    ["Floor racks ahead · climb over them!", ["มีราวข้างหน้า บินข้ามเลย!", "前方有衣架，飞过去！"]],
    ["Moving picks · follow the beat!", ["ปิ๊กขยับแล้ว เก็บให้ตรงจังหวะ!", "拨片动起来了，跟上节拍！"]],
    ["Moving cameras · catch five!", ["กล้องขยับแล้ว เก็บให้ได้ 5 ตัว!", "相机动起来了，收集 5 台！"]],
    ["Hot kitchen · wrong orders cost a heart!", ["เก็บผิดเสียหัวใจแล้วนะ!", "现在选错食材会扣一颗心！"]],
    ["Spotlights swinging · lights are moving!", ["ไฟเริ่มแกว่ง แท่งไฟเริ่มขยับ!", "聚光灯和应援棒都动起来了！"]],
    ["Lives", ["ชีวิต", "生命"]],
    ["{0} Collect {1} of 8 {2}.", ["{0} เก็บ{2}ให้ได้ {1} จาก 8", "{0}收集目标为 {1}/8（{2}）。"]],
    ["Level {0} · {1}", ["ด่าน {0} · {1}", "第 {0} 关 · {1}"]],
    ["Start Level {0} ▸", ["เริ่มด่าน {0} ▸", "开始第 {0} 关 ▸"]],
    ["{0} points · Next goal: {1} of 8 {2}.", ["{0} คะแนน · ด่านต่อไปเก็บ{2} {1} จาก 8", "{0} 分 · 下关目标为 {1}/8（{2}）"]],
    ["Your last score could not be posted.", ["ส่งคะแนนล่าสุดไม่สำเร็จ", "上次得分未能提交。"]],
    ["Highest score first.", ["เรียงจากคะแนนสูงสุด", "按得分从高到低排列。"]],
    ["Be the first to finish a run!", ["มาเป็นคนแรกที่เล่นจบกัน!", "快来第一个完成挑战吧！"]],
    ["Scores on this device", ["คะแนนในเครื่องนี้", "本机成绩"]],
    ["Worldwide scores unavailable. Showing this device’s results.", ["โหลดอันดับโลกไม่ได้ แสดงคะแนนในเครื่องนี้แทน", "暂时无法查看全球排名，现显示本机成绩。"]],
    ["Loading worldwide scores…", ["กำลังโหลดอันดับโลก…", "正在加载全球排名……"]],
    ["Perfect", ["พอดีเป๊ะ", "完美"]],
    ["Sideways", ["มงกุฎเอียง", "戴歪了"]],
    ["Missed", ["พลาด", "未戴上"]],
    ["Cleared", ["ผ่านแล้ว", "过关"]],
    ["L{0} · {1}", ["ด่าน {0} · {1}", "第 {0} 关 · {1}"]],
    ["Out of hearts!", ["หัวใจหมดแล้ว!", "爱心用完了！"]],
    ["Target missed!", ["เก็บไม่ครบ!", "未达目标！"]],
    ["Missed the curtain call!", ["ปล่อยไม่ทัน!", "错过加冕时间！"]],
    ["{0} points · {1}/{2} targets", ["{0} คะแนน · เก็บได้ {1}/{2}", "{0} 分 · 已收集 {1}/{2}"]],
    [" · Best {0}", [" · สูงสุด {0}", " · 最高 {0}"]],
    ["Hold to climb. Release to dive past hazards.", ["แตะค้างเพื่อบินขึ้น ปล่อยเพื่อบินลงหลบสิ่งกีดขวาง", "按住上升，松开俯冲，避开障碍物。"]],
    ["−1 LIFE   ·   {0} left   ·   Combo lost", ["−1 ♥ · เหลือ {0} · คอมโบขาด", "−1 ♥ · 还剩 {0} 颗 · 连击中断"]],
    ["♥ Heart restored!  +{0}", ["♥ ได้หัวใจคืน! +{0}", "♥ 恢复一颗心！+{0}"]],
    ["Full hearts bonus!  +{0}", ["โบนัสหัวใจเต็ม! +{0}", "满心奖励！+{0}"]],
    ["Combo ×{0}   +{1}", ["คอมโบ ×{0} +{1}", "连击 ×{0} +{1}"]],
    [" · Goal met!", [" · ครบแล้ว!", " · 达标！"]],
    [" · Goal met", [" · ครบแล้ว", " · 达标"]],
    ["Start again ▸", ["เริ่มใหม่ ▸", "重新开始 ▸"]],
    ["Play again", ["เล่นอีกครั้ง", "再玩一次"]],
    ["Camera ready…", ["กล้องพร้อม…", "相机准备好了……"]],
    ["Happy birthday, Bint!", ["สุขสันต์วันเกิดนะบิ๊นท์!", "Bint，生日快乐！"]],
    ["Crowned to perfection!", ["มงกุฎพอดีเป๊ะ!", "皇冠戴得刚刚好！"]],
    ["The sideways coronation", ["มงกุฎเอียงนิดนึง", "皇冠戴歪啦！"]],
    ["Maruay kept the crown!", ["มารวยได้มงกุฎไปแล้ว!", "皇冠还在 Maruay 那里！"]],
    ["{0} Landing +{1} · Total {2} points", ["{0} โบนัส +{1} · รวม {2} คะแนน", "{0} 加冕 +{1} · 总分 {2}"]],
    ["3 SECONDS TO THE CROWN DROP", ["อีก 3 วินาทีจะได้ปล่อยมงกุฎ", "还有 3 秒就能放下皇冠"]],
    ["Next level in 3 seconds!", ["อีก 3 วินาทีเข้าด่านต่อไป!", "3 秒后进入下一关！"]],
    ["You collected {0} of the {1} required {2}.", ["เก็บ{2}ได้ {0} จากที่ต้องการ {1}", "已收集{2} {0}/{1}，还差一点！"]],
    ["Drop now! Tap Drop the crown or press Enter before the 6 seconds run out.", ["ปล่อยเลย! แตะปุ่มปล่อยมงกุฎหรือกด Enter ภายใน 6 วินาที", "现在放下！请在 6 秒内点击“放下皇冠”或按回车键。"]],
    ["STAGE OPEN · DROP THE CROWN", ["ได้เวลาแล้ว · ปล่อยมงกุฎ", "舞台就绪 · 放下皇冠"]],
    ["Drop the crown within six seconds.", ["ปล่อยมงกุฎภายใน 6 วินาที", "请在 6 秒内放下皇冠。"]],
    ["Sending Bint an emergency hug.", ["ส่งกอดด่วนให้บิ๊นท์", "快给 Bint 一个拥抱。"]],
    ["Maruay demands an encore.", ["มารวยขออีกรอบ!", "Maruay 还想再来一次！"]],
    ["Fashionably late for my own coronation.", ["งานสวมมงกุฎตัวเองยังมาสายเลย", "自己的加冕礼也能迟到！"]],
    ["Birthday crown? Fits like a dream.", ["มงกุฎวันเกิด พอดีเป๊ะเลย!", "生日皇冠，合适得像量身定做的！"]],
    ["It’s called a statement angle.", ["เอียงแบบนี้แหละมีสไตล์", "歪着戴才有个性！"]],
    ["Have you checked the bird?", ["ลองถามมารวยดูหรือยัง?", "问过 Maruay 了吗？"]],
    ["BINT’S 33RD BIRTHDAY", ["วันเกิดครบ 33 ปีของบิ๊นท์", "Bint 的 33 岁生日"]],
    ["{0} points  ·  {1}/{2} targets  ·  Landing +{3}", ["{0} คะแนน · เก็บได้ {1}/{2} · โบนัส +{3}", "{0} 分 · 收集 {1}/{2} · 加冕 +{3}"]],
    ["View portrait", ["ดูรูป", "查看照片"]],
    ["Drop window in {0}s", ["ปล่อยได้ใน {0} วิ", "{0} 秒后可放下皇冠"]],
    ["Level end in {0}s", ["จบด่านใน {0} วิ", "本关剩余 {0} 秒"]],
    ["DROP NOW · {0}s", ["ปล่อยเลย · {0} วิ", "现在放下 · {0} 秒"]],
    ["Crown away!", ["ปล่อยแล้ว!", "皇冠落下啦！"]],
    ["{0} pts", ["{0} คะแนน", "{0} 分"]],
    ["Chain ×{0}", ["คอมโบ ×{0}", "连击 ×{0}"]],
    ["Recipe", ["สูตร", "食谱"]],
    ["lime", ["มะนาว", "青柠"]],
    ["chilli", ["พริก", "辣椒"]],
    ["−1 LIFE · Need {0}", ["−1 ♥ · ต้องใช้{0}", "−1 ♥ · 需要{0}"]],
    ["Still need {0}", ["ยังต้องใช้{0}", "还需要{0}"]],
    ["Snap! {0} photos", ["แชะ! {0} รูป", "咔嚓！已拍 {0} 张"]],
    ["On the beat! +50 bonus", ["ตรงจังหวะ! โบนัส +50", "踩准节拍！奖励 +50"]],
    ["Pinch or use the slider to zoom. Drag to centre your face.", ["ใช้สองนิ้วหรือแถบเลื่อนเพื่อซูม ลากใบหน้าให้อยู่กลางวง", "双指或滑动滑块缩放，拖动照片让脸居中。"]],
    ["Choose a photo to make your own meme. It stays on this device.", ["เลือกรูปมาทำมีม รูปจะอยู่ในเครื่องนี้เท่านั้น", "选一张照片制作表情头像。照片只保留在此设备上。"]],
    ["Opening photo…", ["กำลังเปิดรูป…", "正在打开照片……"]],
    ["Couldn’t open this photo. Try a JPEG or PNG.", ["เปิดรูปไม่ได้ ลองใช้ไฟล์ JPEG หรือ PNG", "无法打开照片，请试用 JPEG 或 PNG。"]],
    ["Your meme face", ["รูปมีมของคุณ", "你的表情头像"]],
    ["Couldn’t apply this photo. Please try another one.", ["ใช้รูปนี้ไม่ได้ ลองเลือกรูปอื่น", "无法使用这张照片，请换一张。"]],
    ["Happy 33rd, Bint!", ["สุขสันต์วันเกิด 33 ปี บิ๊นท์!", "Bint，33 岁生日快乐！"]],
    ["With love (and your crown), Maruay", ["ด้วยรัก (พร้อมมงกุฎของเธอ) จากมารวย", "爱你的 Maruay（附上你的皇冠）"]],
    ["Bint’s crowned portrait", ["รูปบิ๊นท์สวมมงกุฎ", "Bint 的皇冠照"]],
    ["Bint’s crownless portrait", ["รูปบิ๊นท์ไร้มงกุฎ", "没戴皇冠的 Bint"]],
    ["The photo could not be created. Tap Take a game photo to try again.", ["สร้างรูปไม่ได้ แตะถ่ายรูปเพื่อลองอีกครั้ง", "生成照片失败，请再次点击拍照。"]],
    ["PNG picture", ["รูป PNG", "PNG 图片"]],
    ["File saved as {0}", ["บันทึกเป็น {0} แล้ว", "已保存为 {0}"]],
    ["Check Downloads for {0}.", ["ดูไฟล์ {0} ในโฟลเดอร์ดาวน์โหลด", "请在下载文件夹中查看 {0}。"]],
    ["Drop again ↻", ["ปล่อยอีกครั้ง ↻", "再放一次 ↻"]],
    ["This picture could not be opened.", ["เปิดรูปนี้ไม่ได้", "无法打开这张照片。"]],
    ["Save any earlier pictures you want to keep before clearing these copies.", ["บันทึกรูปที่ต้องการเก็บไว้ก่อนลบสำเนา", "清除前请先保存想保留的照片。"]],
    ["New game photos appear here after capture.", ["รูปที่ถ่ายจะแสดงที่นี่", "拍摄的游戏照片会显示在这里。"]],
    ["This browser could not open the photo gallery.", ["เบราว์เซอร์เปิดอัลบั้มไม่ได้", "此浏览器无法打开相册。"]],
    ["Clear all earlier browser copies? Save the photos you want to keep first.", ["ลบรูปเก่าทั้งหมดจากเบราว์เซอร์นี้ไหม? บันทึกรูปที่ต้องการเก็บไว้ก่อน", "要清除此浏览器中的所有旧照片吗？请先保存想保留的照片。"]],
    ["Could not clear earlier photos.", ["ลบรูปเก่าไม่ได้", "无法清除旧照片。"]]
  ]);
  const button = document.getElementById('language');
  const picker = document.getElementById('languages');
  const choices = [...picker.querySelectorAll('button[lang]')];
  const labels = [], attributes = [], live = new Map();
  function translate(value) {
    if (Array.isArray(value)) {
      const [key,...values] = value;
      return translate(key).replace(/\{(\d+)\}/g, (_,i)=>translate(values[i]));
    }
    if (current==='en-GB' || typeof value!=='string') return value;
    return phrases.get(value)?.[current==='th'?0:1] ?? value;
  }
  function show(node,value) {
    live.set(node,value);
    node.textContent=translate(value);
  }
  function finishLabel(finish) {
    const match=/^L(\d+) · (.+)$/.exec(finish);
    return translate(match ? ['L{0} · {1}',match[1],match[2]] : finish);
  }
  // Bind individual text nodes so buttons, inline icons and the photo editor stay intact.
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  for(let node=walker.nextNode();node;node=walker.nextNode()){
    const raw=node.data, label=raw.trim();
    if(phrases.has(label) && !node.parentElement.closest('script,style,#language,#languages button'))
      labels.push({node,label,raw});
  }
  for(const node of document.querySelectorAll('[alt],[aria-label],[placeholder]')){
    for(const attr of ['alt','aria-label','placeholder']){
      const label=node.getAttribute(attr);
      if(phrases.has(label)) attributes.push({node,attr,label});
    }
  }
  function render(){
    document.documentElement.lang=current;
    document.title=translate('Maruay Stole My Crown!');
    button.querySelector('span').textContent=languages[current];
    choices.forEach(option=>option.setAttribute('aria-pressed',String(current===option.lang)));
    for(const {node,label,raw} of labels)if(node.isConnected)node.data=raw.replace(label,translate(label));
    for(const {node,label,attr} of attributes)node.setAttribute(attr,translate(label));
    for(const [node,value] of live)node.textContent=translate(value);
  }
  picker.addEventListener('close',()=>{
    if(['aim','chase','drop'].includes(mode))document.getElementById('stage').focus({preventScroll:true});
  });
  button.onclick=()=>{
    held=false;
    picker.showModal();
    choices.find(choice=>choice.lang===current).focus();
  };
  picker.querySelector('.dismiss').onclick=()=>picker.close();
  choices.forEach(option=>option.onclick=()=>{
    if(current!==option.lang){
      current=option.lang;
      try{localStorage.setItem(key,current)}catch{}
      render();
      window.dispatchEvent(new Event('maruaylanguage'));
    }
    picker.close();
  });
  render();
  return {translate,show,finishLabel,paused:()=>picker.open,locale:()=>current};
})();
const {translate:tr,show:showLabel}=maruayLanguage;
