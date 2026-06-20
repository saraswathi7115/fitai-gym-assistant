from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
import os
import requests
import random
import joblib
import numpy as np
from datetime import date, timedelta, datetime
from dotenv import load_dotenv

from database import engine, SessionLocal, Base
import models

# =========================
# LOAD ENV & DATABASE
# =========================
load_dotenv()
HF_TOKEN = os.getenv("HF_TOKEN")

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# =========================
# LOAD TRAINED ML MODEL
# =========================
ml_model = joblib.load("smart_gym_model.pkl")
ml_scaler = joblib.load("scaler.pkl")

# =========================
# APP INIT
# =========================
app = FastAPI(title="AI Gym Full System (7 Modules)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# REQUEST MODELS
# =========================
class DietRequest(BaseModel):
    weight: float
    height: float
    goal: str
    preference: str


class SmartGymRequest(BaseModel):
    exercise: str
    reps: float
    duration: float
    avg_knee_angle: float


class WorkoutLogRequest(BaseModel):
    worked_out: bool


class GymSearchRequest(BaseModel):
    location: str


# =========================
# ROOT
# =========================
@app.get("/")
def home():
    return {
        "message": "AI Gym Backend Running - All 7 Modules Active (Database + ML Connected)"
    }


# =====================================================
# MODULE 1: SMART GYM TRAINER (REAL TRAINED ML MODEL)
# =====================================================
@app.post("/smart-gym")
def smart_gym(data: SmartGymRequest, db: Session = Depends(get_db)):

    speed = data.reps / (data.duration + 1)
    effort = data.reps * data.duration
    angle_penalty = 170 - data.avg_knee_angle
    interaction = (data.reps * angle_penalty) / (data.duration + 1)

    features = np.array([[data.reps, data.duration, data.avg_knee_angle, speed, effort, interaction]])
    features_scaled = ml_scaler.transform(features)

    fatigue_level = ml_model.predict(features_scaled)[0]

    if fatigue_level == "Low":
        rest_time = "30-60 sec"
        recommendation = "Increase intensity gradually"
        machine_mode = "Green"
    elif fatigue_level == "Medium":
        rest_time = "60-90 sec"
        recommendation = "Maintain steady pace"
        machine_mode = "Yellow"
    else:
        rest_time = "90-120 sec"
        recommendation = "Reduce intensity & recover"
        machine_mode = "Red"

    db_session = models.SmartGymSession(
        exercise=data.exercise,
        reps=data.reps,
        duration=data.duration,
        avg_knee_angle=data.avg_knee_angle,
        fatigue_level=fatigue_level,
        rest_time=rest_time,
        recommendation=recommendation,
        machine_mode=machine_mode,
    )
    db.add(db_session)
    db.commit()

    return {
        "fatigue_level": fatigue_level,
        "rest_time": rest_time,
        "recommendation": recommendation,
        "machine_mode": machine_mode,
    }


@app.get("/smart-gym/history")
def smart_gym_history(db: Session = Depends(get_db)):
    sessions = db.query(models.SmartGymSession).order_by(models.SmartGymSession.created_at.desc()).limit(20).all()
    return sessions


# =====================================================
# MODULE 2: AI DIETICIAN (REAL HF CHAT AI + DATABASE)
# =====================================================
@app.post("/diet-plan")
def diet_plan(data: DietRequest, db: Session = Depends(get_db)):

    bmi = round(data.weight / ((data.height / 100) ** 2), 1)
    calories = round(data.weight * 35) if data.goal == "muscle gain" else round(data.weight * 28) if data.goal == "weight loss" else round(data.weight * 31)
    protein = round(data.weight * 2)

    prompt = f"""You are a professional AI nutritionist. A client has weight {data.weight}kg, height {data.height}cm, BMI {bmi}, goal: {data.goal}, diet preference: {data.preference}, daily target {calories} kcal and {protein}g protein.

Return ONLY valid JSON in this exact format, nothing else:
{{"diet_plan": "a short paragraph with diet advice and a sample meal plan", "grocery_list": ["item1", "item2", "item3", "item4", "item5"]}}"""

    diet_text = ""
    grocery = []

    try:
        response = requests.post(
            "https://router.huggingface.co/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {HF_TOKEN}",
                "Content-Type": "application/json"
            },
            json={
                "model": "Qwen/Qwen2.5-7B-Instruct",
                "messages": [{"role": "user", "content": prompt}],
                "max_tokens": 250
            }
        )

        result = response.json()
        text = result["choices"][0]["message"]["content"].strip()

        import re, json
        match = re.search(r"\{.*\}", text, re.DOTALL)
        if match:
            parsed = json.loads(match.group())
            diet_text = parsed.get("diet_plan", "No advice generated.")
            grocery = parsed.get("grocery_list", [])
        else:
            diet_text = text

    except Exception as e:
        diet_text = f"⚠️ AI advice unavailable: {str(e)}"

    db_plan = models.DietPlan(
        weight=data.weight,
        height=data.height,
        bmi=bmi,
        goal=data.goal,
        preference=data.preference,
        calories=calories,
        protein=protein,
        diet_plan=diet_text,
        grocery_list=",".join(grocery),
    )
    db.add(db_plan)
    db.commit()

    return {
        "bmi": bmi,
        "calories": calories,
        "protein": protein,
        "diet_plan": diet_text,
        "grocery_list": grocery
    }


@app.get("/diet-plan/latest")
def get_latest_diet_plan(db: Session = Depends(get_db)):
    plan = db.query(models.DietPlan).order_by(models.DietPlan.created_at.desc()).first()
    if not plan:
        return {}
    return {
        "bmi": plan.bmi,
        "calories": plan.calories,
        "protein": plan.protein,
        "diet_plan": plan.diet_plan,
        "grocery_list": plan.grocery_list.split(",") if plan.grocery_list else []
    }


@app.get("/diet-plan/history")
def diet_plan_history(db: Session = Depends(get_db)):
    plans = db.query(models.DietPlan).order_by(models.DietPlan.created_at.desc()).limit(20).all()
    return plans


# =====================================================
# MODULE 3: SMART ASSISTANT (GYM SUPPORT SYSTEM)
# =====================================================
@app.get("/smart-assistant")
def smart_assistant():
    return {
        "status": "active",
        "message": "Gym environment monitoring active"
    }


# =====================================================
# WORKOUT HISTORY LOG (now in real database)
# =====================================================
@app.post("/workout-log")
def log_workout(data: WorkoutLogRequest, db: Session = Depends(get_db)):
    today = str(date.today())

    existing = db.query(models.WorkoutLog).filter(models.WorkoutLog.date == today).first()
    if existing:
        existing.worked_out = data.worked_out
    else:
        new_entry = models.WorkoutLog(date=today, worked_out=data.worked_out)
        db.add(new_entry)
    db.commit()

    entries = db.query(models.WorkoutLog).order_by(models.WorkoutLog.date.asc()).all()
    return {"history": [{"date": e.date, "workedOut": e.worked_out} for e in entries]}


@app.get("/workout-log")
def get_workout_log(db: Session = Depends(get_db)):
    entries = db.query(models.WorkoutLog).order_by(models.WorkoutLog.date.asc()).all()
    return {"history": [{"date": e.date, "workedOut": e.worked_out} for e in entries]}


@app.post("/workout-log/simulate")
def simulate_week(db: Session = Depends(get_db)):
    db.query(models.WorkoutLog).delete()
    db.commit()

    pattern = [True, True, False, True, True, False, False]
    today = date.today()

    for i in range(7):
        day = today - timedelta(days=6 - i)
        db.add(models.WorkoutLog(date=str(day), worked_out=pattern[i]))
    db.commit()

    entries = db.query(models.WorkoutLog).order_by(models.WorkoutLog.date.asc()).all()
    return {"history": [{"date": e.date, "workedOut": e.worked_out} for e in entries]}


# =====================================================
# DASHBOARD SUMMARY (real aggregated data from database)
# =====================================================
@app.get("/dashboard-summary")
def dashboard_summary(db: Session = Depends(get_db)):
    entries = db.query(models.WorkoutLog).order_by(models.WorkoutLog.date.asc()).all()

    streak = 0
    for entry in reversed(entries):
        if entry.worked_out:
            streak += 1
        else:
            break

    total_workouts = sum(1 for e in entries if e.worked_out)

    latest_plan = db.query(models.DietPlan).order_by(models.DietPlan.created_at.desc()).first()

    return {
        "streak": streak,
        "total_workouts": total_workouts,
        "calories_target": latest_plan.calories if latest_plan else None,
        "protein_target": latest_plan.protein if latest_plan else None,
        "bmi": latest_plan.bmi if latest_plan else None,
    }


# =====================================================
# MODULE 5: VIRTUAL GYM BUDDY (handled in frontend now)
# =====================================================
@app.post("/gym-buddy")
def gym_buddy(data: dict):
    msg = data.get("message", "")
    responses = [
        "Keep pushing 💪",
        "You are improving every day 🔥",
        "Consistency is key!",
        "Don't skip today's workout!"
    ]
    return {
        "user_message": msg,
        "response": random.choice(responses)
    }


# =====================================================
# MODULE 6: POSE ANALYZER (SIMULATION SCORE - kept as fallback)
# =====================================================
@app.get("/pose-analyzer")
def pose_analyzer():
    score = random.randint(60, 95)
    return {
        "pose_score": score,
        "feedback": "Perfect form" if score > 85 else "Adjust posture slightly"
    }


# =====================================================
# MODULE 7: GYM RECOMMENDER (random fallback)
# =====================================================
@app.get("/gym-recommender")
def gym_recommender():
    gyms = ["Gold's Gym", "Anytime Fitness", "Smart Fitness Center", "Local Training Studio"]
    return {
        "recommended_gym": random.choice(gyms),
        "reason": "Based on fitness goals and activity level"
    }


# =====================================================
# REAL GYM SEARCH (OpenStreetMap - Nominatim + Overpass)
# =====================================================
@app.post("/gym-search")
def gym_search(data: GymSearchRequest):
    debug_info = {}
    try:
        geo_res = requests.get(
            "https://nominatim.openstreetmap.org/search",
            params={"q": data.location, "format": "json", "limit": 1},
            headers={"User-Agent": "FitAI-App/1.0"}
        )
        geo_data = geo_res.json()

        if not geo_data:
            return {"error": "Location not found", "gyms": []}

        lat = float(geo_data[0]["lat"])
        lon = float(geo_data[0]["lon"])

        overpass_query = f"""
        [out:json];
        (
          node["leisure"="fitness_centre"](around:10000,{lat},{lon});
          node["amenity"="gym"](around:10000,{lat},{lon});
        );
        out;
        """

        overpass_res = requests.post(
            "https://overpass-api.de/api/interpreter",
            data={"data": overpass_query},
            headers={"User-Agent": "FitAI-App/1.0", "Content-Type": "application/x-www-form-urlencoded"}
        )
        overpass_data = overpass_res.json()

        gyms = []
        for el in overpass_data.get("elements", [])[:10]:
            tags = el.get("tags", {})
            gyms.append({
                "name": tags.get("name", "Unnamed Gym"),
                "lat": el.get("lat"),
                "lon": el.get("lon"),
                "address": tags.get("addr:full") or tags.get("addr:street", "Address not listed"),
                "phone": tags.get("phone", "Not listed"),
            })

        return {"location_found": geo_data[0]["display_name"], "gyms": gyms}

    except Exception as e:
        return {"error": str(e), "gyms": []}