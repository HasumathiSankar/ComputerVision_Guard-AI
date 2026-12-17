from ultralytics import YOLO
import cv2
import numpy as np


class ObjectDetector:

    def __init__(self):
        print("Loading YOLO model...")
        self.model = YOLO("yolo11n.pt")
        print("YOLO model loaded successfully!")

    def detect_objects(self, image):
        """
        Accepts an image path or OpenCV image array.
        Returns annotated image and detection information.
        """

        results = self.model.predict(
            source=image,
            conf=0.25,
            verbose=False
        )

        result = results[0]
        output_image = result.plot()

        detections = []

        for box in result.boxes:
            class_id = int(box.cls[0])
            confidence = float(box.conf[0])
            coordinates = box.xyxy[0].tolist()

            detections.append({
                "object": self.model.names[class_id],
                "confidence": round(confidence * 100, 2),
                "box": [round(value, 2) for value in coordinates]
            })

        return output_image, detections

    def get_summary(self, detections):
        """Count the number of detected objects by category."""

        summary = {}

        for item in detections:
            name = item["object"]
            summary[name] = summary.get(name, 0) + 1

        return summary

    def detect_frame(self, frame):
        """Process one webcam frame."""

        return self.detect_objects(frame)
