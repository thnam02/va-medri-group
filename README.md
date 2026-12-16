# VA-MedRI Group

Website của VA-MedRI Group (Vietnam–Australia Medical Research and Innovation Group) — nhóm nghiên cứu khoa học và đổi mới sáng tạo liên ngành giữa Hội Sinh viên Việt Nam tại Australia (SVAU) và Đoàn Thanh niên – Hội Sinh viên Trường Đại học Y Hà Nội. Trình bày theo kiểu một research group: hướng nghiên cứu, dự án, kết quả, con người, tin tức, Quỹ MEDSEED. Site tĩnh dựng bằng Astro 7, nội dung sửa qua trang quản trị Sveltia CMS, chạy trên GitHub Pages tại https://vamri-group.com.

> Tên nhóm, dòng trực thuộc và màu nhấn sửa trong `src/content/settings/site.yml` (hoặc trang quản trị → Cài đặt chung). Bố cục bám theo hai web VinUni CEI và VinUni-Illinois Smart Health Center: font Montserrat, header trắng, hero có địa cầu Việt Nam – Australia, tiêu đề mục in hoa có gạch chân, thẻ trắng góc vuông đổ bóng. Màu theo nhận diện SVAU × Trường ĐH Y Hà Nội: hero xanh Y Hà Nội, nhãn mục đỏ thẫm, dải đỏ thẫm – cam – vàng của SVAU ở gạch chân tiêu đề và footer (xem `src/styles/tokens.css`).

## Chạy trên máy

Cần Node 24 (xem `.node-version`).

```bash
npm install
npm run dev        # http://localhost:4322
npm run verify     # kiểm tra kiểu + nội dung + build theo https://vamri-group.com + kiểm tra dist/, giống CI
```

Các lệnh khác:

- `npm run check`: kiểu và schema.
- `npm run check:content`: slug, bản dịch, tham chiếu, vai trò trong dự án, màu nhấn, chữ tạm.
- `npm run build`: build ra `dist/` (chạy ở gốc `/`); `npm run build:site`: build cho web thật ở https://vamri-group.com (gốc tên miền).
- `npm run check:dist`: sau khi build, kiểm tra mọi link nội bộ trỏ tới file có thật, mỗi trang có h1/title/description, không còn chữ tạm.
- `npm run og`: làm lại ảnh chia sẻ mạng xã hội trong `public/og/` (chữ ở `scripts/og/cards.mjs`, cần Google Chrome).
- `npm run preview`: xem bản build.

## Cấu trúc

```
src/content.config.ts     schema của mọi loại nội dung
src/content/              toàn bộ nội dung (trang quản trị ghi vào đây)
src/i18n/routes.ts        bản đồ đường dẫn VI ↔ EN, route()/withBase()/areaUrl()
src/i18n/ui.ts            chữ giao diện hai ngôn ngữ
src/lib/                  hàm đọc nội dung, trích dẫn (citation.ts), SEO (seo.ts), ngày giờ, icon
src/styles/tokens.css     màu, chữ, khoảng cách (design tokens)
src/components/           header, footer, thẻ dự án, nhãn trạng thái…
src/views/                bố cục từng loại trang, dùng chung cho VI và EN (PersonView = trang hồ sơ thành viên)
src/pages/                đường dẫn: tiếng Việt ở gốc, tiếng Anh trong en/
public/admin/             trang quản trị (config.yml)
scripts/                  copy CMS, kiểm tra nội dung và dist/, ảnh chia sẻ (og/), logo (logo/)
```

## Quy ước nội dung

- **Bài dài** (dự án, tin tức): mỗi mục là một thư mục `<slug>/` gồm `index.vi.md` (bắt buộc, chứa toàn bộ dữ liệu) và `index.en.md` (chỉ cần tiêu đề, tóm tắt, thân bài). Chưa có bản EN thì trang tiếng Anh hiện bản tiếng Việt kèm ghi chú.
- **Dữ liệu ngắn** (hướng nghiên cứu, kết quả): một file `<slug>.yml`; trường tiếng Anh đặt cạnh trường tiếng Việt với hậu tố `_en` (`name` / `name_en`).
- **Thành viên, đối tác**: `<slug>/index.md` chỉ có frontmatter, ảnh đặt cùng thư mục. Ảnh chân dung chỉ hiện khi `photoConsent: true`. Để các thẻ trông đồng bộ, ảnh nên là ảnh dọc tỉ lệ 4:5, rộng từ 800px, chụp từ ngang vai trở lên, khuôn mặt ở phần trên khung, nền sáng và trơn. Cựu thành viên (không có vai trò trong nhiệm kỳ hiện tại) hiện ở cuối trang Thành viên, kèm nơi đang làm hoặc học lấy từ `position` và `affiliation`: nhớ cập nhật hai trường này khi họ chuyển nơi.
- **Trang hồ sơ thành viên** (`/thanh-vien/<slug>/`, `/en/people/<slug>/`) chỉ sinh cho người đã tự điền ít nhất một mục: chức vụ (`position`), giới thiệu (`bio`), ảnh đã đồng ý, lĩnh vực quan tâm (`interests`), học vấn (`education`), nhiệm vụ KH&CN các cấp (`grants`), công bố tiêu biểu (`publications`), sách chuyên khảo, giáo trình (`books`), sáng chế (`patents`), giải thưởng (`awards`), liên kết (`links`). Người chỉ có tên và vai trò vẫn hiện trong danh sách nhưng không có trang và nút "Xem hồ sơ" (`hasProfile()` trong `src/lib/content.ts`). Ghi chép tự gom từ mục Tin tức khi người đó được gắn tên tác giả. Dự án của nhóm chỉ hiện trên hồ sơ khi đã đăng ký thành đề tài (có `level`) và người đó có tên trong nhóm thực hiện. `grants` là đề tài, nhiệm vụ ngoài nhóm (tên, mã số, cấp, cơ quan quản lý, vai trò, thời gian, tình trạng, xếp loại nghiệm thu), hiện ở mục "Nhiệm vụ KH&CN các cấp" chia hai nhóm Chủ nhiệm / Tham gia cùng với các dự án đó; không rõ vai trò thì bỏ trống `role`, không rõ cấp thì bỏ trống `level`. `books` là sách chuyên khảo, giáo trình, mỗi mục một trích dẫn đầy đủ; chương sách ghi ở `publications`. Mục nào trống thì ẩn. Mẫu điền đầy đủ: `src/content/people/ho-so-mau/index.md` (`sample: true`), xem khi chạy trên máy ở `http://localhost:4322/thanh-vien/ho-so-mau/`; hồ sơ mẫu không vào danh sách, số liệu hay bản build thật. Muốn tạm ẩn một người thì thêm `hidden: true` vào hồ sơ: người đó không hiện ở danh sách, trang chủ, số liệu, nhóm thực hiện và không có trang hồ sơ; xoá dòng đó để hiện lại.
- **Giải thưởng, khen thưởng trong hồ sơ** (`awards`, `awards_en`; thống nhất ngày 11/12/2026, theo các hình thức khen thưởng của Luật Thi đua, khen thưởng 2022, cách viết hoa của Nghị định 30/2020/NĐ-CP và cột "Hình thức và nội dung giải thưởng, Năm" của mẫu lý lịch khoa học):
  - Mỗi mục một hình thức, một dòng `Năm · Hình thức, nội dung`. Một dòng cũ gộp hai hình thức (giải và bằng khen đi kèm, bằng khen của hai cơ quan) thì tách thành hai mục.
  - Năm là năm khen thưởng, trao giải; nhiều lần trong một giai đoạn ghi `2019–2024`; danh hiệu xét theo năm học ghi năm học (`2025–2026`). Không rõ năm thì bỏ năm, không đoán. Năm đã ở đầu dòng thì không nhắc lại trong phần chữ (trừ năm học, nhiệm kỳ của thành tích hoặc năm là một phần tên cuộc thi).
  - Khen thưởng: `Bằng khen của <chức danh người đứng đầu hoặc cơ quan> về thành tích …`, `Giấy khen của …`, `Kỷ niệm chương “…” của …`, `Danh hiệu “…” cấp …, <cơ quan công nhận>`. Ghi đủ chức danh và tên cơ quan, không viết tắt: Thủ tướng Chính phủ; Bộ trưởng Bộ Y tế; Chủ tịch Ủy ban nhân dân tỉnh Bắc Ninh; Hiệu trưởng Trường Đại học Y Hà Nội; Đại sứ Đặc mệnh toàn quyền Việt Nam tại Australia; Ban Chấp hành Trung ương Đoàn Thanh niên Cộng sản Hồ Chí Minh; Ban Chấp hành Trung ương Hội Sinh viên Việt Nam; Ban Chấp hành Hội Sinh viên Việt Nam thành phố Hà Nội; Ủy ban Trung ương Hội Liên hiệp Thanh niên Việt Nam.
  - Giải thưởng: `Giải <hạng>, <tên đầy đủ hội nghị, cuộc thi>`, không ghi thêm vai trò trong ngoặc như "(nhóm nghiên cứu)", "(đội thi)", "(hướng dẫn nhóm sinh viên)", và nội dung bằng khen, giấy khen ghi "về thành tích đạt Giải …" chứ không ghi "của nhóm nghiên cứu", "của đội thi" (bỏ theo yêu cầu ngày 11/12/2026). Giải có tên riêng: `Giải thưởng “…”, <đơn vị trao>`; học bổng: `Học bổng <tên>, <đơn vị cấp>`; huy chương thi quốc tế: `Huy chương Đồng, Olympic …`. Tên dự án dự thi ghi `, dự án <tên>` ở cuối.
  - Viết hoa theo Nghị định 30/2020/NĐ-CP: hạng giải (Giải Nhất, Nhì, Ba, Khuyến khích; Huy chương Đồng), tên cơ quan, tổ chức; danh từ chung chỉ đơn vị hành chính viết thường (tỉnh Bắc Ninh, thành phố Hà Nội). Lần tổ chức ghi số La Mã (lần thứ XXIII). Tên danh hiệu, giải thưởng, kỷ niệm chương đặt trong ngoặc kép như văn bản trao tặng (“Sinh viên 5 tốt”, “Nhà giáo ưu tú”, “Thanh niên sống đẹp”, “Vì sức khỏe nhân dân”).
  - Thứ tự giải thưởng: mới nhất ở trên (giai đoạn xếp theo năm cuối), không rõ năm ở cuối.
  - Thứ tự khen thưởng (sắp ngày 11/12/2026): theo cấp quyết định khen thưởng từ cao xuống thấp như thẩm quyền trong Luật Thi đua, khen thưởng 2022, không theo năm:
    1. Chủ tịch nước: huân chương, huy chương, danh hiệu vinh dự nhà nước ("Nhà giáo ưu tú"…);
    2. Thủ tướng Chính phủ: Bằng khen của Thủ tướng Chính phủ, Chiến sĩ thi đua toàn quốc;
    3. bộ, ngành trung ương, tỉnh, theo thứ tự "bộ, ban, ngành, tỉnh" của Luật: bộ trưởng → cơ quan trung ương của đoàn thể (Đoàn Thanh niên Cộng sản Hồ Chí Minh, Hội Liên hiệp Thanh niên Việt Nam, Hội Sinh viên Việt Nam, Hội Thầy thuốc trẻ Việt Nam) → chủ tịch ủy ban nhân dân tỉnh, thành phố;
    4. đoàn thể cấp tỉnh, thành phố và tương đương (Thành đoàn Hà Nội, Hội Sinh viên Việt Nam thành phố Hà Nội, Hội Sinh viên Việt Nam tại Australia), danh hiệu cấp Thủ đô, cấp thành phố;
    5. giấy khen của thủ trưởng cơ quan, đơn vị (Đại sứ, Giám đốc Công an thành phố, Hiệu trưởng…), rồi giấy khen của hội.

    Trong cùng một cấp, như mẫu báo cáo thành tích kèm Nghị định 98/2023/NĐ-CP (danh hiệu thi đua trước, hình thức khen thưởng sau) và thứ tự hình thức trong Luật: danh hiệu → kỷ niệm chương → bằng khen; cùng hình thức, cùng cơ quan thì năm mới trước, không rõ năm sau. Trong file, các mục giải thưởng ghi trước, khen thưởng ghi sau theo đúng thứ tự này.
  - Bản tiếng Anh cùng số mục, cùng thứ tự: Bằng khen là `Certificate of Merit from …`, Giấy khen là `Certificate of Commendation from …`, kỷ niệm chương là `“…” Commemorative Medal from …`, danh hiệu là `Title of “…”`, giải là `First Prize`, `Second Prize`, `Third Prize`, `Encouragement Award` không kèm `(research team)`, `(team)`; Hội Sinh viên Việt Nam là Vietnam Students’ Association.
  - Trang hồ sơ in đậm hình thức (với bằng khen, giấy khen chỉ hai chữ đầu), đưa năm vào ngoặc cuối dòng và chia hai nhóm Giải thưởng / Khen thưởng theo chữ đầu dòng bản tiếng Việt.
- **Nơi thành viên học tập, công tác** (`src/content/institutions/<slug>.yml`): trường, viện, bệnh viện nơi thành viên học tập, làm việc, kèm thành phố, nước (`vn`/`au`) và tọa độ khuôn viên chính. Bản đồ cơ sở ở trang chủ và số "cơ sở nghiên cứu" đã bỏ (05/12/2026, để không bị hiểu nhầm là cơ sở nghiên cứu của nhóm); dữ liệu này hiện chỉ dùng cho các cung nối Hà Nội – Australia trên địa cầu ở trang chủ và ảnh chia sẻ (thành phố Australia có thành viên). Thành viên được tính vào cơ sở khi phần sau dấu phẩy cuối của một đơn vị trong `affiliation` trùng một tên trong `match` (ví dụ "Trường Điện – Điện tử, Đại học Công nghiệp Hà Nội" khớp `Đại học Công nghiệp Hà Nội`). Thêm thành viên ở cơ sở mới thì thêm file cơ sở đó; `npm run verify` cảnh báo các đơn vị chưa khớp.
- **Slug**: chữ thường không dấu, nối bằng gạch ngang (`dien-mat-troi`), dùng chung cho hai ngôn ngữ.
- **Số liệu trang chủ** tự đếm từ nội dung; không gõ tay. "Thành viên" là người có vai trò thành viên (`roles.group: member`, trước 16/12/2026 gọi là nghiên cứu viên; từ 05/12/2026 nhóm không dùng vai trò nghiên cứu viên chính `lead`); người hướng dẫn khoa học (`roles.group: mentor`) đếm riêng, và có mục riêng trên trang chủ. Trưởng nhóm nghiên cứu ghi thêm vai trò `roles.group: leader` (không cần chức danh) bên cạnh vai trò đang có: trang Thành viên có mục riêng trên cùng, trang chủ đặt người này đầu mục Người hướng dẫn.
- **Kết quả** (`src/content/outputs/`) là danh sách chính thức các công bố và giải thưởng của nhóm: trang Kết quả, khối "Công bố và giải thưởng" trên trang chủ, số liệu, trang dự án và hồ sơ đều đọc từ đây. Tác giả ghi đúng thứ tự trên bài (`B. M. Tran, D. H. Tran`); tiêu đề giữ ngôn ngữ gốc, thêm `title_en` khi tiêu đề là tiếng Việt; bài preprint dùng `type: preprint` (không tính vào số công bố). Danh sách `publications`/`patents`/`awards` trong hồ sơ là phần tự chọn của từng người, có thể gồm cả công bố ngoài nhóm. Mỗi mục `publications` (và mỗi bài trong Kết quả) ghi được xếp hạng nơi công bố: `quartile` (phân hạng Scimago cao nhất của tạp chí), `impactFactor` (IF do tạp chí công bố), `core` (hạng hội nghị ICORE); trang hồ sơ hiện trong ngoặc sau trích dẫn, kèm dòng chú thích năm các bảng xếp hạng (`RANK_SOURCES` trong `PersonView`). Tra lại xếp hạng thì sửa cả hằng số này. Trên trang Kết quả, tác giả nào có trong `people` thì tên tự gắn link hồ sơ (so theo dạng viết tắt suy từ họ tên hoặc `citationNames`), `note` hiện thành nhãn trạng thái, `doi` thành link ở tiêu đề; tên giải thưởng ghi dạng `Hạng giải, Tên hội nghị` để thẻ giải tách hạng giải làm nhãn.
- **Dự án**: `leads` là chủ nhiệm (hai người trở lên thì ghi "Đồng chủ nhiệm"); `mentors` là người hướng dẫn khoa học của dự án. Vai trò tương ứng trong hồ sơ là Người hướng dẫn khoa học (`roles.group: mentor`). `level` là cấp đề tài (`institutional` cấp cơ sở, `provincial` cấp tỉnh, `ministerial` cấp bộ, `national` cấp quốc gia), hiện ở trang dự án và trang Nghiên cứu; trên hồ sơ thành viên, chỉ dự án có cấp mới hiện, trong mục "Nhiệm vụ KH&CN các cấp". Dự án chưa đăng ký thành đề tài thì bỏ trống. Các trường tuỳ chọn cho trang dự án: `coverCaption` (chú thích hình lớn; bỏ trống thì dùng `coverAlt`), `funding` (nguồn kinh phí), `results` (tối đa 4 số liệu nổi bật, mỗi mục `value` và `label`; trống thì không hiện dải). Bản tiếng Anh của ba trường này đặt trong `index.en.md`; thiếu thì dùng bản tiếng Việt.
- **Hướng nghiên cứu**: mỗi hướng có trang riêng `/nghien-cuu/<slug>/` (bản tiếng Anh `/en/research/<slug>/`). Ảnh của hướng (`cover`) phải có giấy phép rõ; ghi chú thích (`coverCaption`), tác giả và giấy phép (`coverCredit`, ví dụ "Mikael Häggström, M.D., CC0, qua Wikimedia Commons") và trang gốc (`coverSource`) để trang hướng ghi nguồn dưới hình.
- **Bản dựng thử**: `sampleContent: true` trong cài đặt chung hiện dải "Bản dựng thử" trên mọi trang. Khi tắt, `npm run verify` coi `TODO` trong nội dung và chữ tạm trên trang là lỗi.

## Trang Giới thiệu

Trang `/gioi-thieu/` (và `/en/about/`) gồm 7 phần: banner → Về chúng tôi → Tầm nhìn và sứ mệnh → Giá trị cốt lõi → Định hướng hoạt động → Bối cảnh và định hướng chiến lược → Đơn vị đồng sáng lập (kèm đơn vị bảo trợ).

- **Nội dung**: một file `src/content/about-page/about.yml`, trường tiếng Anh đặt cạnh trường tiếng Việt với hậu tố `_en`. Sửa qua trang quản trị → Trang Giới thiệu. Mục nào để trống thì ẩn.
- **Banner**: câu khẩu hiệu (`heroTitle`) và tên đầy đủ (`heroEyebrow`) lấy từ Cài đặt chung, dùng chung với trang chủ; các cụm ngắn bên dưới là `pillars`.
- **Về chúng tôi** (`intro`): đoạn đầu in đậm hơn; hai đoạn đầu cũng hiện ở mục giới thiệu trên trang chủ. Các số liệu bên cạnh được tổng hợp từ nội dung của nhóm.
- **Giá trị cốt lõi, định hướng hoạt động**: tiêu đề và mô tả hiển thị theo ngôn ngữ của trang. Trường `link` của mỗi định hướng dẫn tới trang liên quan.
- **Văn bản định hướng** có thể thêm trường `url` để liên kết tên văn bản với nguồn chính thức.
- **Đơn vị đồng sáng lập, bảo trợ**: logo và tên lấy từ mục Đối tác (`tier: strategic`, `tier: patron`). Thêm `hidden: true` (trang quản trị: ô "Tạm ẩn") để tạm ẩn một đơn vị khỏi mục này và chân trang; trang Quỹ MEDSEED không bị ảnh hưởng. Trường ĐH Y Hà Nội đang tạm ẩn ở mục bảo trợ.

## Trang Cơ hội

Trang `/co-hoi/` (và `/en/opportunities/`) liệt kê các vị trí đang tuyển theo từng dự án, kèm yêu cầu và quy trình ứng tuyển.

> **Đang tắt** (05/12/2026, theo góp ý của nhóm): ô "Bật tính năng Tham gia và ứng tuyển" (`joinEnabled`) trong Cài đặt chung. Khi tắt, web ẩn nút Tham gia, mục Cơ hội trên menu, nút ứng tuyển ở dự án, các mục vị trí đang tuyển và dải mời tham gia ở trang chủ; `/tham-gia/`, `/co-hoi/` (và bản tiếng Anh) chuyển về trang chủ. Nội dung bên dưới vẫn giữ nguyên; bật ô này là mọi thứ hiện lại.

- **Vị trí**: mỗi vị trí là một file trong `src/content/opportunities/` (trường tiếng Anh có hậu tố `_en`), gắn với một dự án qua `project`. Vị trí `status: closed` hoặc quá `deadline` tự ẩn; không ghi `deadline` thì trang ghi "Đến khi tuyển đủ". Sửa qua trang quản trị → Cơ hội – vị trí đang tuyển.
- **Nội dung chung** (quyền lợi, yêu cầu chung, hồ sơ, quy trình): `src/content/opportunities-page/vi.yml` và `en.yml`, cùng cấu trúc.
- **Kênh nộp hồ sơ**: nút "Nộp hồ sơ" tự hiện khi Cài đặt chung có `forms.join` hoặc `contactEmail`; chưa có thì trang hiện `applyNote`.
- Dự án có vị trí đang mở sẽ có nút dẫn tới vị trí đó trên trang dự án; trang Tham gia hiện thẻ dẫn sang trang Cơ hội.

## Mục Quỹ MEDSEED

Trang `/medseed/` và `/en/medseed/` giới thiệu Quỹ, định hướng hỗ trợ, đối tượng và mục tiêu hoạt động. Mục **Khám phá cơ hội** trình bày hướng dẫn theo Dự thảo lần 4 của Quy chế Quỹ (11/2026). Có thể chỉnh sửa hai bản trong trang quản trị Quỹ MEDSEED hoặc tại `src/content/medseed/vi.yml` và `en.yml`.

- `statusNote` báo Quy chế đang được hoàn thiện. Khi Quy chế ban hành: đối chiếu lại nội dung, rồi xoá dòng này.
- `registerNote` hiện trong mục **Đề xuất ý tưởng và đề tài nghiên cứu** khi chưa mở đăng ký. Điền `registerUrl` khi Quỹ có đường dẫn tiếp nhận hồ sơ.
- `description` là mô tả ngắn cho Google và khi chia sẻ link (≤ 160 ký tự).
- Ảnh chia sẻ mạng xã hội (1200×630) nằm ở `public/og/medseed-vi.jpg` và `medseed-en.jpg`; chữ trên ảnh ở `scripts/og/cards.mjs`, làm lại bằng `npm run og`.
- Trang MEDSEED không hiện dải "Bản dựng thử" (`sampleBanner={false}`), vì nội dung không phải nội dung mẫu.

## Thêm một mục mới

1. Thêm khoá vào `RouteKey` và `ROUTES` trong `src/i18n/routes.ts` (đường dẫn VI và EN).
2. Tạo view trong `src/views/` và hai file vỏ: `src/pages/<duong-dan>/index.astro`, `src/pages/en/<path>/index.astro`.
3. Thêm `nav.<khoá>` vào cả `vi` và `en` trong `src/i18n/ui.ts`, rồi đưa vào `NAV` (menu) hoặc cột link ở `src/components/Footer.astro`.
4. Chạy `npm run verify`: link hỏng hoặc trang thiếu h1/description sẽ bị báo.

Gộp hoặc bỏ một mục mà không làm hỏng link cũ: xoá khoá khỏi `RouteKey`, `ROUTES`, `NAV` và chân trang, nhưng giữ hai file vỏ ở đường dẫn cũ và cho chúng dùng `RedirectView` (`<RedirectView lang="vi" to="research" />`): trang này chuyển người xem sang trang thay thế, giữ cả neo `#`. Thêm đường dẫn cũ vào `MOVED` trong `astro.config.mjs` để nó không vào sitemap. Trang danh mục Dự án (`/du-an/`, `/en/projects/`) đã gộp vào trang Nghiên cứu theo cách này; trang từng dự án vẫn ở `/du-an/<slug>/`.

Mục Chương trình và Đối tác đã được bỏ khỏi web cho tới khi có nội dung thật; schema của chúng (`programs`, `editions`, `events`, `training`, `problems`, `partners`) vẫn giữ trong `src/content.config.ts`.

## Trang quản trị

Địa chỉ: `/admin/`. Khi chạy trên máy: `http://localhost:4322/admin/index.html`, chọn **Work with Local Repository** (Chrome hoặc Edge) rồi chọn thư mục dự án để sửa nội dung trực tiếp mà chưa cần đăng nhập.

Trên web thật (https://vamri-group.com/admin/): repo là `thnam02/va-medri-group` (công khai, nằm trong tài khoản cá nhân). Người sửa nội dung:

1. Có tài khoản GitHub và được chủ repo mời vào (Settings → Collaborators → Add people), rồi bấm Accept trong email mời.
2. Tạo một token **classic** trên GitHub (Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token (classic)): đặt hạn dùng (ví dụ 90 ngày), chỉ tick quyền **`public_repo`**. Token fine-grained không dùng được vì repo nằm trong tài khoản cá nhân của người khác.
3. Mở `/admin/`, chọn **Sign In Using Access Token** và dán token. Không chia sẻ token; dùng máy chung thì đăng xuất sau khi sửa.

Muốn có nút "Sign In with GitHub" (không cần token): dựng [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth) trên Cloudflare Workers rồi thêm `base_url` vào `backend` trong `public/admin/config.yml`. Khi chuyển repo sang GitHub organization của Ban, sửa `repo` trong file đó.

Mỗi lần biên tập viên lưu, CMS tạo một nhánh và PR có bản xem trước; trưởng nhóm duyệt PR rồi bấm Publish.

Phiên bản Sveltia được ghim trong `package.json` (`@sveltia/cms`) và copy vào `public/admin/` mỗi lần `dev`/`build`. Nâng cấp CMS = nâng phiên bản trong `package.json`, thử trên bản xem trước rồi mới merge.

## Deploy (GitHub Pages)

Web chạy ở **https://vamri-group.com/**, tên miền riêng trỏ vào GitHub Pages của repo `thnam02/va-medri-group`; build và đăng bằng workflow `.github/workflows/deploy.yml`:

- Tự chạy mỗi khi nhánh `main` thay đổi, mỗi đêm (để mục quá hạn rời trang chủ), hoặc bấm tay ở tab Actions → Deploy GitHub Pages → Run workflow.
- Web nằm ở gốc tên miền nên build với `SITE_URL=https://vamri-group.com` và `BASE_PATH=/` (`build:site` và `verify` trong `package.json`). Trong code, mọi đường dẫn nội bộ vẫn đi qua `route()` / `withBase()` trong `src/i18n/routes.ts` để còn đổi được thư mục gốc; không viết cứng `href="/..."`.
- Tên miền đặt ở Settings → Pages của repo (đã bật Enforce HTTPS); file `public/CNAME` ghi cùng tên miền.
- Repo phải để công khai (GitHub Pages miễn phí chỉ chạy với repo công khai).
- Workflow chạy `npm run verify` trước khi đăng: kiểm tra lỗi thì web không đổi.
- CI (`.github/workflows/ci.yml`) chạy cùng `npm run verify` cho mỗi PR, kể cả PR do trang quản trị tạo.
- `robots.txt` (sinh từ `src/pages/robots.txt.ts`) khai báo sitemap `https://vamri-group.com/sitemap-index.xml`; nên khai báo thêm sitemap này trong Google Search Console.
- Các địa chỉ cũ:
  - `https://bminhtran2003.github.io/va-medri-group/` (dùng đến 30/11/2026) do repo `BminhTran2003/va-medri-group` giữ, dừng ở bản ngày 29/11/2026 và không còn cập nhật. Đừng đẩy code hiện tại lên repo đó: code build theo tên miền mới nên địa chỉ cũ sẽ hỏng link.
  - `https://bminhtran2003.github.io/va-medri-lab/` (dùng đến 28/11/2026) do repo riêng `BminhTran2003/va-medri-lab` giữ: repo đó chỉ có `index.html` và `404.html`, chuyển mọi link cũ sang trang tương ứng ở `bminhtran2003.github.io/va-medri-group/` (giữ tham số và neo `#`). Đừng xoá repo đó khi link cũ còn lưu hành.

Đổi tên miền: sửa `SITE_URL` trong `build:site` và `verify` (`package.json`), địa chỉ mặc định trong `astro.config.mjs` và `scripts/check-dist.mjs`, `site_url`/`display_url` trong `public/admin/config.yml`, file `public/CNAME` và tên miền ở Settings → Pages.
