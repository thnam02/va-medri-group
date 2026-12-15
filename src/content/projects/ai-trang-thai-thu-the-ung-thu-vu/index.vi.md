---
title: Học sâu đa phương thức trong dự đoán trạng thái ER, PR và HER2 ở ung thư vú
summary: 'Liệu hình ảnh mô bệnh học và thông tin lâm sàng có giúp dự đoán trạng thái ER, PR và HER2 tốt hơn khi đã có dữ liệu biểu hiện gen? Nhóm nghiên cứu tìm lời giải qua hai đoàn hệ bệnh nhân ung thư vú.'
# Hoàn thành (nhóm báo ngày 27/11/2026).
# Nội dung theo bản nhóm gửi 15/12/2026; bảng AUC và số liệu lấy từ bản thảo bioRxiv v1 (03/11/2026),
# đã đối chiếu với tóm tắt v1. Bài IUKM dùng cỡ mẫu và AUC khác (937 ca TCGA-BRCA), không trộn vào bảng.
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

Nhóm phát triển mô hình học sâu kết hợp hình ảnh mô bệnh học toàn tiêu bản, dữ liệu biểu hiện gen và đặc điểm lâm sàng để dự đoán đồng thời trạng thái của ba thụ thể. Nhóm cũng đánh giá mức độ phù hợp giữa xác suất dự đoán và tỷ lệ dương tính thực tế khi chuyển từ đoàn hệ này sang đoàn hệ khác.

## Bối cảnh nghiên cứu

Trạng thái thụ thể estrogen (ER), thụ thể progesterone (PR) và thụ thể yếu tố tăng trưởng biểu bì người loại 2 (HER2) góp phần định hướng điều trị ung thư vú. Mức biểu hiện của ba gen *ESR1*, *PGR* và *ERBB2* đã cung cấp nhiều thông tin về các thụ thể tương ứng. Vì vậy, nhóm sử dụng mô hình dựa trên ba gen này làm đối chứng để đánh giá giá trị bổ sung của phương pháp học sâu đa phương thức.

## Mục tiêu nghiên cứu

- Đánh giá khả năng phân biệt các trường hợp dương tính và âm tính đối với từng thụ thể.
- Xác định đóng góp của từng nguồn dữ liệu và so sánh mô hình đa phương thức với các mô hình đối chứng.
- Kiểm tra độ tin cậy của xác suất dự đoán trên đoàn hệ khác.

## Phương pháp nghiên cứu

Mô hình sử dụng ba bộ mã hóa riêng để phân tích hình ảnh mô bệnh học nhuộm H&E, dữ liệu biểu hiện gen của khối u và thông tin về tuổi, giai đoạn bệnh. Cơ chế chú ý kết hợp các đặc trưng này để mô hình đưa ra một xác suất dương tính cho mỗi thụ thể.

Trong nghiên cứu mở rộng, nhóm phát triển mô hình trên TCGA-BRCA (1.051 bệnh nhân) và đánh giá trên CPTAC-BRCA (120 bệnh nhân). Số trường hợp có kết quả xét nghiệm để đối chiếu khác nhau giữa các thụ thể. Nhóm đã xem xét dữ liệu CPTAC-BRCA trong giai đoạn phát triển trước đó.

## Kết quả chính

Bảng dưới đây trình bày diện tích dưới đường cong ROC (AUC) trong [bản thảo bioRxiv v1](https://www.biorxiv.org/content/10.64898/2026.11.01.761587v1). AUC phản ánh khả năng phân biệt trường hợp dương tính và âm tính.

<table>
  <thead>
    <tr>
      <th scope="col">Thụ thể</th>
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

Trên CPTAC-BRCA, AUC trung bình của ba thụ thể đạt **0,936** với mô hình đa phương thức và **0,957** với mô hình hồi quy logistic chỉ sử dụng mức biểu hiện của ba gen. Kết quả chưa cho thấy lợi ích dự báo rõ ràng của việc kết hợp thêm dữ liệu. Mô hình đa phương thức có xu hướng ước tính xác suất dương tính cao hơn thực tế, đặc biệt với HER2. Trong 95 trường hợp có kết quả HER2 để đối chiếu, chỉ 13 trường hợp dương tính.

## Ý nghĩa và giới hạn

Một mô hình có thể phân biệt tốt các trường hợp dương tính và âm tính nhưng vẫn ước tính xác suất chưa sát với thực tế. Nghiên cứu cho thấy cần đánh giá cả hai khía cạnh và so sánh với những mô hình đơn giản hơn trước khi cân nhắc ứng dụng lâm sàng.

*Mô hình phục vụ nghiên cứu. Hiện chưa có đủ bằng chứng để sử dụng mô hình thay thế các xét nghiệm thụ thể tiêu chuẩn.*

## Công bố và giải thưởng

Nhóm đã công bố nghiên cứu ban đầu trong kỷ yếu IUKM 2026 do Springer xuất bản. Bản thảo mở rộng trên bioRxiv trình bày thêm các phân tích về giá trị dự báo bổ sung và độ hiệu chuẩn giữa các đoàn hệ.

Hai công trình và ba giải thưởng của dự án được liệt kê tại mục [Kết quả của dự án](#outputs-title).
