---
title: Ứng dụng trí tuệ nhân tạo trong ước tính xác suất bất thường nhiễm sắc thể thai nhi sau kết quả NIPT nguy cơ cao
summary: Phát triển và hiệu chuẩn mô hình dự báo tích hợp dữ liệu xét nghiệm và thông tin lâm sàng nhằm ước tính xác suất cá thể hóa xác nhận bất thường nhiễm sắc thể thai nhi, hướng tới cung cấp thêm bằng chứng khoa học phục vụ tư vấn và chẩn đoán trước sinh.
# Đổi từ recruiting sang active theo yêu cầu nhóm (02/12/2026): bỏ nhãn "Đang tuyển thành viên"; vị trí cộng tác viên
# vẫn mở ở trang Cơ hội (src/content/opportunities/nipt-phan-tich-du-lieu-mo-hinh-du-bao.yml).
status: active
level: institutional
area: ai-sang-loc-truoc-sinh
cover: ./fig1-overview.png
coverAlt: Sơ đồ nghiên cứu NIPT gồm quy trình xác nhận thể ba nhiễm, phát triển và thẩm định mô hình, nguyên mẫu dự báo cho từng thai kỳ và phạm vi sử dụng.
coverCaption: 'Hình 1. Thiết kế nghiên cứu ước tính xác suất xác nhận thể ba nhiễm sau kết quả NIPT nguy cơ cao. Các đường cong và ước tính cho từng thai kỳ trong hình chỉ mang tính minh họa.'
art: chromosome
leads:
  - nguyen-van-an
  - tran-binh-minh
members:
  - dang-quynh-anh
  - nguyen-the-duyet
  - nguyen-xuan-truong
mentors:
  - nguyen-thi-bich-van
  - nguyen-ngoc-minh-hai
startDate: 2026-11-01
endDate: 2027-11-01
# 19/12/2026: theo yêu cầu, bỏ "nổi bật" để dự án ER, PR, HER2 là dự án tiêu biểu trên trang chủ.
# 23/12/2026: viết dài hơn theo yêu cầu. Phần thêm lấy từ đề cương M.02.KHCN.23 (bản 14/11/2026) và hồ sơ đạo đức M.03.KHCN.23;
# số liệu y văn đối chiếu với tóm tắt trên PubMed. Chưa có kết quả nghiên cứu: phần thiết kế viết ở thì dự kiến.
updated: 2026-12-23
---

**Lĩnh vực nghiên cứu:** Trí tuệ nhân tạo trong sàng lọc trước sinh · Di truyền y học · Y học chính xác

## Tổng quan dự án

Nghiên cứu hướng tới phát triển và hiệu chuẩn mô hình trí tuệ nhân tạo nhằm ước tính xác suất cá thể hóa bất thường nhiễm sắc thể thai nhi đối với các trường hợp có kết quả xét nghiệm sàng lọc trước sinh không xâm lấn (NIPT) nguy cơ cao, góp phần cung cấp thêm bằng chứng khoa học phục vụ tư vấn và chẩn đoán trước sinh.

Nghiên cứu tập trung vào ba bất thường thường gặp nhất trong sàng lọc trước sinh: thể ba nhiễm 21 (hội chứng Down), thể ba nhiễm 18 (hội chứng Edwards) và thể ba nhiễm 13 (hội chứng Patau). Thay vì dừng ở nhãn "nguy cơ cao", mô hình ước tính một xác suất cụ thể cho từng thai kỳ: khả năng kết quả nhiễm sắc thể đồ (karyotype) từ dịch ối xác nhận đúng thể ba nhiễm mà NIPT đã báo.

Đề tài là nghiên cứu đoàn hệ hồi cứu cấp cơ sở, dự kiến sử dụng hồ sơ chẩn đoán trước sinh giai đoạn 2021–2025 tại Bệnh viện Phụ sản Trung ương; số liệu được phân tích tại Trường Đại học Y Hà Nội. Đề tài đang ở giai đoạn chuẩn bị, chưa có kết quả về hiệu năng của mô hình.

## Bối cảnh nghiên cứu

Xét nghiệm sàng lọc trước sinh không xâm lấn (Non-invasive Prenatal Testing – NIPT) đã mở ra những bước tiến quan trọng trong sàng lọc bất thường nhiễm sắc thể thai nhi. Tuy nhiên, kết quả NIPT nguy cơ cao không đồng nghĩa với chẩn đoán xác định bất thường nhiễm sắc thể.

Xác suất xác nhận bất thường nhiễm sắc thể có thể khác nhau giữa các thai phụ, phụ thuộc vào nhiều yếu tố liên quan đến đặc điểm lâm sàng, tiền sử sản khoa và các thông số xét nghiệm. Việc tích hợp những nguồn thông tin này bằng các phương pháp phân tích dữ liệu và trí tuệ nhân tạo mở ra tiềm năng cá thể hóa đánh giá nguy cơ, hỗ trợ bác sĩ trong quá trình tư vấn trước sinh.

### NIPT là xét nghiệm sàng lọc, không phải xét nghiệm chẩn đoán

NIPT phân tích ADN tự do trong máu mẹ, trong đó có một phần nhỏ có nguồn gốc từ bánh rau. Một phân tích gộp công bố năm 2017 ghi nhận xét nghiệm phát hiện khoảng 99,7% trường hợp thể ba nhiễm 21 ở đơn thai, với tỷ lệ dương tính giả khoảng 0,04% [1]. Dù vậy, kết quả nguy cơ cao vẫn cần được xác nhận bằng xét nghiệm chẩn đoán trên mẫu của thai, thường là karyotype từ dịch ối.

Độ nhạy và độ đặc hiệu cho biết xét nghiệm hoạt động tốt đến đâu. Điều thai phụ và bác sĩ cần biết sau một kết quả nguy cơ cao lại là câu hỏi khác: khả năng thai thực sự mắc bất thường là bao nhiêu? Đại lượng này gọi là giá trị dự báo dương tính, và thay đổi nhiều theo loại bất thường. Trong một nghiên cứu trên 146.958 thai kỳ tại Trung Quốc [2], tỷ lệ được xác nhận ở các trường hợp NIPT dương tính như sau:

<table>
  <thead>
    <tr>
      <th scope="col">Bất thường NIPT báo</th>
      <th scope="col" style="text-align: right">Số ca xác nhận / số ca dương tính</th>
      <th scope="col" style="text-align: right">Tỷ lệ xác nhận</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Thể ba nhiễm 21</th>
      <td style="text-align: right">720 / 781</td>
      <td style="text-align: right">92,2%</td>
    </tr>
    <tr>
      <th scope="row">Thể ba nhiễm 18</th>
      <td style="text-align: right">167 / 218</td>
      <td style="text-align: right">76,6%</td>
    </tr>
    <tr>
      <th scope="row">Thể ba nhiễm 13</th>
      <td style="text-align: right">22 / 67</td>
      <td style="text-align: right">32,8%</td>
    </tr>
  </tbody>
</table>

Cùng mang nhãn "nguy cơ cao" nhưng ý nghĩa của ba kết quả rất khác nhau. Đây cũng chỉ là con số trung bình của cả nhóm, chưa phải xác suất của từng thai kỳ.

### Z-score chưa phải là xác suất

Z-score cho biết tín hiệu của một nhiễm sắc thể lệch bao nhiêu so với phân bố tham chiếu của xét nghiệm. Giá trị này không trực tiếp cho biết xác suất thai mắc thể ba nhiễm. Cách hiểu một Z-score còn phụ thuộc vào phương pháp xét nghiệm, tỷ lệ ADN thai tự do trong mẫu và đặc điểm của thai kỳ.

Trên thế giới đã có một số công cụ chuyển Z-score thành xác suất, như NIPTRIC [3] hay cách tính nguy cơ sau xét nghiệm dựa trên Z-score [4]. Tuy nhiên, khả năng áp dụng và hiệu chuẩn lại các công cụ này trên quần thể Đông Nam Á chưa được đánh giá đầy đủ. Trong các tài liệu nhóm đã rà soát, chưa có nghiên cứu trong nước nào xây dựng và đánh giá hiệu chuẩn một mô hình xác suất cá thể hóa cho thai phụ Việt Nam có kết quả NIPT nguy cơ cao.

### Vì sao hiệu chuẩn là trọng tâm

Hiệu chuẩn là mức độ khớp giữa xác suất mô hình đưa ra và tỷ lệ xảy ra trong thực tế. Một mô hình có thể xếp hạng đúng ai có nguy cơ cao hơn ai mà vẫn nói sai con số: dự báo 60% trong khi tỷ lệ thực tế chỉ 35%. Khi con số được dùng để trao đổi với thai phụ, sai lệch đó có thể dẫn tới hiểu nhầm và ảnh hưởng đến quyết định [5].

Quyết định ở đây không hề nhỏ. Chọc ối là thủ thuật xâm lấn; một phân tích gộp năm 2019 ước tính nguy cơ sảy thai liên quan đến thủ thuật khoảng 0,3%, và thấp hơn khi so với nhóm thai phụ có cùng mức nguy cơ [6]. Một xác suất rõ ràng, đã được kiểm chứng sẽ giúp cuộc trao đổi giữa bác sĩ và gia đình có cơ sở hơn.

## Câu hỏi nghiên cứu

Với một thai phụ mang đơn thai có kết quả NIPT nguy cơ cao đối với thể ba nhiễm 21, 18 hoặc 13, có thể ước tính xác suất karyotype dịch ối xác nhận đúng bất thường đó từ những thông tin có trước thủ thuật hay không, và xác suất ấy sát với thực tế đến mức nào?

## Mục tiêu nghiên cứu

- Phát triển mô hình ước tính xác suất cá thể hóa xác nhận thể ba nhiễm 21, 18 và 13 ở thai nhi sau kết quả NIPT nguy cơ cao.
- Đánh giá và so sánh hiệu năng của các phương pháp học máy và mô hình thống kê.
- Hiệu chuẩn và thẩm định mô hình nhằm nâng cao độ tin cậy của xác suất dự báo.
- Phát triển nguyên mẫu công cụ hỗ trợ đánh giá nguy cơ phục vụ mục đích nghiên cứu.

## Phương pháp nghiên cứu

Nghiên cứu được thiết kế theo phương pháp đoàn hệ hồi cứu, khai thác dữ liệu xét nghiệm NIPT, các đặc điểm lâm sàng của thai phụ và kết quả xét nghiệm chẩn đoán nhiễm sắc thể từ dịch ối.

Các phương pháp học máy và mô hình thống kê được phát triển, so sánh và đánh giá một cách có hệ thống, tập trung vào khả năng phân biệt, độ hiệu chuẩn xác suất và tính ổn định của mô hình. Nghiên cứu đồng thời chú trọng khả năng diễn giải, tính minh bạch, khả năng tái lập kết quả và các nguyên tắc đạo đức trong nghiên cứu y sinh học.

### Đối tượng và cỡ mẫu

Nghiên cứu dự kiến chọn toàn bộ hồ sơ đủ tiêu chuẩn từ tháng 01/2021 đến tháng 12/2025. Hồ sơ được chọn theo kết quả NIPT, không theo kết quả chẩn đoán.

- **Tiêu chuẩn lựa chọn:** đơn thai; NIPT nguy cơ cao với thể ba nhiễm 21, 18 hoặc 13; phiếu kết quả có Z-score và tỷ lệ ADN thai tự do dạng số; có karyotype từ dịch ối.
- **Loại khỏi phân tích chính:** đa thai, thai tiêu biến hoặc thai trứng; nhiều nhiễm sắc thể cùng vượt ngưỡng; karyotype thể khảm; thai phụ có tiền sử ghép tạng, truyền máu gần đây, ung thư đang hoạt động hoặc bất thường nhiễm sắc thể đã biết.
- **Cỡ mẫu:** mục tiêu tối thiểu 500 trường hợp. Con số này tính theo phương pháp của Riley và cộng sự cho mô hình dự báo [7], với các giả định lập kế hoạch cho kết quả là 494.

### Dữ liệu sử dụng

<table>
  <thead>
    <tr>
      <th scope="col">Nhóm thông tin</th>
      <th scope="col">Nội dung</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Tín hiệu NIPT (bắt buộc)</th>
      <td>Loại thể ba nhiễm được báo, Z-score, tỷ lệ ADN thai tự do</td>
    </tr>
    <tr>
      <th scope="row">Đặc điểm thai phụ và thai kỳ</th>
      <td>Tuổi mẹ, tiền sử sản khoa, BMI và cân nặng, tuổi thai khi lấy máu, phương pháp thụ thai, chỉ định và số lần làm NIPT</td>
    </tr>
    <tr>
      <th scope="row">Siêu âm trước thủ thuật</th>
      <td>Độ mờ da gáy, bất thường cấu trúc lớn, các dấu hiệu mềm gợi ý lệch bội</td>
    </tr>
    <tr>
      <th scope="row">Kết cục và chất lượng dữ liệu</th>
      <td>Karyotype dịch ối, tình trạng và thời điểm làm thủ thuật, lý do không có kết quả xác nhận</td>
    </tr>
  </tbody>
</table>

Mô hình chỉ dùng những thông tin đã có trước khi làm thủ thuật chẩn đoán. Karyotype được lưu riêng làm kết cục, không bao giờ là biến dự báo.

### Các mô hình được so sánh

Bốn mức mô hình, từ đơn giản đến phức tạp, được so sánh trên cùng một nhóm thai phụ và cùng một quy trình kiểm định. Nhóm nghiên cứu không giả định trước rằng thuật toán phức tạp hơn sẽ tốt hơn.

<table>
  <thead>
    <tr>
      <th scope="col">Mức</th>
      <th scope="col">Mô hình</th>
      <th scope="col">Vai trò</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">0</th>
      <td>Phân dải Z-score theo y văn</td>
      <td>Mốc đối chiếu</td>
    </tr>
    <tr>
      <th scope="row">1</th>
      <td>Hồi quy logistic tối giản với Z-score, tỷ lệ ADN thai tự do và loại thể ba nhiễm</td>
      <td>Gọn, dễ áp dụng</td>
    </tr>
    <tr>
      <th scope="row">2</th>
      <td>Hồi quy logistic có phạt, thêm thông tin lâm sàng và siêu âm; quan hệ với Z-score được phép cong và khác nhau giữa ba loại thể ba nhiễm</td>
      <td>Thống kê đầy đủ</td>
    </tr>
    <tr>
      <th scope="row">3</th>
      <td>Rừng ngẫu nhiên và tăng cường độ dốc (gradient boosting)</td>
      <td>Học máy</td>
    </tr>
  </tbody>
</table>

### Hiệu chuẩn, thẩm định và lựa chọn mô hình

Mô hình được thẩm định nội bộ bằng bootstrap với ít nhất 500 lần lấy mẫu lại. Mỗi lần lặp thực hiện lại toàn bộ quy trình, từ xử lý dữ liệu thiếu đến chọn tham số và hiệu chuẩn, để hiệu năng báo cáo không lạc quan hơn thực tế.

- **Hiệu chuẩn được xét trước:** đồ thị hiệu chuẩn, hệ số chặn và độ dốc hiệu chuẩn, chỉ số hiệu chuẩn tích hợp (ICI).
- **Sau đó là độ chính xác chung và khả năng phân biệt:** điểm Brier và diện tích dưới đường cong ROC (AUC), kèm khoảng tin cậy 95%.
- **Báo cáo riêng** cho từng loại thể ba nhiễm bên cạnh kết quả toàn bộ mẫu.
- **Khi các mô hình tương đương,** ưu tiên mô hình ổn định và dễ tái lập.

### Dữ liệu thiếu và sai lệch xác minh

Hồ sơ thiếu Z-score hoặc tỷ lệ ADN thai tự do không đưa vào phân tích chính. Với các thông tin khác, dữ liệu thiếu được bù đa lần (ít nhất 20 bộ) và đối chiếu với phân tích chỉ dùng hồ sơ đầy đủ.

Không phải thai phụ nào có NIPT nguy cơ cao cũng chọc ối. Nhóm chưa có kết quả xác nhận sẽ được mô tả và so sánh riêng, không bị coi là âm tính và không dùng để phát triển mô hình. Đây là nguồn sai lệch được nhóm nghiên cứu xác định trước và sẽ nêu rõ khi diễn giải kết quả.

### Minh bạch và khả năng tái lập

Kế hoạch phân tích được khóa trước khi tiếp cận dữ liệu. Nghiên cứu báo cáo theo hướng dẫn TRIPOD+AI [8] và tự đánh giá nguy cơ sai lệch bằng PROBAST+AI [9]. Phân tích thực hiện bằng R; mã nguồn, phiên bản phần mềm và từ điển dữ liệu được lưu lại, và một thành viên khác trong nhóm chạy lại độc lập để kiểm tra kết quả.

## Nguyên mẫu ứng dụng web

Mô hình được chọn sẽ được khóa và đưa vào một nguyên mẫu ứng dụng web xây dựng bằng R Shiny. Người dùng nhập loại thể ba nhiễm NIPT báo, Z-score, tỷ lệ ADN thai tự do và những thông tin lâm sàng, siêu âm sẵn có; ứng dụng trả về xác suất xác nhận kèm phiên bản mô hình và giới hạn sử dụng.

Ứng dụng kiểm tra đơn vị và khoảng giá trị trước khi tính, và không trả kết quả khi thiếu tín hiệu NIPT bắt buộc hoặc khi trường hợp nằm ngoài phạm vi đã đánh giá. Nếu một thông tin khác bị thiếu, ứng dụng báo rõ là có dữ liệu được bù, không tự coi là bình thường.

## Đạo đức và bảo vệ dữ liệu

- Nghiên cứu chỉ sử dụng hồ sơ có sẵn, không lấy thêm bệnh phẩm, không liên hệ thai phụ và không can thiệp vào chẩn đoán, điều trị hay quyết định thai kỳ.
- Việc trích xuất hồ sơ chỉ bắt đầu sau khi được Hội đồng Đạo đức trong nghiên cứu y sinh học Trường Đại học Y Hà Nội chấp thuận và bệnh viện cho phép.
- Dữ liệu được mã hóa và loại bỏ thông tin định danh trước khi phân tích; quyền truy cập giới hạn theo nhiệm vụ.
- Kết quả chỉ công bố ở dạng tổng hợp. Không đưa dữ liệu cá nhân lên ứng dụng web.
- Nhóm nghiên cứu không có xung đột lợi ích với các đơn vị cung cấp NIPT.

## Tiến độ dự kiến

Đề tài kéo dài 12 tháng, từ tháng 11/2026 đến tháng 11/2027, chia thành bốn giai đoạn, mỗi giai đoạn khoảng ba tháng:

1. **Chuẩn bị:** hoàn thiện đề cương, khóa kế hoạch phân tích, xin chấp thuận đạo đức và quyền tiếp cận hồ sơ, thử biểu mẫu thu thập.
2. **Thu thập dữ liệu:** trích xuất hồ sơ, đối chiếu kết quả xác nhận, chuẩn hóa và khóa bộ dữ liệu.
3. **Phát triển mô hình:** xây dựng, hiệu chuẩn, thẩm định nội bộ và so sánh các mô hình; kiểm tra độc lập mã nguồn và kết quả.
4. **Hoàn thiện:** hoàn chỉnh nguyên mẫu ứng dụng web, viết báo cáo và bài báo, bàn giao mã nguồn và tài liệu.

## Kết quả kỳ vọng

Dự án hướng tới phát triển một mô hình dự báo có cơ sở khoa học, được hiệu chuẩn và thẩm định phù hợp trên dữ liệu nghiên cứu, góp phần nâng cao khả năng cá thể hóa đánh giá nguy cơ trong sàng lọc trước sinh.

Các sản phẩm dự kiến bao gồm công trình công bố khoa học, mô hình dự báo và nguyên mẫu ứng dụng web phục vụ nghiên cứu. Cụ thể:

- Mô tả kết quả chọc ối ở nhóm thai phụ có NIPT nguy cơ cao, theo từng loại thể ba nhiễm.
- Một mô hình đã khóa, công bố kèm các chỉ số hiệu chuẩn và khả năng phân biệt.
- Một nguyên mẫu ứng dụng web kèm hướng dẫn sử dụng và giới hạn phạm vi.
- Bộ công cụ trích xuất dữ liệu, từ điển dữ liệu và mã phân tích có thể tái lập.
- Một bài báo khoa học và một báo cáo tại hội nghị khoa học.
- Năm sinh viên được đào tạo về quản lý dữ liệu, phân tích thống kê và phát triển mô hình dự báo.

## Phạm vi và giới hạn

Mô hình được phát triển cho đơn thai có NIPT nguy cơ cao với thể ba nhiễm 21, 18 hoặc 13. Mô hình không áp dụng cho kết quả NIPT nguy cơ thấp, đa thai, thể khảm hoặc các bất thường khác.

- **Một trung tâm:** dữ liệu đến từ một bệnh viện tuyến cuối, nên kết quả chưa chắc đúng ở nơi khác. Cần thẩm định trên dữ liệu độc lập từ nhiều trung tâm và nhiều nền tảng xét nghiệm.
- **Chỉ gồm người đã chọc ối:** mô hình học từ nhóm có karyotype, chưa bảo đảm đại diện cho mọi thai phụ có NIPT nguy cơ cao.
- **Khác biệt sinh học:** ADN thai trong máu mẹ chủ yếu có nguồn gốc từ bánh rau, đôi khi không giống bộ nhiễm sắc thể của thai [10]. Không mô hình nào loại bỏ được hoàn toàn khác biệt này.
- **Chưa dùng trong lâm sàng:** mô hình và ứng dụng web chỉ phục vụ nghiên cứu, không đặt ra ngưỡng để quyết định, ưu tiên hay trì hoãn thủ thuật.

## Ý nghĩa khoa học và thực tiễn

Thông qua sự kết hợp giữa trí tuệ nhân tạo, khoa học dữ liệu, di truyền y học và sản phụ khoa, dự án hướng tới khai thác hiệu quả hơn giá trị của dữ liệu xét nghiệm và thông tin lâm sàng trong đánh giá nguy cơ bất thường nhiễm sắc thể thai nhi.

Nghiên cứu kỳ vọng đóng góp vào quá trình phát triển y học chính xác trong lĩnh vực chăm sóc sức khỏe bà mẹ và thai nhi, đồng thời tạo nền tảng cho những nghiên cứu tiếp theo về ứng dụng trí tuệ nhân tạo trong sàng lọc và chẩn đoán trước sinh.

Mô hình được phát triển nhằm phục vụ nghiên cứu và không thay thế các xét nghiệm chẩn đoán xác định hoặc quyết định chuyên môn của bác sĩ.

## Tài liệu tham khảo

1. Gil MM, Accurti V, Santacruz B, Plana MN, Nicolaides KH. Analysis of cell-free DNA in maternal blood in screening for aneuploidies: updated meta-analysis. *Ultrasound Obstet Gynecol*. 2017;50(3):302–314. [doi:10.1002/uog.17484](https://doi.org/10.1002/uog.17484)
2. Zhang H, Gao Y, Jiang F, et al. Non-invasive prenatal testing for trisomies 21, 18 and 13: clinical experience from 146,958 pregnancies. *Ultrasound Obstet Gynecol*. 2015;45(5):530–538. [doi:10.1002/uog.14792](https://doi.org/10.1002/uog.14792)
3. Sikkema-Raddatz B, Johansson LF, de Boer EN, et al. NIPTRIC: an online tool for clinical interpretation of non-invasive prenatal testing (NIPT) results. *Sci Rep*. 2016;6:38359. [doi:10.1038/srep38359](https://doi.org/10.1038/srep38359)
4. Gaudet E, Persson F, Saidel M. Z-score-based posttest risk as an alternative risk metric to positive predictive value following positive noninvasive prenatal screening. *Am J Obstet Gynecol*. 2025;232(4):367–372. [doi:10.1016/j.ajog.2024.12.017](https://doi.org/10.1016/j.ajog.2024.12.017)
5. Van Calster B, McLernon DJ, van Smeden M, Wynants L, Steyerberg EW. Calibration: the Achilles heel of predictive analytics. *BMC Med*. 2019;17:230. [doi:10.1186/s12916-019-1466-7](https://doi.org/10.1186/s12916-019-1466-7)
6. Salomon LJ, Sotiriadis A, Wulff CB, Odibo A, Akolekar R. Risk of miscarriage following amniocentesis or chorionic villus sampling: systematic review of literature and updated meta-analysis. *Ultrasound Obstet Gynecol*. 2019;54(4):442–451. [doi:10.1002/uog.20353](https://doi.org/10.1002/uog.20353)
7. Riley RD, Snell KIE, Ensor J, et al. Minimum sample size for developing a multivariable prediction model: Part II – binary and time-to-event outcomes. *Stat Med*. 2019;38(7):1276–1296. [doi:10.1002/sim.7992](https://doi.org/10.1002/sim.7992)
8. Collins GS, Moons KGM, Dhiman P, et al. TRIPOD+AI statement: updated guidance for reporting clinical prediction models that use regression or machine learning methods. *BMJ*. 2024;385:e078378. [doi:10.1136/bmj-2023-078378](https://doi.org/10.1136/bmj-2023-078378)
9. Moons KGM, Damen JAA, Kaul T, et al. PROBAST+AI: an updated quality, risk of bias, and applicability assessment tool for prediction models using regression or artificial intelligence methods. *BMJ*. 2025;388:e082505. [doi:10.1136/bmj-2024-082505](https://doi.org/10.1136/bmj-2024-082505)
10. Grati FR, Malvestiti F, Ferreira JCPB, et al. Fetoplacental mosaicism: potential implications for false-positive and false-negative noninvasive prenatal screening results. *Genet Med*. 2014;16(8):620–624. [doi:10.1038/gim.2014.3](https://doi.org/10.1038/gim.2014.3)
