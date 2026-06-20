const BASE_URL = "http://127.0.0.1:8000"


export const createDietPlan = async (data) => {
  const res = await fetch(`${BASE_URL}/diet-plan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  })
  return res.json()
}


export const createSmartGymSession = async (data) => {
  const res = await fetch(`${BASE_URL}/smart-gym`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  })
  return res.json()
}