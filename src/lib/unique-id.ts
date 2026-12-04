let counter = 0;

/**
 * id không trùng cho phần tử SVG lặp lại nhiều lần trên cùng một trang (clipPath, gradient…). Hai ký hiệu logo
 * cùng biến thể trên một trang từng dùng chung một id: trình duyệt lấy clipPath của bản đầu tiên, và khi bản đó
 * bị ẩn thì lõi navy của bản kia phủ kín cánh cam.
 */
export function uniqueId(prefix: string): string {
  counter += 1;
  return `${prefix}-${counter.toString(36)}`;
}
