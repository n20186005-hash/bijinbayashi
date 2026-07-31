export const site = {
  name: "美人林",
  alternateName: "Bijin Bayashi Forest",
  tagline: "雪が育てた、まっすぐなブナの森。",
  description:
    "新潟県十日町市・松之山に広がる美人林の見どころ、季節、アクセス、駐車場、周辺グルメをまとめた非公式ガイドです。",
  address: "〒942-1411 新潟県十日町市松之山松口1712-2付近",
  shortAddress: "新潟県十日町市松之山松口1712-2付近",
  latitude: 37.1009753,
  longitude: 138.6197202,
  ga4: "G-HXM22WWPKP",
  rating: {
    value: 4.2,
    count: 187,
    source: "じゃらん参考評価（2026年7月確認）",
  },
  nav: [
    { href: "/guide/", label: "美人林を知る" },
    { href: "/access/", label: "交通・駐車場" },
    { href: "/gourmet/", label: "周辺グルメ" },
    { href: "/nearby/", label: "周辺スポット" },
    { href: "/plan/", label: "旅のリスト" },
    { href: "/card/", label: "記念カード" },
    { href: "/faq/", label: "よくある質問" },
  ],
} as const;

export type PlanItem = {
  id: string;
  title: string;
  category: string;
  note: string;
  href: string;
};

export const planItems: PlanItem[] = [
  {
    id: "bijinbayashi",
    title: "美人林",
    category: "森・自然",
    note: "ブナ林をゆっくり散策。目安20〜40分。",
    href: "/guide/",
  },
  {
    id: "kyororo",
    title: "森の学校「キョロロ」",
    category: "博物館",
    note: "里山の生きものを学べる自然科学館。美人林に隣接。",
    href: "/nearby/#kyororo",
  },
  {
    id: "matsunoyama-onsen",
    title: "松之山温泉",
    category: "温泉",
    note: "散策後の立ち寄り湯や宿泊に。",
    href: "/nearby/#onsen",
  },
  {
    id: "hoshitoge",
    title: "星峠の棚田",
    category: "絶景",
    note: "棚田の水鏡や雲海で知られる撮影地。",
    href: "/nearby/#hoshitoge",
  },
  {
    id: "nobutai",
    title: "まつだい「農舞台」",
    category: "アート",
    note: "里山と現代美術を楽しむ拠点。",
    href: "/nearby/#nobutai",
  },
  {
    id: "kiyotsukyo",
    title: "清津峡／Tunnel of Light",
    category: "渓谷・アート",
    note: "渓谷美とアート空間。繁忙日は事前予約を確認。",
    href: "/nearby/#kiyotsukyo",
  },
  {
    id: "satoyama-shokudo",
    title: "越後まつだい里山食堂",
    category: "食事",
    note: "地元野菜や棚田米を味わう里山ランチ。",
    href: "/gourmet/#satoyama-shokudo",
  },
  {
    id: "suzuki",
    title: "寿々木",
    category: "食事",
    note: "鮮魚、刺身、地酒、津南ポークなど。",
    href: "/gourmet/#suzuki",
  },
  {
    id: "yanagiya",
    title: "柳屋",
    category: "食事",
    note: "温泉水を使った手打ち麺と湯治豚料理。",
    href: "/gourmet/#yanagiya",
  },
];

export const faqItems = [
  {
    question: "美人林の入場料はいくらですか？",
    answer:
      "美人林は入場無料です。森は自由に散策できますが、保全のため遊歩道から外れず、植物や落ち葉を持ち帰らないでください。",
  },
  {
    question: "営業時間や定休日はありますか？",
    answer:
      "屋外の森のため、基本的に通年・終日立ち入りできます。ただし照明はなく、積雪期は足元と道路状況が大きく変わるため、明るい時間帯の訪問をおすすめします。",
  },
  {
    question: "見学にはどのくらい時間がかかりますか？",
    answer:
      "森を一周するだけなら約20分が目安です。写真撮影や隣接する森の学校「キョロロ」も含める場合は、60〜120分ほど確保するとゆっくり楽しめます。",
  },
  {
    question: "駐車場はありますか？",
    answer:
      "通常期は美人林近くに無料駐車場があり、普通車約30台が目安です。冬季は除雪されないため、隣接する森の学校「キョロロ」の駐車場を利用してください。",
  },
  {
    question: "冬でも行けますか？",
    answer:
      "訪問できますが、冬用タイヤと防水性の高い靴が必須です。積雪期は堺松側の入口に通行制限がかかることがあるため、国道353号の坂下側から向かい、現地の道路情報を確認してください。",
  },
  {
    question: "おすすめの季節はいつですか？",
    answer:
      "新緑は例年5月上旬ごろ、紅葉は11月上旬〜中旬ごろ、雪景色は12月〜4月ごろが目安です。雨上がりは幹の色と緑が深まり、静かな写真を撮りやすくなります。",
  },
  {
    question: "服装と靴はどう選べばよいですか？",
    answer:
      "雨後はぬかるみやすいため、滑りにくいスニーカーやトレッキングシューズがおすすめです。夏は虫よけ、秋冬は防寒具、冬は長靴やスノーブーツを準備してください。",
  },
  {
    question: "写真撮影で気をつけることはありますか？",
    answer:
      "木の根や若木を傷めないよう遊歩道内から撮影し、三脚を使う場合も通行をふさがないでください。早朝は静かですが、野生動物や積雪、凍結にも注意が必要です。",
  },
] as const;
