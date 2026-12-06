AN ĐỨC V1.6.5 – GITHUB/PWA

- Chỉ đưa nội dung thư mục an-duc-pwa-main lên repository GitHub Pages hiện tại.
- Thay đổi: index.html (cầu nối phiên chỉ nhận khung bên trong PWA, kiểm tra định dạng token)
  và service-worker.js (cache an-duc-pwa-v15-security-perf, tải mạng trước cho HTML/config).
- config.js không đổi. Nếu URL /exec đổi, sửa APP_URL trong config.js.
- Origin của trang GitHub Pages (https://<tai-khoan>.github.io) phải được khai báo ở backend
  (CONFIG.PWA_ALLOWED_ORIGINS hoặc Script Property AN_DUC_PWA_ORIGINS).
- Thư mục assets/ là bản gốc logo/icon, không cần đưa lên.
