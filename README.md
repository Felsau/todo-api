# Todo API

RESTful API Server ของแอป Todo List ทำด้วย AdonisJS 5 เก็บข้อมูลใน MariaDB / PostgreSQL

## Tech Stack

- AdonisJS 5 + TypeScript
- Lucid ORM
- ฐานข้อมูล: _(MariaDB / PostgreSQL)_

## API Endpoints

| Method | Path | คำอธิบาย |
|---|---|---|
| `GET` | `/todos` | ดึงรายการ todo ทั้งหมด |
| `GET` | `/todos/:id` | ดึงรายการเดียว |
| `POST` | `/todos` | สร้างรายการใหม่ |
| `PATCH` | `/todos/:id` | แก้ไขข้อความหรือสถานะเสร็จ |
| `DELETE` | `/todos/:id` | ลบรายการ |

## Data Model: `todos`

| คอลัมน์ | ชนิด | คำอธิบาย |
|---|---|---|
| `id` | integer, PK | |
| `title` | string | ข้อความของรายการ |
| `is_completed` | boolean | เสร็จแล้วหรือยัง (ค่าเริ่มต้น `false`) |
| `created_at` | timestamp | |
| `updated_at` | timestamp | |

## การติดตั้งและรัน

```bash
npm install
cp .env.example .env   # ตั้งค่าการเชื่อมต่อฐานข้อมูล
node ace migration:run
npm run dev
```

## การทดสอบด้วย Postman

Collection อยู่ที่ `postman/` _(จะเพิ่มภายหลัง)_ นำเข้าใน Postman แล้วรันได้เลย
