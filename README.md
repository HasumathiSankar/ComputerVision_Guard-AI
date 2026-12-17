
# VisionGuard AI – AI-Powered Object Detection System

## Overview

VisionGuard AI is an AI-powered computer vision application designed to detect, identify, and count objects in images and live webcam streams.

The system uses the YOLO (You Only Look Once) object detection model to identify multiple objects, generate bounding boxes, display object labels, and provide confidence scores.

Built using Python, Flask, OpenCV, and Ultralytics YOLO, VisionGuard AI provides an interactive web interface for real-time visual analysis.

## Features

- **Image Upload:** Upload images in JPG, JPEG, and PNG formats.
- **Image Preview:** Display uploaded images before starting detection.
- **Object Detection:** Detect multiple objects using the YOLO model.
- **Bounding Boxes:** Highlight detected objects with bounding boxes.
- **Object Labels:** Identify detected objects with their respective class names.
- **Confidence Scores:** Display confidence percentages for detected objects.
- **Object Counting:** Calculate the total number of detected objects.
- **Category Summary:** Display category-wise object counts.
- **Live Webcam Detection:** Perform object detection using a webcam.
- **Processed Image Download:** Download images containing detection results.
- **Interactive Dashboard:** View detection results through a responsive web interface.

## Technology Stack

| Component | Technology |
|---|---|
| Programming Language | Python |
| Object Detection Model | YOLO11n |
| Deep Learning Framework | PyTorch |
| Computer Vision | OpenCV |
| Backend Framework | Flask |
| Image Processing | Pillow, NumPy |
| Frontend | HTML, CSS, JavaScript |
| Model Library | Ultralytics |

## System Architecture

1. **Image Acquisition:** Upload an image or capture frames from a live webcam.
2. **Image Processing:** Prepare the input image or webcam frame for detection.
3. **YOLO Model:** Process the input using the pretrained YOLO11n object detection model.
4. **Object Detection:** Identify objects and determine their locations.
5. **Bounding Box Generation:** Draw bounding boxes around detected objects.
6. **Confidence Evaluation:** Retrieve confidence scores for each detection.
7. **Object Counting:** Calculate total detections and category-wise counts.
8. **Result Visualization:** Display annotated images and detection information through the web dashboard.

## How It Works

VisionGuard AI uses a pretrained YOLO11n model to perform object detection.

When an image is uploaded or a webcam frame is captured, the model analyzes the visual content and identifies objects based on its trained classes.

For every detected object, the system generates a bounding box, class label, and confidence score. The application then calculates object counts and presents the results through an interactive dashboard.

## Project Objective

The primary objective of VisionGuard AI is to develop an intelligent computer vision system capable of identifying and analyzing multiple objects in images and live video streams.

The project demonstrates the practical application of deep learning and computer vision techniques for automated visual recognition.


