# Quy Chuẩn Dự Án: Tìm Quán Ngon (timquanngon.com)

> Tệp này được đọc tự động bởi cả **Codex** và **Antigravity**. Mọi tác nhân AI làm việc trên kho mã này bắt buộc tuân thủ các quy tắc dưới đây.

## 1. Thương hiệu, Tên miền & Pháp lý
- **Tên sản phẩm chính thức:** **Tìm quán ngon** (`https://timquanngon.com` và `https://www.timquanngon.com`).
- **Gói thành viên:** **Basic** (miễn phí) và **Quán Ngon · Pro** (tuyệt đối không dùng lại tên cũ `Ăn gì đây?` hay `angiday.vn`).
- **Bản quyền & Liên hệ (`apps/web/app/brand.ts`, `apps/web/app/about/page.tsx`):**
  - Chân trang: `© 2026 Tìm quán ngon (timquanngon.com). Bảo lưu mọi quyền.`
  - Email liên hệ chính thức: `buidanhhn@gmail.com`.
- **Tài liệu hệ thống:** `HUONG-DAN-VAN-HANH-TIMQUANNGON.md`; khóa/thông tin nhạy cảm cục bộ nằm tại `.env.local` và `THONG-TIN-BAO-MAT-RIENG.local.md` (git-ignored).

## 2. Kiến trúc Dịch vụ & Bản đồ Cổng (Local Production Stack)
- `127.0.0.1:55439` — **PostgreSQL + PostGIS** (Docker container `an-gi-gan-day-db-1`, volume `an-gi-gan-day_pgdata`, **99.467+ quán ăn** tại 10 tỉnh/thành, migrations `db/001` → `db/013`).
- `127.0.0.1:4100` — **NestJS Backend API** (`apps/api/src/main.ts`, `service.ts`, `catalogue.ts`, `account-auth-service.ts`, `admin-cms.ts`).
- `127.0.0.1:3100` — **Next.js 16 Web App** (`apps/web`, rewrite `/api/*` → `127.0.0.1:4100`).
- `127.0.0.1:3181` — **HTTPS Security Gateway** (`scripts/phone-preview.mjs` — chặn khóa `ADMIN_TOKEN` thô & webhook nội bộ, mở Web + API người dùng + `/admin` & `/api/admin/cms/*` xác thực Google).
- `192.168.1.87:3180` — **Wi-Fi LAN Preview Gateway** (`scripts/phone-preview.mjs`).
- **Cloudflare Named Tunnel (`timquanngon` — ID `450388d8-88f6-4db2-a026-727e2ef2e33c`):** nối `https://timquanngon.com` & `https://www.timquanngon.com` về `127.0.0.1:3181`.

## 3. Bất biến Giao diện, Tính năng & Quản trị (Invariants)
- **Thanh đầu trang (`.discovery-topbar`):**
  - Bên trái: Logo vuông bo góc nền xanh dương `36 × 36 px` (`apps/web/app/brand-logo.tsx`) biểu tượng kính lúp chữ `Q` đan xen **chiếc bát và đôi đũa**, chữ **Tìm quán ngon** bên cạnh. Khi sửa logo phải đồng bộ cả 3 tệp: `apps/web/app/brand-logo.tsx`, `apps/web/app/icon.svg`, `apps/web/public/an-gi-day-placeholder.svg`.
  - Bên phải: Mục **Tài khoản** (`apps/web/app/header-bar.tsx` — hỗ trợ Google OAuth, Email + OTP/link Resend, Telegram Phone Bot `@TimQuanNgonAuthBot`; tạm ẩn Facebook & Passkey theo cờ môi trường; huy hiệu `Basic` / `Pro` bấm mở bảng gói).
- **Luồng khám phá hợp nhất (`apps/web/app/ha-noi/page.tsx`, `apps/web/app/suggestion-card.tsx`):**
  - Không hiển thị ô chọn thành phố thủ công, không tách riêng trang Gợi ý / Tìm kiếm; tự động lấy GPS (**Vị trí của bạn**).
  - Xếp hạng (`apps/api/src/catalogue.ts`) ưu tiên quán nhiều lượt yêu thích và sắp xếp nghiêm ngặt từ gần đến xa.
  - Hiển thị lượt yêu thích bằng biểu tượng `❤️` (tăng/giảm tức thì `0ms` khi thả/bỏ tim cho cả khách lẫn thành viên và lưu nguyên tử vào `restaurants.popularity_saves`).
  - Tuyệt đối không hiển thị ảnh mẫu/placeholder của ShopeeFood hoặc Foody (`apps/api/src/foody-images.ts`); quán chưa có ảnh thật dùng ảnh bìa thương hiệu **Tìm quán ngon**.
- **Trang Quản lý Quán ăn (`/admin` — `apps/web/app/admin/page.tsx`, `apps/api/src/admin-cms.ts`):**
  - Chỉ cho phép đăng nhập duy nhất bằng Google OAuth dưới email **`hnverynice@gmail.com`** (`sessions.auth_method = 'google'`).
  - Hiển thị danh sách gọn 1 dòng/bản ghi (ưu tiên thành phố đang truy cập qua GPS + Cloudflare IP Geo), bấm vào mở popup đầy đủ 100% thông tin quán, chỉnh sửa toàn bộ dữ liệu, kèm bộ đếm lượt ghé thăm website và mốc thời gian Tạo (`created_at`) · Sửa (`updated_at`) · Xóa (`deleted_at`).

## 4. Quy tắc Phối hợp Đa Tác Nhân (Codex + Antigravity Không Xung Đột)
1. **Không sửa code đồng thời ở 2 công cụ cùng lúc:** Trước khi sửa, luôn chạy `git status` và `git pull --rebase` (nếu cần) để đảm bảo cây thư mục sạch. Sau khi hoàn tất 1 tính năng, commit gọn gàng.
2. **Tránh xung đột cổng & khóa `.next` trên Windows:**
   - Tiến trình `next start` ở cổng `3100` giữ khóa thư mục `apps/web/.next`.
   - Khi chỉ kiểm tra code và logic: ưu tiên chạy `npm.cmd run typecheck` và `npm.cmd test` (cả 2 lệnh này **không** đụng vào `.next` hay các cổng `3100`/`4100` đang chạy live!).
   - Khi cần `npm.cmd run build` để cập nhật lên `https://timquanngon.com`: dừng riêng tiến trình đang nghe ở cổng `3100` (và `4100` nếu có sửa `apps/api`), giữ nguyên Docker (`55439`), Gateway (`3181`) và `cloudflared`, sau khi build xong thì bật lại `start:api` / `start:web`.
3. **PowerShell 5.1 & Bảo vệ Dữ liệu / Bảo mật Git:**
   - Luôn gọi `npm.cmd` và `npx.cmd` thay vì `npm` / `npx`; không dùng `&&` trong PowerShell 5.1 (nối lệnh bằng `; if ($LASTEXITCODE -eq 0) { ... }`).
   - Tuyệt đối **không** chạy `docker compose down -v` hoặc xóa volume `an-gi-gan-day_pgdata` (99.467 quán ăn).
   - Không bao giờ commit `.env*`, `*.local.md`, chứng chỉ Cloudflare (`cert.pem`, `*.json`) hoặc thư mục `secrets/`.
