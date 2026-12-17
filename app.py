
import os
import base64
import uuid
from io import BytesIO

import cv2
import numpy as np

from flask import (
    Flask,
    render_template,
    request,
    jsonify,
    url_for
)

from werkzeug.utils import secure_filename
from modules.detector import ObjectDetector


app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

UPLOAD_FOLDER = "uploads"
RESULT_FOLDER = os.path.join("static", "results")

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png"}

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(RESULT_FOLDER, exist_ok=True)

# Load the YOLO model once when the application starts.
detector = ObjectDetector()


def allowed_file(filename):
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/detect", methods=["POST"])
def detect():

    if "image" not in request.files:
        return jsonify({"error": "Please upload an image."}), 400

    file = request.files["image"]

    if file.filename == "":
        return jsonify({"error": "No image selected."}), 400

    if not allowed_file(file.filename):
        return jsonify({
            "error": "Only JPG, JPEG and PNG images are supported."
        }), 400

    filename = secure_filename(file.filename)
    unique_name = f"{uuid.uuid4().hex}_{filename}"
    upload_path = os.path.join(UPLOAD_FOLDER, unique_name)

    try:
        file.save(upload_path)

        output_image, detections = detector.detect_objects(upload_path)
        summary = detector.get_summary(detections)

        result_name = f"{uuid.uuid4().hex}.jpg"
        result_path = os.path.join(RESULT_FOLDER, result_name)

        success = cv2.imwrite(result_path, output_image)

        if not success:
            raise RuntimeError("Could not save the processed image.")

        return jsonify({
            "success": True,
            "image_url": url_for(
                "static",
                filename=f"results/{result_name}"
            ),
            "detections": detections,
            "summary": summary,
            "total_objects": len(detections)
        })

    except Exception as error:
        app.logger.exception("Image detection failed")
        return jsonify({"error": str(error)}), 500

    finally:
        if os.path.exists(upload_path):
            os.remove(upload_path)


@app.route("/detect_frame", methods=["POST"])
def detect_frame():

    data = request.get_json(silent=True) or {}
    image_data = data.get("image")

    if not image_data:
        return jsonify({"error": "No webcam frame received."}), 400

    try:
        if "," in image_data:
            image_data = image_data.split(",", 1)[1]

        image_bytes = base64.b64decode(image_data, validate=True)

        if len(image_bytes) > 2 * 1024 * 1024:
            return jsonify({"error": "Frame is too large."}), 413

        image_array = np.frombuffer(image_bytes, dtype=np.uint8)
        frame = cv2.imdecode(image_array, cv2.IMREAD_COLOR)

        if frame is None:
            return jsonify({"error": "Invalid webcam frame."}), 400

        output_image, detections = detector.detect_frame(frame)
        summary = detector.get_summary(detections)

        success, encoded_image = cv2.imencode(".jpg", output_image)

        if not success:
            raise RuntimeError("Could not encode webcam result.")

        encoded_data = base64.b64encode(
            encoded_image.tobytes()
        ).decode("utf-8")

        return jsonify({
            "success": True,
            "image": encoded_data,
            "detections": detections,
            "summary": summary,
            "total_objects": len(detections)
        })

    except Exception as error:
        app.logger.exception("Webcam detection failed")
        return jsonify({"error": str(error)}), 500


@app.errorhandler(413)
def file_too_large(error):
    return jsonify({
        "error": "File is too large. Maximum size is 10 MB."
    }), 413


if __name__ == "__main__":
    app.run(debug=True)
