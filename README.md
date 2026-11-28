# Todo API

| ส่วน | ลิงก์ |
|---|---|
| Frontend (Vue 3) | https://github.com/Felsau/todo-frontend |
| API (AdonisJS 5) | https://github.com/Felsau/todo-api |
| เว็บจริงสำหรับลองใช้ | https://todo-frontend-xuka.onrender.com |

RESTful API Server ของแอป Todo List ทำด้วย AdonisJS 5 เก็บข้อมูลใน PostgreSQL 16 ที่รันผ่าน Docker

ใช้งานออนไลน์ได้ที่ https://todo-api-g7v9.onrender.com (เช่น https://todo-api-g7v9.onrender.com/todos) ส่วนหน้าเว็บอยู่ที่ https://todo-frontend-xuka.onrender.com ดูรายละเอียดในหัวข้อ Deploy

## Tech Stack

| ส่วน | เทคโนโลยี |
|---|---|
| Framework | AdonisJS 5 (`@adonisjs/core` 5.9) พร้อม TypeScript 4.9 |
| ORM | Lucid (`@adonisjs/lucid` 18) |
| ตรวจสอบข้อมูล | `@adonisjs/validator` 12 ใช้ api reporter เพื่อให้ตอบเป็น JSON |
| ฐานข้อมูล | PostgreSQL 16 ผ่าน Docker Compose (driver `pg`) |
| ทดสอบ API | Postman collection และ newman |

## ความต้องการของระบบ

| รายการ | รายละเอียด |
|---|---|
| Node.js | v20 ขึ้นไป (พัฒนาและทดสอบบน v24) |
| Docker | Docker Desktop หรือ Docker Engine ที่มีคำสั่ง `docker compose` |
| พอร์ต | API ใช้ 3333, PostgreSQL ใช้ 5432, ส่วนหน้าเว็บ (Vite) ใช้ 5173 |

## การติดตั้งและรัน

เริ่มฐานข้อมูลก่อน แล้วติดตั้งแพ็กเกจ ตั้งค่า environment สร้าง APP_KEY รัน migration และเปิดเซิร์ฟเวอร์ตามลำดับนี้

```bash
docker compose up -d
npm install
cp .env.example .env
node ace generate:key
node ace migration:run
npm run dev
```

คำสั่ง `node ace generate:key` จะพิมพ์ค่า APP_KEY ออกมา ให้นำไปใส่ในบรรทัด `APP_KEY=` ของไฟล์ `.env` ค่าการเชื่อมต่อฐานข้อมูลใน `.env.example` ตรงกับ `docker-compose.yml` อยู่แล้ว (ผู้ใช้ `todo` รหัสผ่าน `todo_dev_pw` ฐานข้อมูล `todo_db` สำหรับเครื่องพัฒนาเท่านั้น)

เมื่อเปิดแล้ว API จะอยู่ที่ `http://localhost:3333` ถ้าต้องการข้อมูลตัวอย่างภาษาไทย ให้รัน seeder ตามต้องการเท่านั้น

```bash
node ace db:seed
```

ข้อมูลตัวอย่างเดียวกันนี้ถูกใส่กลับให้อัตโนมัติด้วย ดูหัวข้อ ข้อมูลตัวอย่างที่คืนตัวเอง

หากพอร์ต 5432 ถูกใช้อยู่บนเครื่อง ให้เปลี่ยนการ map พอร์ตใน `docker-compose.yml` เป็น `5433:5432` และแก้ `PG_PORT` ใน `.env` ให้ตรงกัน

## หมายเหตุเรื่อง Node 24

ตัวสร้างโปรเจกต์ `create-adonis-ts-app` ติดตั้งแพ็กเกจเองไม่สำเร็จบน Node 24 บน Windows เพราะ Node ห้ามเรียกไฟล์ `.cmd` โดยตรง จึงสร้างโครงโปรเจกต์ด้วยตัวสร้างนั้น แล้วติดตั้งแพ็กเกจและรัน `node ace configure @adonisjs/core` ด้วยมือ ส่วน Lucid ตั้งค่าไฟล์ `config/database.ts` เองเพราะ `node ace configure @adonisjs/lucid` ต้องใช้โหมดโต้ตอบ นอกจากนี้ได้ปักเวอร์ชัน `@types/node` เป็น 20 เพราะรุ่นใหม่กว่าใช้ไวยากรณ์ที่ TypeScript 4.9 อ่านไม่ได้ เมื่อรันแล้วไม่พบปัญหาอื่นบน Node 24

## API Endpoints

JSON ใช้ชื่อฟิลด์แบบ snake_case ทุก endpoint ไม่ต้องยืนยันตัวตน

| Method | Path | สำเร็จ | ข้อผิดพลาด | คำอธิบาย |
|---|---|---|---|---|
| `GET` | `/todos` | 200 | | ดึงรายการทั้งหมด เรียงตาม `created_at` แล้วตาม `id` |
| `GET` | `/todos/:id` | 200 | 404 | ดึงรายการเดียว |
| `POST` | `/todos` | 201 | 422 | สร้างรายการใหม่ แล้วตอบรายการที่สร้าง ตอบ 422 ด้วยถ้ามีครบ 200 งานแล้ว |
| `PATCH` | `/todos/:id` | 200 | 404, 422 | แก้เฉพาะฟิลด์ที่ส่งมา แล้วตอบรายการที่แก้ |
| `DELETE` | `/todos/:id` | 204 | 404 | ลบรายการเดียว |
| `DELETE` | `/todos/completed` | 204 | | ลบทุกรายการที่ `is_completed` เป็น true |

กรณี 404 จะตอบ `{"message":"Todo not found"}` กรณี 422 จะตอบ `{"errors":[{"field","rule","message"}]}` ฟิลด์ที่ไม่รู้จักจะถูกละเว้นโดยไม่แจ้งข้อผิดพลาด

## Data Model: `todos`

| คอลัมน์ | ชนิด | กฎการตรวจสอบ |
|---|---|---|
| `id` | integer, PK | สร้างอัตโนมัติ |
| `title` | string(200), not null | ตัดช่องว่างหัวท้าย ยาว 1 ถึง 200 ตัวอักษร จำเป็นตอนสร้าง |
| `is_completed` | boolean | ค่าเริ่มต้น `false` |
| `priority` | enum | `low`, `normal` หรือ `high` ค่าเริ่มต้น `normal` |
| `due_date` | date, null ได้ | รูปแบบ `YYYY-MM-DD` หรือ null ไม่มีเวลาและไม่เลื่อนวันตามโซนเวลา |
| `notes` | text, null ได้ | ยาวไม่เกิน 2000 ตัวอักษร หรือ null |
| `created_at` | timestamp | ปกติระบบตั้งให้ตอนสร้าง แต่ `POST /todos` รับค่า ISO ของตัวเองได้ |
| `completed_at` | timestamp, null ได้ | เวลาที่ทำเสร็จ ระบบตั้งเป็นเวลาปัจจุบันเมื่อ `is_completed` เปลี่ยนจาก false เป็น true และล้างเป็น null เมื่อเปลี่ยนกลับ ถ้าไม่เปลี่ยนก็คงเดิม |
| `updated_at` | timestamp | |

## คืนงานที่ลบ (undo)

`POST /todos` รับฟิลด์เสริม `created_at` และ `completed_at` เป็นสตริงวันเวลารูปแบบ ISO เช่น `2026-01-02T03:04:05.000Z` เพื่อให้หน้าเว็บสร้างงานที่เพิ่งลบกลับมาได้เหมือนเดิมทุกอย่าง ค่าที่ส่งมาต้องเป็น ISO ที่ถูกต้องและไม่เกินเวลาปัจจุบันเกิน 1 นาที ไม่เช่นนั้นตอบ 422 ส่วน `completed_at` จะใช้ตามที่ส่งมาก็ต่อเมื่อ `is_completed` เป็น true ถ้า `is_completed` เป็น true แต่ไม่ได้ส่ง `completed_at` ระบบใช้เวลาปัจจุบัน และถ้าไม่ได้ส่งสองฟิลด์นี้เลยก็ทำงานเหมือนเดิม

## ข้อมูลตัวอย่างที่คืนตัวเอง

เมื่อตาราง todos ว่าง API จะใส่งานตัวอย่าง 12 งานกลับให้เอง เพื่อไม่ให้ผู้ตรวจเห็นรายการว่าง การใส่กลับเกิดสองจังหวะ จังหวะแรกคือตอนเซิร์ฟเวอร์เริ่มทำงาน ซึ่งรวมถึงตอนที่ Render แพ็กเกจฟรีตื่นจากการหลับ จังหวะที่สองคือหลังคำขอที่ทำให้ตารางว่าง ได้แก่ `DELETE /todos/:id` และ `DELETE /todos/completed`

งานตัวอย่างมีครบทุกแบบที่หน้าเว็บแสดง ได้แก่ งานที่ครบกำหนดวันนี้ 3 งาน (เสร็จแล้ว 1 งาน ป้ายงานวันนี้จึงขึ้น 1/3) งานที่เลยกำหนดมา 1 วัน 1 งาน งานที่ครบกำหนดในอีก 1 ถึง 10 วัน 4 งาน งานที่ไม่มีกำหนดส่ง 3 งาน และงานที่ทำเสร็จแล้ว 3 งาน มีความสำคัญครบทั้งสูง ปกติ และต่ำ บางงานมีโน้ต วันกำหนดส่งคำนวณจากวันที่ปัจจุบันตามเวลา Asia/Bangkok ทุกครั้งที่ใส่ ไม่ได้ฝังวันที่ไว้ในโค้ด รายการตัวอย่างอยู่ที่ `app/Services/DemoData.ts` ไฟล์เดียว และ `database/seeders/TodoSeeder.ts` เรียกใช้ไฟล์เดียวกัน

ถ้าตารางไม่ว่างแต่มีแค่งานตัวอย่าง ไม่มีงานที่คนอื่นเพิ่มเข้ามา ตอนเซิร์ฟเวอร์เริ่มทำงาน API จะเลื่อนวันกำหนดส่งของงานตัวอย่างกลับมานับจากวันนี้ใหม่ ส่วนสถานะเสร็จและโน้ตคงไว้เหมือนเดิม รายการตัวอย่างที่ไม่มีใครแตะจึงไม่กลายเป็นเลยกำหนดไปเอง ถ้ามีงานอื่นปนอยู่ API จะไม่แตะอะไรเลย

ตัวแปร `DEMO_RESEED` ควบคุมพฤติกรรมนี้ ค่าเริ่มต้นคือเปิด ถ้าตั้งเป็น `false` API จะไม่ใส่ข้อมูลกลับเลย เหมาะกับการทดสอบที่ต้องการตารางว่างจริง

## เพดานจำนวนงาน

ตารางเก็บได้ไม่เกิน 200 งาน ถ้าครบแล้วและมีคำขอ `POST /todos` อีก API จะตอบ 422 ในรูปแบบข้อผิดพลาดเดิม คือ `{"errors":[{"field":"todos","rule":"maxTodos","message":"รายการเต็มแล้ว ลองลบงานที่เสร็จแล้วก่อน"}]}`

## CORS

อนุญาต origin `http://localhost:5173` และ `http://127.0.0.1:5173` ด้วย method GET, POST, PATCH, DELETE และ OPTIONS ตั้งค่าที่ `config/cors.ts` ถ้าต้องการอนุญาต origin เพิ่ม เช่น หน้าเว็บที่ deploy แล้ว ให้ใส่ใน `CORS_ORIGINS` คั่นด้วยจุลภาค

## Deploy

API รันบน Render (Web Service แพ็กเกจฟรี ภูมิภาคสิงคโปร์) และใช้ PostgreSQL ของ Neon ภูมิภาคสิงคโปร์ เซิร์ฟเวอร์ใช้แพ็กเกจฟรีของ Render ซึ่งจะหลับเมื่อไม่มีคนใช้ 15 นาที การเปิดครั้งแรกหลังจากนั้นจึงต้องรอราว 30 ถึง 40 วินาที

คำสั่ง build คือ `npm ci --include=dev && node ace build --production && cd build && npm ci --omit=dev` ต้องใส่ `--include=dev` เพราะ Render ตั้ง `NODE_ENV=production` ตั้งแต่ตอน build ทำให้ `npm ci` ข้ามแพ็กเกจที่ใช้ build ไป ส่วนคำสั่ง start คือ `cd build && node ace migration:run --force && node server.js` เพื่อให้สร้างตารางและคอลัมน์ที่ยังไม่มี (เช่น `completed_at`) ก่อนเปิดเซิร์ฟเวอร์ทุกครั้ง การ deploy จึงใช้ migration ใหม่กับ Neon ให้เอง ไม่ต้องรันมือ และใช้ `/health` เป็น health check ซึ่งไม่แตะฐานข้อมูล

ค่าตั้งบน Render นอกจากใน `.env.example` คือ `NODE_ENV=production`, `ENV_SILENT=true` (ไม่มีไฟล์ .env บนเซิร์ฟเวอร์), `PG_SSL=true` (Neon บังคับใช้ TLS), `CORS_ORIGINS` เป็น URL ของหน้าเว็บ และ `NODE_VERSION=24` ส่วน `PORT` Render กำหนดให้เอง

## การทดสอบด้วย Postman

ไฟล์อยู่ในโฟลเดอร์ `postman/` ประกอบด้วย `todo-api.postman_collection.json` (รูปแบบ v2.1 มีตัวแปร `baseUrl`) และ `local.postman_environment.json` ทุกคำขอมี `pm.test` ตรวจรหัสสถานะและรูปแบบข้อมูล รวมเคส 404, 422, การไม่เลื่อนของ `due_date` และการลบรายการที่เสร็จแล้ว คำขอส่งต่อ id กันผ่านตัวแปรของ collection จึงต้องรันตามลำดับ

ใน Postman ให้ทำตามนี้ ก่อนอื่นต้องเปิด API และฐานข้อมูลไว้

| ขั้นตอน | วิธีทำ |
|---|---|
| 1 | เลือก Import แล้วเลือกไฟล์ collection และไฟล์ environment ทั้งสองไฟล์ |
| 2 | เลือก environment ชื่อ `todo-api local` ที่มุมขวาบน |
| 3 | คลิกขวาที่ collection `todo-api` เลือก Run collection แล้วกด Run |

ด้วย newman รันจากโฟลเดอร์ `todo-api` ได้เลยโดยไม่ต้องติดตั้งไว้ก่อน

```bash
npx newman run postman/todo-api.postman_collection.json -e postman/local.postman_environment.json
```

หมายเหตุ คำขอ 16 `DELETE /todos/completed` ลบทุกแถวที่เสร็จแล้วในฐานข้อมูล รวมถึงงานตัวอย่างที่เสร็จแล้วด้วย และคำขอ 19 อาจทำให้ตารางว่างได้ ซึ่ง API จะใส่งานตัวอย่างกลับเอง collection จึงไม่เช็กจำนวนแถวทั้งหมด และยังผ่านทั้งสองกรณี ส่วนกรณีเต็ม 200 งานไม่มีใน collection เพราะต้องสร้าง 200 แถวก่อน ทดสอบด้วยสคริปต์แทน

ผลล่าสุด: 32 คำขอ ตรวจสอบ 71 รายการ ผ่านทั้งหมด ไม่มีรายการที่ล้มเหลว ข้อ 11b เพิ่มหลังการทดสอบผู้ใช้รอบสอง เพื่อยืนยันว่าชื่องานที่มีแต่อักขระที่มองไม่เห็น เช่น zero width space ถูกปฏิเสธด้วย 422 เหมือนชื่อที่มีแต่ช่องว่าง และมีเคสของ `completed_at` การสร้างงานคืนจากการลบ และการตรวจค่าเวลาที่ส่งมาเพิ่มเข้ามา

## ภาพหลักฐานการทำงาน

ฐานข้อมูล PostgreSQL รันใน Docker

![docker compose up](docs/screenshots/02-docker-up.png)

สร้างตาราง todos ด้วย migration

![migration](docs/screenshots/03-migration.png)

ทดสอบ CRUD ครบทุก endpoint ด้วย curl

![curl CRUD](docs/screenshots/04-curl-crud.png)

กรณีไม่พบข้อมูล (404) และข้อมูลไม่ผ่านการตรวจ (422)

![curl errors](docs/screenshots/05-curl-errors.png)

ผลการรัน Postman collection ด้วย newman ผ่านทั้งหมด

![newman](docs/screenshots/06-newman-2.png)

เปิด GET /todos ผ่านเบราว์เซอร์

![GET /todos](docs/screenshots/07-get-todos-browser.png)

build แบบ production แล้วรันในเครื่องก่อน deploy

![production build](docs/screenshots/08-production-build-smoke.png)

API ที่ deploy บน Render ต่อกับ Neon

![live API](docs/screenshots/09-live-api-render.png)
