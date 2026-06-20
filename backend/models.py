from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime
from datetime import datetime
from database import Base


# =========================
# DIET MODULE
# =========================
class DietPlan(Base):
    __tablename__ = "diet_plans"

    id = Column(Integer, primary_key=True, index=True)

    weight = Column(Float)
    height = Column(Float)
    bmi = Column(Float)

    goal = Column(String)
    preference = Column(String)

    calories = Column(Integer)
    protein = Column(Integer)

    diet_plan = Column(String)
    grocery_list = Column(String)

    created_at = Column(DateTime, default=datetime.utcnow)


# =========================
# SMART GYM MODULE
# =========================
class SmartGymSession(Base):
    __tablename__ = "smart_gym_sessions"

    id = Column(Integer, primary_key=True, index=True)

    exercise = Column(String)
    reps = Column(Integer)
    duration = Column(Integer)
    avg_knee_angle = Column(Float)

    fatigue_level = Column(String)
    rest_time = Column(String)
    recommendation = Column(String)
    machine_mode = Column(String)

    created_at = Column(DateTime, default=datetime.utcnow)


# =========================
# HABIT TRACKER MODULE
# =========================
class WorkoutLog(Base):
    __tablename__ = "workout_log"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(String, unique=True, index=True)
    worked_out = Column(Boolean)