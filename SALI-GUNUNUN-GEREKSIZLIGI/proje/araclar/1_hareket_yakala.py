#!/usr/bin/env python3
"""SALI GÜNÜNÜN GEREKSİZLİĞİ — adım 1: orijinal videodan hareket yakalama (MediaPipe).

Her karede yüz (konum, eğim, dönüş, ağız/göz/kaş ifadeleri), eller (21 nokta) ve omuz/dirsek konumlarını çıkarır.
Kullanım: python3 1_hareket_yakala.py /yol/orijinal.mp4 ../hareket/mocap.json /yol/modeller
Modeller (storage.googleapis.com/mediapipe-models): face_landmarker.task, hand_landmarker.task, pose_landmarker_full.task
Gerekenler: pip install mediapipe opencv-python-headless  (+ Linux'ta libegl1, libgles2)
"""
import sys, json, math
import numpy as np, cv2, mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision as V

video, outp, mdir = sys.argv[1], sys.argv[2], sys.argv[3]
B = mpt.BaseOptions
face = V.FaceLandmarker.create_from_options(V.FaceLandmarkerOptions(
    base_options=B(model_asset_path=mdir + "/face_landmarker.task"), running_mode=V.RunningMode.VIDEO,
    num_faces=1, output_face_blendshapes=True, output_facial_transformation_matrixes=True,
    min_face_detection_confidence=0.3, min_face_presence_confidence=0.3, min_tracking_confidence=0.3))
hand = V.HandLandmarker.create_from_options(V.HandLandmarkerOptions(
    base_options=B(model_asset_path=mdir + "/hand_landmarker.task"), running_mode=V.RunningMode.VIDEO,
    num_hands=2, min_hand_detection_confidence=0.3, min_hand_presence_confidence=0.3, min_tracking_confidence=0.3))
pose = V.PoseLandmarker.create_from_options(V.PoseLandmarkerOptions(
    base_options=B(model_asset_path=mdir + "/pose_landmarker_full.task"), running_mode=V.RunningMode.VIDEO,
    min_pose_detection_confidence=0.3, min_pose_presence_confidence=0.3, min_tracking_confidence=0.3))

BS = ["jawOpen", "mouthClose", "mouthFunnel", "mouthPucker", "mouthSmileLeft", "mouthSmileRight",
      "mouthStretchLeft", "mouthStretchRight", "mouthUpperUpLeft", "mouthUpperUpRight", "mouthLowerDownLeft",
      "mouthLowerDownRight", "eyeBlinkLeft", "eyeBlinkRight", "eyeSquintLeft", "eyeSquintRight", "eyeWideLeft",
      "eyeWideRight", "browInnerUp", "browDownLeft", "browDownRight", "browOuterUpLeft", "browOuterUpRight",
      "eyeLookInLeft", "eyeLookOutLeft", "eyeLookUpLeft", "eyeLookDownLeft"]
FACE_PTS = {"burun": 1, "cene": 152, "alin": 10, "solGoz": 33, "sagGoz": 263, "solGozIc": 133, "sagGozIc": 362,
            "agizSol": 61, "agizSag": 291, "ustDudak": 13, "altDudak": 14, "solYanak": 234, "sagYanak": 454}

cap = cv2.VideoCapture(video)
fps = cap.get(cv2.CAP_PROP_FPS)
W, H = int(cap.get(3)), int(cap.get(4))
frames = []
i = 0
while True:
    ok, img = cap.read()
    if not ok: break
    t_ms = int(round(i * 1000 / fps))
    rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    im = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
    fr = {"i": i, "t": i / fps}
    r = face.detect_for_video(im, t_ms)
    if r.face_landmarks:
        L = r.face_landmarks[0]
        fr["yuz"] = {k: [L[j].x, L[j].y] for k, j in FACE_PTS.items()}
        fr["bs"] = {c.category_name: round(c.score, 4) for c in r.face_blendshapes[0] if c.category_name in BS}
        M = np.array(r.facial_transformation_matrixes[0])
        R = M[:3, :3]
        sy = math.hypot(R[0, 0], R[1, 0])
        pitch = math.degrees(math.atan2(R[2, 1], R[2, 2]))
        yaw = math.degrees(math.atan2(-R[2, 0], sy))
        roll = math.degrees(math.atan2(R[1, 0], R[0, 0]))
        fr["poz"] = {"pitch": pitch, "yaw": yaw, "roll": roll, "tz": float(M[2, 3])}
    r = hand.detect_for_video(im, t_ms)
    fr["eller"] = []
    for lm, hd in zip(r.hand_landmarks, r.handedness):
        fr["eller"].append({"taraf": hd[0].category_name, "skor": round(hd[0].score, 3),
                            "p": [[round(p.x, 4), round(p.y, 4)] for p in lm]})
    r = pose.detect_for_video(im, t_ms)
    if r.pose_landmarks:
        P = r.pose_landmarks[0]
        fr["govde"] = {k: [round(P[j].x, 4), round(P[j].y, 4), round(P[j].visibility, 3)] for k, j in
                       {"burun": 0, "solOmuz": 11, "sagOmuz": 12, "solDirsek": 13, "sagDirsek": 14,
                        "solBilek": 15, "sagBilek": 16, "solKalca": 23, "sagKalca": 24}.items()}
    frames.append(fr)
    i += 1
json.dump({"fps": fps, "w": W, "h": H, "kareler": frames}, open(outp, "w"))
print("kare:", len(frames), "yuz:", sum(1 for f in frames if "yuz" in f), "el:", sum(len(f["eller"]) for f in frames),
      "govde:", sum(1 for f in frames if "govde" in f))
