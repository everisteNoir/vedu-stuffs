# vedu-stuffs

Trang tĩnh giúp AI của giáo viên soạn kế hoạch bài dạy Toán 6-12: đầu ra chính là Word, phụ là LaTeX. Cùng tinh thần với repo LaTeX-n-stuffs. Người dùng chính là chủ repo (giáo viên Toán), sau đó mới tới giáo viên Toán khác. Trả lời chủ repo bằng tiếng Việt.

## Ranh giới, không đổi nếu chủ repo chưa bảo
- Web KHÔNG làm AI: không gọi API, không sinh nội dung, không tài khoản, không backend. Chuyển đổi chạy trên máy người dùng, không gửi gì đi.
- "Phần thừa" là phần của khung kế hoạch bài dạy chung mà AI phải tự lược (phẩm chất, năng lực chung, sản phẩm hình thức, câu mẫu ở 4 bước, trò chơi và thiết bị cho có). Không phải câu hỏi gợi mở hay lỗi sai thường gặp. Gọn là mặc định, Đủ khung là công tắc.
- Hình thức: yêu cầu của giáo viên → mẫu của trường → khung vedu. Nội dung: yêu cầu của giáo viên → YCCĐ, quy định → SGK → gợi ý. Mâu thuẫn thì nêu ra.
- Điều gọi là quy định phải có văn bản và link nguồn. Chưa đối chiếu bản gốc thì `xm: 1` (hiện "Đang xác minh"). Không viết số hiệu, ngày, link từ trí nhớ: mở trang và kiểm tra nội dung, vì link hỏng của cổng nhà nước vẫn trả mã 200.
- Chữ hiện ra cho người dùng và cho AI dùng "kế hoạch bài dạy" (KHBD), không dùng "giáo án". Chủ repo quen miệng nói "giáo án" thì vẫn hiểu là KHBD. Chỉ giữ từ cũ ở chỗ nhận diện: mô tả skill, ô tìm kiếm, tiêu đề trong mẫu của trường.
- Mục tiêu viết "động từ + được + việc cụ thể" (tính được tích phân). Không dùng "nắm", "hiểu", "biết" làm động từ mục tiêu, kể cả trong ví dụ của trang. Yêu cầu cần đạt ở `js/yccd.js` vẫn trích nguyên văn.
- Trong bài, mẫu, ví dụ và prompt viết đủ "giáo viên", "học sinh", "sách giáo khoa" và thuật ngữ Toán, không viết tắt (KY-10). Dạng ngắn được dùng: kí hiệu toán, đơn vị, THCS, THPT trong tên trường, STEM.
- Giao diện song ngữ VI (mặc định)/EN; nội dung chuyên môn chỉ tiếng Việt, thuật ngữ Anh dùng tự nhiên.

## Cách làm việc
- Lên kế hoạch trước, chờ chủ repo đồng ý rồi mới viết mã. Không commit, push khi chưa được bảo. Không commit file zip.
- LaTeX: không bao giờ dùng `hidelinks`; mẫu tối giản; biên dịch bằng XeLaTeX và xem log có `Missing character` không.
- Không dùng gạch dài trong chữ hiện ra cho người dùng.

## File
- `index.html` (CSS + app) nạp theo thứ tự `js/core.js` (VEDU), `js/yccd.js` (YCCD), `js/data.js` (VDATA), `js/skill.js` (VSKILL). Bốn file js không đụng DOM, chạy được cả trong Node. Không build, mở thẳng từ đĩa phải chạy: đừng dùng `fetch` hay ES module.
- SINH TỰ ĐỘNG, không sửa tay: `llms.txt`, `ai/`, `van-ban.json`, `skills/vedu/`. Sửa `js/*` xong thì `node tools/build-ai.js`.
- `skills/vedu/scripts/convert.cjs` = `VEDU.src` (chữ của factory trong core.js) + phần dòng lệnh trong skill.js.
- `tools/van-ban-state.json`: mốc của `check-docs.js`, chỉ cập nhật bằng `--save` sau khi người đã xem báo cáo.

## Sau khi sửa
1. `node tools/build-ai.js` rồi `node tools/test.js` (dưới 1 giây).
2. Đụng tới `toDocx`, `fillTemplate`, `mathXml`: mở thử bằng Word thật, không chỉ xem XML. Đụng tới `toTex`: biên dịch.
3. Mở trang, xem console, cả VI và EN, sáng và tối, rộng 375px.

## Thêm hoặc sửa
- Quy tắc: thêm vào `RULES` là đủ, tìm kiếm, prompt rà soát và skill tự lấy. `loai`: `qd` quy định (bắt buộc có `vb`), `kt` bộ chuyển cần, `gy` gợi ý. `vb: ['id@rev']` ghi bản văn bản đã đọc khi viết quy tắc.
- Văn bản đổi: sửa `DOCS` và `rev` → quy tắc cũ tự hiện Cần rà soát → xem lại từng cái, nâng `@rev` → nâng `VER.vb`, thêm `LOG` (cả `doi` và `doien`), `hash` lấy từ `node tools/test.js --hash`. Chỉ đổi `kt` (ngày kiểm tra) thì không cần nâng phiên bản.
- `js/yccd.js` trích nguyên văn chương trình, kể cả lỗi gõ của bản gốc. Không tự sửa câu chữ.
- Chuỗi giao diện: `UI` trong data.js, luôn đủ `[vi, en]`. Thông báo của bộ chuyển: thêm bản dịch vào `MSG_EN`.

## Dễ vấp
- `</script>` trong chuỗi JS làm hỏng trang.
- MathML ẩn của KaTeX định vị tuyệt đối: khung cuộn chứa công thức cần `position: relative`, nếu không trang bị tràn ngang.
- `vbpl.vn` đổi địa chỉ; link cũ dạng `ItemID=` bị đẩy về trang chủ. Dạng mới là `/van-ban/chi-tiet/<tên>--<mã>`. Trang này và thuvienphapluat.vn chặn công cụ dò (403), phải mở bằng trình duyệt.
- Times New Roman bản cũ của Windows thiếu chữ Việt ở kiểu nghiêng; file `.tex` nạp font theo tên file để tránh.

## Để bản sau
Hình học và đồ thị trong file xuất; đề kiểm tra, ma trận, đặc tả; ghép YCCĐ với bài trong SGK.
