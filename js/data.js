/* vedu-stuffs data: văn bản, quy tắc, mẫu, rà soát, prompt, hướng dẫn, chuỗi giao diện.
   Không đụng DOM. Trình duyệt: window.VDATA. Node: require('./data.js'). */
(function (root) {
'use strict';
const r = String.raw;

/* ============================================================ PHIÊN BẢN
   web: bản của trang; vb: ngày chốt bộ văn bản mà bản này dựa vào.
   Sửa DOCS thì phải nâng VER, thêm một mục vào đầu LOG và chạy node tools/test.js --hash để lấy mã mới. */
const VER = { web: '1.0.1', vb: '2026-12-31' };
const verText = `v${VER.web} · VB ${VER.vb}`;
const SITE = 'https://vedu-stuffs.pages.dev/';

/* ============================================================ VĂN BẢN
   rev: ngày thay đổi gần nhất có hiệu quả tới văn bản (ban hành hoặc bị sửa đổi). Quy tắc ghi "id@rev".
   kt: ngày kiểm tra gần nhất. tt: hl (còn hiệu lực) | mp (hết hiệu lực một phần) | dt (dự thảo).
   xm: true = chưa đối chiếu được với bản gốc trên cổng chính thức. */
const DOCS = [
  { id: 'cv5512', so: '5512/BGDĐT-GDTrH', loai: 'Công văn', ten: 'Xây dựng và tổ chức thực hiện kế hoạch giáo dục của nhà trường', ngay: '2020-12-18', hl: '2020-12-18', tt: 'hl', rev: '2020-12-18', kt: '2026-12-31',
    tom: 'Phụ lục IV là khung kế hoạch bài dạy: Mục tiêu; Thiết bị dạy học và học liệu; Tiến trình dạy học với bốn hoạt động, mỗi hoạt động có Mục tiêu, Nội dung, Sản phẩm, Tổ chức thực hiện.',
    toan: 'Là gốc của mọi mẫu trên trang này. Chú thích của Phụ lục IV cho biết: hoạt động Vận dụng chỉ dùng với bài phù hợp; không cần ghi lời thoại của giáo viên và học sinh.',
    src: [['Phụ lục IV, bản có chữ kí số của Bộ GDĐT, đăng trên cổng cấp xã (gov.vn)', 'https://bavi.quangngai.gov.vn/upload/2007096/20250911/20201218%20Phu%20luc%204%20Khung%20Ke%20hoach%20bai%20day%20(giao%20an).pdf', 0]], ghi: 'Đã đọc toàn văn Phụ lục IV trên bản có chữ kí số của Bộ; chưa tìm thấy bản đăng trên cổng của Bộ. Không tìm thấy văn bản thay thế tính tới ngày kiểm tra.' },
  { id: 'tt32', so: '32/2018/TT-BGDĐT', loai: 'Thông tư', ten: 'Ban hành Chương trình giáo dục phổ thông', ngay: '2018-12-26', hl: '2019-02-15', tt: 'mp', rev: '2026-11-30', kt: '2026-12-31',
    tom: 'Chương trình tổng thể và chương trình các môn, trong đó có Chương trình môn Toán với yêu cầu cần đạt từng lớp.',
    toan: 'Nguồn của toàn bộ yêu cầu cần đạt lớp 6-12 trên trang. Các lần sửa đổi tới nay (20/2021, 13/2022, 17/2025, 101/2026) không động tới môn Toán lớp 6-12.',
    ghi: 'Ngày 31/12/2026 đã so 616 yêu cầu cần đạt với file chương trình môn Toán đính kèm Thông tư trên vbpl.vn: phần chữ khớp cả 616 câu, đủ và đúng thứ tự. Ba công thức khác nhau (11.07.3, 11.08.2, 12.05.3) là chỗ file trên vbpl.vn gõ thiếu dấu hoặc gõ lặp; trang giữ theo bản PDF.',
    src: [['CSDL quốc gia về VBPL (chương trình các môn nằm trong file ở mục Tải về)', 'https://vbpl.vn/van-ban/chi-tiet/thong-tu-32-2018-tt-bgddt-ban-hanh-chuong-trinh-giao-duc-pho-thong--146721', 1], ['Chương trình môn Toán, bản PDF dùng để trích', 'https://qnu.edu.vn/Resources/Docs/SubDomain/ksp/3.%20CT_Toan.pdf', 0]], sua: ['tt17', 'tt101'] },
  { id: 'tt17', so: '17/2025/TT-BGDĐT', loai: 'Thông tư', ten: 'Sửa đổi, bổ sung một số nội dung trong Chương trình giáo dục phổ thông', ngay: '2025-09-12', hl: '2025-09-12', tt: 'hl', rev: '2025-09-12', kt: '2026-12-31',
    tom: 'Sửa Lịch sử và Địa lí, Lịch sử lớp 10, Địa lí, Giáo dục công dân theo mô hình chính quyền địa phương hai cấp.', toan: 'Không sửa môn Toán.',
    src: [['Cổng Thông tin điện tử Chính phủ', 'https://vanban.chinhphu.vn/?pageid=27160&docid=215347', 1], ['Bản PDF', 'https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/9/17-bgddt.pdf', 1]], suacho: ['tt32'] },
  { id: 'tt101', so: '101/2026/TT-BGDĐT', loai: 'Thông tư', ten: 'Sửa đổi, bổ sung một số nội dung trong Chương trình giáo dục phổ thông', ngay: '2026-11-30', hl: '2027-01-15', tt: 'hl', rev: '2026-11-30', kt: '2026-12-31',
    tom: 'Sửa kế hoạch giáo dục cấp tiểu học và quy định về Ngoại ngữ 1.', toan: 'Không sửa môn Toán lớp 6-12.',
    ghi: 'Bản gốc ghi hiệu lực từ 15/01/2027. Bài đăng trên cổng chính sách ghi nhầm thành 2026.',
    src: [['Cổng Xây dựng chính sách, pháp luật (Chính phủ)', 'https://xaydungchinhsach.chinhphu.vn/thong-tu-so-101-2026-tt-bgddt-sua-doi-bo-sung-chuong-trinh-giao-duc-pho-thong-119261207131312543.htm', 1]], suacho: ['tt32'] },
  { id: 'dtct', so: 'Dự thảo tháng 12/2026', loai: 'Dự thảo', ten: 'Chương trình giáo dục phổ thông 2018 chỉnh sửa', ngay: '2026-12-16', hl: '', tt: 'dt', rev: '2026-12-16', kt: '2026-12-31',
    tom: 'Dự thảo giảm tải, đang lấy ý kiến, chưa ban hành.', toan: 'Theo giới thiệu trên cổng Chính phủ, môn Toán dự kiến giảm một số yêu cầu mang tính hàn lâm. Khi ban hành, bộ yêu cầu cần đạt trên trang phải rà lại.',
    src: [['Giới thiệu dự thảo', 'https://xaydungchinhsach.chinhphu.vn/du-thao-chuong-trinh-gdpt-2018-chinh-sua-giam-tai-de-hoc-sinh-duoc-hoc-nhieu-hon-119261217122537828.htm', 1], ['Bài giải thích thêm', 'https://xaydungchinhsach.chinhphu.vn/chuong-trinh-giao-duc-pho-thong-2018-giu-vung-nen-tang-giam-tai-thuc-chat-mo-ra-nhung-khong-gian-phat-trien-moi-cho-hoc-sinh-119261216150552088.htm', 1]] },
  { id: 'tt15', so: '15/2026/TT-BGDĐT', loai: 'Thông tư', ten: 'Điều lệ trường trung học cơ sở, trường trung học phổ thông và trường phổ thông có nhiều cấp học', ngay: '2026-03-24', hl: '2026-05-10', tt: 'hl', rev: '2026-05-19', kt: '2026-12-31',
    tom: 'Điều 21 quy định hồ sơ quản lí hoạt động giáo dục. Được đính chính bởi Quyết định 1240/QĐ-BGDĐT ngày 19/5/2026.',
    toan: 'Hồ sơ của giáo viên gồm kế hoạch bài dạy; thêm sổ chủ nhiệm nếu làm chủ nhiệm, sổ công tác Đội nếu là tổng phụ trách. Hồ sơ điện tử là chính, đã có bản điện tử hợp lệ thì không buộc có bản giấy.',
    src: [['Cổng Thông tin điện tử Chính phủ', 'https://vanban.chinhphu.vn/?pageid=27160&docid=217678', 1], ['Bản PDF', 'https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/4/15-bgddt.pdf', 1]] },
  { id: 'tt22', so: '22/2021/TT-BGDĐT', loai: 'Thông tư', ten: 'Quy định về đánh giá học sinh trung học cơ sở và học sinh trung học phổ thông', ngay: '2021-07-20', hl: '2021-09-05', tt: 'mp', rev: '2026-10-16', kt: '2026-12-31',
    tom: 'Đánh giá thường xuyên, đánh giá định kì, xếp loại kết quả học tập và rèn luyện. Đã sửa đổi bởi Thông tư 89/2026.', toan: 'Căn cứ khi ghi điểm thường xuyên từ sản phẩm trong giờ học.',
    src: [['Cổng Thông tin điện tử Chính phủ', 'https://vanban.chinhphu.vn/?pageid=27160&docid=203926', 1]], sua: ['tt89'] },
  { id: 'tt89', so: '89/2026/TT-BGDĐT', loai: 'Thông tư', ten: 'Sửa đổi, bổ sung quy định đánh giá học sinh tiểu học, trung học cơ sở và trung học phổ thông', ngay: '2026-10-16', hl: '2026-12-01', tt: 'hl', rev: '2026-10-16', kt: '2026-12-31',
    tom: 'Bổ sung học bạ số. Lớp 9 và lớp 12 kiểm tra cuối học kì theo đề chung của Sở với các môn Sở ra đề chung; các khối, các bài còn lại do trường ra đề (Điều 21).', toan: 'Bài ôn tập cuối kì lớp 9, 12 nên bám ma trận, đề minh hoạ của Sở.',
    src: [['Cổng Thông tin điện tử Chính phủ', 'https://vanban.chinhphu.vn/?pageid=27160&docid=220070', 1]], suacho: ['tt22'] },
  { id: 'cv5208', so: '5208/BGDĐT-GDPT', loai: 'Công văn', ten: 'Hướng dẫn thực hiện nhiệm vụ giáo dục phổ thông năm học 2026-2027', ngay: '2026-08-07', hl: '2026-08-07', tt: 'hl', rev: '2026-08-07', kt: '2026-12-31',
    tom: 'Không cắt giảm yêu cầu cần đạt và thời lượng; tránh hình thức, tránh nặng sản phẩm trình diễn; giảm hồ sơ, sổ sách.', toan: 'Là căn cứ tinh thần cho việc lược phần thừa trong bản Gọn.',
    src: [['Bộ Giáo dục và Đào tạo', 'https://moet.gov.vn/tin-tuc/bo-gddt-huong-dan-thuc-hien-nhiem-vu-giao-duc-pho-thong-nam-hoc-2026-20272.html', 1]] },
  { id: 'qd3588', so: '3588/QĐ-BGDĐT', loai: 'Quyết định', ten: 'Bộ sách giáo khoa giáo dục phổ thông sử dụng thống nhất toàn quốc', ngay: '2025-12-26', hl: '2025-12-26', tt: 'hl', rev: '2025-12-26', kt: '2026-12-31',
    tom: 'Bộ Kết nối tri thức với cuộc sống được dùng thống nhất toàn quốc từ năm học 2026-2027.', toan: 'Trang mặc định bộ sách này; ô bộ sách vẫn cho nhập tự do.',
    src: [['Cổng Xây dựng chính sách, pháp luật (Chính phủ)', 'https://xaydungchinhsach.chinhphu.vn/quyet-dinh-so-3588-qd-bgddt-ve-bo-sach-giao-khoa-giao-duc-pho-thong-su-dung-thong-nhat-toan-quoc-119251227145448874.htm', 1]] },
  { id: 'tt02', so: '02/2025/TT-BGDĐT', loai: 'Thông tư', ten: 'Quy định Khung năng lực số cho người học', ngay: '2025-01-24', hl: '2025-03-11', tt: 'hl', rev: '2025-01-24', kt: '2026-12-31',
    tom: 'Khung năng lực số dùng chung cho các cấp học.', toan: 'Chỉ ghi năng lực số khi bài thật sự dùng công cụ, ví dụ GeoGebra, máy tính cầm tay, bảng tính.',
    src: [['Cổng Thông tin điện tử Chính phủ', 'https://vanban.chinhphu.vn/?pageid=27160&docid=212648', 1]] },
  { id: 'cv3456', so: '3456/BGDĐT-GDPT', loai: 'Công văn', ten: 'Hướng dẫn triển khai Khung năng lực số cho học sinh phổ thông', ngay: '2025-06-27', hl: '2025-06-27', tt: 'hl', rev: '2025-06-27', kt: '2026-12-31', xm: true,
    tom: 'Hướng dẫn tích hợp năng lực số vào kế hoạch giáo dục và bài dạy.', toan: 'Xem khi trường yêu cầu ghi năng lực số trong kế hoạch bài dạy.',
    ghi: 'Chưa tìm thấy bản trên cổng của Chính phủ hoặc của Bộ. Trang tra cứu có thể đòi đăng nhập mới cho xem hết.',
    src: [['Thư viện Pháp luật', 'https://thuvienphapluat.vn/cong-van/Giao-duc/Cong-van-3456-BGDDT-GDPT-2025-huong-dan-thuc-hien-khung-nang-luc-so-cho-hoc-sinh-pho-thong-668223.aspx', 0]] },
  { id: 'cv7991', so: '7991/BGDĐT-GDTrH', loai: 'Công văn', ten: 'Kiểm tra, đánh giá đối với cấp trung học cơ sở, trung học phổ thông', ngay: '2024-12-17', hl: '2024-12-17', tt: 'hl', rev: '2024-12-17', kt: '2026-12-31', xm: true,
    tom: 'Ma trận, bản đặc tả và cấu trúc đề kiểm tra định kì.', toan: 'Chỉ để tra cứu; bản này của trang chưa có mẫu đề, ma trận.',
    ghi: 'Chưa tìm thấy bản trên cổng của Chính phủ hoặc của Bộ.',
    src: [['Bản đăng trên trang tra cứu pháp luật', 'https://caselaw.vn/van-ban-phap-luat/432537-cong-van-so-7991-bgddt-gdtrh-ngay-17-12-2024-cua-bo-giao-duc-va-dao-tao-thuc-hien-kiem-tra-danh-gia-doi-voi-cap-trung-hoc-co-so-trung-hoc-pho-thong', 0]] },
  { id: 'qd2422', so: '2422/QĐ-BGDĐT', loai: 'Quyết định', ten: 'Khung nội dung giáo dục trí tuệ nhân tạo cho học sinh phổ thông', ngay: '2026-08-18', hl: '2026-08-18', tt: 'hl', rev: '2026-08-18', kt: '2026-12-31',
    tom: 'Khung nội dung giáo dục AI cho học sinh phổ thông.', toan: 'Không bắt buộc đưa vào kế hoạch bài dạy Toán; chỉ tham khảo khi bài có dùng AI cùng học sinh.',
    src: [['Bộ Giáo dục và Đào tạo', 'https://moet.gov.vn/van-ban/van-ban-chi-dao-dieu-hanh/quyet-dinh-ban-hanh-khung-noi-dung-giao-duc-tri-tue-nhan-tao-cho-hoc-sinh-pho-thong.html', 1]] }
];
const TT = { hl: 'Còn hiệu lực', mp: 'Đã được sửa đổi một phần', dt: 'Dự thảo, chưa ban hành' };

/* Nhật ký: mới nhất ở đầu. vbdoi: [id, them|sua|het, ghi chú]. hash: dấu của DOCS ở bản đó (tools/test.js kiểm tra). */
const LOG = [
  { v: '1.0.1', vb: '2026-12-31', ngay: '2027-01-01', hash: 'dc8de61f',
    vbdoi: [],
    doi: ['Dùng tên "kế hoạch bài dạy" ở mọi chỗ, kể cả tên file tải về (KH-10).', 'Mục tiêu phải nói rõ học sinh làm được gì, không dùng "nắm", "hiểu", "biết" (MT-02). Trang Xuất file và skill báo khi còn các từ này; các bài ví dụ đã viết lại mục tiêu.', 'Viết đủ "giáo viên", "học sinh", "sách giáo khoa" và các thuật ngữ Toán trong mẫu, ví dụ, prompt; trang báo khi bài còn chữ viết tắt (KY-10).', 'Nút ngôn ngữ hiện ngôn ngữ đang dùng: VI hoặc EN.'],
    doien: ['The name "kế hoạch bài dạy" is now used everywhere, including downloaded file names (KH-10).', 'Objectives must say what students can do, without "nắm", "hiểu", "biết" (MT-02). The Export page and the skill flag these words; objectives in the examples were rewritten.', 'Templates, examples and prompts spell words out instead of "GV", "HS", "SGK" and shortened Math terms; the page flags abbreviations left in a lesson (KY-10).', 'The language button shows the current language: VI or EN.'] },
  { v: '1.0.0', vb: '2026-12-31', ngay: '2026-12-31', hash: '01d50d88',
    vbdoi: DOCS.map(d => [d.id, 'them', 'Đưa vào danh mục']),
    doi: ['Bản đầu: quy tắc, mẫu, yêu cầu cần đạt Toán 6-12, văn bản, prompt, skill /vedu, bộ chuyển Markdown sang Word và LaTeX, đọc mẫu kế hoạch bài dạy của trường.'],
    doien: ['First version: rules, templates, Math 6-12 outcomes, documents, prompts, the /vedu skill, Markdown to Word and LaTeX converter, school template support.'] }
];
const docOf = id => DOCS.find(d => d.id === id);
/* "cv5512@2020-12-18" -> {doc, old} ; old = văn bản đã đổi sau khi quy tắc được soạn */
function basis(s) { const [id, rev] = s.split('@'), doc = docOf(id); return { doc, id, rev, old: !!doc && doc.rev !== rev }; }
const stale = x => (x.vb || []).map(basis).filter(b => b.old || !b.doc);
/* Các văn bản đã đổi sau mốc vb (YYYY-MM-DD) */
function changesSince(vb) { const out = []; LOG.filter(l => l.vb > vb).forEach(l => l.vbdoi.forEach(([id, kind, note]) => out.push({ id, kind, note, v: l.v, vb: l.vb }))); return out; }
function parseVer(s) { const m = /v?(\d+\.\d+\.\d+)\s*·?\s*(?:VB)?\s*(\d{4}-\d{2}-\d{2})/i.exec(s || ''); return m ? { web: m[1], vb: m[2] } : null; }

/* ============================================================ QUY TẮC
   loai: qd = quy định (có văn bản), kt = kĩ thuật (bộ chuyển cần), gy = gợi ý biên tập.
   khong / nen: Markdown. ai: câu lệnh ngắn đưa vào prompt; kieu: chỉ dùng cho 'gon' hoặc 'du'. */
const GROUPS = {
  KH: ['Khung bài dạy', 'Lesson frame'], GN: ['Lược phần thừa', 'Cutting the filler'], MT: ['Mục tiêu', 'Objectives'], HD: ['Hoạt động và sản phẩm', 'Activities'],
  KY: ['Ký hiệu Toán', 'Math notation'], TB: ['Trình bày', 'Formatting'], AI: ['Dùng AI', 'Working with AI']
};
const LOAI = { qd: ['Quy định', 'Regulation'], kt: ['Kĩ thuật', 'Technical'], gy: ['Gợi ý', 'Advice'] };
const RULES = [
  { id: 'KH-01', loai: 'qd', ten: 'Ba phần: Mục tiêu, Thiết bị, Tiến trình', vb: ['cv5512@2020-12-18'], vi: 'Phụ lục IV gồm: I. Mục tiêu; II. Thiết bị dạy học và học liệu; III. Tiến trình dạy học. Bản Gọn bỏ mục II khi bài chỉ cần đồ dùng thông thường và đánh số lại cho liền mạch.', nen: '**I. MỤC TIÊU**\n\n**II. TIẾN TRÌNH DẠY HỌC** (bản Gọn, bài không cần thiết bị riêng)' },
  { id: 'KH-02', loai: 'qd', ten: 'Bốn loại hoạt động', vb: ['cv5512@2020-12-18'], vi: 'Mở đầu (xác định vấn đề), Hình thành kiến thức mới, Luyện tập, Vận dụng. Một loại có thể tách thành nhiều hoạt động, mỗi đơn vị kiến thức một hoạt động. Bài luyện tập, ôn tập không cần hoạt động hình thành kiến thức.', ai: 'Hoạt động đi theo trình tự: Mở đầu, Hình thành kiến thức (mỗi đơn vị kiến thức một hoạt động), Luyện tập, Vận dụng. Bài luyện tập và ôn tập bỏ phần hình thành kiến thức mới.' },
  { id: 'KH-03', loai: 'qd', ten: 'Mỗi hoạt động có a), b), c), d)', vb: ['cv5512@2020-12-18'], vi: 'a) Mục tiêu; b) Nội dung; c) Sản phẩm; d) Tổ chức thực hiện. Giữ đúng thứ tự và chữ cái để bộ chuyển dựng được bảng hai cột.', ai: 'Mỗi hoạt động có đủ bốn mục theo thứ tự: a) Mục tiêu, b) Nội dung, c) Sản phẩm, d) Tổ chức thực hiện.' },
  { id: 'KH-04', loai: 'qd', ten: 'Bốn bước tổ chức thực hiện', vb: ['cv5512@2020-12-18'], vi: 'Chuyển giao nhiệm vụ; Thực hiện nhiệm vụ; Báo cáo, thảo luận; Kết luận, nhận định. Bản Đủ khung ghi tên cả bốn bước. Bản Gọn chỉ ghi bước có nội dung thật.' },
  { id: 'KH-05', loai: 'qd', ten: 'Vận dụng chỉ khi bài phù hợp', vb: ['cv5512@2020-12-18'], vi: 'Chú thích của Phụ lục IV: hoạt động Vận dụng chỉ thực hiện với bài phù hợp, chủ yếu giao làm ngoài giờ. Không ép một bài toán thực tế gượng gạo vào mọi tiết.', khong: 'Vận dụng: Em hãy tìm ứng dụng của số nguyên tố trong gia đình em.', nen: 'Vận dụng (giao về nhà): bài 6.19 trong sách giáo khoa. *Hoặc bỏ hoạt động này nếu bài không có bài toán thực tế tự nhiên.*' },
  { id: 'KH-06', loai: 'qd', ten: 'Không ghi lời thoại', vb: ['cv5512@2020-12-18'], vi: 'Kế hoạch bài dạy không cần nêu cụ thể lời nói của giáo viên và học sinh. Ghi việc cần làm, không ghi kịch bản.', khong: 'Giáo viên: "Chào cả lớp! Hôm nay chúng ta sẽ cùng nhau khám phá một điều thú vị nhé!"', nen: 'Học sinh làm cá nhân Ví dụ 1 trong 4 phút.', ai: 'Không viết lời thoại của giáo viên và học sinh.' },
  { id: 'KH-07', loai: 'qd', ten: 'Bản điện tử là đủ', vb: ['tt15@2026-05-19'], vi: 'Kế hoạch bài dạy là hồ sơ của mọi giáo viên. Hồ sơ điện tử là chính; đã có bản điện tử hợp lệ thì không buộc có bản giấy (Điều 21).' },
  { id: 'KH-08', loai: 'gy', ten: 'Trường có mẫu riêng thì theo mẫu của trường', vi: 'Tải file .docx mẫu của trường lên trang AI prompt hoặc Xuất file. Trang đọc đề mục, bảng, cột và làm theo. Mẫu thiếu mục nào so với Phụ lục IV thì trang chỉ nhắc, không tự thêm.' },
  { id: 'KH-09', loai: 'gy', ten: 'Tổng thời gian khớp số tiết', vi: 'Mỗi tiết THCS, THPT là 45 phút. Ghi số phút ở tên hoạt động; cộng lại phải bằng 45 × số tiết. Bài nhiều tiết thì ghi chỗ hết tiết.', khong: 'Bài 1 tiết: 10 + 25 + 15 + 10 = 60 phút', nen: 'Bài 1 tiết: 5 + 20 + 15 + 5 = 45 phút', ai: 'Ghi số phút ở tên từng hoạt động; tổng đúng bằng 45 phút nhân số tiết. Bài nhiều tiết: ghi "(Hết tiết 1)" ở cuối hoạt động cuối của tiết đó.' },
  { id: 'KH-10', loai: 'gy', ten: 'Gọi là kế hoạch bài dạy', vb: ['cv5512@2020-12-18'], vi: 'Phụ lục IV dùng tên "kế hoạch bài dạy". Tiêu đề, nội dung và tên file đều dùng tên này, không dùng "giáo án".', ai: 'Gọi tài liệu là "kế hoạch bài dạy"; không ghi "giáo án" trong bài, tiêu đề hay tên file.' },

  { id: 'GN-01', loai: 'gy', ten: 'Bỏ phẩm chất và năng lực chung', vb: ['cv5208@2026-08-07'], vi: 'Bài nào cũng "chăm chỉ, trách nhiệm, tự chủ và tự học" thì các dòng đó không nói gì về bài dạy. Bản Gọn bỏ cả đề mục.', khong: '**3. Phẩm chất**\n\n- Chăm chỉ: học sinh tích cực làm bài tập.\n- Trách nhiệm: học sinh có ý thức khi hoạt động nhóm.', nen: '**1. Kiến thức**\n\n- Giải được bất phương trình bậc hai.\n\n**2. Năng lực toán học**\n\n- Mô hình hoá: đưa được bài toán xe qua hầm về bất phương trình bậc hai.', kieu: 'gon', ai: 'Phần Mục tiêu chỉ có Kiến thức và Năng lực toán học. Bỏ hẳn phẩm chất, năng lực chung, kể cả đề mục.' },
  { id: 'GN-02', loai: 'gy', ten: 'Bỏ sản phẩm hình thức', vb: ['cv5208@2026-08-07'], vi: 'Tiết Toán không cần poster, sơ đồ tư duy, đóng vai, bài thuyết trình. Sản phẩm là lời giải.', khong: 'Sản phẩm: Poster trình bày định lí Pythagore; phần thuyết trình của nhóm.', nen: 'Sản phẩm: $BC^2=AB^2+AC^2=9+16=25$ nên $BC=5$ (cm).', kieu: 'gon', ai: 'Không giao poster, infographic, sơ đồ tư duy, đóng vai, thuyết trình nhóm.' },
  { id: 'GN-03', loai: 'gy', ten: 'Sản phẩm không phải "Câu trả lời của học sinh"', vi: 'Ghi thẳng lời giải, đáp số hoặc kiến thức chốt để người đọc kiểm tra được.', khong: 'c) Sản phẩm: Câu trả lời của học sinh.', nen: 'c) Sản phẩm: $x<1$ hoặc $x>2$.', ai: 'Mục Sản phẩm ghi lời giải, đáp số hoặc kiến thức chốt cụ thể; không bao giờ ghi "Câu trả lời của học sinh", "Bài làm của học sinh".' },
  { id: 'GN-04', loai: 'gy', ten: 'Bỏ câu mẫu trong bốn bước', vi: 'Những câu đúng với mọi tiết của mọi môn thì xoá. Chỉ giữ: giao việc gì, làm thế nào, bao lâu, chốt điều gì.', khong: '- Học sinh tiếp nhận nhiệm vụ, chú ý lắng nghe.\n- Giáo viên quan sát, hỗ trợ khi cần thiết.\n- Giáo viên nhận xét, tuyên dương học sinh.', nen: '- Nhóm đôi lập bảng xét dấu trong 5 phút.\n- Hai học sinh lên bảng, mỗi em một câu.\n- Chốt: dấu của $a$ quyết định dấu ở hai khoảng ngoài.', kieu: 'gon', ai: 'Trong mục d) chỉ ghi việc được giao, cách làm, thời gian và điều giáo viên chốt. Bỏ các câu dùng cho tiết nào cũng được như "Học sinh lắng nghe", "Học sinh tiếp nhận nhiệm vụ", "Giáo viên quan sát, hỗ trợ", "Giáo viên nhận xét, tuyên dương". Bước nào không có nội dung riêng thì không viết bước đó.' },
  { id: 'GN-05', loai: 'gy', ten: 'Mở bài bằng bài toán', vi: 'Bỏ trò chơi, câu chuyện, video không liên quan tới kiến thức. Mở đầu là một bài toán ngắn cho thấy vì sao cần kiến thức mới.', khong: 'Giáo viên tổ chức trò chơi "Ai nhanh hơn" để tạo hứng thú.', nen: 'Hầm có mặt cắt parabol $h(x)=-\\frac12x^2+5$. Ở những vị trí nào độ cao trên 3 m?', kieu: 'gon', ai: 'Mở đầu bằng một bài toán dẫn thẳng tới kiến thức của bài; không dùng trò chơi, câu chuyện, video để "tạo hứng thú".' },
  { id: 'GN-06', loai: 'gy', ten: 'Không kê đồ dùng hiển nhiên', vi: 'Sách giáo khoa, bảng, phấn, thước, máy chiếu thì lớp nào cũng có. Chỉ ghi thứ phải chuẩn bị riêng: mô hình khối, phần mềm, phiếu học tập, dụng cụ đo.', khong: 'Giáo viên: sách giáo khoa, kế hoạch bài dạy, phấn, thước, máy chiếu. Học sinh: sách giáo khoa, vở, bút.', nen: 'File GeoGebra vẽ $y=ax^2+bx+c$ có thanh trượt; phiếu học tập số 1.', kieu: 'gon', ai: 'Chỉ có mục Thiết bị khi bài cần thứ phải chuẩn bị riêng (phần mềm, mô hình, phiếu học tập). Không kê sách giáo khoa, bảng, phấn, máy chiếu. Bỏ mục này thì đánh số La Mã lại cho liền.' },
  { id: 'GN-07', loai: 'gy', ten: 'Đủ khung: giữ đề mục, mỗi mục một dòng', vb: ['cv5512@2020-12-18'], vi: 'Khi trường kiểm tra theo Phụ lục IV, chọn Đủ khung. Đề mục còn nguyên nhưng phần không có nội dung Toán chỉ một dòng, không viết dài thêm cho đủ trang.', nen: '**3. Phẩm chất:** Trung thực khi tự chấm bài theo đáp án.', kieu: 'du', ai: 'Giữ đủ đề mục của khung, kể cả Năng lực chung, Phẩm chất, Thiết bị và tên bốn bước. Những mục không mang nội dung Toán chỉ viết đúng một dòng ngắn. Hoạt động không có sản phẩm toán học thì mục Sản phẩm một dòng.' },
  { id: 'GN-08', loai: 'gy', ten: 'Mẫu của trường có mục nào thì giữ mục đó', vi: 'Kể cả khi đang chọn Gọn: mục thừa nhưng mẫu của trường yêu cầu thì giữ đề mục và viết một dòng.', ai: 'Có mẫu của trường thì không bỏ đề mục nào của mẫu; mục không cần thiết với bài Toán chỉ viết một dòng.' },
  { id: 'GN-09', loai: 'gy', ten: 'Yêu cầu của giáo viên đứng trên', vi: 'Muốn có trò chơi, làm nhóm lớn hay sản phẩm trưng bày thì ghi vào ô Yêu cầu riêng; AI phải làm theo, không lược.' },

  { id: 'MT-01', loai: 'qd', ten: 'Kiến thức bám yêu cầu cần đạt', vb: ['tt32@2026-11-30'], vi: 'Lấy từ mục Yêu cầu cần đạt của trang, chỉ chọn những câu bài này dạy. Có thể viết gọn lại nhưng không đổi mức độ.', khong: '- Hiểu sâu sắc về tam thức bậc hai và ứng dụng.', nen: '- Giải thích được định lí về dấu của tam thức bậc hai từ đồ thị.\n- Giải được bất phương trình bậc hai.', ai: 'Kiến thức viết theo đúng các yêu cầu cần đạt đã cho: không hạ, không nâng mức độ, không thêm yêu cầu ngoài chương trình.' },
  { id: 'MT-02', loai: 'gy', ten: 'Nói rõ học sinh làm được gì', vi: 'Không dùng "nắm", "hiểu", "biết" làm mục tiêu: quá mơ hồ, cuối tiết không kiểm tra được. Viết theo dạng động từ + được + việc cụ thể: tính được, vẽ được, giải được, chứng minh được, giải thích được. "Nhận biết được" là động từ của chương trình, vẫn dùng khi nói rõ nhận biết cái gì. Yêu cầu cần đạt nào của chương trình ghi "hiểu được", "biết sử dụng" thì trang Yêu cầu cần đạt giữ nguyên văn, còn trong bài viết lại thành việc học sinh làm được, cùng mức độ.', khong: '- Nắm được định lí Pythagore.\n- Hiểu khái niệm phương trình bậc nhất một ẩn.\n- Biết cách tính tích phân.', nen: '- Tính được độ dài một cạnh của tam giác vuông từ độ dài hai cạnh kia.\n- Giải được phương trình bậc nhất một ẩn.\n- Tính được tích phân của hàm số đa thức.', ai: 'Mọi mục tiêu, cả ở phần I lẫn mục a) của từng hoạt động, viết theo dạng "động từ + được + việc cụ thể", ví dụ "Tính được tích phân của hàm số đa thức". Không dùng "nắm", "hiểu", "biết" làm động từ mục tiêu, kể cả "nắm vững", "hiểu rõ", "biết cách". Yêu cầu cần đạt ghi "hiểu được", "biết sử dụng" thì viết lại thành việc học sinh làm được, giữ nguyên mức độ. "Nhận biết được" vẫn dùng được khi nói rõ nhận biết cái gì.' },
  { id: 'MT-03', loai: 'qd', ten: 'Năng lực toán học gắn với việc cụ thể', vb: ['tt32@2026-11-30'], vi: 'Chương trình có năm thành tố: tư duy và lập luận toán học; mô hình hoá toán học; giải quyết vấn đề toán học; giao tiếp toán học; sử dụng công cụ, phương tiện học toán. Chọn một đến ba thành tố bài thật sự dùng và nói rõ dùng ở việc gì.', khong: '- Phát triển năng lực tư duy, mô hình hoá, giao tiếp, giải quyết vấn đề, sử dụng công cụ.', nen: '- Mô hình hoá toán học: lập được hệ phương trình từ bài toán mua vở và bút.', ai: 'Năng lực toán học: chọn 1 đến 3 thành tố bài thật sự dùng trong năm thành tố (tư duy và lập luận toán học; mô hình hoá toán học; giải quyết vấn đề toán học; giao tiếp toán học; sử dụng công cụ, phương tiện học toán), mỗi thành tố một dòng nói rõ thể hiện ở việc nào của bài.' },
  { id: 'MT-04', loai: 'qd', ten: 'Không cắt yêu cầu cần đạt', vb: ['cv5208@2026-08-07'], vi: 'Lược phần thừa là lược câu chữ và đề mục, không phải lược kiến thức hay thời lượng của chương trình.' },
  { id: 'MT-05', loai: 'gy', ten: 'Chỉ ghi năng lực số khi có dùng công cụ', vb: ['tt02@2025-01-24', 'cv3456@2025-06-27'], vi: 'Có thao tác GeoGebra, bảng tính, máy tính cầm tay thì ghi một dòng, gắn với thao tác đó. Không dùng thì không ghi.', nen: '- Năng lực số: dùng được thanh trượt GeoGebra để quan sát dấu của $f(x)$ khi $a$ đổi dấu.', ai: 'Chỉ nhắc năng lực số khi bài có thao tác thật với phần mềm hoặc máy tính cầm tay.' },

  { id: 'HD-01', loai: 'gy', ten: 'Nội dung ghi đủ đề bài', vi: 'Mục b) ghi nguyên đề hoặc số bài cụ thể trong sách giáo khoa. Người dạy thay phải dạy được ngay.', khong: 'b) Nội dung: Học sinh làm các bài tập trong sách giáo khoa.', nen: 'b) Nội dung: Giải các bất phương trình: 1) $x^2-5x+6>0$; 2) $3x^2+x+5\\le 0$.', ai: 'Mục b) ghi đề bài đầy đủ (câu hỏi, bài tập, ví dụ), đánh số từng câu.' },
  { id: 'HD-02', loai: 'gy', ten: 'Lời giải khớp từng câu của đề', vi: 'Mục c) đánh số giống mục b), có bước chính và kết luận.', nen: 'c) Sản phẩm:\n\n1) $S=(-\\infty;2)\\cup(3;+\\infty)$.\n2) $\\Delta=-59<0$, $a=3>0$ nên vế trái luôn dương; $S=\\varnothing$.', ai: 'Mục c) có lời giải khớp số thứ tự với mục b): các bước chính và kết luận, đủ để dạy ngay.' },
  { id: 'HD-03', loai: 'gy', ten: 'Tách riêng kiến thức chốt', vi: 'Định nghĩa, định lí, công thức cần ghi vở thì in đậm tên và để thành khối riêng trong mục Sản phẩm.', nen: '**Định lí.** Cho $f(x)=ax^2+bx+c$ ($a\\ne 0$). Nếu $\\Delta<0$ thì $f(x)$ cùng dấu với $a$ với mọi $x\\in\\mathbb{R}$.', ai: 'Kiến thức học sinh ghi vở (định nghĩa, định lí, công thức) đặt trong mục c), bắt đầu bằng tên in đậm như **Định lí.**, **Chú ý.**' },
  { id: 'HD-04', loai: 'gy', ten: 'Ghi cách làm và thời gian', vi: 'Cá nhân, nhóm đôi hay nhóm bốn; mấy phút; ai trình bày.', khong: 'Giáo viên cho học sinh thảo luận.', nen: 'Nhóm đôi, 5 phút. Gọi hai học sinh lên bảng.', ai: 'Mục d) nói rõ hình thức (cá nhân, nhóm đôi, nhóm bốn), số phút và ai trình bày.' },
  { id: 'HD-05', loai: 'gy', ten: 'Kiểm tra lại mọi đáp số', vi: 'AI hay sai ở phép tính và điều kiện. Thay nghiệm vào đề, xem lại điều kiện xác định, làm lại một lần bằng cách khác.', ai: 'Tự giải lại mọi bài: thay nghiệm vào đề, kiểm tra điều kiện xác định, dấu, đơn vị. Đáp số không chắc thì sửa đề cho số đẹp.' },
  { id: 'HD-06', loai: 'gy', ten: 'Bài tập tăng dần độ khó', vi: 'Nhận biết, thông hiểu, vận dụng; mỗi mức ít nhất một câu trong phần luyện tập.', ai: 'Bài luyện tập xếp từ dễ đến khó, số liệu gọn, không trùng dạng.' },
  { id: 'HD-07', loai: 'qd', ten: 'Ôn cuối kì lớp 9, 12 theo đề chung của Sở', vb: ['tt89@2026-10-16'], vi: 'Từ 01/12/2026, lớp 9 và 12 kiểm tra cuối học kì theo đề chung của Sở với những môn Sở ra đề chung. Bài ôn tập nên bám ma trận, đề minh hoạ của Sở.' },
  { id: 'HD-08', loai: 'gy', ten: 'Phiếu học tập để đủ chỗ làm bài', vi: 'Mỗi câu có dòng kẻ hoặc bảng để điền. Đáp án nằm ở trang riêng, không in kèm cho học sinh.', ai: 'Phiếu học tập: mỗi câu có chỗ làm bài bằng [kẻ: n dòng]; đáp án ở mục "# ĐÁP ÁN" cuối cùng.' },

  { id: 'KY-01', loai: 'gy', ten: 'Dấu phẩy thập phân', vi: 'Viết `2{,}5` để không bị giãn khoảng sau dấu phẩy.', khong: '$2.5$', nen: '$2{,}5$', ai: 'Số thập phân dùng dấu phẩy: $2{,}5$.' },
  { id: 'KY-02', loai: 'gy', ten: 'Dấu chấm phẩy trong toạ độ, khoảng, tập hợp', vi: 'Tránh nhầm với dấu phẩy thập phân.', khong: '$A(1,2)$, $(-\\infty,1]$', nen: '$A(1;2)$, $(-\\infty;1]$, $\\{1;2;3\\}$', ai: 'Toạ độ, khoảng, đoạn, tập hợp dùng dấu chấm phẩy: $A(1;2)$, $(-\\infty;1]$, $\\{1;2;3\\}$.' },
  { id: 'KY-03', loai: 'gy', ten: 'Hệ dùng ngoặc nhọn, "hoặc" dùng ngoặc vuông', vi: 'Hệ phương trình dùng `cases`. Nhiều trường hợp dùng ngoặc vuông hoặc viết chữ "hoặc".', nen: '$\\begin{cases}x+y=5\\\\2x-y=1\\end{cases}$ và $\\left[\\begin{array}{l}x=1\\\\x=3\\end{array}\\right.$', ai: r`Hệ: $\begin{cases}...\\...\end{cases}$. Hoặc: $\left[\begin{array}{l}...\\...\end{array}\right.$ hay viết chữ "hoặc".` },
  { id: 'KY-04', loai: 'gy', ten: 'Vectơ và góc', vi: 'Vectơ hai điểm dùng mũi tên dài; góc ba điểm dùng dấu mũ rộng.', khong: '$\\vec{AB}$, $\\angle ABC$', nen: '$\\overrightarrow{AB}$, $\\vec{a}$, $\\widehat{ABC}$', ai: r`$\overrightarrow{AB}$ cho vectơ, $\widehat{ABC}$ cho góc, $60^\circ$ cho độ.` },
  { id: 'KY-05', loai: 'gy', ten: 'Đơn vị và chữ trong công thức viết đứng', vi: 'Dùng `\\text{...}` cho đơn vị và chữ tiếng Việt.', khong: '$V=128cm^3$', nen: '$V=128\\ \\text{cm}^3$', ai: r`Đơn vị và chữ trong công thức đặt trong \text{...}: $128\ \text{cm}^3$.` },
  { id: 'KY-06', loai: 'gy', ten: 'Tổ hợp, chỉnh hợp, hoán vị theo sách giáo khoa', vi: 'Sách giáo khoa Việt Nam viết chỉ số dưới, số mũ trên.', khong: '$\\binom{n}{k}$', nen: '$C_n^k$, $A_n^k$, $P_n$', ai: 'Tổ hợp $C_n^k$, chỉnh hợp $A_n^k$, hoán vị $P_n$.' },
  { id: 'KY-07', loai: 'gy', ten: 'tan, cot; không dùng tg, cotg', vi: 'Theo kí hiệu trong chương trình hiện hành.', khong: '$\\text{tg}\\,x$', nen: '$\\tan x$, $\\cot x$, $\\log_2 x$, $\\ln x$', ai: r`Dùng \sin, \cos, \tan, \cot, \log, \ln; không viết tg, cotg.` },
  { id: 'KY-08', loai: 'gy', ten: 'Chỉ dùng ⇔ khi tương đương thật', vi: 'Bình phương hai vế, nhân với biểu thức chưa rõ dấu thì dùng ⇒ rồi thử lại, hoặc nêu điều kiện.', khong: '$\\sqrt{x}=x-2 \\Leftrightarrow x=(x-2)^2$', nen: '$\\sqrt{x}=x-2 \\Rightarrow x=(x-2)^2$, sau đó thử lại nghiệm.', ai: 'Dấu ⇔ chỉ dùng khi tương đương; nếu chỉ suy ra một chiều thì dùng ⇒ và thử lại nghiệm.' },
  { id: 'KY-09', loai: 'qd', ten: 'Tên riêng và thuật ngữ theo chương trình', vb: ['tt32@2026-11-30'], vi: 'Chương trình môn Toán viết: Pythagore, Thalès, Viète, Newton, Euclid; côsin, lôgarit, parabol, vectơ.', khong: 'định lí Pitago, định lí Talet, định lí Vi-ét', nen: 'định lí Pythagore, định lí Thalès, định lí Viète', ai: 'Viết tên theo chương trình 2018: Pythagore, Thalès, Viète, Newton, Euclid, côsin, lôgarit, vectơ.' },
  { id: 'KY-10', loai: 'gy', ten: 'Viết đủ chữ, không tự viết tắt', vb: ['cv5512@2020-12-18', 'tt32@2026-11-30'], vi: 'Chưa thấy văn bản nào cấm viết tắt trong kế hoạch bài dạy, nhưng khung của Bộ viết đủ "giáo viên", "học sinh", "sách giáo khoa", chương trình môn Toán viết đủ "phương trình", "giá trị lớn nhất". Không dùng: GV, HS, SGK, SBT, HĐ, PT, BPT, HPT, GTLN, GTNN, TXĐ, ĐKXĐ, BBT, VTPT, VTCP, đpcm, TH1. Vẫn dùng dạng ngắn: kí hiệu toán (sin, lim, log, max, min), đơn vị đo (cm, kg), THCS và THPT trong tên trường, STEM, tên phần mềm. Mẫu của trường ghi sẵn chữ tắt ở đề mục thì giữ nguyên.', khong: 'HS tìm TXĐ, lập BBT rồi suy ra GTLN của hàm số.', nen: 'Học sinh tìm tập xác định, lập bảng biến thiên rồi suy ra giá trị lớn nhất của hàm số.', ai: 'Viết đủ chữ, không viết tắt: giáo viên (không ghi GV), học sinh (HS), sách giáo khoa (SGK), sách bài tập (SBT), hoạt động (HĐ), phương trình (PT), bất phương trình (BPT), hệ phương trình (HPT), giá trị lớn nhất, nhỏ nhất (GTLN, GTNN), tập xác định (TXĐ), điều kiện xác định (ĐKXĐ), bảng biến thiên (BBT), vectơ pháp tuyến, chỉ phương (VTPT, VTCP), điều phải chứng minh (đpcm), trường hợp 1 (TH1). Vẫn dùng kí hiệu toán (sin, lim, log, max, min), đơn vị đo, THCS và THPT trong tên trường. Đề mục có sẵn trong mẫu của trường thì giữ nguyên.' },

  { id: 'TB-01', loai: 'kt', ten: 'Công thức nằm trong dấu $', vi: 'Trong dòng: `$...$`. Dòng riêng: `$$...$$`. Trang cũng nhận `\\(...\\)` và `\\[...\\]` của ChatGPT. Mọi biến, kể cả một chữ $x$, đều đặt trong dấu $.', khong: 'Cho hàm số y = x² − 4x + 3.', nen: 'Cho hàm số $y=x^2-4x+3$.', ai: 'Mọi công thức, biến và số có ý nghĩa toán học đặt trong $...$; công thức dài đặt trên dòng riêng trong $$...$$. Không dùng ký tự như x², √, ≤ ngoài công thức. Không đặt công thức trong dấu ` hay khối mã.' },
  { id: 'TB-02', loai: 'kt', ten: 'Cấp đề mục', vi: '`#` cho phần La Mã, `##` cho mục 1, 2 và từng hoạt động, `###` cho a), b), c), d), `####` cho các bước.', ai: 'Đề mục Markdown: # cho phần I, II, III; ## cho mục 1, 2 và từng hoạt động; ### cho a), b), c), d); #### cho các bước.' },
  { id: 'TB-03', loai: 'kt', ten: 'Bảng biến thiên', vi: 'Dòng đầu là các mốc. Hàng dấu ghi xen kẽ: dấu trên khoảng, giá trị tại mốc (`0`, hoặc `||` nếu không xác định). Hàng cuối ghi giá trị tại từng mốc; chỗ gián đoạn viết `giới hạn trái || giới hạn phải`. Word ra bảng có mũi tên, LaTeX ra `tkz-tab`.', nen: "```bbt\nx: -\\infty | -1 | 1 | +\\infty\ny': + | 0 | - | 0 | +\ny: -\\infty | 4 | 0 | +\\infty\n```", code: 1,
    ai: "Bảng biến thiên viết bằng khối sau, mỗi ô cách nhau bởi \" | \", trong ô không có dấu $:\n```bbt\nx: -\\infty | -1 | 1 | +\\infty\ny': + | 0 | - | 0 | +\ny: -\\infty | 4 | 0 | +\\infty\n```\nHàng dấu ghi xen kẽ dấu trên khoảng và giá trị tại mốc (0, hoặc || nếu không xác định). Hàng giá trị có đúng số ô bằng số mốc; chỗ gián đoạn viết \"giới hạn trái || giới hạn phải\", ví dụ: y: 2 | +\\infty || -\\infty | 2" },
  { id: 'TB-04', loai: 'kt', ten: 'Bảng xét dấu', vi: 'Giống bảng biến thiên nhưng chỉ có các hàng dấu. Có thể có nhiều hàng cho từng thừa số; dấu `.` nghĩa là chỉ kẻ vạch, không có số 0.', nen: '```xetdau\nx: -\\infty | 1 | 3 | +\\infty\nf(x): + | 0 | - | 0 | +\n```', code: 1,
    ai: 'Bảng xét dấu viết tương tự bằng khối ```xetdau, chỉ gồm hàng mốc và các hàng dấu:\n```xetdau\nx: -\\infty | 1 | 3 | +\\infty\nf(x): + | 0 | - | 0 | +\n```' },
  { id: 'TB-05', loai: 'kt', ten: 'Bảng số liệu', vi: 'Dùng bảng Markdown thường, có dòng `|---|`.', nen: '| $x$ | 0 | 1 | 2 |\n|:-:|:-:|:-:|:-:|\n| $y$ | 3 | 0 | $-1$ |', ai: 'Bảng số liệu dùng bảng Markdown.' },
  { id: 'TB-06', loai: 'kt', ten: 'Hình vẽ để chỗ trống có mô tả', vi: 'Bản này chưa tự vẽ hình. Viết `[Hình: mô tả]` trên một dòng; file Word có khung để bạn chèn hình.', nen: '[Hình: tam giác $ABC$ vuông tại $A$, $AB=3$, $AC=4$]', ai: 'Chỗ cần hình vẽ: viết riêng một dòng [Hình: mô tả đủ để vẽ lại]. Không vẽ bằng ký tự, không chèn link ảnh.' },
  { id: 'TB-07', loai: 'kt', ten: 'Dòng kẻ và ngắt trang', vi: '`[kẻ: 4 dòng]` tạo dòng chấm để học sinh viết; `[ngắt trang]` sang trang mới.', nen: 'Tính $BC$.\n\n[kẻ: 2 dòng]' },
  { id: 'TB-08', loai: 'kt', ten: 'Thông tin đầu file', vi: 'Khối giữa hai dòng `---` ở đầu bài chứa trường, tổ, giáo viên, bài, lớp, số tiết, kiểu, trình bày. Bộ chuyển dùng để dựng phần đầu trang và nhận phiên bản.', nen: '```\n---\nbai: Dấu của tam thức bậc hai\nlop: 10\nsotiet: 2\nkieu: gon\ntrinhbay: bang\n---\n```', code: 1 },
  { id: 'TB-09', loai: 'gy', ten: 'Không trang trí', vi: 'Không emoji, không khung màu, không đường kẻ ngang giữa các mục. In đậm chỉ để làm nổi tên định lí, đề mục.', ai: 'Không dùng emoji, HTML, đường kẻ ngang. In đậm vừa phải.' },

  { id: 'AI-01', loai: 'gy', ten: 'Đưa trang sách giáo khoa cho AI', vi: 'Đính kèm ảnh hoặc PDF trang bài học. Không có sách giáo khoa thì AI hay bịa số trang, số bài.', ai: 'Có sách giáo khoa đính kèm thì bám sát ví dụ, bài tập và kí hiệu của sách giáo khoa. Không có thì tự ra đề; tuyệt đối không bịa số trang, số bài, tên mục của sách giáo khoa.' },
  { id: 'AI-02', loai: 'gy', ten: 'Chỗ không chắc phải đánh dấu', vi: 'Prompt yêu cầu AI ghi `[cần kiểm tra: ...]`. Tìm cụm này trước khi nộp.', ai: 'Điều gì không chắc thì ghi ngay tại chỗ [cần kiểm tra: lí do] thay vì đoán.' },
  { id: 'AI-03', loai: 'qd', ten: 'Bộ sách dùng chung', vb: ['qd3588@2025-12-26'], vi: 'Từ năm học 2026-2027 cả nước dùng bộ Kết nối tri thức với cuộc sống. Trang đặt sẵn bộ này; bạn có thể đổi.' },
  { id: 'AI-04', loai: 'gy', ten: 'Không đưa thông tin học sinh cho AI', vi: 'Bỏ họ tên, điểm, hoàn cảnh của học sinh trước khi dán vào AI. Trang này không gửi gì đi, nhưng AI bạn dùng thì có.' },
  { id: 'AI-05', loai: 'gy', ten: 'Mỗi lần một bài', vi: 'Soạn từng bài thì lời giải kĩ và ít sai hơn. Cần sửa thì nhắn tiếp trong cùng cuộc trò chuyện: "Sửa hoạt động 3: thêm một câu chứa tham số".' }
].map(x => Object.assign({ g: x.id.slice(0, 2) }, x));

/* ============================================================ RÀ SOÁT */
const PITFALLS = [
  ['Đáp số sai hoặc thiếu điều kiện', 'Giải lại từng bài; thay nghiệm vào đề.', 'HD-05'], ['Bịa số bài, số trang sách giáo khoa', 'Mở sách giáo khoa đối chiếu; không có sách giáo khoa thì xoá số trang.', 'AI-01'], ['Sản phẩm ghi "Câu trả lời của học sinh"', 'Thay bằng lời giải, đáp số.', 'GN-03'],
  ['Mục tiêu vượt hoặc hạ mức yêu cầu cần đạt', 'So với trang Yêu cầu cần đạt.', 'MT-01'], ['Mục tiêu ghi "nắm", "hiểu", "biết"', 'Đổi thành việc học sinh làm được: tính được, vẽ được, giải được...', 'MT-02'], ['Tổng thời gian không bằng số tiết', 'Cộng lại số phút ở tên các hoạt động.', 'KH-09'], ['Đề ở b) và lời giải ở c) lệch số câu', 'Đếm lại; đánh số giống nhau.', 'HD-02'],
  ['Dùng ⇔ sau khi bình phương hai vế', 'Đổi sang ⇒ và thử lại, hoặc đặt điều kiện.', 'KY-08'], ['Dấu trong bảng xét dấu lệch với lời giải', 'Thử một giá trị trong mỗi khoảng.', 'TB-04'], ['Viết Pitago, Talet, Vi-ét', 'Sửa theo tên trong chương trình.', 'KY-09'], ['Còn chữ "Chèn hình" hoặc "[cần kiểm tra]"', 'Tìm hai cụm này trong Word trước khi nộp.', 'TB-06']
];
const CHECK = [
  ['Nội dung', ['Mục tiêu khớp yêu cầu cần đạt của bài', 'Mỗi mục tiêu có ít nhất một hoạt động thực hiện', 'Đã tự giải lại mọi bài tập, ví dụ', 'Đề và lời giải khớp số câu', 'Bảng xét dấu, bảng biến thiên đúng dấu và đúng giá trị', 'Đúng kí hiệu, tên gọi theo sách giáo khoa đang dùng', 'Mục tiêu nói rõ học sinh làm được gì, không còn "nắm", "hiểu", "biết"']],
  ['Khung', ['Đúng mẫu của trường (nếu có)', 'Tổng thời gian bằng 45 phút nhân số tiết', 'Đã chọn đúng kiểu Gọn hoặc Đủ khung theo yêu cầu của tổ', 'Không còn câu mẫu, sản phẩm hình thức', 'Không còn chữ viết tắt như GV, HS, SGK, BPT, GTLN']],
  ['File', ['Đã điền trường, tổ, họ tên, lớp', 'Đã chèn hình vào các chỗ "Chèn hình"', 'Không còn "[cần kiểm tra]"', 'Công thức bấm vào sửa được trong Word']]
];

/* ============================================================ MẪU
   Dòng bắt đầu bằng "%du " chỉ có ở bản Đủ khung, "%gon " chỉ có ở bản Gọn. */
const pick = (src, kieu) => src.split('\n').filter(l => !/^%(du|gon) /.test(l) || l.startsWith('%' + kieu + ' ')).map(l => l.replace(/^%(du|gon) /, '')).join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
const front = (o, kieu, tb) => ['---'].concat(Object.keys(o).map(k => k + ': ' + o[k]), ['kieu: ' + kieu, 'trinhbay: ' + tb, 'vedu: ' + verText, '---', '']).join('\n');
const HD_BLANK = (n, ten, b, c, d) => `## Hoạt động ${n}: ${ten} (… phút)
### a) Mục tiêu
…
### b) Nội dung
${b}
### c) Sản phẩm
${c}
### d) Tổ chức thực hiện
%gon ${d}
%du #### Bước 1: Chuyển giao nhiệm vụ
%du ${d}
%du #### Bước 2: Thực hiện nhiệm vụ
%du …
%du #### Bước 3: Báo cáo, thảo luận
%du …
%du #### Bước 4: Kết luận, nhận định
%du …
`;
const MT_BLANK = `# I. MỤC TIÊU
## 1. Kiến thức
- …
%gon ## 2. Năng lực toán học
%gon - …
%du ## 2. Năng lực
%du - Năng lực chung: …
%du - Năng lực toán học: …
%du ## 3. Phẩm chất
%du …
%du # II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU
%du …
%gon # II. TIẾN TRÌNH DẠY HỌC
%du # III. TIẾN TRÌNH DẠY HỌC
`;
const TPL = [
  { id: 'moi', ten: 'KHBD bài mới', en: 'New lesson', mo: 'Mở đầu, hình thành kiến thức, luyện tập, vận dụng.', vb: ['cv5512@2020-12-18', 'tt32@2026-11-30'], vd: 'Dấu của tam thức bậc hai, lớp 10, 2 tiết',
    trong: MT_BLANK + HD_BLANK(1, 'Mở đầu', 'Bài toán dẫn vào kiến thức mới: …', 'Lời giải hoặc dự đoán: …', 'Cá nhân, … phút. Chốt vấn đề cần giải quyết: …') + HD_BLANK(2, 'Hình thành kiến thức: …', 'Câu hỏi, ví dụ: …', '**Định nghĩa / Định lí.** …\n\n**Ví dụ.** Lời giải: …', 'Nhóm đôi, … phút. Giáo viên chốt: …') + HD_BLANK(3, 'Luyện tập', '1) …\n2) …', '1) …\n2) …', 'Cá nhân, … phút. Học sinh lên bảng.') + HD_BLANK(4, 'Vận dụng', 'Bài toán thực tế: …', 'Lời giải: …', 'Giao về nhà hoặc làm tại lớp … phút.') },
  { id: 'luyentap', ten: 'KHBD luyện tập', en: 'Practice lesson', mo: 'Nhắc kiến thức nhanh, bài tập theo mức độ, vận dụng.', vb: ['cv5512@2020-12-18', 'tt32@2026-11-30'], vd: 'Hệ hai phương trình bậc nhất hai ẩn, lớp 9, 1 tiết',
    trong: MT_BLANK + HD_BLANK(1, 'Nhắc lại kiến thức', 'Câu hỏi hoặc bài khởi động: …', 'Kiến thức cần dùng: …', 'Cá nhân, … phút.') + HD_BLANK(2, 'Luyện tập', '1) …\n2) …\n3) …', '1) …\n2) …\n3) …', 'Cá nhân câu 1, nhóm đôi câu 2 và 3. Học sinh lên bảng.') + HD_BLANK(3, 'Vận dụng', 'Bài toán: …', 'Lời giải: …', 'Nhóm bốn, … phút.') },
  { id: 'ontap', ten: 'KHBD ôn tập', en: 'Revision lesson', mo: 'Hệ thống kiến thức bằng bảng, bài tập theo dạng.', vb: ['cv5512@2020-12-18', 'tt32@2026-11-30', 'tt89@2026-10-16'], vd: 'Khảo sát hàm số, lớp 12, 2 tiết',
    trong: MT_BLANK + HD_BLANK(1, 'Hệ thống kiến thức', 'Học sinh điền bảng tổng kết: …', '| Nội dung | Kết quả cần nhớ |\n|---|---|\n| … | … |\n| … | … |', 'Cá nhân điền trước ở nhà, đối chiếu tại lớp … phút.') + HD_BLANK(2, 'Luyện tập theo dạng', '**Dạng 1.** …\n\n**Dạng 2.** …', '**Dạng 1.** …\n\n**Dạng 2.** …', 'Mỗi dạng: làm mẫu một câu, học sinh làm câu tương tự.') + HD_BLANK(3, 'Vận dụng', 'Bài tổng hợp: …', 'Lời giải: …', '…') },
  { id: 'phieu', ten: 'Phiếu học tập', en: 'Worksheet', mo: 'Đề có chỗ làm bài, đáp án ở trang riêng.', vb: ['tt32@2026-11-30'], vd: 'Định lí Pythagore, lớp 8',
    trong: `# PHIẾU HỌC TẬP SỐ …
**Câu 1.** …

[kẻ: 4 dòng]

**Câu 2.** …

[kẻ: 5 dòng]

**Câu 3.** …

[kẻ: 5 dòng]

# ĐÁP ÁN
**Câu 1.** …

**Câu 2.** …

**Câu 3.** …
` }
];
const VD = {
  moi: { meta: { truong: 'THPT …', to: 'Toán', giaovien: '…', bai: 'Dấu của tam thức bậc hai', lop: 10, sotiet: 2, bosach: 'Kết nối tri thức với cuộc sống' }, src: r`# I. MỤC TIÊU
## 1. Kiến thức
- Giải thích được định lí về dấu của tam thức bậc hai từ việc quan sát đồ thị.
- Giải được bất phương trình bậc hai.
- Vận dụng được bất phương trình bậc hai vào bài toán xe qua hầm có dạng parabol.
%gon ## 2. Năng lực toán học
%du ## 2. Năng lực
%du - Năng lực chung: tự kiểm tra được lời giải bằng cách thử một giá trị trong mỗi khoảng.
- Tư duy và lập luận toán học: suy ra được dấu của $f(x)$ từ vị trí của đồ thị so với trục hoành.
- Mô hình hoá toán học: đưa được điều kiện xe qua hầm về bất phương trình bậc hai.
%du ## 3. Phẩm chất
%du Trung thực khi đối chiếu bài làm với đáp án.
%du # II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU
%du File GeoGebra vẽ $y=ax^2+bx+c$ có thanh trượt $a$, $b$, $c$.
%gon # II. TIẾN TRÌNH DẠY HỌC
%du # III. TIẾN TRÌNH DẠY HỌC
## Hoạt động 1: Mở đầu (8 phút)
### a) Mục tiêu
Viết được điều kiện "độ cao của hầm lớn hơn 3 m" thành một bất phương trình bậc hai.
### b) Nội dung
Một hầm có mặt cắt dạng parabol. Tại vị trí cách tim đường $x$ (m), độ cao của hầm là $h(x)=-\frac{1}{2}x^2+5$ (m). Ở những vị trí nào độ cao của hầm lớn hơn 3 m?
### c) Sản phẩm
Cần tìm $x$ để $-\frac{1}{2}x^2+5>3$, tức là $-\frac{1}{2}x^2+2>0$.

Đồ thị $y=-\frac{1}{2}x^2+2$ nằm phía trên trục hoành khi $-2<x<2$. Vậy các vị trí cách tim đường dưới 2 m có độ cao trên 3 m.

[Hình: parabol $y=-\frac{1}{2}x^2+2$ cắt trục hoành tại $-2$ và $2$, tô đậm phần phía trên trục hoành]
### d) Tổ chức thực hiện
%du #### Bước 1: Chuyển giao nhiệm vụ
Cá nhân, 4 phút: lập bất phương trình rồi đọc kết quả trên đồ thị.
%du #### Bước 2: Thực hiện nhiệm vụ
%du Học sinh lập bất phương trình, vẽ phác đồ thị.
%du #### Bước 3: Báo cáo, thảo luận
%du Một học sinh chỉ trên hình phần đồ thị cần tìm.
%du #### Bước 4: Kết luận, nhận định

Chốt vấn đề: muốn giải bất phương trình bậc hai mà không cần vẽ hình thì cần quy luật về dấu của $ax^2+bx+c$.
## Hoạt động 2: Định lí về dấu của tam thức bậc hai (25 phút)
### a) Mục tiêu
Giải thích được định lí về dấu từ đồ thị trong ba trường hợp của $\Delta$.
### b) Nội dung
Cho ba tam thức:

1) $f(x)=x^2-4x+3$
2) $g(x)=x^2-2x+1$
3) $h(x)=x^2+x+1$

Với mỗi tam thức: tính $\Delta$, vẽ phác đồ thị, cho biết giá trị của tam thức dương, âm, bằng 0 khi nào.
### c) Sản phẩm
1) $\Delta=4>0$, nghiệm $1$ và $3$. $f(x)>0$ khi $x<1$ hoặc $x>3$; $f(x)<0$ khi $1<x<3$.

~~~xetdau
x: -\infty | 1 | 3 | +\infty
f(x): + | 0 | - | 0 | +
~~~

2) $\Delta=0$, nghiệm kép $x=1$. $g(x)>0$ với mọi $x\ne 1$; $g(1)=0$.
3) $\Delta=-3<0$, vô nghiệm. $h(x)>0$ với mọi $x\in\mathbb{R}$.

**Định lí.** Cho tam thức bậc hai $f(x)=ax^2+bx+c$ ($a\ne 0$), $\Delta=b^2-4ac$.

- Nếu $\Delta<0$ thì $f(x)$ cùng dấu với $a$ với mọi $x\in\mathbb{R}$.
- Nếu $\Delta=0$ thì $f(x)$ cùng dấu với $a$ với mọi $x\ne-\frac{b}{2a}$ và $f\left(-\frac{b}{2a}\right)=0$.
- Nếu $\Delta>0$ thì $f(x)$ có hai nghiệm $x_1<x_2$; $f(x)$ cùng dấu với $a$ khi $x<x_1$ hoặc $x>x_2$; $f(x)$ trái dấu với $a$ khi $x_1<x<x_2$.
### d) Tổ chức thực hiện
%du #### Bước 1: Chuyển giao nhiệm vụ
Nhóm đôi, 10 phút, mỗi nhóm làm cả ba câu.
%du #### Bước 2: Thực hiện nhiệm vụ
%du Học sinh tính $\Delta$, vẽ phác, ghi dấu vào bảng.
%du #### Bước 3: Báo cáo, thảo luận

Ba học sinh lên bảng, mỗi em một câu; lớp đối chiếu vị trí đồ thị với bảng dấu.
%du #### Bước 4: Kết luận, nhận định

Đổi $a$ thành số âm: hỏi dấu thay đổi thế nào, từ đó phát biểu định lí theo "cùng dấu, trái dấu với $a$".
## Hoạt động 3: Bất phương trình bậc hai (12 phút)
### a) Mục tiêu
Giải được bất phương trình bậc hai bằng bảng xét dấu.
### b) Nội dung
**Ví dụ.** Giải bất phương trình $-x^2+3x-2\ge 0$.
### c) Sản phẩm
Tam thức $f(x)=-x^2+3x-2$ có $a=-1<0$ và hai nghiệm $x_1=1$, $x_2=2$.

~~~xetdau
x: -\infty | 1 | 2 | +\infty
f(x): - | 0 | + | 0 | -
~~~

Tập nghiệm $S=[1;2]$.

**Cách giải.** Đưa về dạng $f(x)>0$ (hoặc $\ge$, $<$, $\le$), tìm nghiệm của $f(x)$, lập bảng xét dấu rồi đọc tập nghiệm.
### d) Tổ chức thực hiện
%du #### Bước 1: Chuyển giao nhiệm vụ
Cá nhân, 5 phút.
%du #### Bước 2: Thực hiện nhiệm vụ
%du Học sinh giải vào vở.
%du #### Bước 3: Báo cáo, thảo luận
%du Một học sinh lên bảng.
%du #### Bước 4: Kết luận, nhận định

Lưu ý dấu $\ge$ nên lấy cả hai nghiệm. (Hết tiết 1)
## Hoạt động 4: Luyện tập (30 phút)
### a) Mục tiêu
Xét được dấu của tam thức bậc hai; giải được bất phương trình bậc hai; tìm được $m$ để một tam thức luôn dương.
### b) Nội dung
1) Xét dấu $f(x)=2x^2-5x+2$ và $g(x)=-x^2+6x-9$.
2) Giải các bất phương trình $x^2-5x+6>0$ và $3x^2+x+5\le 0$.
3) Tìm $m$ để $x^2-2mx+m+2>0$ với mọi $x\in\mathbb{R}$.
### c) Sản phẩm
1) $f(x)$ có $\Delta=9$, nghiệm $\frac{1}{2}$ và $2$: $f(x)>0$ khi $x<\frac{1}{2}$ hoặc $x>2$; $f(x)<0$ khi $\frac{1}{2}<x<2$. $g(x)$ có $\Delta=0$, nghiệm kép $3$: $g(x)<0$ với mọi $x\ne 3$, $g(3)=0$.
2) $x^2-5x+6>0$ có $S=(-\infty;2)\cup(3;+\infty)$. Với $3x^2+x+5$: $\Delta=-59<0$ và $a=3>0$ nên biểu thức luôn dương, do đó $S=\varnothing$.
3) Vì $a=1>0$ nên điều kiện là $\Delta'<0$:
$$m^2-(m+2)<0 \Leftrightarrow m^2-m-2<0 \Leftrightarrow -1<m<2.$$
### d) Tổ chức thực hiện
%du #### Bước 1: Chuyển giao nhiệm vụ
Câu 1 và 2 làm cá nhân 15 phút; câu 3 nhóm đôi 7 phút.
%du #### Bước 2: Thực hiện nhiệm vụ
%du Học sinh làm bài vào vở.
%du #### Bước 3: Báo cáo, thảo luận

Bốn học sinh lên bảng câu 1, 2; một nhóm trình bày câu 3.
%du #### Bước 4: Kết luận, nhận định

Chốt câu 3: tam thức luôn dương khi và chỉ khi $a>0$ và $\Delta<0$.
## Hoạt động 5: Vận dụng (15 phút)
### a) Mục tiêu
Vận dụng được bất phương trình bậc hai để kiểm tra một xe có qua được hầm hay không.
### b) Nội dung
Vẫn với hầm ở Hoạt động 1, một xe tải rộng $2{,}4$ m, cao 4 m đi đúng giữa đường. Xe có qua được hầm không?
### c) Sản phẩm
Xe chiếm các vị trí $-1{,}2\le x\le 1{,}2$. Cần $h(x)>4$ tại mọi vị trí đó.

$$-\frac{1}{2}x^2+5>4 \Leftrightarrow x^2-2<0 \Leftrightarrow -\sqrt{2}<x<\sqrt{2}.$$

Vì $\sqrt{2}\approx 1{,}41>1{,}2$ nên đoạn $[-1{,}2;1{,}2]$ nằm trong khoảng nghiệm. Xe qua được.
### d) Tổ chức thực hiện
%du #### Bước 1: Chuyển giao nhiệm vụ
Nhóm bốn, 8 phút.
%du #### Bước 2: Thực hiện nhiệm vụ
%du Học sinh lập và giải bất phương trình.
%du #### Bước 3: Báo cáo, thảo luận
%du Một nhóm trình bày.
%du #### Bước 4: Kết luận, nhận định

Chốt: chỉ cần kiểm tra ở mép xe $x=1{,}2$ vì độ cao giảm dần khi ra xa tim đường. Giao về nhà: xe rộng 3 m thì cao tối đa bao nhiêu? (Đáp số: phải thấp hơn $h(1{,}5)=3{,}875$ m.)
` },
  luyentap: { meta: { truong: 'THCS …', to: 'Toán - Tin', giaovien: '…', bai: 'Luyện tập: Hệ hai phương trình bậc nhất hai ẩn', lop: 9, sotiet: 1, bosach: 'Kết nối tri thức với cuộc sống' }, src: r`# I. MỤC TIÊU
## 1. Kiến thức
- Giải được hệ hai phương trình bậc nhất hai ẩn bằng phương pháp thế và phương pháp cộng đại số.
- Giải quyết được bài toán thực tiễn gắn với hệ hai phương trình bậc nhất hai ẩn.
%gon ## 2. Năng lực toán học
%du ## 2. Năng lực
%du - Năng lực chung: chọn được cách giải ngắn hơn và nêu được lí do.
- Mô hình hoá toán học: lập được hệ phương trình từ bài toán mua vở và bút.
%du ## 3. Phẩm chất
%du Cẩn thận khi biến đổi, luôn thử lại nghiệm.
%du # II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU
%du Máy tính cầm tay để thử lại nghiệm.
%gon # II. TIẾN TRÌNH DẠY HỌC
%du # III. TIẾN TRÌNH DẠY HỌC
## Hoạt động 1: Nhắc lại kiến thức (7 phút)
### a) Mục tiêu
Giải được một hệ phương trình bằng cả phương pháp thế và phương pháp cộng đại số.
### b) Nội dung
Giải hệ $\begin{cases}x+y=5\\2x-y=1\end{cases}$ bằng hai cách.
### c) Sản phẩm
- Cách thế: $y=5-x$, thay vào: $2x-(5-x)=1$, suy ra $x=2$, $y=3$.
- Cách cộng: cộng hai vế được $3x=6$, suy ra $x=2$, $y=3$.

Nghiệm của hệ là $(2;3)$.
### d) Tổ chức thực hiện
%du #### Bước 1: Chuyển giao nhiệm vụ
Cá nhân, 4 phút: nửa lớp làm cách thế, nửa lớp làm cách cộng.
%du #### Bước 2: Thực hiện nhiệm vụ
%du Học sinh giải vào vở.
%du #### Bước 3: Báo cáo, thảo luận
%du Hai học sinh lên bảng.
%du #### Bước 4: Kết luận, nhận định

Chốt: hệ số của một ẩn bằng nhau hoặc đối nhau thì cộng, có ẩn hệ số $\pm 1$ thì thế.
## Hoạt động 2: Luyện tập (25 phút)
### a) Mục tiêu
Giải được hệ phương trình; tìm được hệ số của đường thẳng đi qua hai điểm; tìm được tham số để hệ vô nghiệm, vô số nghiệm.
### b) Nội dung
1) Giải các hệ:
   $$\begin{cases}3x+2y=7\\x-2y=-3\end{cases}\qquad \begin{cases}2x-3y=1\\4x+5y=13\end{cases}$$
2) Tìm $a$, $b$ để đồ thị hàm số $y=ax+b$ đi qua $A(1;3)$ và $B(-2;-3)$.
3) Với giá trị nào của $m$ thì hệ $\begin{cases}x+2y=3\\2x+4y=m\end{cases}$ có vô số nghiệm? Vô nghiệm?
### c) Sản phẩm
1) Hệ thứ nhất: cộng hai vế được $4x=4$, nghiệm $(1;2)$. Hệ thứ hai: nhân phương trình đầu với 2 rồi trừ được $11y=11$, nghiệm $(2;1)$.
2) $\begin{cases}a+b=3\\-2a+b=-3\end{cases}$, trừ hai vế được $3a=6$, suy ra $a=2$, $b=1$. Hàm số $y=2x+1$.
3) Nhân phương trình đầu với 2: $2x+4y=6$. Hệ có vô số nghiệm khi $m=6$, vô nghiệm khi $m\ne 6$.
### d) Tổ chức thực hiện
%du #### Bước 1: Chuyển giao nhiệm vụ
Câu 1 cá nhân 8 phút; câu 2 và 3 nhóm đôi 9 phút.
%du #### Bước 2: Thực hiện nhiệm vụ
%du Học sinh làm bài vào vở, thử lại nghiệm bằng máy tính cầm tay.
%du #### Bước 3: Báo cáo, thảo luận

Hai học sinh lên bảng câu 1; hai nhóm trình bày câu 2, 3.
%du #### Bước 4: Kết luận, nhận định

Chốt câu 3: so sánh hai phương trình sau khi đưa về cùng vế trái.
## Hoạt động 3: Vận dụng (13 phút)
### a) Mục tiêu
Lập được và giải được hệ phương trình từ bài toán mua vở và bút.
### b) Nội dung
Mua 3 quyển vở và 2 cây bút hết 44 nghìn đồng; mua 2 quyển vở và 5 cây bút cùng loại hết 55 nghìn đồng. Tính giá mỗi quyển vở, mỗi cây bút.
### c) Sản phẩm
Gọi giá một quyển vở là $x$, một cây bút là $y$ (nghìn đồng), $x>0$, $y>0$.

$$\begin{cases}3x+2y=44\\2x+5y=55\end{cases}\Leftrightarrow\begin{cases}x=10\\y=7\end{cases}$$

Vở giá 10 nghìn đồng, bút giá 7 nghìn đồng (thoả mãn điều kiện).
### d) Tổ chức thực hiện
%du #### Bước 1: Chuyển giao nhiệm vụ
Nhóm đôi, 7 phút.
%du #### Bước 2: Thực hiện nhiệm vụ
%du Học sinh đặt ẩn, lập hệ, giải.
%du #### Bước 3: Báo cáo, thảo luận
%du Một nhóm trình bày.
%du #### Bước 4: Kết luận, nhận định

Chốt các bước: đặt ẩn kèm điều kiện, lập hệ, giải, đối chiếu điều kiện, trả lời.
` },
  ontap: { meta: { truong: 'THPT …', to: 'Toán', giaovien: '…', bai: 'Ôn tập: Khảo sát và vẽ đồ thị hàm số', lop: 12, sotiet: 2, bosach: 'Kết nối tri thức với cuộc sống' }, src: r`# I. MỤC TIÊU
## 1. Kiến thức
- Thể hiện được tính đồng biến, nghịch biến, cực trị của hàm số trong bảng biến thiên.
- Khảo sát được hàm số bậc ba và hàm số $y=\frac{ax+b}{cx+d}$.
- Xác định được giá trị lớn nhất, giá trị nhỏ nhất của hàm số bằng đạo hàm.
%gon ## 2. Năng lực toán học
%du ## 2. Năng lực
%du - Năng lực chung: tự phát hiện được chỗ sai khi bảng biến thiên không khớp đồ thị.
- Giải quyết vấn đề toán học: chọn được cách dùng đạo hàm phù hợp với từng dạng bài.
- Mô hình hoá toán học: đưa được bài toán hộp có thể tích lớn nhất về tìm giá trị lớn nhất của hàm số.
%du ## 3. Phẩm chất
%du Kiên trì làm hết các bước khảo sát.
%du # II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU
%du Bảng tổng kết kiến thức phát trước cho học sinh.
%gon # II. TIẾN TRÌNH DẠY HỌC
%du # III. TIẾN TRÌNH DẠY HỌC
## Hoạt động 1: Hệ thống kiến thức (15 phút)
### a) Mục tiêu
Nêu được điều kiện đồng biến, nghịch biến, cực trị, tiệm cận và cách tìm giá trị lớn nhất, nhỏ nhất trên một đoạn.
### b) Nội dung
Học sinh điền cột bên phải của bảng tổng kết đã phát.
### c) Sản phẩm
| Vấn đề | Kết quả cần nhớ |
|---|---|
| Đơn điệu | $f'(x)>0$ trên khoảng $K$ thì $f$ đồng biến trên $K$; $f'(x)<0$ thì nghịch biến |
| Cực trị | $f'$ đổi dấu từ $+$ sang $-$ tại $x_0$: cực đại; từ $-$ sang $+$: cực tiểu |
| Tiệm cận đứng | $x=x_0$ nếu một giới hạn một phía tại $x_0$ là $\pm\infty$ |
| Tiệm cận ngang | $y=y_0$ nếu $\lim\limits_{x\to+\infty}f(x)=y_0$ hoặc $\lim\limits_{x\to-\infty}f(x)=y_0$ |
| Giá trị lớn nhất, nhỏ nhất trên $[a;b]$ | So sánh $f(a)$, $f(b)$ và giá trị tại các điểm tới hạn trong $(a;b)$ |
### d) Tổ chức thực hiện
%du #### Bước 1: Chuyển giao nhiệm vụ
Học sinh điền trước ở nhà; tại lớp đổi bài, đối chiếu 5 phút.
%du #### Bước 2: Thực hiện nhiệm vụ
%du Học sinh sửa bảng của bạn bằng bút khác màu.
%du #### Bước 3: Báo cáo, thảo luận
%du Hai học sinh nêu dòng nhiều bạn điền sai.
%du #### Bước 4: Kết luận, nhận định

Nhấn mạnh: phải xét $f'$ **đổi dấu**, không chỉ $f'(x_0)=0$.
## Hoạt động 2: Luyện tập theo dạng (50 phút)
### a) Mục tiêu
Lập được bảng biến thiên, vẽ được đồ thị hàm số bậc ba; tìm được tiệm cận của đồ thị và giá trị lớn nhất, nhỏ nhất của hàm số trên một đoạn.
### b) Nội dung
1) Lập bảng biến thiên và vẽ đồ thị hàm số $y=x^3-3x+2$.
2) Lập bảng biến thiên và tìm các tiệm cận của đồ thị hàm số $y=\frac{2x-1}{x+1}$.
3) Tìm giá trị lớn nhất, giá trị nhỏ nhất của $y=x^3-3x+2$ trên đoạn $[0;2]$.
### c) Sản phẩm
1) $y'=3x^2-3$; $y'=0\Leftrightarrow x=\pm 1$; $y(-1)=4$, $y(1)=0$.

~~~bbt
x: -\infty | -1 | 1 | +\infty
y': + | 0 | - | 0 | +
y: -\infty | 4 | 0 | +\infty
~~~

[Hình: đồ thị $y=x^3-3x+2$ đi qua $(-2;0)$, cực đại $(-1;4)$, cực tiểu $(1;0)$, cắt trục tung tại $(0;2)$]

2) Tập xác định $\mathbb{R}\setminus\{-1\}$; $y'=\frac{3}{(x+1)^2}>0$ với mọi $x\ne-1$.

~~~bbt
x: -\infty | -1 | +\infty
y': + | || | +
y: 2 | +\infty || -\infty | 2
~~~

Tiệm cận đứng $x=-1$, tiệm cận ngang $y=2$.

3) Trên $(0;2)$, $y'=0$ khi $x=1$. $y(0)=2$, $y(1)=0$, $y(2)=4$. Vậy $\max\limits_{[0;2]}y=4$ tại $x=2$, $\min\limits_{[0;2]}y=0$ tại $x=1$.
### d) Tổ chức thực hiện
%du #### Bước 1: Chuyển giao nhiệm vụ
Câu 1 cá nhân 15 phút (hết tiết 1); câu 2 và 3 nhóm đôi 15 phút.
%du #### Bước 2: Thực hiện nhiệm vụ
%du Học sinh làm đủ các bước khảo sát vào vở.
%du #### Bước 3: Báo cáo, thảo luận

Ba học sinh lên bảng; lớp kiểm tra chiều mũi tên với dấu của $y'$.
%du #### Bước 4: Kết luận, nhận định

Chốt câu 2: hàm số đồng biến trên từng khoảng $(-\infty;-1)$ và $(-1;+\infty)$, không viết hợp của hai khoảng.
## Hoạt động 3: Vận dụng (25 phút)
### a) Mục tiêu
Giải được bài toán tìm thể tích lớn nhất của hộp bằng đạo hàm.
### b) Nội dung
Từ tấm bìa hình vuông cạnh 12 cm, cắt ở bốn góc bốn hình vuông cạnh $x$ cm rồi gập lại thành hộp không nắp. Tìm $x$ để hộp có thể tích lớn nhất.
### c) Sản phẩm
$V(x)=x(12-2x)^2$ với $0<x<6$.

$$V'(x)=(12-2x)(12-6x);\quad V'(x)=0\Leftrightarrow x=2 \text{ (vì } 0<x<6).$$

~~~bbt
x: 0 | 2 | 6
V'(x): + | 0 | -
V(x): 0 | 128 | 0
~~~

Thể tích lớn nhất là $128\ \text{cm}^3$ khi $x=2$ (cm).
### d) Tổ chức thực hiện
%du #### Bước 1: Chuyển giao nhiệm vụ
Nhóm bốn, 12 phút.
%du #### Bước 2: Thực hiện nhiệm vụ
%du Học sinh lập hàm thể tích, tìm điều kiện của $x$.
%du #### Bước 3: Báo cáo, thảo luận
%du Một nhóm trình bày.
%du #### Bước 4: Kết luận, nhận định

Chốt: phải nêu điều kiện $0<x<6$ trước khi tính đạo hàm.
` },
  phieu: { meta: { truong: 'THCS …', bai: 'Định lí Pythagore', lop: 8, loai: 'phieu' }, src: r`# PHIẾU HỌC TẬP SỐ 1
**Câu 1.** Tam giác $ABC$ vuông tại $A$ có $AB=3$ cm, $AC=4$ cm. Tính $BC$.

[Hình: tam giác $ABC$ vuông tại $A$, ghi $AB=3$ cm, $AC=4$ cm]

[kẻ: 3 dòng]

**Câu 2.** Một tam giác vuông có hai cạnh góc vuông là $b$, $c$ và cạnh huyền là $a$. Điền số thích hợp vào chỗ trống.

| $b$ | $c$ | $a$ |
|:-:|:-:|:-:|
| 6 | 8 | …… |
| 5 | …… | 13 |
| …… | 15 | 17 |

**Câu 3.** Một chiếc thang dài 5 m dựa vào tường thẳng đứng, chân thang cách tường $1{,}4$ m. Hỏi đầu trên của thang cao bao nhiêu mét so với mặt đất?

[kẻ: 5 dòng]

# ĐÁP ÁN
**Câu 1.** $BC^2=AB^2+AC^2=9+16=25$ nên $BC=5$ (cm).

**Câu 2.** Dòng 1: $a=10$. Dòng 2: $c=\sqrt{13^2-5^2}=12$. Dòng 3: $b=\sqrt{17^2-15^2}=8$.

**Câu 3.** Gọi độ cao là $h$ (m). Ta có $h^2=5^2-1{,}4^2=25-1{,}96=23{,}04$ nên $h=4{,}8$ (m).
` }
};
for (const k in VD) VD[k].src = VD[k].src.replace(/~~~/g, '```');
/* Markdown của mẫu trống hoặc ví dụ */
function tplMd(id, o) {
  o = o || {}; const t = TPL.find(x => x.id === id), kieu = o.kieu || 'gon', tb = o.trinhbay || 'bang';
  if (o.vd) return front(VD[id].meta, kieu, tb) + pick(VD[id].src, kieu);
  const meta = id === 'phieu' ? { truong: '', bai: '', lop: '', loai: 'phieu' } : { truong: '', to: '', giaovien: '', bai: '', lop: '', sotiet: '', bosach: 'Kết nối tri thức với cuộc sống' };
  return front(meta, kieu, tb) + pick(t.trong, kieu);
}

/* ============================================================ PROMPT */
const LOAIBAI = { moi: 'bài mới', luyentap: 'luyện tập', ontap: 'ôn tập', phieu: 'phiếu học tập' };
const aiRules = (gs, kieu, skip) => RULES.filter(x => x.ai && gs.includes(x.g) && (!x.kieu || x.kieu === kieu) && !(skip || []).includes(x.id)).map(x => '- ' + x.ai).join('\n');
function skeleton(loai, kieu) {
  return pick(TPL.find(t => t.id === loai).trong, kieu);
}
/* o: {loai, kieu, trinhbay, ra: 'md'|'word', lop, bai, sotiet, bosach, truong, to, giaovien, them, yc: [{id, t}], khung: dàn ý mẫu trường, khungten} */
function buildPrompt(o) {
  const phieu = o.loai === 'phieu', word = o.ra === 'word', kieu = o.kieu || 'gon', S = [], add = (h, t) => S.push('# ' + h + '\n' + t.trim());
  const what = phieu ? 'phiếu học tập' : 'kế hoạch bài dạy';
  add('NHIỆM VỤ', `Soạn ${what} môn Toán bằng tiếng Việt cho giáo viên Việt Nam. Viết đầy đủ, dùng được ngay, câu ngắn, thuật ngữ và kí hiệu theo sách giáo khoa Việt Nam.`);
  const info = [['Loại', LOAIBAI[o.loai]], ['Bài', o.bai || '[giáo viên điền tên bài]'], ['Lớp', o.lop || '[…]']];
  if (!phieu) info.push(['Số tiết', (o.sotiet || '1') + ' (mỗi tiết 45 phút)']);
  info.push(['Bộ sách', o.bosach || 'Kết nối tri thức với cuộc sống']);
  [['Trường', o.truong], ['Tổ', o.to], ['Giáo viên', o.giaovien]].forEach(x => x[1] && info.push(x));
  if (o.chung) {
    add('THÔNG TIN BÀI', 'Lớp, tên bài, số tiết, bộ sách, trường, tổ, giáo viên: lấy từ tin nhắn của giáo viên. Thiếu số tiết thì lấy 1 tiết; thiếu bộ sách thì lấy Kết nối tri thức với cuộc sống; thiếu tên trường, tổ, giáo viên thì để trống. Không hỏi lại những điều này.');
    add('YÊU CẦU CẦN ĐẠT', `Đọc file ${o.chung.replace('{lop}', '<lớp>')} (trích nguyên văn Chương trình môn Toán, Thông tư 32/2018/TT-BGDĐT). Dùng đúng các mã giáo viên nêu; không nêu mã thì chọn những câu khớp với bài. Mã chỉ để đối chiếu, không chép vào bài. Không đọc được file thì nói rõ và ghi [cần kiểm tra] cạnh mục tiêu.`);
  } else add('THÔNG TIN BÀI', info.map(x => `- ${x[0]}: ${x[1]}`).join('\n'));
  if (o.chung) ; else if (o.yc && o.yc.length) add('YÊU CẦU CẦN ĐẠT', 'Trích nguyên văn Chương trình môn Toán (Thông tư 32/2018/TT-BGDĐT). Mã trong ngoặc vuông để đối chiếu, không chép vào bài.\n' + o.yc.map(y => `- [${y.id}] ${y.t}`).join('\n'));
  else add('YÊU CẦU CẦN ĐẠT', 'Giáo viên chưa chọn. Dùng yêu cầu cần đạt của Chương trình môn Toán 2018 cho bài này; câu nào không nhớ chắc nguyên văn thì ghi [cần kiểm tra].');
  if (o.them && o.them.trim()) add('YÊU CẦU RIÊNG CỦA GIÁO VIÊN', o.them);
  add('THỨ TỰ ƯU TIÊN', `- Hình thức: yêu cầu riêng của giáo viên, rồi ${o.khung || word ? 'mẫu của trường (nếu có), rồi ' : ''}khung bên dưới.\n- Nội dung: yêu cầu riêng của giáo viên, rồi yêu cầu cần đạt và quy định, rồi sách giáo khoa được đính kèm, rồi các gợi ý.\n- Thấy hai nguồn mâu thuẫn thì nêu ra ở cuối câu trả lời, ngoài phần kế hoạch bài dạy; không tự quyết.`);
  if (!phieu) add(kieu === 'gon' ? 'KIỂU GỌN: TỰ BỎ PHẦN THỪA VỚI GIÁO VIÊN TOÁN' : 'KIỂU ĐỦ KHUNG', aiRules(['GN'], kieu, o.khung || word ? [] : ['GN-08']));
  add('NỘI DUNG', aiRules(phieu ? ['HD'] : ['KH', 'MT', 'HD'], kieu, phieu ? ['HD-01', 'HD-02', 'HD-03', 'HD-04'] : ['HD-08']) + '\n' + aiRules(['AI'], kieu));
  add('KÍ HIỆU TOÁN', aiRules(['KY'], kieu));
  const meta = ['---'].concat(phieu ? ['truong: ' + (o.truong || ''), 'bai: ' + (o.bai || ''), 'lop: ' + (o.lop || ''), 'loai: phieu'] : ['truong: ' + (o.truong || ''), 'to: ' + (o.to || ''), 'giaovien: ' + (o.giaovien || ''), 'bai: ' + (o.bai || ''), 'lop: ' + (o.lop || ''), 'sotiet: ' + (o.sotiet || ''), 'bosach: ' + (o.bosach || 'Kết nối tri thức với cuộc sống'), 'kieu: ' + kieu, 'trinhbay: ' + (o.trinhbay || 'bang')], ['vedu: ' + verText, '---']).join('\n');
  const frame = o.khung ? o.khung.trim() : skeleton(o.loai, kieu).trim();
  const khungnote = o.khung ? `Đây là khung của trường${o.khungten ? ' (đọc từ file ' + o.khungten + ')' : ''}. Giữ nguyên tên và thứ tự đề mục. Thêm hoặc bớt hoạt động theo bài; mỗi hoạt động lặp lại đúng các mục con của khung. Mục "Mục tiêu", "Nội dung"... của khung không có thì không thêm.` : 'Giữ tên và thứ tự đề mục. Số hoạt động thay đổi theo bài. Thay dấu … bằng nội dung.';
  if (word) {
    const cols = !phieu && !o.khung && (o.trinhbay || 'bang') === 'bang';
    add('KHUNG', khungnote + '\n\n```\n' + frame + '\n```');
    add('TRẢ VỀ: MỘT FILE WORD (.docx)', [
      '- Tạo và đính kèm file .docx thật bằng công cụ tạo file của bạn; đặt tên theo bài. Không dán toàn bộ bài vào khung chat.',
      '- Nếu giáo viên đính kèm file mẫu .docx của trường: mở bản sao của file đó và điền vào đúng mục; giữ nguyên style, font, lề, bảng, đầu trang và chân trang. Cần thêm hoạt động thì nhân đôi khối hoạt động có sẵn. Không có mẫu thì dùng quy cách dưới đây.',
      '- Quy cách: khổ A4; lề trên 2 cm, dưới 2 cm, trái 3 cm, phải 1,5 cm; Times New Roman 13; giãn dòng 1,1; đề mục dùng Heading 1, 2, 3 in đậm màu đen; danh sách và bảng là danh sách, bảng thật của Word; có số trang.',
      phieu ? '- Phần đầu: Trường, Lớp ở bên trái; Họ và tên ở bên phải; tiêu đề căn giữa in đậm. Chỗ làm bài là các dòng chấm. Đáp án sang trang mới.' : '- Phần đầu: Trường, Tổ ở bên trái; Họ và tên giáo viên ở bên phải; dòng "TÊN BÀI DẠY: ..." căn giữa in đậm; dưới là môn, lớp, thời gian thực hiện.',
      cols ? '- Mỗi hoạt động: a) và b) viết trên bảng; dưới là bảng hai cột bằng nhau, cột trái "Hoạt động của giáo viên và học sinh" chứa mục d), cột phải "Sản phẩm dự kiến" chứa mục c). Hàng tên cột lặp lại khi sang trang.' : '',
      '- Mọi công thức là Equation thật của Word (OMML), bấm vào sửa được. Không dùng ảnh công thức, không để lại mã LaTeX hay dấu $ trong file.',
      '- Bảng xét dấu, bảng biến thiên là bảng Word thật: hàng mốc, hàng dấu, hàng giá trị với mũi tên ↗ ↘. Chỗ cần hình vẽ: để khung có chữ "Chèn hình: mô tả".',
      `- Thuộc tính Comments (hoặc Keywords) của file: "vedu-stuffs ${verText}".`,
      '- Tạo xong thì mở lại file để kiểm tra: đủ mục, công thức là Equation, không lỗi font tiếng Việt. Trả lời ngắn gọn kèm file.',
      '- Nếu bạn không tạo được file, nói rõ điều đó và trả về Markdown theo đúng khung trên trong một khối ```markdown, công thức viết trong $...$. Không giả vờ đã tạo file.'
    ].filter(Boolean).join('\n'));
  } else {
    add('ĐỊNH DẠNG TRẢ VỀ', 'Trả về đúng một khối ```markdown chứa toàn bộ bài, để giáo viên dán vào trang Xuất file. Ngoài khối đó chỉ viết vài dòng lưu ý nếu cần.\n' + aiRules(['TB'], kieu));
    add('KHUNG', khungnote + '\n\n````markdown\n' + meta + '\n\n' + frame + '\n````');
  }
  const cks = ['Đã giải lại mọi bài; đề và lời giải khớp số câu.', phieu ? 'Mỗi câu có đủ chỗ làm bài.' : 'Tổng số phút đúng bằng 45 nhân số tiết.', 'Mọi yêu cầu cần đạt được chọn đều có hoạt động hoặc câu hỏi thực hiện.', phieu ? '' : kieu === 'gon' ? 'Không còn phần thừa đã nêu ở mục KIỂU GỌN.' : 'Đủ đề mục; mục không mang nội dung Toán chỉ một dòng.', word ? 'Đã mở lại file .docx để kiểm tra.' : 'Các khối bbt, xetdau đủ số ô.'].filter(Boolean);
  add('TỰ RÀ TRƯỚC KHI TRẢ', cks.map(x => '- ' + x).join('\n'));
  return S.join('\n\n') + `\n\n(Prompt vedu-stuffs ${verText})\n`;
}

/* ============================================================ HƯỚNG DẪN (song ngữ) */
const HOWTO = [
  { id: 'bat-dau', vi: ['Bắt đầu nhanh', '<p>vedu-stuffs không có AI bên trong và không sinh nội dung. Trang giúp <b>AI bạn đang dùng</b> (ChatGPT, Gemini, Claude...) soạn kế hoạch bài dạy Toán đúng khung, đúng yêu cầu cần đạt, bớt phần thừa, rồi đổi kết quả thành file Word.</p><ol><li>Mở <a href="#/ai">AI prompt</a>. Chọn lớp, nội dung, loại bài, số tiết.</li><li>Bấm <b>Copy prompt</b>, dán vào AI của bạn, đính kèm ảnh hoặc PDF trang sách giáo khoa.</li><li>Copy phần AI trả lời, dán vào <a href="#/xuat">Xuất file</a>, bấm <b>Tải .docx</b>.</li><li>Đọc lại theo <a href="#/ra-soat">Rà soát</a> trước khi dạy.</li></ol>'],
    en: ['Quick start', '<p>vedu-stuffs has no AI inside and writes no content. It helps <b>the AI you already use</b> (ChatGPT, Gemini, Claude...) write Vietnamese Math lesson plans with the right frame and learning outcomes, without filler, and then turns the result into a Word file.</p><ol><li>Open <a href="#/ai">AI prompt</a>. Choose the grade, topic, lesson type and number of periods.</li><li>Press <b>Copy prompt</b>, paste it into your AI and attach photos or a PDF of the textbook pages.</li><li>Copy the answer into <a href="#/xuat">Export</a> and press <b>Download .docx</b>.</li><li>Go through <a href="#/ra-soat">Review</a> before teaching.</li></ol>'] },
  { id: 'ba-cach', vi: ['Ba cách lấy file', '<table><tr><th>Cách</th><th>AI trả về</th><th>Hợp khi</th></tr><tr><td><b>Markdown</b> (mặc định)</td><td>Văn bản theo khung, bạn dán vào Xuất file</td><td>AI nào cũng dùng được; công thức chắc chắn là Equation</td></tr><tr><td><b>File Word</b></td><td>File .docx do AI tự tạo</td><td>AI của bạn có công cụ tạo file. Chất lượng công thức tuỳ vào AI</td></tr><tr><td><b>Skill /vedu</b></td><td>File .docx, .tex dựng bằng bộ chuyển của trang</td><td>AI hỗ trợ skill (Claude, ChatGPT, Gemini CLI...). <a href="#/huong-dan/vedu">Xem cách dùng</a></td></tr></table>'],
    en: ['Three ways to get the file', '<table><tr><th>Way</th><th>The AI returns</th><th>Best when</th></tr><tr><td><b>Markdown</b> (default)</td><td>Structured text that you paste into Export</td><td>Works with any AI; formulas are always real Word equations</td></tr><tr><td><b>Word file</b></td><td>A .docx made by the AI</td><td>Your AI can create files. Formula quality depends on that AI</td></tr><tr><td><b>/vedu skill</b></td><td>.docx and .tex built with this site\'s converter</td><td>Your AI supports skills (Claude, ChatGPT, Gemini CLI...). <a href="#/huong-dan/vedu">How to use it</a></td></tr></table>'] },
  { id: 'mau-truong', vi: ['Mẫu kế hoạch bài dạy của trường', '<p>Trường bạn có mẫu riêng thì mẫu đó được ưu tiên. Ở trang <a href="#/ai">AI prompt</a> hoặc <a href="#/xuat">Xuất file</a>, chọn file <code>.docx</code> mẫu:</p><ul><li>Trang đọc đề mục, bảng, tên cột và hiện dàn ý. Chỗ nào nhận sai thì chọn lại trong danh sách, hoặc chọn <b>Bỏ qua</b>.</li><li>Prompt sẽ dùng đề mục của mẫu thay cho khung mặc định.</li><li>Khi xuất, nội dung được điền vào chính file đó: giữ style, font, lề, bảng, chữ kí. Thiếu khối hoạt động thì tự nhân thêm.</li><li>Phần không có chỗ được để cuối file kèm cảnh báo. Không có gì bị bỏ âm thầm.</li></ul><p>Chỉ nhận <code>.docx</code> dưới 15 MB, không có macro. File <code>.doc</code> cũ: mở bằng Word, chọn Save As, Word Document (.docx).</p>'],
    en: ['Your school\'s template', '<p>If your school has its own form, it comes first. On <a href="#/ai">AI prompt</a> or <a href="#/xuat">Export</a>, choose the template <code>.docx</code>:</p><ul><li>The page reads its headings, tables and column names and shows an outline. If something is matched wrongly, pick the right item from the list or choose <b>Skip</b>.</li><li>The prompt then uses the headings of your template instead of the default frame.</li><li>On export the content is filled into that very file: styles, fonts, margins, tables and signature lines stay. Missing activity blocks are duplicated.</li><li>Content with no place goes to the end of the file with a warning. Nothing is dropped silently.</li></ul><p>Only <code>.docx</code> under 15 MB without macros. For an old <code>.doc</code>, open it in Word and use Save As, Word Document (.docx).</p>'] },
  { id: 'gon-du', vi: ['Gọn và Đủ khung', '<p><b>Gọn</b> (mặc định) yêu cầu AI tự bỏ những phần thừa với giáo viên Toán: phẩm chất và năng lực chung; sản phẩm hình thức; câu mẫu trong bốn bước; trò chơi và danh sách đồ dùng cho có.</p><p><b>Đủ khung</b> giữ mọi đề mục của Phụ lục IV, Công văn 5512, phần không có nội dung Toán chỉ một dòng.</p><p class="note">Bản Gọn lược bớt so với khung của Công văn 5512. Nếu tổ hoặc trường kiểm tra theo khung đầy đủ, hãy chọn Đủ khung. Mẫu của trường có mục nào thì mục đó luôn được giữ.</p>'],
    en: ['Concise and Full frame', '<p><b>Concise</b> (default) tells the AI to drop what is redundant for Math teachers: general qualities and competences, showy products, stock phrases in the four steps, ice-breaker games and lists of ordinary equipment.</p><p><b>Full frame</b> keeps every heading of Appendix IV, Official Letter 5512, with one line where there is no mathematical content.</p><p class="note">Concise removes parts of the 5512 frame. If your school checks against the full frame, choose Full frame. Any section that exists in your school\'s template is always kept.</p>'] },
  { id: 'bang', vi: ['Bảng biến thiên, bảng xét dấu, hình', '<p>Bảng viết bằng khối chữ ngắn trong Markdown, xem <a href="#/quy-tac/TB-03">TB-03</a> và <a href="#/quy-tac/TB-04">TB-04</a>. Word ra bảng thật, LaTeX ra <code>tkz-tab</code>.</p><p>Bản này chưa vẽ hình học và đồ thị. File xuất có khung <b>Chèn hình</b> kèm mô tả để bạn dán hình từ GeoGebra.</p>'],
    en: ['Variation tables, sign tables, figures', '<p>Tables are written as short text blocks in Markdown, see <a href="#/quy-tac/TB-03">TB-03</a> and <a href="#/quy-tac/TB-04">TB-04</a>. Word gets a real table, LaTeX gets <code>tkz-tab</code>.</p><p>This version does not draw geometry or graphs. The exported file has a <b>Chèn hình</b> box with a description where you paste a picture from GeoGebra.</p>'] },
  { id: 'phien-ban', vi: ['Phiên bản và văn bản pháp quy', `<p>Góc dưới menu ghi dạng <code>${verText}</code>: số đầu là bản của trang, ngày sau là bộ văn bản mà bản đó dựa vào. Prompt, Markdown và file Word đều mang dấu này.</p><ul><li>Mỗi quy tắc loại Quy định ghi văn bản làm căn cứ và có link nguồn. Văn bản đổi mà quy tắc chưa rà lại thì hiện nhãn <b>Cần rà soát</b>.</li><li>Dán bài soạn từ bản cũ, trang sẽ báo những văn bản đã đổi từ đó.</li><li>Việc dò nguồn chạy hằng tuần và chỉ báo để người sửa; trang không tự sửa quy định.</li></ul>`],
    en: ['Versions and regulations', `<p>The bottom of the menu shows <code>${verText}</code>: first the site version, then the date of the document set it relies on. Prompts, Markdown and Word files all carry this stamp.</p><ul><li>Every rule marked Regulation names its document and links to the source. If a document changes before the rule is checked again, the rule shows <b>Needs review</b>.</li><li>When you paste a lesson made with an older version, the page lists the documents that changed since.</li><li>A weekly check looks for changes and only reports them; it never edits the content.</li></ul>`] },
  { id: 'rieng-tu', vi: ['Riêng tư', '<p>Mọi việc đổi định dạng chạy trong trình duyệt, bằng máy của bạn. Bài soạn và mẫu của trường không được gửi đi đâu. Trang chỉ tải phông chữ, biểu tượng và thư viện hiển thị công thức từ CDN.</p><p>Bài đang dán, lựa chọn và mẫu trường (nếu bạn chọn nhớ) lưu trong trình duyệt này; có nút xoá.</p>'],
    en: ['Privacy', '<p>All conversion runs in your browser, on your own computer. Lessons and school templates are not sent anywhere. The page only loads fonts, icons and the formula display library from a CDN.</p><p>The pasted lesson, your choices and the school template (if you ask to remember it) are kept in this browser; there is a delete button.</p>'] },
  { id: 'phim', vi: ['Phím tắt', '<table><tr><td><kbd>Ctrl</kbd> <kbd>K</kbd> hoặc <kbd>/</kbd></td><td>Tìm kiếm</td></tr><tr><td><kbd>↑</kbd> <kbd>↓</kbd> <kbd>Enter</kbd></td><td>Chọn kết quả</td></tr><tr><td><kbd>Esc</kbd></td><td>Đóng</td></tr></table>'],
    en: ['Keyboard', '<table><tr><td><kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>/</kbd></td><td>Search</td></tr><tr><td><kbd>↑</kbd> <kbd>↓</kbd> <kbd>Enter</kbd></td><td>Choose a result</td></tr><tr><td><kbd>Esc</kbd></td><td>Close</td></tr></table>'] }
];

/* Hướng dẫn /vedu. cmd(): một dòng lệnh, trang tự gắn nút Copy. */
const cmd = s => `<div class="cmd"><code>${s}</code></div>`;
const VEDU_HOWTO = [
  { id: 'vedu', nhom: 'vedu', vi: ['/vedu là gì', '<p><code>/vedu</code> là một <b>skill</b>: gói hướng dẫn và công cụ bạn cài vào AI của mình một lần. Sau đó chỉ cần gõ một dòng ngắn, AI tự lấy đúng khung, đúng yêu cầu cần đạt, viết nội dung, rồi chạy bộ chuyển có sẵn trong gói để đưa bạn <b>file Word</b>. Không phải copy prompt, không phải dán lại vào trang này.</p><p>Nên dùng khi AI của bạn cho cài skill và chạy được mã. Không có thì dùng <a href="#/ai">AI prompt</a> rồi <a href="#/xuat">Xuất file</a>, kết quả như nhau.</p><p>Trong gói có: khung 4 loại bài (Gọn và Đủ khung), yêu cầu cần đạt Toán 6-12, quy tắc, danh sách rà soát, văn bản làm căn cứ, một kế hoạch bài dạy mẫu và bộ chuyển sang Word, LaTeX. Bộ chuyển chạy tại chỗ, không gọi mạng.</p>'],
    en: ['What /vedu is', '<p><code>/vedu</code> is a <b>skill</b>: a package of instructions and a tool that you install in your AI once. After that you type one short line; the AI picks the right frame and learning outcomes, writes the content and runs the converter in the package to give you a <b>Word file</b>. There is no prompt to copy and nothing to paste back here.</p><p>Use it if your AI accepts skills and can run code. Otherwise use <a href="#/ai">AI prompt</a> and then <a href="#/xuat">Export</a>; the result is the same.</p><p>The package holds the frames for 4 lesson types (Concise and Full), the Math 6-12 outcomes, the rules, the review list, the documents they rely on, one finished lesson, and the Word and LaTeX converter. The converter runs locally and makes no network calls.</p>'] },
  { id: 'skill', nhom: 'vedu', vi: ['Cài đặt (một lần)', '<p><b>Bước 1.</b> Tải gói: <button class="btn sm" data-act="skill">Tải skill (.zip)</button> Giữ nguyên file <code>vedu.zip</code>, không cần giải nén nếu cài trên web.</p><p><b>Bước 2.</b> Cài vào AI của bạn:</p><table><tr><th>AI</th><th>Cách cài</th><th>Cách gọi</th></tr><tr><td><b>Claude</b> (web, máy tính)</td><td>1. Settings, Capabilities: bật Code execution and file creation (có bản ghi là Create and edit files).<br>2. Mở <b>Plugins</b> ở thanh bên, bấm <b>Add</b>, chọn <b>Upload plugin</b>, chọn <code>vedu.zip</code>.<br>Nếu thanh bên vẫn là <b>Customize</b>: vào Customize, Skills, nút +, Create skill, Upload a skill.</td><td><code>/vedu ...</code></td></tr><tr><td><b>Claude Code</b></td><td>Giải nén để có thư mục <code>.claude/skills/vedu/</code> trong dự án, hoặc <code>~/.claude/skills/vedu/</code> để dùng ở mọi nơi.</td><td><code>/vedu ...</code></td></tr><tr><td><b>ChatGPT</b></td><td>Mở <b>Plugins</b> ở thanh bên, tab <b>Skills</b>, bấm <b>Add</b>, chọn <b>Upload from your computer</b>. Không thấy mục này là do gói tài khoản hoặc quản trị viên chưa mở.</td><td>Gõ <code>@</code>, chọn vedu, rồi viết tiếp</td></tr><tr><td><b>Gemini CLI</b></td><td>Giải nén vào <code>~/.gemini/skills/vedu/</code> hoặc <code>.agents/skills/vedu/</code>. Gõ <code>/skills reload</code>, rồi <code>/skills list</code> để kiểm tra.</td><td>Viết: Dùng skill vedu, ...</td></tr></table><p><b>Bước 3.</b> Thử: gõ <code>/vedu</code>. AI hiện danh sách lệnh là đã cài xong.</p><p class="note">Tên menu theo trang trợ giúp của từng hãng ngày 31/12/2026, có thể thay đổi. Có bản vedu-stuffs mới thì tải lại file zip và cài đè; gõ <code>/vedu</code> để xem phiên bản đang dùng.</p>'],
    en: ['Install (once)', '<p><b>Step 1.</b> Get the package: <button class="btn sm" data-act="skill">Download skill (.zip)</button> Keep <code>vedu.zip</code> as it is; do not unzip it if you install on the web.</p><p><b>Step 2.</b> Add it to your AI:</p><table><tr><th>AI</th><th>How to install</th><th>How to call it</th></tr><tr><td><b>Claude</b> (web, desktop)</td><td>1. Settings, Capabilities: turn on Code execution and file creation (some versions say Create and edit files).<br>2. Open <b>Plugins</b> in the sidebar, press <b>Add</b>, choose <b>Upload plugin</b> and pick <code>vedu.zip</code>.<br>If your sidebar still says <b>Customize</b>: Customize, Skills, the + button, Create skill, Upload a skill.</td><td><code>/vedu ...</code></td></tr><tr><td><b>Claude Code</b></td><td>Unzip so that you have <code>.claude/skills/vedu/</code> in the project, or <code>~/.claude/skills/vedu/</code> to use it everywhere.</td><td><code>/vedu ...</code></td></tr><tr><td><b>ChatGPT</b></td><td>Open <b>Plugins</b> in the sidebar, the <b>Skills</b> tab, press <b>Add</b>, choose <b>Upload from your computer</b>. If you cannot see it, your plan or administrator has not enabled it.</td><td>Type <code>@</code>, pick vedu, then continue</td></tr><tr><td><b>Gemini CLI</b></td><td>Unzip into <code>~/.gemini/skills/vedu/</code> or <code>.agents/skills/vedu/</code>. Type <code>/skills reload</code>, then <code>/skills list</code> to check.</td><td>Write: Use the vedu skill, ...</td></tr></table><p><b>Step 3.</b> Test it: type <code>/vedu</code>. If the AI lists the commands, it works.</p><p class="note">Menu names follow each vendor\'s help pages on 31 December 2026 and may change. When vedu-stuffs has a new version, download the zip again and install it over the old one; <code>/vedu</code> shows the version in use.</p>'] },
  { id: 'lenh', nhom: 'vedu', vi: ['Các lệnh', '<p>Lệnh soạn bài gồm <b>lớp</b>, <b>tên bài</b> và <b>số tiết</b>, viết như nhắn tin, thứ tự nào cũng được:</p>' + cmd('/vedu 10 dấu của tam thức bậc hai 2 tiết') + '<table><tr><th>Gõ</th><th>Nhận được</th></tr><tr><td><code>/vedu 9 luyện tập hệ phương trình 1 tiết</code></td><td>Khung luyện tập: nhắc kiến thức, bài theo mức độ, vận dụng</td></tr><tr><td><code>/vedu 12 ôn tập khảo sát hàm số 2 tiết</code></td><td>Khung ôn tập: bảng hệ thống kiến thức, bài theo dạng</td></tr><tr><td><code>/vedu phieu 8 định lí Pythagore</code></td><td>Phiếu học tập có chỗ làm bài, đáp án ở trang riêng</td></tr><tr><td><code>/vedu sua</code> + bài</td><td>Sửa đúng chỗ bạn nói, giữ nguyên phần còn lại</td></tr><tr><td><code>/vedu ra-soat</code> + bài</td><td>Danh sách lỗi kèm mã quy tắc, không tự sửa</td></tr><tr><td><code>/vedu word</code> + Markdown</td><td>Chỉ đổi sang Word</td></tr><tr><td><code>/vedu</code></td><td>Danh sách lệnh và phiên bản</td></tr></table><p>Thêm các từ sau vào lệnh khi cần:</p><table><tr><th>Từ</th><th>Tác dụng</th><th>Không ghi thì</th></tr><tr><td><code>du</code></td><td>Đủ khung theo Công văn 5512, mục thừa chỉ một dòng</td><td>Gọn: tự bỏ phần thừa</td></tr><tr><td><code>vanxuoi</code></td><td>Trình bày văn xuôi</td><td>Bảng hai cột</td></tr><tr><td><code>tex</code></td><td>Kèm file LaTeX (biên dịch bằng XeLaTeX)</td><td>Chỉ có Word</td></tr></table>' + cmd('/vedu 11 cấp số cộng 2 tiết du tex. Trường THPT Nguyễn Du, tổ Toán. Lớp yếu, thêm bài cơ bản.') + '<p>Phần viết thêm phía sau là yêu cầu riêng và được ưu tiên cao nhất. Thiếu số tiết thì AI lấy 1 tiết; thiếu bộ sách thì lấy Kết nối tri thức.</p>'],
    en: ['Commands', '<p>A lesson command has the <b>grade</b>, the <b>lesson title</b> and the <b>number of periods</b> (tiết), written like a message, in any order. Write the title in Vietnamese:</p>' + cmd('/vedu 10 dấu của tam thức bậc hai 2 tiết') + '<table><tr><th>Type</th><th>You get</th></tr><tr><td><code>/vedu 9 luyện tập hệ phương trình 1 tiết</code></td><td>Practice frame: quick recall, graded exercises, application</td></tr><tr><td><code>/vedu 12 ôn tập khảo sát hàm số 2 tiết</code></td><td>Revision frame: summary table, exercises by type</td></tr><tr><td><code>/vedu phieu 8 định lí Pythagore</code></td><td>Worksheet with writing space, answers on a separate page</td></tr><tr><td><code>/vedu sua</code> + lesson</td><td>Edits only what you name and keeps the rest</td></tr><tr><td><code>/vedu ra-soat</code> + lesson</td><td>A list of problems with rule codes; changes nothing</td></tr><tr><td><code>/vedu word</code> + Markdown</td><td>Conversion to Word only</td></tr><tr><td><code>/vedu</code></td><td>The command list and the version</td></tr></table><p>Add these words when you need them:</p><table><tr><th>Word</th><th>Effect</th><th>Without it</th></tr><tr><td><code>du</code></td><td>Full 5512 frame, one line for redundant sections</td><td>Concise: filler is dropped</td></tr><tr><td><code>vanxuoi</code></td><td>Prose layout</td><td>Two-column table</td></tr><tr><td><code>tex</code></td><td>Also a LaTeX file (compile with XeLaTeX)</td><td>Word only</td></tr></table>' + cmd('/vedu 11 cấp số cộng 2 tiết du tex. Trường THPT Nguyễn Du, tổ Toán. Lớp yếu, thêm bài cơ bản.') + '<p>Anything you add after the command is a special request and has the highest priority. If the number of periods is missing the AI uses 1; if the textbook series is missing it uses Kết nối tri thức.</p>'] },
  { id: 'vedu-bai', nhom: 'vedu', vi: ['Làm một bài từ đầu đến cuối', '<ol><li><b>Đính kèm sách giáo khoa.</b> Chụp hoặc lấy PDF đúng các trang của bài, kéo vào khung chat. Không có sách giáo khoa thì AI tự ra đề và không ghi số trang, số bài.</li><li><b>Có mẫu của trường</b> thì kéo thêm file <code>.docx</code> đó vào.</li><li><b>Gõ lệnh.</b>' + cmd('/vedu 10 dấu của tam thức bậc hai 2 tiết. Sách giáo khoa và mẫu kế hoạch bài dạy của trường ở file đính kèm.') + '</li><li><b>Đợi AI làm.</b> Nó đọc khung và yêu cầu cần đạt lớp 10, viết bài, chạy bộ chuyển. Bộ chuyển kiểm tra luôn cấu trúc và in ra, ví dụ:<pre>GHI CHÚ: 1 chỗ cần tự chèn hình (tìm chữ "Chèn hình" trong file).\nCẦN XEM: Tổng thời gian các hoạt động là 97 phút, trong khi 2 tiết là 90 phút.</pre>Gặp dòng CẦN XEM, AI phải sửa rồi chạy lại trước khi đưa file.</li><li><b>Tải file Word.</b> Bấm vào công thức bất kì: phải hiện khung Equation, sửa được.</li><li><b>Đọc lại.</b> Tìm chữ <code>[cần kiểm tra</code> và <code>Chèn hình</code> trong Word, tự giải lại các bài, rồi tích theo <a href="#/ra-soat">Rà soát</a>.</li></ol>'],
    en: ['One lesson from start to finish', '<ol><li><b>Attach the textbook.</b> Photograph the pages of the lesson, or take them as a PDF, and drop them into the chat. Without a textbook the AI writes its own exercises and gives no page or exercise numbers.</li><li><b>If your school has a template,</b> drop that <code>.docx</code> in as well.</li><li><b>Type the command.</b>' + cmd('/vedu 10 dấu của tam thức bậc hai 2 tiết. Sách giáo khoa và mẫu kế hoạch bài dạy của trường ở file đính kèm.') + '</li><li><b>Let it work.</b> The AI reads the frame and the grade 10 outcomes, writes the lesson and runs the converter, which also checks the structure and prints lines such as:<pre>GHI CHÚ: 1 chỗ cần tự chèn hình (tìm chữ "Chèn hình" trong file).\nCẦN XEM: Tổng thời gian các hoạt động là 97 phút, trong khi 2 tiết là 90 phút.</pre>(One figure to insert; the activities add up to 97 minutes but 2 periods are 90.) On a CẦN XEM line the AI must fix the lesson and run it again before giving you the file.</li><li><b>Download the Word file.</b> Click any formula: the Equation box should appear and be editable.</li><li><b>Read it through.</b> Search for <code>[cần kiểm tra</code> and <code>Chèn hình</code> in Word, solve the exercises yourself, then use <a href="#/ra-soat">Review</a>.</li></ol>'] },
  { id: 'vedu-mau', nhom: 'vedu', vi: ['Dùng mẫu của trường', '<p>Đính kèm file mẫu <code>.docx</code> và nói đó là mẫu của trường. AI đọc đề mục của mẫu, viết theo đúng đề mục đó, rồi điền vào <b>bản sao</b> của file: font, lề, bảng, tên cột, chỗ kí tên giữ nguyên. Bài có nhiều hoạt động hơn mẫu thì khối hoạt động được nhân thêm.</p><p>Mẫu có mục Phẩm chất hay Thiết bị thì mục đó vẫn còn, kể cả khi bạn không ghi <code>du</code>.</p><p>Nếu một phần rơi nhầm chỗ, nói rõ mục nào ứng với mục nào:</p>' + cmd('Trong mẫu, cột "Nội dung ghi bảng" là sản phẩm dự kiến, mục "Rút kinh nghiệm" thì để trống. Xuất lại giúp mình.') + '<p>Dùng nhiều lần thì lưu file mẫu trong Project (Claude, ChatGPT) để khỏi đính kèm lại. Muốn tự nhìn và chỉnh cách ghép mục, dùng trang <a href="#/xuat">Xuất file</a>.</p>'],
    en: ['Using your school\'s template', '<p>Attach the template <code>.docx</code> and say that it is your school\'s. The AI reads its headings, writes to those headings and fills a <b>copy</b> of the file: fonts, margins, tables, column names and signature lines stay. If the lesson has more activities than the template, the activity block is duplicated.</p><p>Sections such as Phẩm chất or Thiết bị that exist in the template are kept even without <code>du</code>.</p><p>If something lands in the wrong place, say which section matches which:</p>' + cmd('Trong mẫu, cột "Nội dung ghi bảng" là sản phẩm dự kiến, mục "Rút kinh nghiệm" thì để trống. Xuất lại giúp mình.') + '<p>For repeated use, keep the template in a Project (Claude, ChatGPT) so you need not attach it again. To see and adjust the matching yourself, use <a href="#/xuat">Export</a>.</p>'] },
  { id: 'vedu-sua', nhom: 'vedu', vi: ['Sửa, rà soát, đổi sang Word', '<p>Nhắn tiếp trong cùng cuộc trò chuyện là nhanh nhất, vì AI còn giữ bản gốc:</p>' + cmd('/vedu sua hoạt động 3: thay câu 2 bằng một bài có tham số, giữ thời gian 25 phút') + cmd('/vedu sua bỏ phần vận dụng, dồn thời gian cho luyện tập') + '<p>Có bài cũ, muốn biết sai ở đâu mà chưa muốn sửa:</p>' + cmd('/vedu ra-soat file đính kèm') + '<p>AI trả về từng vấn đề kèm mã như <a href="#/quy-tac/HD-02">HD-02</a>; mở mã đó trên trang này để xem giải thích.</p><p>Có sẵn bài dạng Markdown từ AI khác:</p>' + cmd('/vedu word') + '<p class="note">Bài cũ dạng Word: AI đọc được chữ, nhưng công thức Equation có thể mất cấu trúc khi đọc. Hãy so lại công thức sau khi sửa. Bài do vedu tạo thì nên giữ cả file <code>.md</code> để sửa cho chắc.</p>'],
    en: ['Edit, review, convert to Word', '<p>The quickest way is to continue in the same chat, where the AI still has the original:</p>' + cmd('/vedu sua hoạt động 3: thay câu 2 bằng một bài có tham số, giữ thời gian 25 phút') + cmd('/vedu sua bỏ phần vận dụng, dồn thời gian cho luyện tập') + '<p>To find the problems in an old lesson without changing it:</p>' + cmd('/vedu ra-soat file đính kèm') + '<p>The AI lists each problem with a code such as <a href="#/quy-tac/HD-02">HD-02</a>; open that code here for the explanation.</p><p>For a Markdown lesson from another AI:</p>' + cmd('/vedu word') + '<p class="note">With an old Word lesson the AI can read the text, but Equation formulas may lose their structure. Compare the formulas after editing. For lessons made by vedu, keep the <code>.md</code> file too; it is the safest one to edit.</p>'] },
  { id: 'vedu-loi', nhom: 'vedu', vi: ['Khi không như ý', '<table><tr><th>Hiện tượng</th><th>Cách xử lí</th></tr><tr><td>Gõ <code>/vedu</code> mà AI không hiểu</td><td>Kiểm tra skill đã bật chưa, mở cuộc trò chuyện mới. Hoặc viết thành câu: "Dùng skill vedu, soạn bài ... lớp ..., ... tiết".</td></tr><tr><td>AI viết cả bài ra khung chat, không có file</td><td>Nhắn: "Chạy scripts/convert.cjs và đưa mình file .docx".</td></tr><tr><td>AI nói không chạy được mã, hoặc không có Node</td><td>Bảo AI đưa bản Markdown, dán vào <a href="#/xuat">Xuất file</a> rồi tải Word.</td></tr><tr><td>Công thức trong Word là ảnh hoặc còn dấu <code>$</code></td><td>AI đã tự tạo file thay vì dùng bộ chuyển. Nhắn như dòng thứ hai của bảng này.</td></tr><tr><td>Vẫn còn phẩm chất, trò chơi, câu mẫu</td><td>Xem bạn có ghi <code>du</code> không, hoặc mẫu của trường có mục đó. Không thì nhắn: "/vedu sua lược phần thừa theo kiểu Gọn".</td></tr><tr><td>Thiếu mục tổ chuyên môn cần</td><td>Thêm <code>du</code>, hoặc đính kèm mẫu của trường.</td></tr><tr><td>Đáp số sai</td><td>Nhắn: "Giải lại câu ... bằng cách khác rồi so hai kết quả". Luôn tự kiểm tra trước khi dạy.</td></tr><tr><td>Bảng biến thiên hiện thành chữ</td><td>Khối bảng sai số ô. Nhắn: "Sửa khối bbt theo TB-03 rồi xuất lại".</td></tr></table>'],
    en: ['When something goes wrong', '<table><tr><th>What you see</th><th>What to do</th></tr><tr><td>The AI does not understand <code>/vedu</code></td><td>Check that the skill is on and start a new chat. Or write a sentence: "Dùng skill vedu, soạn bài ... lớp ..., ... tiết".</td></tr><tr><td>The whole lesson appears in the chat and there is no file</td><td>Reply: "Chạy scripts/convert.cjs và đưa mình file .docx".</td></tr><tr><td>The AI says it cannot run code or has no Node</td><td>Ask for the Markdown, paste it into <a href="#/xuat">Export</a> and download the Word file.</td></tr><tr><td>Formulas in Word are pictures or still have <code>$</code> signs</td><td>The AI made the file itself instead of using the converter. Reply as in the second row.</td></tr><tr><td>Qualities, games or stock phrases are still there</td><td>Check whether you typed <code>du</code> or your school\'s template has that section. If not, reply: "/vedu sua lược phần thừa theo kiểu Gọn".</td></tr><tr><td>A section your department needs is missing</td><td>Add <code>du</code>, or attach the school\'s template.</td></tr><tr><td>A wrong answer</td><td>Reply: "Giải lại câu ... bằng cách khác rồi so hai kết quả". Always check the solutions yourself before teaching.</td></tr><tr><td>A variation table appears as plain text</td><td>The block has the wrong number of cells. Reply: "Sửa khối bbt theo TB-03 rồi xuất lại".</td></tr></table>'] }
];
HOWTO.push(...VEDU_HOWTO);

/* ============================================================ CHUỖI GIAO DIỆN: khoá: [Việt, Anh] */
const UI = {
  hd_chung: ['Dùng trang này', 'Using this site'], hd_vedu: ['Dùng lệnh /vedu', 'Using /vedu'],
  tagline: ['Soạn kế hoạch bài dạy Toán với AI của bạn', 'Math lesson plans for your AI'], menu: ['Menu', 'Menu'], theme: ['Đổi giao diện sáng, tối', 'Switch light or dark'], lang: ['VI: đang dùng tiếng Việt. Switch to English', 'EN: using English. Chuyển sang tiếng Việt'],
  search: ['Tìm quy tắc, yêu cầu cần đạt, văn bản', 'Search rules, outcomes, documents'], noresult: ['Không có kết quả', 'No results'], skip: ['Tới nội dung', 'Skip to content'],
  n_huongdan: ['Hướng dẫn', 'Guide'], n_ai: ['AI prompt', 'AI prompt'], n_xuat: ['Xuất file', 'Export'], n_mau: ['Mẫu', 'Templates'], n_quytac: ['Quy tắc', 'Rules'], n_yccd: ['Yêu cầu cần đạt', 'Outcomes'], n_vanban: ['Văn bản', 'Documents'], n_rasoat: ['Rà soát', 'Review'], n_nhatky: ['Nhật ký', 'Changelog'],
  g_lam: ['Làm bài', 'Make'], g_tra: ['Tra cứu', 'Reference'], g_khac: ['Trang này', 'This site'],
  copy: ['Copy', 'Copy'], copied: ['Đã copy', 'Copied'], copyfail: ['Không copy được, hãy chọn và copy tay', 'Copy failed, select the text and copy it'], download: ['Tải', 'Download'], all: ['Tất cả', 'All'], none: ['Bỏ chọn', 'Clear'],
  vionly: ['', 'Professional content is in Vietnamese only.'],
  rule_dont: ['Không nên', 'Don\'t'], rule_do: ['Nên', 'Do'], rule_basis: ['Căn cứ', 'Based on'], rule_rel: ['Văn bản liên quan', 'Related document'], stale: ['Cần rà soát', 'Needs review'], stale_t: ['Văn bản làm căn cứ đã thay đổi sau khi mục này được soạn', 'The document behind this item has changed since it was written'],
  xm: ['Đang xác minh', 'Being verified'], tt_hl: ['Còn hiệu lực', 'In force'], tt_mp: ['Đã sửa đổi một phần', 'Partly amended'], tt_dt: ['Dự thảo', 'Draft'], tt_ch: ['Chưa tới ngày hiệu lực', 'Not yet in force'],
  d_open: ['Mở nguồn chính thức', 'Open official source'], d_second: ['Nguồn phụ', 'Secondary source'], d_issued: ['Ban hành', 'Issued'], d_from: ['Hiệu lực', 'In force from'], d_checked: ['Kiểm tra', 'Checked'], d_amended: ['Được sửa bởi', 'Amended by'], d_amends: ['Sửa đổi', 'Amends'], d_math: ['Với kế hoạch bài dạy Toán', 'For Math lesson plans'], d_used: ['Mục dựa vào văn bản này', 'Items based on this document'],
  d_intro: ['Mỗi văn bản có link tới nguồn để bạn tự kiểm tra. Tóm tắt trên trang không thay cho bản gốc.', 'Every document links to its source so you can check it yourself. The summaries do not replace the originals.'],
  d_oldcheck: ['Đã hơn 6 tháng chưa kiểm tra lại văn bản này. Hãy mở nguồn trước khi dùng.', 'This document has not been checked for more than 6 months. Open the source before relying on it.'],
  diff_t: ['Thay đổi văn bản từ', 'Document changes since'], diff_none: ['Không có văn bản nào thay đổi từ mốc này.', 'No documents have changed since this date.'], k_them: ['Thêm', 'Added'], k_sua: ['Sửa', 'Changed'], k_het: ['Hết hiệu lực', 'Expired'],
  l_docs: ['Văn bản', 'Documents'], l_affect: ['Mục cần rà theo', 'Items to review'], l_compare: ['Xem thay đổi từ bản này', 'See changes since this version'],
  y_intro: ['Trích nguyên văn Chương trình môn Toán, Thông tư 32/2018/TT-BGDĐT, giữ cả lỗi gõ của bản gốc. Phần hoạt động thực hành và trải nghiệm không có ở đây. Tích các yêu cầu bài bạn dạy rồi chuyển sang prompt.', 'Quoted from the Math curriculum, Circular 32/2018/TT-BGDĐT, in Vietnamese, including typos in the original. Practical activity sections are not included. Tick what your lesson covers, then send it to the prompt.'],
  y_draft: ['Bộ GDĐT đang lấy ý kiến dự thảo chỉnh sửa chương trình. Bản dưới đây là bản đang có hiệu lực.', 'The Ministry is consulting on a revised curriculum. The text below is the version in force.'], y_draftlink: ['Xem dự thảo', 'See the draft'],
  y_grade: ['Lớp', 'Grade'], y_picked: ['đã chọn', 'selected'], y_toprompt: ['Đưa vào prompt', 'Use in prompt'], y_page: ['trang', 'page'], y_filter: ['Lọc theo chữ, ví dụ: tam thức', 'Filter by text'], y_copy: ['Copy các câu đã chọn', 'Copy selected'],
  a_intro: ['Trang này không gọi AI. Hãy copy prompt và dán vào AI của bạn.', 'This page does not call any AI. Copy the prompt and paste it into yours.'], a_lesson: ['Bài dạy', 'Lesson'], a_type: ['Loại', 'Type'], a_grade: ['Lớp', 'Grade'], a_topic: ['Nội dung trong chương trình', 'Curriculum topic'], a_topicnone: ['Chọn nội dung', 'Choose a topic'], a_name: ['Tên bài', 'Lesson title'], a_periods: ['Số tiết', 'Periods'], a_book: ['Bộ sách', 'Textbook series'],
  a_outcomes: ['Yêu cầu cần đạt', 'Outcomes'], a_nooutcome: ['Chọn nội dung ở trên để lấy yêu cầu cần đạt, hoặc chọn ở trang', 'Choose a topic above to load its outcomes, or pick them on'], a_style: ['Kiểu', 'Style'], a_gon: ['Gọn', 'Concise'], a_du: ['Đủ khung', 'Full frame'], a_gonnote: ['Gọn lược bớt so với khung Công văn 5512.', 'Concise trims the 5512 frame.'],
  a_layout: ['Trình bày', 'Layout'], a_bang: ['Bảng 2 cột', '2-column table'], a_van: ['Văn xuôi', 'Prose'], a_return: ['AI trả về', 'The AI returns'], a_word: ['File Word', 'Word file'], a_wordnote: ['Chất lượng công thức trong file tuỳ vào AI bạn dùng. Có mẫu của trường thì đính kèm cả file đó vào khung chat.', 'Formula quality depends on your AI. If you have a school template, attach that file in the chat too.'],
  a_more: ['Thông tin trường và yêu cầu riêng', 'School details and special requests'], a_school: ['Trường', 'School'], a_dept: ['Tổ', 'Department'], a_teacher: ['Giáo viên', 'Teacher'], a_extra: ['Yêu cầu riêng', 'Special requests'], a_extraph: ['Ví dụ: lớp yếu, thêm bài cơ bản; có dùng GeoGebra ở hoạt động 2', 'For example: a weak class, more basic exercises'],
  a_copy: ['Copy prompt', 'Copy prompt'], a_preview: ['Prompt', 'Prompt'], a_chars: ['ký tự', 'characters'], a_skill: ['Tải skill (.zip)', 'Download skill (.zip)'], a_skillt: ['Dùng skill /vedu', 'Use the /vedu skill'], a_skilld: ['Cài một lần, sau đó gõ /vedu 10 dấu tam thức bậc hai 2 tiết. AI chỉ viết nội dung, file Word do bộ chuyển của trang dựng.', 'Install once, then type /vedu 10 dấu tam thức bậc hai 2 tiết. The AI only writes the content; this site\'s converter builds the Word file.'],
  a_link: ['Copy link cho AI', 'Copy link for AI'], a_linkd: ['Cho AI đọc được web: một dòng trỏ tới bộ quy tắc và khung.', 'For an AI that can browse: one line that points to the rules and frame.'], a_next: ['AI trả lời xong, dán vào Xuất file', 'When the AI answers, paste it into Export'],
  t_title: ['Mẫu của trường', 'School template'], t_pick: ['Chọn file .docx', 'Choose a .docx file'], t_none: ['Có mẫu riêng thì chọn ở đây để được ưu tiên.', 'If your school has its own template, choose it here and it comes first.'], t_change: ['Đổi file', 'Change file'], t_remove: ['Bỏ mẫu', 'Remove'], t_outline: ['Dàn ý nhận ra được', 'Detected outline'], t_fix: ['Chỗ nào ghép sai thì chọn lại.', 'If something is matched wrongly, choose again.'], t_skip: ['Bỏ qua', 'Skip'], t_custom: ['Mục riêng của trường', 'School\'s own section'],
  t_remember: ['Nhớ mẫu này trên máy', 'Remember on this device'], t_big: ['File quá lớn để nhớ, chỉ dùng trong lần này.', 'Too large to remember; it is used for this visit only.'], t_reading: ['Đang đọc', 'Reading'], t_acts: ['khối hoạt động', 'activity blocks'], t_local: ['File được đọc trên máy của bạn, không gửi đi.', 'The file is read on your computer and not sent anywhere.'], t_nothing: ['Không nhận ra đề mục nào. File vẫn dùng được làm nền, nhưng nội dung sẽ nằm cuối file.', 'No headings were recognised. The file can still be used as a base, but the content will go to the end.'],
  x_intro: ['Dán câu trả lời của AI vào ô Markdown. Việc đổi sang Word và LaTeX chạy trên máy của bạn, không gửi đi đâu.', 'Paste the AI\'s answer into the Markdown box. Conversion to Word and LaTeX runs on your computer; nothing is sent.'], x_src: ['Markdown từ AI', 'Markdown from the AI'], x_ph: ['Dán vào đây', 'Paste here'], x_prev: ['Xem trước', 'Preview'], x_sample: ['Thử ví dụ', 'Try an example'], x_clear: ['Xoá', 'Clear'], x_open: ['Mở file .md', 'Open .md file'],
  x_docx: ['Tải .docx', 'Download .docx'], x_tex: ['Tải .tex', 'Download .tex'], x_empty: ['Bản xem trước hiện ở đây.', 'The preview appears here.'], x_auto: ['Theo bài', 'As written'], x_ok: ['Không thấy vấn đề về cấu trúc. Hãy tự kiểm tra lời giải.', 'No structural problems found. Please check the solutions yourself.'], x_eq: ['công thức', 'formulas'], x_acts: ['hoạt động', 'activities'], x_done: ['Đã tạo', 'Created'], x_fail: ['Không tạo được file', 'Could not create the file'],
  x_old: ['Bài này soạn theo', 'This lesson was made with'], x_oldnow: ['Trang đang dùng', 'This site now uses'], x_olddocs: ['Văn bản đã đổi', 'Changed documents'], x_oldsee: ['Xem chi tiết', 'See details'], x_tplused: ['Điền vào mẫu', 'Filled into'], x_prevtpl: ['Bản xem trước theo khung của trang; file tải về dùng định dạng của mẫu trường.', 'The preview uses this site\'s layout; the downloaded file uses your school\'s formatting.'], x_undo: ['Hoàn tác', 'Undo'], x_cleared: ['Đã xoá bài đang dán', 'Cleared the pasted lesson'],
  m_blank: ['Mẫu trống', 'Blank'], m_sample: ['Ví dụ điền sẵn', 'Filled example'], m_use: ['Mở trong Xuất file', 'Open in Export'], m_based: ['Dựa trên', 'Based on'],
  r_pit: ['Lỗi thường gặp', 'Common mistakes'], r_check: ['Trước khi nộp', 'Before you submit'], r_fix: ['Cách sửa', 'Fix'], r_reset: ['Bỏ dấu tích', 'Clear ticks'], r_done: ['đã xong', 'done'], r_rule: ['Quy tắc', 'Rule'],
  notfound: ['Không có trang này.', 'This page does not exist.'], cdn: ['Chưa tải được thư viện hiển thị công thức; công thức hiện dạng LaTeX. File xuất vẫn đúng.', 'The formula display library did not load, so formulas appear as LaTeX. Exported files are not affected.']
};

/* Thông báo của js/core.js sang tiếng Anh: [mẫu, bản dịch]. Tên đề mục trong bài giữ nguyên tiếng Việt. */
const MSG_EN = [
  [/^Văn bản không có dấu # ở đề mục; đã tự nhận (\d+) đề mục\.$/, 'The text has no # before its headings; $1 headings were detected automatically.'],
  [/^Khối (\S+) sai số ô, giữ nguyên chữ: (.*)$/s, 'The $1 block has the wrong number of cells, kept as text: $2'],
  [/^Lệnh LaTeX chưa hỗ trợ khi xuất Word \(giữ nguyên chữ\): (.*)$/s, 'LaTeX commands not supported in Word export (kept as text): $1'],
  [/^Chưa thấy đề mục nào.*$/, 'No headings found. Paste the AI\'s Markdown answer as it is.'], [/^Thiếu tên bài .*$/, 'The lesson title is missing (the "bai:" line at the top).'], [/^Thiếu mục (.*)\.$/, 'Missing section: $1.'],
  [/^Không có hoạt động nào .*$/, 'No activities found (headings such as "Hoạt động 1: ...").'], [/^Mục trống: (.*)\.$/, 'Empty section: $1.'], [/^Bản Gọn vẫn còn phần thừa: (.*)$/, 'The concise version still has filler: $1'],
  [/^Còn chữ viết tắt: (.*?)\. Nên viết đủ.*$/s, 'Abbreviations found: $1. Spell them out.'],
  [/^Mục tiêu còn từ mơ hồ \((.*?)\): (.*)\. Nêu rõ học sinh làm được gì.*$/s, 'Vague words in the objectives ($1): $2. Say what students can do, for example "Tính được tích phân".'],
  [/^Tổng thời gian các hoạt động là (\d+) phút, trong khi (\d+) tiết là (\d+) phút\.$/, 'The activities add up to $1 minutes, but $2 period(s) is $3 minutes.'], [/^(\d+) chỗ AI không chắc.*$/, '$1 place(s) the AI was unsure about, marked "[cần kiểm tra ...]".'], [/^(\d+) chỗ cần tự chèn hình.*$/, '$1 figure(s) for you to insert (search for "Chèn hình" in the file).'],
  [/^File giải nén quá lớn\.$/, 'The file is too large when unpacked.'], [/^Không phải file \.docx .*$/, 'This is not a .docx file (its zip structure cannot be read).'], [/^File \.docx bị hỏng\.$/, 'The .docx file is damaged.'], [/^File \.docx dùng kiểu nén lạ\.$/, 'The .docx file uses an unknown compression.'],
  [/^Không đọc được nội dung file mẫu.*$/, 'The template could not be read. Open it in Word and save it again as .docx.'], [/^File lưu kiểu "Strict.*$/, 'The file is saved as "Strict Open XML". Save it again as "Word Document (.docx)".'], [/^File mẫu quá lớn.*$/, 'The template is too large (15 MB at most).'],
  [/^Đây là file \.doc cũ.*$/, 'This is an old .doc file or it has a password. Open it in Word and save it as .docx.'], [/^Không phải file Word \.docx\.$/, 'This is not a Word .docx file.'], [/^File có macro.*$/, 'Files with macros are not accepted. Save it as a normal .docx.'],
  [/^Không thấy chỗ ghi tên bài trong mẫu; hãy tự điền: (.*)$/, 'The template has no place for the lesson title; fill it in yourself: $1'], [/^Mẫu còn ô chưa có thông tin: (.*)$/, 'Template fields still empty: $1'], [/^Không tìm được chỗ trong mẫu, đã để cuối file: (.*)$/, 'No place in the template, put at the end of the file: $1'],
  [/^Mục của mẫu còn trống: (.*)$/, 'Template sections left empty: $1'], [/^Đã bỏ hoặc thay chữ có sẵn trong mẫu: (.*)$/, 'Text already in the template was removed or replaced: $1'], [/^Mẫu không có mục "(.*)"; đã đặt vào trong hoạt động \((\d+) hoạt động\)\.$/, 'The template has no "$1" section; it was placed inside the activity ($2 activities).'],
  [/^(.*): thiếu (.*)\.$/, '$1: missing $2.']
];
function msgEn(s) { for (const [re, to] of MSG_EN) if (re.test(s)) return s.replace(re, to); return s; }

const api = { MSG_EN, msgEn, VER, verText, SITE, DOCS, TT, LOG, docOf, basis, stale, changesSince, parseVer, GROUPS, LOAI, RULES, PITFALLS, CHECK, TPL, VD, tplMd, LOAIBAI, skeleton, aiRules, buildPrompt, HOWTO, UI };
if (typeof module === 'object' && module.exports) module.exports = api; else root.VDATA = api;
})(typeof self !== 'undefined' ? self : globalThis);
