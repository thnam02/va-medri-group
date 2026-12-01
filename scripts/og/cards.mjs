// Nội dung các ảnh chia sẻ mạng xã hội (1200×630) trong public/og/.
// Sửa chữ ở đây rồi chạy `npm run og` để làm lại ảnh.
// headline: mỗi phần tử một dòng chữ lớn (cỡ chữ tự thu nhỏ cho vừa cột trái);
// kicker: dòng nhỏ in hoa dưới logo; sub, line: chữ phụ dưới dòng lớn (bỏ trống thì không có);
// places: nhãn hai đầu cầu trên địa cầu (như hero trang chủ).
export const cards = [
  {
    file: 'default-vi.jpg',
    lang: 'vi',
    kicker: 'Vietnam–Australia Medical Research and Innovation Group',
    headline: ['Kết nối trí tuệ Việt,', 'kiến tạo tương lai y học.'],
    footLabel: 'Đồng khởi xướng',
    logos: ['svau', 'hsv-dai-hoc-y-ha-noi'],
    places: { vn: ['Hà Nội', 'Việt Nam'], au: ['Sydney', 'Australia'] },
  },
  {
    file: 'default-en.jpg',
    lang: 'en',
    kicker: 'Vietnam–Australia Medical Research and Innovation Group',
    headline: ['Connecting Vietnamese minds,', 'shaping the future', 'of medicine.'],
    footLabel: 'Jointly established by',
    logos: ['svau', 'hsv-dai-hoc-y-ha-noi'],
    places: { vn: ['Hanoi', 'Vietnam'], au: ['Sydney', 'Australia'] },
  },
  {
    file: 'medseed-vi.jpg',
    lang: 'vi',
    headline: ['Quỹ MEDSEED'],
    sub: 'Quỹ Ươm mầm tri thức trẻ Y Hà Nội – Australia',
    line: 'Ươm mầm ý tưởng, nuôi dưỡng tài năng, kiến tạo tương lai.',
    footLabel: 'Đồng sáng lập',
    logos: ['dai-hoc-y-ha-noi', 'svau'],
    places: { vn: ['Hà Nội', 'Việt Nam'], au: ['Sydney', 'Australia'] },
  },
  {
    file: 'medseed-en.jpg',
    lang: 'en',
    headline: ['MEDSEED Fund'],
    sub: 'Hanoi Medical University – Australia Young Research Talent Fund',
    line: 'Seeding Ideas. Nurturing Talent. Shaping the Future.',
    footLabel: 'Jointly founded by',
    logos: ['dai-hoc-y-ha-noi', 'svau'],
    places: { vn: ['Hanoi', 'Vietnam'], au: ['Sydney', 'Australia'] },
  },
];
