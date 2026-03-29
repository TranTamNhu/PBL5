
import express from 'express';
import type { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Tái tạo lại biến __dirname trong môi trường ES Module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// 1. Tự động tạo thư mục 'uploads'
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// 2. Cấu hình Multer với TypeScript (Ép kiểu cho tham số)
const storage = multer.diskStorage({
    destination: function (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) {
        cb(null, 'uploads/'); 
    },
    filename: function (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// 3. TẠO API HỨNG DỮ LIỆU TỪ ESP32 (/upload)
// Ép kiểu req và res để trình duyệt không báo lỗi đỏ
app.post('/upload', upload.single('image'), (req: Request, res: Response): void => {
    try {
        const weight = req.body.weight as string;

        if (!req.file) {
            console.log("thiếu ảnh!");
            res.status(400).send('Lỗi: Không tìm thấy ảnh!');
            return; 
        }

        const imagePath = req.file.path;
        const imageUrl = `http://192.168.35.236:${PORT}/uploads/${req.file.filename}`;

        console.log(` TỪ ESP32 ---`);
        console.log(`Cân nặng đo được : ${weight} g`);
        console.log(`File ảnh lưu tại : ${imagePath}`);
        console.log(`Xem ảnh tại link : ${imageUrl}`);
        console.log(`------------------------------------\n`);

        res.status(200).send('✅ Server đã nhận thành công!');
        
    } catch (error) {
        console.error("Lỗi trong quá trình nhận hàng:", error);
        res.status(500).send('❌ Lỗi Server!');
    }
});

// 4. Mở cửa thư mục 'uploads' thành Public
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 5. Khởi động Server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server đang chạy tại cổng ${PORT}`);
    console.log(`📡 Địa chỉ API nhận dữ liệu: http://192.168.35.236:${PORT}/upload`);
    console.log(`⏳ Đang đợi ESP32 đặt đồ lên cân và gửi tới...`);
});

// viết 1 services giao thức mqtt , sau khi nhận ảnh, settimeout 10s rồi trả về body bao gồm tên nguyên liệu + lượng calories cho clients. 
// ở Iot, thiết lập giao thức MQTT để có thể nhận được từ server -> hiển thị lên oled
