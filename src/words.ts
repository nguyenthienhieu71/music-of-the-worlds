export type Lang = 'vi' | 'en';
type Pair = [string, string];
const W = {
  title: ['Nhạc Của Các Thế Giới', 'Music of the Worlds'], lang: ['Switch to English', 'Chuyển sang tiếng Việt'], stage: ['Các hành tinh quay quanh ngôi sao. Mỗi lần qua vạch là một nốt nhạc.', 'Planets circling their star. Every time one crosses the line, a note sounds.'],
  lede: ['Mỗi hành tinh quay đủ một vòng thì gảy một nốt. Nhịp và cao độ lấy từ chu kỳ quay thật trong dữ liệu của NASA. Bật loa lên nhé.', 'Each planet plucks a note when it finishes a lap. The rhythm and the pitch come from real orbital periods in NASA’s data. Turn your sound on.'],
  start: ['Nghe TRAPPIST-1', 'Play TRAPPIST-1'], other: ['Chọn hệ khác', 'Choose another'], pick: ['Chọn hệ sao', 'Choose a system'], close: ['Đóng', 'Close'], search: ['Tìm theo tên, ví dụ Kepler', 'Search by name, e.g. Kepler'], none: ['Không có hệ nào tên như vậy.', 'No system by that name.'], lucky: ['Hệ ngẫu nhiên', 'Random system'],
  row: ['{n} hành tinh, {d}', '{n} planets, {d}'], ly: ['cách {n} năm ánh sáng', '{n} light years away'], far: ['chưa rõ khoảng cách', 'distance unknown'], here: ['nhà mình', 'home'],
  play: ['Chơi', 'Play'], pause: ['Dừng', 'Pause'], tempo: ['Nhịp', 'Tempo'], tool: ['Nhạc cụ', 'Instrument'], zither: ['Đàn tranh', 'Zither'], bell: ['Chuông', 'Bells'], breath: ['Hơi thở', 'Breath'],
  tuning: ['Cao độ', 'Tuning'], true: ['Đúng tỷ lệ thật', 'True ratios'], scale: ['Đưa về thang âm', 'On a scale'], hum: ['Tiếng nền của sao', 'Star hum'], save: ['Tải 60 giây (WAV)', 'Save 60 seconds (WAV)'], saving: ['Đang thu…', 'Rendering…'],
  voice: ['Hành tinh {n}, chu kỳ {p}, nốt {k}. Bấm để tắt hoặc bật tiếng.', 'Planet {n}, period {p}, note {k}. Press to mute or unmute.'], score: ['Các nốt sắp tới', 'Notes coming up'],
  hours: ['{n} giờ', '{n} hours'], days: ['{n} ngày', '{n} days'], years: ['{n} năm', '{n} years'], lifted: ['nâng {n} quãng tám', 'up {n} octaves'],
  same: ['1 giây nhạc bằng {n}', '1 second of music is {n}'],
  auto: ['Hành tinh trong cùng quay một vòng mất {a}, ngoài cùng mất {b}.', 'The innermost planet takes {a} for a lap, the outermost {b}.'],
  chain: ['{n} cặp hàng xóm giữ nhịp gần đúng với nhau.', '{n} neighbouring pairs keep close to a simple beat.'], chain1: ['Có một cặp hàng xóm giữ nhịp gần đúng với nhau.', 'One neighbouring pair keeps close to a simple beat.'], loose: ['Không cặp hàng xóm nào khớp nhịp, nên giai điệu gần như không bao giờ lặp lại.', 'No neighbours share a beat, so the tune almost never repeats.'],
  's.Sun': ['Hệ của mình. Sao Mộc và Sao Thổ gần khớp nhịp 5:2. Sao Hải Vương 165 năm mới gảy một nốt, bạn phải kiên nhẫn.', 'Ours. Jupiter and Saturn come close to a 5:2 beat. Neptune plays one note every 165 years, so be patient.'],
  's.TRAPPIST-1': ['Bảy hành tinh cỡ Trái Đất, hành tinh nào cũng khớp nhịp với hàng xóm. Vì vậy bạn nghe thấy một điệu nhạc chứ không phải tiếng ồn.', 'Seven planets about the size of Earth, each in step with its neighbours. That is why it sounds like a tune and not like noise.'],
  's.HD 110067': ['Sáu hành tinh khớp nhịp gần như hoàn hảo, công bố năm 2023. Có lẽ chúng vẫn giữ nhịp này từ lúc mới sinh ra.', 'Six planets in almost perfect step, announced in 2023. They have probably kept this beat since they were born.'],
  's.TOI-178': ['Hành tinh trong cùng đi lệch, năm hành tinh còn lại giữ chung một chuỗi nhịp.', 'The innermost planet goes its own way; the other five share one chain of beats.'],
  's.Kepler-223': ['Bốn hành tinh theo tỷ lệ 8:6:4:3. Bốn nốt này tạo thành một hợp âm rất dễ nghe.', 'Four planets at 8:6:4:3. Together the four notes make an easy, open chord.'],
  's.K2-138': ['Năm hành tinh trong cùng nối nhau theo nhịp gần 3:2, do những người yêu thiên văn trên mạng cùng tìm ra. Mỗi bước là một quãng năm.', 'The inner five follow each other close to 3:2, found with the help of volunteers online. Every step is a perfect fifth.'],
  's.Kepler-90': ['Tám hành tinh, bằng với hệ Mặt Trời. Hành tinh i được một mạng nơ-ron tìm ra trong dữ liệu cũ.', 'Eight planets, as many as the Sun has. Planet i was found in old data by a neural network.'],
  's.TOI-1136': ['Một hệ còn trẻ, khoảng 700 triệu tuổi, mà sáu hành tinh đã khớp nhịp với nhau.', 'A young system, about 700 million years old, whose six planets already keep time.'],
  fail: ['Trình duyệt này không phát được âm thanh.', 'This browser cannot play sound.'],
} satisfies Record<string, Pair>;
export type Key = keyof typeof W;
export const has = (k: string): k is Key => k in W;
let lang: Lang = 'en';
try { const l = localStorage.getItem('lang'); if (l === 'vi') lang = l; } catch { /* storage can be blocked */ }
export const current = () => lang;
/** the big title, in its two colours */
export const heading = () => (lang === 'vi' ? ['Nhạc Của', 'Các Thế Giới'] : ['Music of', 'the Worlds']);
export function setLang(l: Lang) { lang = l; try { localStorage.setItem('lang', l); } catch { /* fine */ } }
export const t = (k: Key, v: Record<string, string | number> = {}) => (W[k] as Pair)[lang === 'vi' ? 0 : 1].replace(/\{(\w+)\}/g, (_, n: string) => String(v[n] ?? ''));
export const num = (v: number, d = 0) => v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB', { maximumFractionDigits: d });
const HOME: Record<string, string> = { Mercury: 'Sao Thủy', Venus: 'Sao Kim', Earth: 'Trái Đất', Mars: 'Sao Hỏa', Jupiter: 'Sao Mộc', Saturn: 'Sao Thổ', Uranus: 'Thiên Vương', Neptune: 'Hải Vương' };
export const world = (n: string) => (lang === 'vi' && HOME[n]) || n;
export const star = (n: string) => (n === 'Sun' ? (lang === 'vi' ? 'Hệ Mặt Trời' : 'The Solar System') : n);
export const span = (days: number) => (days < 2 ? t('hours', { n: num(days * 24, days < 0.5 ? 1 : 0) }) : days < 800 ? t('days', { n: num(days, days < 100 ? 1 : 0) }) : t('years', { n: num(days / 365.25, 1) }));
