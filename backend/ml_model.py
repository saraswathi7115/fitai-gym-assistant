import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
import joblib

np.random.seed(42)

n = 8000

reps = np.random.randint(5, 60, n)
duration = np.random.randint(20, 300, n)
knee_angle = np.random.randint(60, 170, n)

# -------------------------
# STRONG FEATURE ENGINEERING
# -------------------------
speed = reps / (duration + 1)
effort = reps * duration
angle_penalty = (170 - knee_angle)

interaction = (reps * angle_penalty) / (duration + 1)

noise = np.random.normal(0, 10, n)

# FINAL SCORE (NON-LINEAR + COMPLEX)
score = (
    effort * 0.02 +
    angle_penalty * 0.5 +
    speed * 80 +
    interaction * 0.3 +
    noise
)

labels = []

for i in range(n):
    if score[i] > 180:
        labels.append("High")
    elif score[i] > 100:
        labels.append("Medium")
    else:
        labels.append("Low")

df = pd.DataFrame({
    "reps": reps,
    "duration": duration,
    "knee_angle": knee_angle,
    "speed": speed,
    "effort": effort,
    "interaction": interaction
})

X = df[["reps", "duration", "knee_angle", "speed", "effort", "interaction"]]
y = labels

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)

# -------------------------
# STRONG MODEL (IMPORTANT CHANGE)
# -------------------------
model = GradientBoostingClassifier(
    n_estimators=200,
    learning_rate=0.08,
    max_depth=4
)

model.fit(X_train, y_train)

joblib.dump(model, "smart_gym_model.pkl")
joblib.dump(scaler, "scaler.pkl")

print("✅ FINAL MODEL TRAINED (HIGH VARIABILITY VERSION)")