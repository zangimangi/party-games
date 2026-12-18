export type MinorityTopic = { a: string; b: string }

export const minorityTopics: MinorityTopic[] = [
  { a: '海', b: '山' },
  { a: '朝型', b: '夜型' },
  { a: '犬', b: '猫' },
  { a: 'ごはん', b: 'パン' },
  { a: '夏', b: '冬' },
  { a: '映画', b: 'ドラマ' },
  { a: '家飲み', b: '外飲み' },
  { a: 'ビール', b: 'ハイボール' },
  { a: '焼肉', b: '寿司' },
  { a: 'ラーメン', b: 'うどん' },
  { a: '甘いもの', b: '辛いもの' },
  { a: 'コーヒー', b: '紅茶' },
  { a: '計画派', b: 'その場派' },
  { a: 'インドア', b: 'アウトドア' },
  { a: '一人時間', b: 'みんなでワイワイ' },
  { a: '早起き', b: '夜更かし' },
  { a: '都会', b: '田舎' },
  { a: '温泉', b: 'サウナ' },
  { a: 'キャンプ', b: 'ホテル' },
  { a: 'カラオケ', b: 'ダーツ' },
  { a: 'ゲーム', b: 'スポーツ' },
  { a: '漫画', b: '小説' },
  { a: 'アニメ', b: '実写' },
  { a: '貯金派', b: '使う派' },
  { a: '現金派', b: 'キャッシュレス派' },
  { a: 'スマホ', b: 'パソコン' },
  { a: '電話', b: 'メッセージ' },
  { a: '即レス', b: 'マイペース' },
  { a: '几帳面', b: '大雑把' },
  { a: '聞き役', b: '話し役' },
  { a: '先に謝る', b: '様子を見る' },
  { a: '準備万端', b: 'なんとかなる' },
  { a: '定番を頼む', b: '新作を試す' },
  { a: '並んででも食べたい', b: '並ぶなら諦める' },
  { a: '写真を撮る', b: '目に焼き付ける' },
  { a: 'お土産を買う', b: '思い出だけ' },
]

/** Draw a topic that has not been used yet; resets the pool when exhausted. */
export function drawMinorityTopic(used: MinorityTopic[]): { topic: MinorityTopic; used: MinorityTopic[] } {
  const pool = minorityTopics.filter((topic) => !used.includes(topic))
  const candidates = pool.length > 0 ? pool : minorityTopics
  const topic = candidates[Math.floor(Math.random() * candidates.length)]
  return { topic, used: pool.length > 0 ? [...used, topic] : [topic] }
}
