# vedu-stuffs

Giúp AI bạn đang dùng (ChatGPT, Gemini, Claude...) soạn kế hoạch bài dạy Toán lớp 6-12 đúng khung, gọn, và ra **file Word sửa được**. LaTeX là đầu ra phụ.

Trang này không có AI bên trong: không gọi API, không tài khoản, không máy chủ. Nó đưa cho AI của bạn quy tắc, mẫu, yêu cầu cần đạt và prompt; phần đổi Markdown sang Word, LaTeX chạy ngay trên máy bạn.

*In English: [see below](#english).*

## Bắt đầu nhanh

Mở `index.html` bằng trình duyệt là chạy, không cần cài gì. Cần mạng để tải font chữ, biểu tượng và phần hiển thị công thức; không có mạng thì vẫn xuất Word được.

1. **AI prompt**: chọn lớp, bài, số tiết, yêu cầu cần đạt rồi bấm Copy prompt.
2. Dán vào AI của bạn, đính kèm ảnh hoặc PDF các trang sách giáo khoa của bài.
3. **Xuất file**: dán Markdown AI trả về, xem cảnh báo, tải `.docx`. Công thức là Equation của Word, bấm vào sửa được.
4. **Rà soát** trước khi nộp.

Có mẫu kế hoạch bài dạy của trường thì tải file `.docx` đó lên ở bước 1 hoặc 3: đề mục, bảng, font, lề của trường được giữ nguyên và được ưu tiên trước khung của trang.

### Ba cách lấy file

| Cách | AI trả về | Hợp khi |
|---|---|---|
| Markdown (mặc định) | Văn bản theo khung, dán vào trang Xuất file | Dùng được với mọi AI, công thức chắc chắn sửa được |
| Word trực tiếp | File `.docx` do AI tự tạo | AI tạo được file; chất lượng công thức tùy AI |
| Skill `/vedu` | File `.docx` dựng bằng bộ chuyển của trang này | AI cho cài skill và chạy được mã |

### Gọn và Đủ khung

**Gọn** (mặc định) bỏ những phần giáo viên Toán thường phải ngồi xóa: phẩm chất và năng lực chung chép sẵn, sản phẩm hình thức, câu mẫu ở bốn bước, trò chơi và danh sách thiết bị cho có. **Đủ khung** giữ mọi đề mục của Công văn 5512, phần thừa chỉ một dòng. Tổ chuyên môn đòi đủ khung thì chọn Đủ khung.

## Dùng `/vedu`

`/vedu` là một skill: gói hướng dẫn và công cụ cài vào AI một lần. Sau đó gõ một dòng là có file Word, không phải copy prompt.

### 1. Cài đặt

Tải `vedu.zip` ở trang **Hướng dẫn**, mục **Dùng lệnh /vedu**. Thư mục `skills/vedu/` trong repo này cũng chính là gói đó.

| AI | Cách cài | Cách gọi |
|---|---|---|
| Claude (web, máy tính) | Settings, Capabilities: bật Code execution and file creation. Mở **Plugins** ở thanh bên, **Add**, **Upload plugin**, chọn `vedu.zip`. Thanh bên còn ghi **Customize** thì vào Customize, Skills, +, Create skill, Upload a skill | `/vedu ...` |
| Claude Code | Chép `skills/vedu/` vào `.claude/skills/vedu/` của dự án, hoặc `~/.claude/skills/vedu/` | `/vedu ...` |
| ChatGPT | **Plugins** ở thanh bên, tab **Skills**, **Add**, **Upload from your computer**. Không thấy là do gói tài khoản hoặc quản trị viên chưa mở | Gõ `@`, chọn vedu, viết tiếp |
| Gemini CLI | Chép vào `~/.gemini/skills/vedu/` hoặc `.agents/skills/vedu/`, gõ `/skills reload` rồi `/skills list` | "Dùng skill vedu, ..." |

Gõ `/vedu`: AI hiện danh sách lệnh và phiên bản là đã cài xong. Tên menu theo trang trợ giúp của [Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude), [ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt), [Gemini CLI](https://geminicli.com/docs/cli/skills/) ngày 31/12/2026.

### 2. Các lệnh

| Gõ | Nhận được |
|---|---|
| `/vedu 10 dấu của tam thức bậc hai 2 tiết` | Kế hoạch bài dạy bài mới |
| `/vedu 9 luyện tập hệ phương trình 1 tiết` | Kế hoạch bài dạy tiết luyện tập |
| `/vedu 12 ôn tập khảo sát hàm số 2 tiết` | Kế hoạch bài dạy tiết ôn tập |
| `/vedu phieu 8 định lí Pythagore` | Phiếu học tập, đáp án ở trang riêng |
| `/vedu sua hoạt động 3: thay câu 2 bằng bài có tham số` | Sửa đúng chỗ đó, giữ phần còn lại |
| `/vedu ra-soat` + bài đính kèm | Danh sách lỗi kèm mã quy tắc, không tự sửa |
| `/vedu word` + Markdown | Chỉ đổi sang Word |
| `/vedu` | Danh sách lệnh và phiên bản |

Thêm vào lệnh khi cần: `du` (Đủ khung), `vanxuoi` (văn xuôi thay cho bảng hai cột), `tex` (kèm file LaTeX). Viết thêm yêu cầu riêng ở phía sau, nó được ưu tiên cao nhất:

```text
/vedu 11 cấp số cộng 2 tiết du tex. Trường THPT Nguyễn Du, tổ Toán. Lớp yếu, thêm bài cơ bản.
```

Thiếu số tiết thì AI lấy 1 tiết; thiếu bộ sách thì lấy Kết nối tri thức.

### 3. Một bài từ đầu đến cuối

1. Kéo ảnh hoặc PDF các trang sách giáo khoa của bài vào khung chat. Không có sách giáo khoa thì AI tự ra đề và không ghi số trang, số bài.
2. Có mẫu của trường thì kéo thêm file `.docx` đó và nói rõ đó là mẫu.
3. Gõ lệnh. AI viết bài rồi chạy bộ chuyển; bộ chuyển in các dòng `CẦN XEM` (thời gian lệch, thiếu mục, bảng sai số ô) để AI sửa trước khi đưa file.
4. Tải file Word, tìm `[cần kiểm tra` và `Chèn hình`, tự giải lại các bài.
5. Cần sửa thì nhắn tiếp trong cùng cuộc trò chuyện.

### 4. Khi không như ý

| Hiện tượng | Cách xử lí |
|---|---|
| AI không hiểu `/vedu` | Kiểm tra skill đã bật, mở cuộc trò chuyện mới, hoặc viết "Dùng skill vedu, soạn bài ... lớp ..., ... tiết" |
| Bài hiện trong khung chat, không có file | "Chạy scripts/convert.cjs và đưa mình file .docx" |
| AI không chạy được mã | Xin bản Markdown, dán vào trang Xuất file |
| Công thức là ảnh hoặc còn dấu `$` | AI đã tự tạo file. Nhắn như dòng thứ hai |
| Nội dung rơi nhầm mục trong mẫu của trường | Nói rõ mục nào ứng với mục nào, hoặc chỉnh trên trang Xuất file |

### 5. Chạy bộ chuyển bằng tay

Cần [Node.js](https://nodejs.org) 18 trở lên.

```text
node skills/vedu/scripts/convert.cjs bai.md --out ra --tex
node skills/vedu/scripts/convert.cjs bai.md --template mau-truong.docx
node skills/vedu/scripts/convert.cjs --outline mau-truong.docx
node skills/vedu/scripts/convert.cjs --check bai.md
node skills/vedu/scripts/convert.cjs --text bai-cu.docx
```

File `.tex` biên dịch bằng XeLaTeX.

## Văn bản và phiên bản

Phiên bản có dạng `v1.0.1 · VB 2026-12-31`: số đầu là bản của trang, số sau là ngày của bộ văn bản mà bản đó dựa vào. Dấu này đi theo prompt, Markdown và file Word. Dán lại một bài cũ thì trang nói văn bản nào đã đổi từ đó.

- Mỗi văn bản có link nguồn; nguồn không phải cổng chính thức được ghi rõ là nguồn phụ.
- Tóm tắt trên trang không thay cho bản gốc.
- Văn bản đổi mà quy tắc chưa được xem lại thì hiện nhãn **Cần rà soát**.
- `.github/workflows/check-docs.yml` dò nguồn mỗi tuần và mở Issue khi có khác biệt. Nó không tự sửa nội dung. Cổng nhà nước có thể chặn máy chủ GitHub; khi đó chạy `node tools/check-docs.js` trên máy ở Việt Nam.

## Giới hạn

- Không làm hình vẽ và đồ thị: chỗ cần hình để khung "Chèn hình". Bảng biến thiên và bảng xét dấu thì có.
- Chỉ nhận mẫu `.docx`. File `.doc` cũ: mở bằng Word rồi lưu lại thành `.docx`.
- Chưa có mẫu đề kiểm tra, ma trận, đặc tả.
- AI vẫn có thể tính sai. Giáo viên giải lại trước khi dạy.

## Sửa trang này

| File | Vai trò |
|---|---|
| `index.html` | Giao diện |
| `js/core.js` | Bộ chuyển Markdown sang Word, LaTeX; đọc và điền mẫu của trường |
| `js/data.js` | Quy tắc, mẫu, văn bản, prompt, hướng dẫn, chuỗi giao diện |
| `js/yccd.js` | Yêu cầu cần đạt Toán 6-12 |
| `js/skill.js` | Nội dung sinh cho AI và skill |
| `llms.txt`, `ai/`, `skills/vedu/`, `van-ban.json` | **Sinh tự động**, đừng sửa tay |

```text
node tools/test.js            kiểm thử
node tools/build-ai.js        sinh lại llms.txt, ai/, skills/, van-ban.json
node tools/check-docs.js      dò thay đổi ở nguồn văn bản
```

Khi một văn bản thay đổi: đọc bản gốc, sửa `DOCS` trong `js/data.js` (đổi `rev`), xem lại các quy tắc bị gắn nhãn, nâng `VER.vb`, thêm mục vào `LOG` với dấu lấy từ `node tools/test.js --hash`, chạy ba lệnh trên, rồi `node tools/check-docs.js --save`.

## English

vedu-stuffs helps the AI you already use write concise Vietnamese Math lesson plans (grades 6-12) and get an editable Word file; LaTeX is secondary. It contains no AI, no account and no server. Conversion runs in your browser.

Open `index.html`, switch the interface to EN at the top right, and follow **Guide**. The full `/vedu` guide is there in English too: how to install the skill in Claude, Claude Code, ChatGPT and Gemini CLI, every command, a worked example, school templates and troubleshooting. Rules, templates and official documents are in Vietnamese only, because the lesson plans are.

## Giấy phép

Xem [LICENSE](LICENSE).
