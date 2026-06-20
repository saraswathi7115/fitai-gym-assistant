import { useEffect, useRef, useState } from 'react'
import { PoseLandmarker, FilesetResolver, DrawingUtils } from '@mediapipe/tasks-vision'

export default function Trainer({ setPoseData }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const landmarkerRef = useRef(null)

  const [running, setRunning] = useState(false)
  const [reps, setReps] = useState(0)
  const [correctReps, setCorrectReps] = useState(0)
  const [performanceScore, setPerformanceScore] = useState(0)
  const [caloriesBurned, setCaloriesBurned] = useState(0)
  const [showSummary, setShowSummary] = useState(false)

  const [formMsg, setFormMsg] = useState('Click "Start Camera" to begin')
  const [kneeAngle, setKneeAngle] = useState(180)

  const stageRef = useRef('up')
  const qualityRef = useRef(false)
  const animFrameRef = useRef(null)

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)

      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  const calcAngle = (a, b, c) => {
    const ab = Math.atan2(a.y - b.y, a.x - b.x)
    const cb = Math.atan2(c.y - b.y, c.x - b.x)

    let angle = Math.abs((ab - cb) * 180 / Math.PI)
    if (angle > 180) angle = 360 - angle

    return angle
  }

  const startCamera = async () => {
    setFormMsg('Loading AI model...')
    setShowSummary(false)

    try {
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      )

      setFormMsg('Model files loaded, initializing pose detector...')

      landmarkerRef.current = await PoseLandmarker.createFromOptions(
        vision,
        {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
        }
      )

      setFormMsg('Pose detector ready, requesting camera access...')

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      })

      videoRef.current.srcObject = stream
      await videoRef.current.play()

      setRunning(true)
      setFormMsg('Camera live — start squatting!')
      detectLoop()
    } catch (err) {
      setFormMsg(`❌ ERROR: ${err.name} — ${err.message}`)
    }
  }

  const stopCamera = () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)

    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop())
    }

    setShowSummary(true)
    setRunning(false)
    setFormMsg('Camera stopped')
  }

  const detectLoop = () => {
    const video = videoRef.current
    const canvas = canvasRef.current

    if (!video || !canvas || !landmarkerRef.current) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const ctx = canvas.getContext('2d')
    const drawer = new DrawingUtils(ctx)

    const loop = () => {
      if (video.readyState >= 2) {
        const result = landmarkerRef.current.detectForVideo(
          video,
          performance.now()
        )

        ctx.clearRect(0, 0, canvas.width, canvas.height)

        if (result.landmarks?.length > 0) {
          const lm = result.landmarks[0]

          // ⭐ IMPORTANT: SEND DATA TO OTHER MODULES
          if (setPoseData) {
            setPoseData(lm)
          }

          drawer.drawLandmarks(lm, {
            color: '#10b981',
            radius: 4,
          })

          drawer.drawConnectors(
            lm,
            PoseLandmarker.POSE_CONNECTIONS,
            {
              color: '#7c3aed',
              lineWidth: 2,
            }
          )

          const hip = lm[23]
          const knee = lm[25]
          const ankle = lm[27]

          if (hip && knee && ankle) {
            const angle = calcAngle(hip, knee, ankle)
            setKneeAngle(Math.round(angle))

            if (angle > 160) setFormMsg('🧍 Stand Straight')
            else if (angle >= 90 && angle <= 120) setFormMsg('✅ Perfect Squat')
            else if (angle > 120) setFormMsg('⬇ Go Lower')
            else setFormMsg('⚠ Too Deep')

            if (angle < 100 && stageRef.current === 'up') {
              stageRef.current = 'down'
              qualityRef.current = angle >= 90 && angle <= 120
            }

            if (angle > 160 && stageRef.current === 'down') {
              stageRef.current = 'up'

              setReps(prev => {
                const newReps = prev + 1

                setCorrectReps(correct => {
                  const newCorrect = qualityRef.current
                    ? correct + 1
                    : correct

                  const score = Math.round((newCorrect / newReps) * 100)
                  setPerformanceScore(score)

                  return newCorrect
                })

                setCaloriesBurned(newReps * 0.5)
                return newReps
              })
            }
          }
        }
      }

      animFrameRef.current = requestAnimationFrame(loop)
    }

    loop()
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-6">

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">
            Live Pose Detection (Real AI)
          </h3>

          <div className="bg-gray-800 rounded-xl overflow-hidden relative h-72 flex items-center justify-center">
            <video ref={videoRef} className="hidden" playsInline muted />
            <canvas ref={canvasRef} className="max-h-72 w-auto" />

            {!running && !showSummary && (
              <p className="text-xs text-gray-500 absolute">
                Camera not started
              </p>
            )}

            {showSummary && (
              <div className="absolute inset-0 bg-gray-900/95 flex items-center justify-center p-6">
                <div className="w-full max-w-xs">
                  <h3 className="text-sm font-semibold text-white mb-3 text-center">🎯 Workout Summary</h3>
                  <div className="space-y-2 text-xs text-gray-300 bg-gray-800 rounded-lg p-4">
                    <p className="flex justify-between"><span>Total Reps</span><span className="text-white font-semibold">{reps}</span></p>
                    <p className="flex justify-between"><span>Correct Reps</span><span className="text-white font-semibold">{correctReps}</span></p>
                    <p className="flex justify-between"><span>Performance Score</span><span className="text-white font-semibold">{performanceScore}%</span></p>
                    <p className="flex justify-between"><span>Calories Burned</span><span className="text-white font-semibold">{caloriesBurned.toFixed(1)} kcal</span></p>
                  </div>
                  <button
                    onClick={() => setShowSummary(false)}
                    className="mt-3 w-full text-xs text-gray-400 hover:text-white border border-gray-700 rounded-lg py-2 transition"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2 mt-4">
            {!running ? (
              <button
                onClick={startCamera}
                className="bg-violet-600 hover:bg-violet-700 text-white text-sm px-4 py-2 rounded-lg"
              >
                Start Camera
              </button>
            ) : (
              <button
                onClick={stopCamera}
                className="bg-red-600 hover:bg-red-700 text-white text-sm px-4 py-2 rounded-lg"
              >
                Stop Camera
              </button>
            )}
          </div>

          <div className="mt-3 p-3 bg-blue-900/30 border border-blue-500/30 rounded-lg text-xs text-blue-300">
            {formMsg}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 text-center">
            <p className="text-6xl font-bold text-violet-400">{reps}</p>
            <p className="text-xs text-gray-400">Reps</p>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 text-center">
            <p className="text-2xl text-green-400 font-bold">
              {performanceScore}%
            </p>
            <p className="text-xs text-gray-400">Performance Score</p>
          </div>
        </div>

      </div>
    </div>
  )
}