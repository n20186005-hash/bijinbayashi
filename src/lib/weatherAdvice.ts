// 天気データから「訪問者が今日どう行動すべきか」を導出する純粋なロジック。
// サーバー側（ビルド時）とブラウザ側（再取得時）の両方から利用し、
// 表示内容の食い違いを防ぐため、HTML 生成もここに集約する。

export type Desc = { label: string; icon: string };

export function describe(code: number): Desc {
  const map: Record<number, [string, string]> = {
    0: ["晴れ", "☀️"],
    1: ["おおむね晴れ", "🌤️"],
    2: ["一部曇り", "⛅"],
    3: ["曇り", "☁️"],
    45: ["霧", "🌫️"],
    48: ["霧氷の可能性", "🌫️"],
    51: ["弱い霧雨", "🌦️"],
    53: ["霧雨", "🌦️"],
    55: ["強い霧雨", "🌦️"],
    56: ["弱い着氷性霧雨", "🌧️"],
    57: ["着氷性霧雨", "🌧️"],
    61: ["弱い雨", "🌧️"],
    63: ["雨", "🌧️"],
    65: ["強い雨", "🌧️"],
    66: ["弱い着氷性雨", "🌧️"],
    67: ["着氷性雨", "🌧️"],
    71: ["弱い雪", "🌨️"],
    73: ["雪", "🌨️"],
    75: ["強い雪", "❄️"],
    77: ["雪粒", "🌨️"],
    80: ["にわか雨", "🌦️"],
    81: ["にわか雨", "🌦️"],
    82: ["激しいにわか雨", "⛈️"],
    85: ["弱いみぞれ", "🌨️"],
    86: ["みぞれ", "🌨️"],
    95: ["雷雨", "⛈️"],
    96: ["雷雨と雹", "⛈️"],
    99: ["激しい雷雨と雹", "⛈️"],
  };
  const found = map[code];
  return found ? { label: found[0], icon: found[1] } : { label: "—", icon: "🌡️" };
}

export function weekday(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00+09:00`);
  return ["日", "月", "火", "水", "木", "金", "土"][d.getDay()] ?? "";
}

// km/h をビューフォート風力階級に近似
export function beaufort(kmh: number): number {
  const thresholds = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];
  let level = 0;
  for (let i = 0; i < thresholds.length; i++) {
    if (kmh >= thresholds[i]) level = i + 1;
  }
  return level;
}

const RAIN = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82];
const HEAVY = [63, 65, 66, 67, 82];
const THUNDER = [95, 96, 99];
const SNOW = [71, 73, 75, 77, 85, 86];
const FOG = [45, 48];
const DRIZZLE = [51, 53, 55];

export type DayEntry = {
  date: string;
  label: string;
  icon: string;
  codeLabel: string;
  code: number;
  tempMax: number;
  tempMin: number;
  precipProb: number;
  uv: number;
  windMaxKmh: number;
  pill: string | null;
};

export type WeatherPayload = {
  fetchedAt: string;
  current: {
    temp: number;
    apparent: number;
    humidity: number;
    wind: number;
    code: number;
    label: string;
    icon: string;
    precip: number;
    uv: number;
  };
  daily: DayEntry[];
};

function dayPill(d: { code: number; precipProb: number; tempMax: number; windMaxKmh: number }): string | null {
  if (RAIN.includes(d.code) || THUNDER.includes(d.code)) return "雨具を";
  if (SNOW.includes(d.code)) return "雪具を";
  if (d.precipProb >= 60) return "傘を";
  if (d.tempMax >= 32) return "暑さ対策";
  if (d.tempMax <= 10) return "寒さ対策";
  if (beaufort(d.windMaxKmh) >= 7) return "強風に注意";
  return null;
}

export function parseWeather(json: any): WeatherPayload {
  const cur = json.current;
  const curDesc = describe(cur.weather_code);
  const daily: DayEntry[] = json.daily.time.map((date: string, i: number) => {
    const desc = describe(json.daily.weather_code[i]);
    const label = i === 0 ? "今日" : i === 1 ? "明日" : `${weekday(date)}曜`;
    const d: any = {
      date,
      label,
      icon: desc.icon,
      codeLabel: desc.label,
      code: json.daily.weather_code[i],
      tempMax: Math.round(json.daily.temperature_2m_max[i]),
      tempMin: Math.round(json.daily.temperature_2m_min[i]),
      precipProb: json.daily.precipitation_probability_max?.[i] ?? 0,
      uv: json.daily.uv_index_max?.[i] ?? 0,
      windMaxKmh: Math.round(json.daily.wind_speed_10m_max?.[i] ?? 0),
    };
    d.pill = dayPill(d);
    return d as DayEntry;
  });
  return {
    fetchedAt: new Date().toISOString(),
    current: {
      temp: Math.round(cur.temperature_2m),
      apparent: Math.round(cur.apparent_temperature),
      humidity: cur.relative_humidity_2m,
      wind: Math.round(cur.wind_speed_10m),
      code: cur.weather_code,
      label: curDesc.label,
      icon: curDesc.icon,
      precip: cur.precipitation ?? 0,
      uv: daily[0]?.uv ?? 0,
    },
    daily,
  };
}

export type Advice = {
  outfit: string[];
  activity: string[];
  items: string[];
  risks: string[];
  headline: string;
};

function headline(today: DayEntry): string {
  if (THUNDER.includes(today.code) || RAIN.includes(today.code))
    return "今日は雨具が必要です";
  if (SNOW.includes(today.code)) return "今日は雪具が必要です";
  if (today.precipProb >= 60) return "降水確率が高め。念のため雨具を";
  return "今日の雨具はおおむね不要です";
}

// 天候の組み合わせから、訪問者が取るべき行動を導出する。
// 各条件は独立して評価し、該当しない項目は出力しない（動的レンダリング）。
export function computeAdvice(current: WeatherPayload["current"], today: DayEntry): Advice {
  const outfit: string[] = [];
  const activity: string[] = [];
  const items: string[] = [];
  const risks: string[] = [];

  const code = today.code;
  const tmax = today.tempMax;
  const tmin = today.tempMin;
  const pop = today.precipProb;
  const uv = today.uv;
  const windMax = today.windMaxKmh;
  const bf = beaufort(windMax);

  const isThunder = THUNDER.includes(code);
  const isHeavy = HEAVY.includes(code);
  const isRain = RAIN.includes(code);
  const isSnow = SNOW.includes(code);
  const isFog = FOG.includes(code);
  const isClear = [0, 1].includes(code);
  const isCloudy = [2, 3].includes(code);
  const isDrizzle = DRIZZLE.includes(code);

  // リスク（赤・上部に表示）。気象庁等の公式注意報は取得元に含まれないため、
  // 予報から読み取れる安全上の注意のみを提示する。
  if (isThunder) risks.push("雷が鳴るおそれがあります。山や高い木の下、水辺は避けてください。");
  if (isHeavy || (pop >= 80 && (isRain || isSnow))) risks.push("強い雨のため、谷や低い場所の増水に注意してください。");
  if (bf >= 7) risks.push("強風のため、看板や枯れ枝、高い場所を避けてください。");
  if ([75, 86].includes(code)) risks.push("積雪・凍結で転倒に注意。車は冬用タイヤで。");
  if (isFog) risks.push("視界が悪い日です。遠景や山は見えにくくなります。");

  // 風（リスク未満）
  if (bf >= 5 && bf < 7) {
    activity.push("風がやや強いので、高い場所や露天は揺れることがあり、森でも枝落ちに注意してください。");
    items.push("帽子は紐付きのものが安心です。");
  }

  // 高温・紫外線
  if (tmax >= 32) {
    outfit.push("通気性の良い軽い服で。");
    activity.push("気温が高いので正午の外出は避け、日陰を活用してください。");
    items.push("日除け、十分な飲み物、熱中症対策を。");
  }
  if (uv >= 5) {
    outfit.push("日除けできる帽子があると安心。");
    items.push("日焼け止め、サングラス、帽子。");
  }
  if (current.humidity >= 85 && tmax >= 28) {
    activity.push("湿度が高く蒸し暑いので、こまめに水分補給を。");
    items.push("汗拭きタオル、十分な飲み物。");
  }

  // 低温
  if (tmax <= 10) {
    outfit.push("厚手の防寒着を。");
    items.push("厚手のコートやマフラー。");
    activity.push("寒さ対策をしっかりと。");
  }
  if (tmax - tmin > 8) {
    outfit.push("朝晩用に上着を一枚あると便利。");
    activity.push("朝と昼で温度差が大きいので、着脱しやすい服装で。");
  }

  // 降水・雪
  if (isThunder) {
    outfit.push("レインウェアなどの雨具を。");
    activity.push("雷を避けて登山や高い木の下はやめましょう。水上や屋外イベントは中止になりやすいです。");
    items.push("コンパクトな雨具。");
  } else if (isHeavy) {
    outfit.push("防水のアウターを。");
    activity.push("屋外は滑りやすく増水に注意。遊歩道の傾斜や沢沿いは避け、室内優先で。");
    items.push("レインウェア（長い傘は風で折れやすいので避けて）。");
  } else if (isRain || isDrizzle) {
    outfit.push("軽い雨具で。");
    activity.push("路面が滑りやすいので足元に注意。写真は濡れにくい場所から。");
    items.push("折りたたみ傘。");
  } else if (isSnow) {
    outfit.push("防寒・防水の冬装備を。");
    activity.push("積雪・凍結で足元に注意。日没が早いので明るいうちに。");
    items.push("長靴やスノーブーツ、滑り止め。");
  } else if (pop >= 60) {
    items.push("降水確率が高いので、雨具があると安心です。");
    activity.push("降りやすい天気。屋外は短めにしても。");
  }

  // 霧
  if (isFog) {
    activity.push("展望より近場の散策に。足元に集中して歩きましょう。");
  }

  // 晴れ・曇り
  if (isClear) {
    outfit.push("日中は軽装で過ごしやすい。");
    activity.push("晴れ：森の散策や朝の光の写真に向きます。");
    items.push("日除けがあると尚良い。");
  } else if (isCloudy) {
    activity.push("柔らかい光で写真撮影に向く。直射を避けたい日は過ごしやすい。");
  }

  const uniq = (a: string[]) => Array.from(new Set(a));
  return {
    outfit: uniq(outfit),
    activity: uniq(activity),
    items: uniq(items),
    risks: uniq(risks),
    headline: headline(today),
  };
}

function adviceHtml(a: Advice): string {
  const riskBlock = a.risks.length
    ? `
      <div class="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5">
        <p class="text-sm font-bold text-rose-700">注意・リスク</p>
        <ul class="mt-3 space-y-2 text-sm leading-7 text-rose-800">
          ${a.risks.map((r) => `<li><span class="mr-1">⚠</span>${r}</li>`).join("")}
        </ul>
      </div>`
    : "";

  const block = (title: string, items: string[]) =>
    items.length
      ? `
      <div class="mt-6">
        <p class="text-xs font-bold tracking-[.14em] text-forest-700">${title}</p>
        <ul class="mt-3 space-y-2 text-sm leading-7 text-slate-700">
          ${items.map((t) => `<li class="flex gap-2"><span class="text-forest-600">・</span><span>${t}</span></li>`).join("")}
        </ul>
      </div>`
      : "";

  return `
    ${riskBlock}
    ${block("服装", a.outfit)}
    ${block("過ごし方", a.activity)}
    ${block("持ち物", a.items)}
  `;
}

function forecastHtml(daily: DayEntry[]): string {
  return daily
    .map(
      (d) => `
      <article class="card flex flex-col p-5 text-center">
        <p class="text-xs font-bold tracking-[.12em] text-forest-700">${d.label}</p>
        <span class="mt-3 text-4xl leading-none">${d.icon}</span>
        <p class="mt-3 font-serif text-xl">${d.tempMax}° / ${d.tempMin}°</p>
        <p class="mt-2 text-xs text-slate-500">${d.codeLabel}</p>
        <p class="mt-3 text-xs text-slate-500">降水 ${d.precipProb}%</p>
        ${d.pill ? `<p class="mt-2 text-xs font-medium text-forest-700">${d.pill}</p>` : ""}
      </article>`
    )
    .join("");
}

// サーバー側とブラウザ側で同一の出力を得るため、全体の HTML 生成をここに集約する。
export function renderPayload(p: WeatherPayload): string {
  const advice = computeAdvice(p.current, p.daily[0]);
  return `
  <div class="grid gap-5 lg:grid-cols-[1.1fr_2fr]">
    <article class="card overflow-hidden p-7 sm:p-9">
      <div class="flex items-center gap-4">
        <span class="text-6xl leading-none">${p.current.icon}</span>
        <div>
          <p class="text-xs font-bold tracking-[.14em] text-forest-700">現在</p>
          <p class="mt-1 font-serif text-5xl">${p.current.temp}<span class="text-2xl">℃</span></p>
        </div>
      </div>
      <p class="mt-5 inline-block rounded-full bg-forest-100 px-4 py-1.5 text-sm font-medium text-forest-800">${advice.headline}</p>
      <p class="mt-4 text-lg font-medium text-slate-800">${p.current.label}</p>
      <dl class="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-black/10 bg-black/5 text-sm">
        <div class="bg-white p-4"><dt class="text-slate-500">体感</dt><dd class="mt-1 font-medium">${p.current.apparent}℃</dd></div>
        <div class="bg-white p-4"><dt class="text-slate-500">湿度</dt><dd class="mt-1 font-medium">${p.current.humidity}%</dd></div>
        <div class="bg-white p-4"><dt class="text-slate-500">風</dt><dd class="mt-1 font-medium">${p.current.wind} km/h</dd></div>
        <div class="bg-white p-4"><dt class="text-slate-500">紫外線</dt><dd class="mt-1 font-medium">${p.current.uv}</dd></div>
      </dl>
    </article>
    <div>
      <div class="card p-7">${adviceHtml(advice)}</div>
      <div class="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">${forecastHtml(p.daily)}</div>
    </div>
  </div>`;
}
