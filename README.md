# Nhạc Của Các Thế Giới

Nghe 350 hệ hành tinh có thật. Mỗi hành tinh quay đủ một vòng thì gảy một nốt.

**[Mở và bật loa](https://nguyenthienhieu71.github.io/nhac-cac-the-gioi/)** · Tiếng Việt và English

![Bảy hành tinh của TRAPPIST-1, quỹ đạo rung như dây đàn](docs/1.jpg)

## Nghe gì trước

- **TRAPPIST-1**: bảy hành tinh khớp nhịp với nhau theo chuỗi 8:5, 5:3, 3:2, 3:2, 4:3, 3:2.
- **HD 110067**: sáu hành tinh, khớp gần như hoàn hảo.
- **Kepler-223**: bốn hành tinh thành một hợp âm.
- **Hệ Mặt Trời**: Sao Hải Vương 165 năm mới gảy một nốt.

Đổi nhạc cụ, đổi nhịp, bấm vào một hành tinh để tắt tiếng nó, và tải 60 giây về máy dạng WAV.

## Từ quỹ đạo thành nốt nhạc

Chu kỳ quay là một tần số, chỉ quá trầm để nghe. TRAPPIST-1 b quay một vòng mất 1,51 ngày. Nâng tần số đó lên 27 quãng tám thì được 1.028 Hz, gần nốt C6. Cả hệ được nâng cùng số quãng tám, nên tỷ lệ giữa các nốt đúng bằng tỷ lệ giữa các chu kỳ. Hành tinh nào vẫn quá trầm thì được nâng thêm vài quãng tám nữa. Chọn **Đưa về thang âm** nếu muốn dễ nghe hơn là đúng.

| Tệp | Việc |
|---|---|
| `src/music.ts` | Nhịp, cao độ, tìm cộng hưởng, ghi tệp WAV |
| `src/string.ts`, `src/sound.ts` | Đàn tranh (Karplus–Strong), chuông, hơi thở, không dùng mẫu thu sẵn |
| `src/scene.ts` | Vẽ quỹ đạo và khuông nhạc |
| `src/music.test.ts` | Kiểm tra chuỗi cộng hưởng đã công bố, và dây đàn lệch không quá 3 cent |

## Chỗ nào chưa thật

- Các hành tinh cùng xuất phát từ một vạch. Ngoài đời chúng không thẳng hàng như vậy.
- Tỷ lệ như 3:2 ở đây nghĩa là chu kỳ gần với tỷ lệ đó. Có thật sự cộng hưởng hay không thì cần phân tích quỹ đạo kỹ hơn.
- Khoảng cách giữa các quỹ đạo được nén lại cho vừa màn hình.
- Nhạc cụ và tiếng nền của ngôi sao là do tôi chọn. Trong chân không không có âm thanh.

## Chạy trên máy

```bash
npm install
npm run dev      # mở http://localhost:5173
npm test
npm run build    # ra thư mục dist, chỉ gồm tệp tĩnh
```

Cần Node 22.18 trở lên. Mỗi lần đẩy lên `main`, GitHub Actions chạy test, build rồi đưa lên GitHub Pages.

Làm mới dữ liệu: `node tools/build-systems.mjs duong/dan/exoplanets.csv`, với tệp CSV lấy từ dự án [Khám phá ngoại hành tinh](https://github.com/nguyenthienhieu71/kham-pha-ngoai-hanh-tinh).

## Dữ liệu

- [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/), bảng Planetary Systems Composite Parameters, tải ngày 20/12/2026. Kho này do Caltech vận hành theo hợp đồng với NASA trong Exoplanet Exploration Program.
- Hệ Mặt Trời theo NASA Planetary Fact Sheet.
- Phông chữ Anybody và Be Vietnam Pro theo giấy phép SIL Open Font License.

Mã nguồn theo giấy phép [MIT](LICENSE).
