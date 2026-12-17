
document.addEventListener("DOMContentLoaded", () => {

    const imageInput = document.getElementById("imageInput");
    const uploadForm = document.getElementById("uploadForm");
    const resultImage = document.getElementById("resultImage");
    const emptyResult = document.getElementById("emptyResult");
    const fileName = document.getElementById("fileName");
    const statusMessage = document.getElementById("statusMessage");
    const analyzeBtn = document.getElementById("analyzeBtn");

    const totalObjects = document.getElementById("totalObjects");
    const categoryCount = document.getElementById("categoryCount");
    const detectionList = document.getElementById("detectionList");
    const summaryList = document.getElementById("summaryList");
    const downloadBtn = document.getElementById("downloadBtn");

    const imageTab = document.getElementById("imageTab");
    const webcamTab = document.getElementById("webcamTab");
    const imageSection = document.getElementById("imageSection");
    const webcamSection = document.getElementById("webcamSection");

    const webcam = document.getElementById("webcam");
    const startCameraBtn = document.getElementById("startCameraBtn");
    const stopCameraBtn = document.getElementById("stopCameraBtn");

    let selectedFile = null;
    let previewURL = null;
    let cameraStream = null;
    let cameraActive = false;
    let frameBusy = false;

    // Display an image in the results panel
    function displayImage(url) {
        resultImage.onload = () => {
            resultImage.hidden = false;
            emptyResult.hidden = true;
        };

        resultImage.onerror = () => {
            statusMessage.textContent = "Unable to display this image.";
            resultImage.hidden = true;
            emptyResult.hidden = false;
        };

        resultImage.src = url;
    }

    // Reset detection information
    function resetResults() {
        totalObjects.textContent = "0";
        categoryCount.textContent = "0";
        detectionList.innerHTML = "<li>No detections yet.</li>";
        summaryList.innerHTML = "<li>No summary available.</li>";
        downloadBtn.hidden = true;
    }

    // Select and preview image immediately
    imageInput.addEventListener("change", () => {

        const file = imageInput.files[0];

        if (!file) return;

        if (!["image/jpeg", "image/png"].includes(file.type)) {
            statusMessage.textContent = "Please select a JPG or PNG image.";
            imageInput.value = "";
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            statusMessage.textContent = "Image must be smaller than 10 MB.";
            imageInput.value = "";
            return;
        }

        selectedFile = file;

        if (previewURL) {
            URL.revokeObjectURL(previewURL);
        }

        previewURL = URL.createObjectURL(file);

        // Show original uploaded image immediately
        displayImage(previewURL);

        fileName.textContent = file.name;

        statusMessage.textContent =
            "Image uploaded. Click Analyze Image to start detection.";

        resetResults();
    });

    // Send image to Flask YOLO backend
    uploadForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        if (!selectedFile) {
            statusMessage.textContent = "Please upload an image first.";
            return;
        }

        const formData = new FormData();
        formData.append("image", selectedFile);

        analyzeBtn.disabled = true;
        analyzeBtn.textContent = "Analyzing...";

        statusMessage.textContent = "YOLO is detecting objects...";

        try {

            const response = await fetch("/detect", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || "Image detection failed.");
            }

            // Display YOLO annotated image
            const resultURL = new URL(data.image_url, window.location.href);
            resultURL.searchParams.set("t", Date.now());

            displayImage(resultURL.href);

            downloadBtn.href = resultURL.href;
            downloadBtn.hidden = false;

            showResults(data);

            statusMessage.textContent = "Object detection completed!";

        } catch (error) {

            console.error("Detection error:", error);
            statusMessage.textContent = error.message;

        } finally {

            analyzeBtn.disabled = false;
            analyzeBtn.textContent = "Analyze Image";

        }
    });

    // Display object information
    function showResults(data) {

        totalObjects.textContent = data.total_objects ?? 0;

        const summary = data.summary || {};
        categoryCount.textContent = Object.keys(summary).length;

        detectionList.innerHTML = "";

        if (!data.detections || data.detections.length === 0) {
            detectionList.innerHTML = "<li>No objects detected.</li>";
        } else {
            data.detections.forEach(item => {
                const li = document.createElement("li");
                li.textContent =
                    `${item.object} — ${item.confidence}% confidence`;
                detectionList.appendChild(li);
            });
        }

        summaryList.innerHTML = "";

        if (Object.keys(summary).length === 0) {
            summaryList.innerHTML = "<li>No categories found.</li>";
        } else {
            Object.entries(summary).forEach(([name, count]) => {
                const li = document.createElement("li");
                li.textContent = `${name}: ${count}`;
                summaryList.appendChild(li);
            });
        }
    }

    // Image and webcam tabs
    imageTab.addEventListener("click", () => {

        stopWebcam();

        imageSection.hidden = false;
        webcamSection.hidden = true;

        imageTab.classList.add("active");
        webcamTab.classList.remove("active");

        statusMessage.textContent = "Upload an image to begin.";
    });

    webcamTab.addEventListener("click", () => {

        imageSection.hidden = true;
        webcamSection.hidden = false;

        webcamTab.classList.add("active");
        imageTab.classList.remove("active");

        statusMessage.textContent = "Start your webcam to begin detection.";
    });

    // Start webcam
    startCameraBtn.addEventListener("click", async () => {

        try {

            cameraStream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false
            });

            webcam.srcObject = cameraStream;
            await webcam.play();

            cameraActive = true;

            startCameraBtn.disabled = true;
            stopCameraBtn.disabled = false;

            statusMessage.textContent = "Webcam detection started.";

            processWebcamFrames();

        } catch (error) {

            console.error(error);
            statusMessage.textContent =
                "Cannot access webcam. Check browser permissions.";

        }
    });

    // Stop webcam
    stopCameraBtn.addEventListener("click", stopWebcam);

    function stopWebcam() {

        cameraActive = false;

        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            cameraStream = null;
        }

        webcam.srcObject = null;

        startCameraBtn.disabled = false;
        stopCameraBtn.disabled = true;

        statusMessage.textContent = "Webcam stopped.";
    }

    // Process webcam frames
    async function processWebcamFrames() {

        if (!cameraActive || frameBusy) return;

        if (!webcam.videoWidth || !webcam.videoHeight) {
            setTimeout(processWebcamFrames, 500);
            return;
        }

        frameBusy = true;

        try {

            const canvas = document.createElement("canvas");
            canvas.width = webcam.videoWidth;
            canvas.height = webcam.videoHeight;

            canvas.getContext("2d").drawImage(webcam, 0, 0);

            const image = canvas.toDataURL("image/jpeg", 0.7);

            const response = await fetch("/detect_frame", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ image })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || "Webcam detection failed.");
            }

            displayImage("data:image/jpeg;base64," + data.image);
            showResults(data);

            statusMessage.textContent =
                `Live detection: ${data.total_objects} objects found.`;

        } catch (error) {

            console.error(error);
            statusMessage.textContent = error.message;

        } finally {

            frameBusy = false;

            if (cameraActive) {
                setTimeout(processWebcamFrames, 500);
            }
        }
    }

    resetResults();

});
