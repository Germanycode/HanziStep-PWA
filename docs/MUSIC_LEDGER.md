# Ledger giấy phép nhạc nền (BUG-28)

**Cập nhật:** 2026-12-15
**Nguồn dữ liệu máy đọc được:** [`src/features/music/ledger.ts`](../src/features/music/ledger.ts). Danh sách track của trình phát, việc loại file khi build và test đều đọc từ file đó. Khi sửa bảng dưới đây, sửa cả `ledger.ts`.

## Cách đọc trạng thái

| Trạng thái | Nghĩa | Bản public có phát hành không? |
|---|---|---|
| `verified` | Chủ dự án đã kiểm tra điều khoản cho đúng cách dùng này và lưu bằng chứng (biên nhận tải về, chứng nhận giấy phép, ảnh chụp trang nguồn). | Có |
| `identified` | Đã tìm được nguồn, tác giả và giấy phép từ bằng chứng, nhưng chủ dự án chưa xác nhận quyền tái phân phối. | Không (trừ khi build với `HANZISTEP_MUSIC=identified`) |
| `unknown` | Không có gì chứng minh file đến từ đâu. | Không bao giờ |

## Chọn track khi build

Biến môi trường `HANZISTEP_MUSIC` quyết định track nào được đưa vào `dist/`:

| Giá trị | Track được giữ | Dùng khi |
|---|---|---|
| `verified` | chỉ `verified` | **Mặc định của `npm run build`**, mọi bản public và CI |
| `identified` | `verified` + `identified` | Bản thử nội bộ khi đang rà soát giấy phép |
| `all` | tất cả | **Mặc định của `npm run dev`**, và `Start HanziStep.bat` (bản cá nhân trên máy) |

Plugin `hanzistep-music-licensing` trong `vite.config.ts` xóa các file bị loại khỏi `dist/music/` và in ra số track được giữ. Một file trong `public/music/` mà không có dòng trong ledger sẽ làm build thất bại. Giá trị sai chính tả cũng làm build thất bại. Khi không còn track nào được phép, trình phát nhạc không hiển thị.

Test `scripts/music-ledger.test.ts` kiểm tra mỗi file trong `public/music/` có đúng một dòng ledger, mã SHA-256 khớp (phát hiện file bị thay lặng lẽ) và mọi track không phải `unknown` đều có tác giả, URL nguồn, tên và URL giấy phép.

## Ledger theo track

Cả 11 file được đưa vào repo English-Extension-for-you trong commit đầu tiên `de6a6ac` (2026-05-29, tác giả Germany) rồi chép sang HanziStep ở commit `6b18c5d`. Không commit nào ghi lại nguồn tải. Không file nào có thẻ ID3 hay metadata tác giả/giấy phép (kiểm tra bằng `ffprobe`). Mọi file là MP3 256 kbps.

Với 9 track "the_mountain", tên file trùng mẫu đặt tên khi tải từ Pixabay (`<user>-<slug>-<id>.mp3`). Mỗi track đã được đối chiếu với trang Pixabay có **cùng ID, cùng tiêu đề, cùng tác giả và cùng thời lượng đến từng giây** (tra cứu ngày 2026-12-15).

| ID | Tiêu đề | File | Thời lượng | SHA-256 (16 ký tự đầu) | Tác giả | Nguồn | Giấy phép | Trạng thái |
|---|---|---|---:|---|---|---|---|---|
| `default` | Background Music | `music.mp3` | 2:55 | `9b48fe444e8ee51c` | **Chưa rõ** | **Chưa rõ** | **Chưa rõ** | `unknown` |
| `reading` | Reading Music | `reading-music.mp3` | 2:28 | `992f5f33d3aacad8` | **Chưa rõ** | **Chưa rõ** | **Chưa rõ** | `unknown` |
| `cosmic-study` | Cosmic Study | `the_mountain-cosmic-study-143288.mp3` | 1:54 | `9fdae2984711c2a9` | The_Mountain | [Pixabay 143288](https://pixabay.com/music/ambient-cosmic-study-143288/) | Pixabay Content License | `identified` |
| `geography-study` | Geography Study | `the_mountain-geography-study-141463.mp3` | 2:07 | `47367235011d5b84` | The_Mountain | [Pixabay 141463](https://pixabay.com/music/corporate-geography-study-141463/) | Pixabay Content License | `identified` |
| `government-study` | Government Study | `the_mountain-government-study-142302.mp3` | 1:21 | `1654e97ff4078a65` | The_Mountain | [Pixabay 142302](https://pixabay.com/music/modern-classical-government-study-142302/) | Pixabay Content License | `identified` |
| `natural-study` | Natural Study | `the_mountain-natural-study-141476.mp3` | 1:08 | `8aed4a563cd526cc` | The_Mountain | [Pixabay 141476](https://pixabay.com/music/modern-classical-natural-study-141476/) | Pixabay Content License | `identified` |
| `space-study` | Space Study | `the_mountain-space-study-146969.mp3` | 2:33 | `e1485140931e5ba9` | The_Mountain | [Pixabay 146969](https://pixabay.com/music/ambient-space-study-146969/) | Pixabay Content License | `identified` |
| `study` | Study | `the_mountain-study-513400.mp3` | 1:37 | `62bf2fe852d5a661` | The_Mountain | [Pixabay 513400](https://pixabay.com/music/beats-study-513400/) | Pixabay Content License | `identified` |
| `study-rock` | Study Rock | `the_mountain-study-rock-136978.mp3` | 2:18 | `81b78366d9510d1e` | The_Mountain | [Pixabay 136978](https://pixabay.com/music/rock-study-rock-136978/) | Pixabay Content License | `identified` |
| `study-vibe` | Study Vibe | `the_mountain-study-vibe-136087.mp3` | 2:14 | `86a4b75cc2573721` | The_Mountain | [Pixabay 136087](https://pixabay.com/music/modern-classical-inspirational-romantic-piano-136087/) | Pixabay Content License | `identified` |
| `universe-study` | Universe Study | `the_mountain-universe-study-141461.mp3` | 1:36 | `9a0497e5f6ce3a70` | The_Mountain | [Pixabay 141461](https://pixabay.com/music/beats-universe-study-141461/) | Pixabay Content License | `identified` |

Tác giả The_Mountain là tài khoản Pixabay [`the_mountain-3616498`](https://pixabay.com/users/the_mountain-3616498/); hồ sơ ghi tên Dmitrii Kolesnikov.

## Vì sao 9 track Pixabay chưa được đánh dấu `verified`

Đó là quyết định của chủ dự án, không phải của tài liệu này. Những điểm cần xem trước khi đổi sang `verified`:

1. **Phân phối dạng file rời.** [Pixabay Content License](https://pixabay.com/service/license/) và [FAQ](https://pixabay.com/service/faq/) cho phép dùng nhạc trong một tác phẩm lớn hơn, nhưng cấm bán hoặc phân phối nội dung "trên cơ sở độc lập" (standalone). PWA phục vụ mỗi MP3 ở một URL công khai, tải được trực tiếp (`/music/<file>.mp3`). Cần cân nhắc điều này có được coi là phân phối file rời hay không.
2. **Content ID.** Trang của *Study Vibe* ghi "Content ID Registered". Các trang khác chưa được kiểm tra mục này. Content ID chủ yếu ảnh hưởng tới video đăng lên YouTube/mạng xã hội, nhưng nên ghi nhận.
3. **Ngày tải về không rõ.** Điều khoản Pixabay đã thay đổi qua các năm. Không có biên nhận tải về, nên chưa biết file được tải dưới phiên bản điều khoản nào.
4. **Ghi công.** Pixabay không bắt buộc ghi công, nhưng trang "Nguồn & Ghi công" trong Cài đặt đã ghi The_Mountain (Pixabay).

Để đổi một track sang `verified`: ghi lại bằng chứng (ví dụ ảnh chụp trang nguồn và điều khoản, hoặc lịch sử tải trong tài khoản Pixabay) vào cột Ghi chú bên dưới, rồi đổi `status` trong `ledger.ts`.

## Việc còn lại

- `music.mp3` và `reading-music.mp3`: tìm nguồn gốc (ví dụ tra lịch sử tải về hoặc nhận dạng âm thanh). Nếu không chứng minh được, thay bằng track có giấy phép rõ ràng hoặc xóa.
- Âm báo `public/audio/sfx/right.mp3` và `wrong.mp3` (đến từ `Right_answer.mp3`, `Wrong answer.mp3` của English Extension) cũng **chưa rõ nguồn**, không có metadata, và vẫn được precache trong mọi bản build. Chúng nằm ngoài phạm vi trình phát nhạc nhưng cần được xử lý trước bản public.

## Ghi chú xác minh

| Track | Ngày | Người xác minh | Bằng chứng |
|---|---|---|---|
| _(chưa có)_ | | | |
