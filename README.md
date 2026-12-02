# Trò Chơi Trắc Nghiệm Phong Cách "Ai Là Triệu Phú" - Địa Danh Tỉnh Lào Cai Sau Sáp Nhập

Ứng dụng trắc nghiệm trực tuyến theo thời gian thực chạy trên **Node.js + Express + Socket.IO** (quản lý trạng thái trực tiếp trên RAM, không cần cài Database).

- **Nội dung:** Câu hỏi nhận diện địa danh các xã, phường tỉnh Lào Cai sau sáp nhập kèm **hình ảnh** và **câu hỏi gợi ý**.
- **Luật chơi:** 20 giây/câu, đúng `+5 điểm`, sai hoặc bỏ qua `+0 điểm`, không loại người chơi, xếp hạng theo tổng điểm và tổng thời gian trả lời đúng (tính đến mili-giây), tự động xử lý đồng hạng.

## Cấu trúc thư mục
```text
quiz-laocai-trieuphu/
├── package.json
├── server.js
├── README.md
└── public/
    ├── index.html          # Giao diện Người chơi trên điện thoại
    ├── admin.html          # Giao diện MC / Màn hình chiếu (có mã QR & xuất Excel)
    ├── images/             # Chèn ảnh địa danh (q1_fansipan.jpg, q2_dinh_hoang_a_tuong.jpg...)
    └── audio/              # (Tùy chọn) Chèn nhạc nền mp3 phong cách Ai là triệu phú
        ├── intro.mp3
        ├── countdown20s.mp3
        ├── correct.mp3
        └── champion.mp3
```

---

## Bước 1: Chuẩn bị hình ảnh và chạy thử (Tùy chọn)
1. Tải ảnh các địa danh Lào Cai (nên nén dưới 300KB, tỉ lệ 16:9) và đặt vào thư mục `public/images/` khớp với tên file trong `server.js` (nếu chưa có ảnh, khung ảnh sẽ tự động ẩn gọn gàng).
2. Cài đặt [Node.js](https://nodejs.org/) (bản LTS), mở Terminal tại thư mục dự án và chạy:
   ```bash
   npm install
   npm start
   ```
3. Mở trình duyệt để kiểm tra:
   - Màn hình MC: `http://localhost:3000/admin.html`
   - Màn hình Người chơi: `http://localhost:3000/`

---

## Bước 2: Upload dự án lên GitHub
1. Đăng nhập [GitHub](https://github.com/) → bấm dấu **+** góc trên phải → chọn **New repository**.
2. Đặt tên kho chứa: `quiz-laocai-trieuphu` → chọn **Public** → bấm **Create repository**.
3. Tại giao diện kho chứa mới, bấm dòng chữ **uploading an existing file**.
4. Kéo thả toàn bộ các file (`package.json`, `server.js`, `README.md` và thư mục `public/`) vào khung tải lên.
5. Bấm nút xanh **Commit changes** để lưu mã nguồn.

---

## Bước 3: Triển khai lên Web miễn phí để lấy Link Public & Mã QR

### Cách A: Triển khai trên Render (Khuyên dùng - Miễn phí)
1. Truy cập [Render.com](https://render.com/) và đăng nhập bằng tài khoản **GitHub**.
2. Bấm **New +** → chọn **Web Service**.
3. Chọn kho chứa `quiz-laocai-trieuphu` → bấm **Connect**.
4. Điền cấu hình:
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Chọn **Free**.
5. Bấm **Create Web Service** và chờ 1–2 phút đến khi hiện trạng thái **Live**.
6. Render sẽ cấp đường link public dạng: `https://quiz-laocai-trieuphu.onrender.com`

### Cách B: Triển khai trên Railway
1. Truy cập [Railway.app](https://railway.app/) và đăng nhập bằng **GitHub**.
2. Bấm **New Project** → **Deploy from GitHub repo** → chọn `quiz-laocai-trieuphu`.
3. Sau khi triển khai xong, vào tab **Settings** → mục **Networking** → bấm **Generate Domain** để nhận đường link public.

---

## Bước 4: Tổ chức tại sự kiện
1. Trên máy tính nối máy chiếu và loa hội trường, mở link:
   `https://<ten-mien-cua-ban>/admin.html`
   *(Mở trước giờ bắt đầu 5 phút để đánh thức server gói miễn phí).*
2. Mã **QR** sẽ tự động hiển thị trên màn hình sân khấu. Người chơi dùng camera điện thoại quét mã để vào thẳng trang thi.
3. MC bấm **🚀 BẮT ĐẦU CUỘC THI**, theo dõi đồng hồ 20 giây và bấm **➡️ CÂU HỎI TIẾP THEO** cho đến khi tìm ra Quán quân.
4. Kết thúc cuộc thi, bấm **📥 Tải kết quả Excel** để lưu toàn bộ bảng xếp hạng về máy tính.
