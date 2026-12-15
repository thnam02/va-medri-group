---
title: Học sâu đa phương thức trong dự đoán trạng thái thụ thể ER, PR và HER2 của ung thư vú
summary: Phát triển các phương pháp học sâu đa phương thức kết hợp dữ liệu phân tử, hình ảnh mô bệnh học và thông tin lâm sàng nhằm nghiên cứu đặc điểm sinh học của ung thư vú và đánh giá giá trị của việc tích hợp dữ liệu y sinh trong y học chính xác.
# Hoàn thành (nhóm báo ngày 27/11/2026).
# Nội dung theo bản nhóm gửi lần hai (15/12/2026), giữ nguyên văn; bỏ số thứ tự mục và các nhãn nguồn.
# Bảng AUC theo bản thảo bioRxiv v1 (03/11/2026), đã đối chiếu tóm tắt v1. Mục cuối bản EN nhóm chưa gửi, dịch từ bản VI.
# Scientific Reports đã chấp nhận bài mở rộng (nhóm báo 15/12/2026).
status: completed
area: ai-ung-thu-hoc
cover: ./kien-truc-mo-hinh.webp
coverAlt: Kiến trúc mạng học sâu đa nhiệm kết hợp dữ liệu biểu hiện gen, dữ liệu lâm sàng và ảnh mô bệnh học toàn tiêu bản để dự đoán trạng thái ER, PR và HER2
art: cells
members:
  - tran-binh-minh
  - nguyen-van-an
  - dang-quynh-anh
  - nguyen-quang-anh
  - nguyen-ngoc-minh-hai
mentors:
  - nguyen-thi-bich-van
  - tran-dang-hung
featured: true
updated: 2026-12-15
---

## Tổng quan dự án

Dự án nghiên cứu khả năng ứng dụng trí tuệ nhân tạo trong phân tích đặc điểm sinh học của ung thư vú thông qua việc tích hợp thông tin ở nhiều cấp độ, từ biểu hiện gen, hình thái mô học đến đặc điểm lâm sàng của người bệnh.

Trọng tâm của nghiên cứu là phát triển và đánh giá các mô hình học sâu đa phương thức, đa nhiệm nhằm dự đoán đồng thời trạng thái của ba dấu ấn sinh học quan trọng trong ung thư vú, bao gồm ER, PR và HER2. Qua đó, nhóm tìm hiểu giá trị bổ sung của từng nguồn dữ liệu và mức độ tin cậy của các mô hình khi áp dụng trên những quần thể bệnh nhân khác nhau.

## Bối cảnh nghiên cứu

Ung thư vú là một nhóm bệnh lý có tính không đồng nhất cao, thể hiện qua sự đa dạng về đặc điểm di truyền, phân tử, hình thái mô học và diễn biến lâm sàng. Trạng thái thụ thể estrogen (ER), progesterone (PR) và thụ thể yếu tố tăng trưởng biểu bì người loại 2 (HER2) có vai trò quan trọng trong phân nhóm khối u, đánh giá tiên lượng và lựa chọn chiến lược điều trị.

Sự phát triển của giải phẫu bệnh số, công nghệ giải trình tự và trí tuệ nhân tạo đã mở ra những hướng tiếp cận mới trong nghiên cứu ung thư. Tuy nhiên, một câu hỏi khoa học quan trọng vẫn cần được làm rõ là liệu việc tích hợp nhiều nguồn dữ liệu có thực sự mang lại giá trị dự báo bổ sung so với những mô hình đơn giản hơn dựa trên các dấu ấn phân tử đã biết hay không.

## Mục tiêu nghiên cứu

- Phát triển kiến trúc học sâu đa phương thức và đa nhiệm trong phân tích dữ liệu ung thư vú.
- Khám phá mối liên hệ giữa đặc điểm phân tử, hình thái mô học và trạng thái thụ thể của khối u.
- Đánh giá đóng góp của từng nguồn dữ liệu và giá trị gia tăng của phương pháp tích hợp đa phương thức.
- Khảo sát khả năng khái quát hóa, độ hiệu chuẩn xác suất và khả năng diễn giải của mô hình trên các đoàn hệ bệnh nhân khác nhau.

## Phương pháp nghiên cứu

Nhóm nghiên cứu xây dựng một kiến trúc học sâu tích hợp ba nguồn dữ liệu y sinh bổ trợ cho nhau.

<table>
  <thead>
    <tr>
      <th scope="col">Nguồn dữ liệu</th>
      <th scope="col">Thông tin khai thác</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Hình ảnh mô bệnh học toàn tiêu bản (WSI)</th>
      <td>Hình thái tế bào, cấu trúc mô và đặc điểm không gian của khối u</td>
    </tr>
    <tr>
      <th scope="row">Dữ liệu biểu hiện gen</th>
      <td>Đặc điểm phân tử và hoạt động phiên mã của khối u</td>
    </tr>
    <tr>
      <th scope="row">Dữ liệu lâm sàng</th>
      <td>Đặc điểm người bệnh và giai đoạn bệnh</td>
    </tr>
  </tbody>
</table>

Mỗi nguồn dữ liệu được xử lý bằng một bộ mã hóa chuyên biệt trước khi tích hợp thông qua cơ chế chú ý (attention mechanism). Mô hình học đồng thời ba nhiệm vụ phân loại trạng thái ER, PR và HER2 trong một kiến trúc thống nhất.

Nghiên cứu sử dụng hai đoàn hệ TCGA-BRCA và CPTAC-BRCA, kết hợp các phương pháp đánh giá hiệu năng dự báo, phân tích loại bỏ thành phần (ablation study), so sánh với các mô hình đối chứng và khảo sát khả năng diễn giải sinh học của mô hình.

## Kết quả nghiên cứu và thành tựu khoa học

### Kết quả nghiên cứu

Trong nghiên cứu mở rộng được công bố dưới dạng [preprint](https://www.biorxiv.org/content/10.64898/2026.11.01.761587v1), mô hình cho thấy khả năng phân biệt cao trên cả hai đoàn hệ, với kết quả như sau.

<table>
  <thead>
    <tr>
      <th scope="col">Dấu ấn sinh học</th>
      <th scope="col" style="text-align: right">TCGA-BRCA (AUC)</th>
      <th scope="col" style="text-align: right">CPTAC-BRCA (AUC)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">ER</th>
      <td style="text-align: right">0,943</td>
      <td style="text-align: right">0,952</td>
    </tr>
    <tr>
      <th scope="row">PR</th>
      <td style="text-align: right">0,901</td>
      <td style="text-align: right">0,937</td>
    </tr>
    <tr>
      <th scope="row">HER2</th>
      <td style="text-align: right">0,860</td>
      <td style="text-align: right">0,918</td>
    </tr>
  </tbody>
</table>

Các phân tích chuyên sâu cũng cho thấy việc tích hợp đa phương thức chưa chứng minh được lợi ích dự báo rõ ràng so với mô hình đối chứng sử dụng ba gen *ESR1*, *PGR* và *ERBB2*. Độ hiệu chuẩn xác suất khi chuyển đổi giữa các đoàn hệ vẫn là một thách thức đáng kể.

### Công bố khoa học

- [A Multimodal Deep Learning Framework for Breast Cancer Receptor Status Prediction](https://doi.org/10.1007/978-981-92-5641-9_9) — IUKM 2026, Springer, LNAI 16918.
- [Development and Cross-Cohort Evaluation of a Multimodal Deep-Learning Model for ER, PR and HER2 Status Classification in Breast Cancer](https://doi.org/10.64898/2026.11.01.761587) — bioRxiv, 2026. Bản thảo đã được tạp chí Scientific Reports, Nature Portfolio chấp nhận đăng.

### Giải thưởng khoa học

- Giải Khuyến khích tại Hội nghị Khoa học và Công nghệ tuổi trẻ ngành Y tế lần thứ XXIII.
- Giải Nhì tại Diễn đàn Trí thức trẻ Việt Nam tại Australia.
- Giải Ba tại Hội nghị Khoa học và Công nghệ tuổi trẻ Trường Đại học Y Hà Nội.

## Ý nghĩa khoa học và thực tiễn

Dự án góp phần làm rõ giá trị và giới hạn của học sâu đa phương thức trong nghiên cứu ung thư vú, đặc biệt trong việc khai thác mối liên hệ giữa hình thái mô học và đặc điểm phân tử của khối u.

Một đóng góp quan trọng của nghiên cứu là nhấn mạnh sự cần thiết phải đánh giá đồng thời hiệu năng dự báo, độ tin cậy của xác suất, giá trị gia tăng so với các phương pháp hiện có và khả năng khái quát hóa khi phát triển trí tuệ nhân tạo trong y học.

Những kết quả này cung cấp cơ sở cho các nghiên cứu tiếp theo về ung thư học tính toán, khám phá dấu ấn sinh học và phát triển các phương pháp hỗ trợ y học chính xác.

Các mô hình trong dự án được phát triển cho mục đích nghiên cứu khoa học và chưa đủ bằng chứng để thay thế các xét nghiệm thụ thể tiêu chuẩn trong thực hành lâm sàng.
