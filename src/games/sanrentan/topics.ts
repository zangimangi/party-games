export type SanrentanTopic = { question: string; choices: string[] }

// Original topics written for this app (question + 7 choices each).
// Not copied from any commercial card game.
export const sanrentanTopics: SanrentanTopic[] = [
  { question: '休日の朝、最初にしたいのは？', choices: ['二度寝する', '朝ごはんを作る', '散歩に出る', 'スマホを見る', '洗濯を回す', 'コーヒーを淹れる', 'その日の予定を立てる'] },
  { question: '旅行先で一番楽しみなのは？', choices: ['ご当地グルメ', '温泉でのんびり', '観光スポット巡り', '現地のお酒', 'お土産選び', '写真を撮る', 'ホテルでくつろぐ'] },
  { question: '宝くじで1億円当たったら最初に買うのは？', choices: ['家', '車', '世界旅行のチケット', '腕時計', 'ゲーム機一式', '株', '内緒で貯金'] },
  { question: '無人島に1つだけ持っていくなら？', choices: ['ナイフ', 'ライター', 'ロープ', 'テント', '釣り道具', '水のろ過器', '衛星電話'] },
  { question: 'コンビニでつい買ってしまうのは？', choices: ['ホットコーヒー', '唐揚げ', '新作スイーツ', 'おにぎり', 'アイス', 'エナジードリンク', '週刊誌'] },
  { question: 'カラオケで盛り上がるのは？', choices: ['みんな知ってる定番曲', '最新ヒット曲', 'アニソン', '演歌', '洋楽', 'デュエット曲', 'モノマネ曲'] },
  { question: '映画館で欠かせないのは？', choices: ['ポップコーン（塩）', 'ポップコーン（キャラメル）', 'チュロス', 'ホットドッグ', 'コーラ', '前の方の席', '一番後ろの席'] },
  { question: '飼ってみたいペットは？', choices: ['犬', '猫', 'ハムスター', '金魚', 'インコ', 'カメ', 'フェレット'] },
  { question: '一番好きな季節の過ごし方は？', choices: ['桜の下で花見', '海で泳ぐ', '紅葉狩り', '雪景色の温泉', '夏祭りの屋台', 'こたつでみかん', '新緑のハイキング'] },
  { question: '飲み会で一番頼みたいのは？', choices: ['とりあえず生ビール', 'レモンサワー', 'ハイボール', '日本酒', '焼酎', 'カクテル', 'ウーロン茶'] },
  { question: '誕生日プレゼントでもらって嬉しいのは？', choices: ['現金', '商品券', '花束', '手作りのもの', '体験ギフト', '本', '美味しいお菓子'] },
  { question: '引っ越すなら重視するのは？', choices: ['駅からの近さ', '家賃の安さ', '部屋の広さ', '日当たり', '治安の良さ', 'コンビニの近さ', '静かな環境'] },
  { question: '学生時代に戻ったらやりたいのは？', choices: ['部活に打ち込む', 'もっと勉強する', '文化祭を楽しむ', 'アルバイト', '友達と毎日遊ぶ', '恋愛', '修学旅行を満喫'] },
  { question: '雨の日の休みはどう過ごす？', choices: ['家で映画を観る', '読書', '昼寝', 'ゲーム', '料理に挑戦', 'あえて外出する', '部屋の片付け'] },
  { question: '一番乗りたい乗り物は？', choices: ['新幹線', '飛行機', 'フェリー', 'スポーツカー', 'バイク', '気球', 'ロープウェイ'] },
  { question: '部屋に置きたいのは？', choices: ['大きなソファ', '観葉植物', 'プロジェクター', 'マッサージチェア', '本棚', '水槽', 'ハンモック'] },
  { question: '将来やってみたいのは？', choices: ['田舎暮らし', '海外移住', '自分の店を持つ', 'キャンプ生活', '農業', '船で世界一周', '資格をたくさん取る'] },
  { question: 'お祭りで一番買いたい屋台グルメは？', choices: ['焼きそば', 'たこ焼き', 'かき氷', 'りんご飴', '焼きとうもろこし', 'チョコバナナ', 'ベビーカステラ'] },
  { question: '仕事終わりに一番したいのは？', choices: ['銭湯・サウナ', '一杯飲む', 'ジムで運動', 'まっすぐ帰宅', '映画を観る', '友達とごはん', 'ゲーム配信を観る'] },
  { question: 'スマホで一番使うアプリは？', choices: ['動画アプリ', 'SNS', '音楽アプリ', 'ニュース', '地図', 'ゲーム', '写真加工'] },
  { question: '冬に食べたい鍋は？', choices: ['寄せ鍋', 'すき焼き', 'しゃぶしゃぶ', 'キムチ鍋', 'もつ鍋', '豆乳鍋', 'カレー鍋'] },
  { question: '初デートで行くなら？', choices: ['水族館', '映画館', '遊園地', 'おしゃれなカフェ', '動物園', 'ドライブ', '美術館'] },
  { question: 'タイムマシンがあったら行きたいのは？', choices: ['恐竜時代', '戦国時代', '江戸時代', '自分の子供時代', '100年後の未来', '古代エジプト', '月面着陸の瞬間'] },
  { question: '朝食の主役にしたいのは？', choices: ['焼き魚', '目玉焼き', '納豆', 'トースト', 'フルーツ', 'ヨーグルト', '味噌汁'] },
]

/**
 * Draw a topic that has not been used yet; resets the pool when exhausted.
 * `extraTopics` (user-created topics, held by reference in component state so
 * `used` identity checks keep working) join the built-in pool.
 * `hiddenQuestions` holds built-in questions the user excluded on the manage
 * page; those built-ins are left out of the pool. If excluding them (with no
 * custom topics) would empty the pool entirely, the exclusions are ignored
 * and the draw falls back to all built-ins.
 */
export function drawSanrentanTopic(used: SanrentanTopic[], extraTopics: SanrentanTopic[] = [], hiddenQuestions: string[] = []): { topic: SanrentanTopic; used: SanrentanTopic[] } {
  const visibleBuiltins = sanrentanTopics.filter((topic) => !hiddenQuestions.includes(topic.question))
  let all = [...visibleBuiltins, ...extraTopics]
  if (all.length === 0) all = [...sanrentanTopics]
  const pool = all.filter((topic) => !used.includes(topic))
  const candidates = pool.length > 0 ? pool : all
  const topic = candidates[Math.floor(Math.random() * candidates.length)]
  return { topic, used: pool.length > 0 ? [...used, topic] : [topic] }
}
