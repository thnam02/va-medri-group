// Giữ tên nhóm "VA-MedRI" liền một dòng: trình duyệt được phép ngắt dòng sau dấu gạch,
// nên chèn ký tự nối từ vô hình U+2060 (word joiner) ngay sau dấu gạch.
export const keepBrand = (text: string) => text.replaceAll('VA-MedRI', 'VA-⁠MedRI');
