easydetect ed-n (COCO 80종) — huggingface.co/leeyunjai/easydetect 의 ed-n/ed-n.onnx · labels.txt 그대로. Apache-2.0.
입력 images 1×3×640×640 (RGB 0~1, 그냥 늘려 맞춤) → boxes 1×300×4 (cx cy w h, 0~1) · scores 1×300×80 (시그모이드 끝남).
