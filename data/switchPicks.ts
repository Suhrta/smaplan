// トップとプラン一覧の「今のスマホ なら 乗り換え先」の図。
// 同じ回線のまま料金の安いブランドへ移る組み合わせだけを載せる。料金は plans.json から出す（ここに金額を書かない）。
// 先頭のプランが「詳しく見る」の行き先。広告リンクのあるプラン（ahamo・ワイモバイル）を先にしているが、
// 安いほう（LINEMO・povo）も必ず並べて、理由の文で違いを書く
export const SWITCH_PICKS: Array<{ from: string; planIds: string[]; reason: string }> = [
  { from: 'ドコモ', planIds: ['ahamo_30gb'], reason: '同じドコモの回線のまま、ネットで申し込むプランに変えると安くなる' },
  { from: 'au', planIds: ['uq_komikomi_value', 'povo_20gb'], reason: '同じauの回線のまま。店舗で相談したいならUQ mobile、安さ重視ならpovo' },
  { from: 'ソフトバンク', planIds: ['ymobile_simple3_m', 'linemo_best_v'], reason: '同じソフトバンクの回線のまま。店舗で相談したいならワイモバイル、安さ重視ならLINEMO' },
];
