import { useEffect, useRef, useState } from "react"
import { PoseLandmarker, FilesetResolver, DrawingUtils } from "@mediapipe/tasks-vision"

export default function PoseAnalyzer() {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const landmarkerRef = useRef(null)
  const animFrameRef = useRef(null)

  const [running, setRunning] = useState(false)
  const [statusMsg, setStatusMsg] = useState('Click "Start Camera" to begin')
  const [score, setScore] = useState(0)
  const [label, setLabel] = useState("Waiting for pose data...")
  const [efficiency, setEfficiency] = useState({
    stability: 0,
    alignment: 0,
    symmetry: 0,
  })

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(t => t.stop())
      }
    }
  }, [])

  // 🧠 REAL AI SCORING ENGINE
  const calculateScore = (lm) => {
    if (!lm) return 0

    const leftShoulder = lm[11]
    const rightShoulder = lm[12]
    const leftHip = lm[23]
    const rightHip = lm[24]
    const leftKnee = lm[25]
    const rightKnee = lm[26]

    if (!leftShoulder || !rightShoulder || !leftHip || !rightHip || !leftKnee || !rightKnee) {
      return 0
    }

    const stability = Math.max(0, 100 - Math.abs(leftShoulder.y - rightShoulder.y) * 400)
    const alignment = Math.max(0, 100 - Math.abs(leftHip.y - rightHip.y) * 400)
    const symmetry = Math.max(0, 100 - Math.abs(leftKnee.y - rightKnee.y) * 300)

    const finalScore = stability * 0.4 + alignment * 0.4 + symmetry * 0.2

    setEfficiency({
      stability: Math.round(stability),
      alignment: Math.round(alignment),
      symmetry: Math.round(symmetry),
    })

    return Math.max(0, Math.min(100, finalScore))
  }

  const updateScore = (lm) => {
    const newScore = calculateScore(lm)
    const rounded = Math.round(newScore)
    setScore(rounded)

    if (rounded >= 80) {
      setLabel("🔥 Excellent Form")
    } else if (rounded >= 60) {
      setLabel("📊 Good Performance")
    } else if (rounded >= 40) {
      setLabel("⚠ Needs Improvement")
    } else {
      setLabel("❌ Poor Form - Fix posture")
    }
  }

  const startCamera = async () => {
    setStatusMsg("Loading AI model...")

    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    )
    landmarkerRef.current = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
        delegate: "GPU",
      },
      runningMode: "VIDEO",
      numPoses: 1,
    })

    const stream = await navigator.mediaDevices.getUserMedia({ video: true })
    videoRef.current.srcObject = stream
    await videoRef.current.play()
    setRunning(true)
    setStatusMsg("🟢 Live AI tracking active")
    detectLoop()
  }

  const stopCamera = () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop())
    }
    setRunning(false)
    setStatusMsg('🟡 Camera stopped')
  }

  const detectLoop = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || !landmarkerRef.current) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext("2d")
    const drawer = new DrawingUtils(ctx)

    const loop = () => {
      if (video.readyState >= 2) {
        const result = landmarkerRef.current.detectForVideo(video, performance.now())
        ctx.save()
        ctx.clearRect(0, 0, canvas.width, canvas.height)

        if (result.landmarks && result.landmarks.length > 0) {
          const lm = result.landmarks[0]
          drawer.drawLandmarks(lm, { color: "#10b981", radius: 4 })
          drawer.drawConnectors(lm, PoseLandmarker.POSE_CONNECTIONS, { color: "#7c3aed", lineWidth: 2 })
          updateScore(lm)
        }
        ctx.restore()
      }
      animFrameRef.current = requestAnimationFrame(loop)
    }
    loop()
  }

  return (
    <div className="space-y-6">

      {/* CAMERA */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Live Pose Tracking</h3>
        <div className="bg-gray-800 rounded-xl overflow-hidden relative h-64 flex items-center justify-center">
          <video ref={videoRef} className="hidden" playsInline muted />
          <canvas ref={canvasRef} className="max-h-64 w-auto" />
          {!running && <p className="text-xs text-gray-500 absolute">Camera not started</p>}
        </div>
        <div className="flex gap-2 mt-4">
          {!running ? (
            <button onClick={startCamera}
              className="bg-violet-600 hover:bg-violet-700 text-white text-sm px-4 py-2 rounded-lg transition-colors">
              Start Camera
            </button>
          ) : (
            <button onClick={stopCamera}
              className="bg-red-600 hover:bg-red-700 text-white text-sm px-4 py-2 rounded-lg transition-colors">
              Stop Camera
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">

        {/* MAIN SCORE */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center">
          <p className="text-xs text-gray-400 mb-2">
            Pose-to-Performance AI Score
          </p>

          <p className="text-6xl font-bold text-white">
            {score}
          </p>

          <p className="text-sm text-gray-400 mt-2">
            {label}
          </p>

          <div className="mt-4 text-xs text-gray-500">
            {statusMsg}
          </div>
        </div>

        {/* MOTION ANALYSIS */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4">
            Motion Efficiency Analysis
          </h3>

          <div className="space-y-3 text-sm">

            <div>
              <div className="flex justify-between text-gray-400">
                <span>Stability</span>
                <span>{efficiency.stability}%</span>
              </div>
              <div className="h-1.5 bg-gray-700 rounded">
                <div
                  className="h-full bg-green-500 rounded"
                  style={{ width: `${efficiency.stability}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-gray-400">
                <span>Alignment</span>
                <span>{efficiency.alignment}%</span>
              </div>
              <div className="h-1.5 bg-gray-700 rounded">
                <div
                  className="h-full bg-blue-500 rounded"
                  style={{ width: `${efficiency.alignment}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-gray-400">
                <span>Symmetry</span>
                <span>{efficiency.symmetry}%</span>
              </div>
              <div className="h-1.5 bg-gray-700 rounded">
                <div
                  className="h-full bg-violet-500 rounded"
                  style={{ width: `${efficiency.symmetry}%` }}
                />
              </div>
            </div>

          </div>

          <p className="text-xs text-gray-500 mt-4">
            AI evaluates body balance, posture symmetry, and movement efficiency in real time using live webcam landmark tracking.
          </p>
        </div>

      </div>
    </div>
  )
}