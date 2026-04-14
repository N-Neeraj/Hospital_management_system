# Hospital Appointment Management System

A complete Hospital Appointment Management System featuring a backend powered by **FastAPI** and **PostgreSQL**, with a beautiful modern frontend built using **React** and **Tailwind CSS**. It includes **Twilio WhatsApp integration** allowing patients to book appointments and admins to approve them via WhatsApp messages.

## Features
- **Role-based Authentication**: JWT-based auth for Patients and Admins.
- **Web Dashboards**: Responsive React dashboards for booking and managing appointments.
- **Twilio WhatsApp Integration**: 
  - Patients can text the Twilio number to book appointments (e.g., `Book appointment with Dr. Smith on 12/10 at 14:00`).
  - Admins receive notifications for new requests and can reply `ACCEPT <id>` or `REJECT <id>` to update status.
- **Clean Architecture**: Backend uses modular FastApi standard patterns (models, schemas, routers, core config).

## Database Schema Model
- **Users Table**: `id`, `name`, `phone_number` (unique), `hashed_password`, `role` (patient, admin)
- **Appointments Table**: `id`, `patient_id` (foreign key), `doctor_name`, `appointment_date`, `status` (pending, confirmed, cancelled)

## Sample API Routes
| Method | Route | Description | Role |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | Public |
| POST | `/auth/login` | Login and get JWT token | Public |
| GET | `/auth/me` | Fetch current user info | Patient/Admin |
| POST | `/appointments/` | Book an appointment | Patient |
| GET | `/appointments/me` | View patient's history | Patient |
| GET | `/appointments/` | View all appointments | Admin |
| PATCH | `/appointments/{id}` | Update appointment status | Admin |
| POST | `/webhook/whatsapp` | Webhook for Twilio messages | Twilio Server |

---

## Step-by-Step Instructions to Run Locally

### 1. Backend Setup

1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create and activate a Virtual Environment:
   ```bash
   python -m venv venv
   # Windows:
   .\venv\Scripts\activate
   # Mac/Linux:
   source venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   # OR run:
   pip install fastapi uvicorn "pydantic[email]" sqlalchemy psycopg2-binary passlib bcrypt python-jose python-multipart twilio python-dotenv
   ```

4. Configure Environment Variables (Create a `.env` file in `backend/` or set them on your system):
   ```env
   # Defaults to SQLite if not provided, for quick testing
   # DATABASE_URL=postgresql://postgres:password@localhost/hospital_db
   SECRET_KEY=supersecretkey
   # Twilio setup (optional for local testing without WA)
   TWILIO_ACCOUNT_SID=your_sid
   TWILIO_AUTH_TOKEN=your_token
   TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
   ADMIN_WHATSAPP_NUMBER=whatsapp:+1234567890
   ```

5. Initialize Database and Create Default Admin (Phone: `+1234567890`, Password: `admin123`):
   ```bash
   python init_db.py
   ```

6. Run the FastAPI dev server:
   ```bash
   uvicorn main:app --reload
   ```
   *FastAPI server will start at http://localhost:8000. API Docs at http://localhost:8000/docs*

### 2. Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the Vite React dev server:
   ```bash
   npm run dev
   ```
   *React server will start at http://localhost:5173*


### 3. Twilio Setup For WhatsApp Integration
1. Go to Twilio console and configure the **WhatsApp Sandbox**.
2. Run tools like **ngrok** to expose your local FastAPI backend to the public internet:
   ```bash
   ngrok http 8000
   ```
3. Copy the URL (e.g. `https://random-id.ngrok-free.app/webhook/whatsapp`) and paste it into the "When a message comes in" Webhook URL on your Twilio WhatsApp Sandbox settings page.
4. Set the HTTP method to `POST`.
5. Join the sandbox with your personal phone (admin phone) and a test patient phone to try texting the commands!
