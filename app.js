const MODEL_URL = "/finally1/model/";
let model;
let videoElement = document.getElementById("webcam");
const minConfidence = 0.57;

// =====================
// INIT
// =====================
async function init() {
  try {
    model = await tmImage.load(
      MODEL_URL + "model.json",
      MODEL_URL + "metadata.json"
    );

    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    videoElement.srcObject = stream;

    videoElement.onloadedmetadata = () => {
      videoElement.play();
      console.log("Camera started");
    };

  } catch (error) {
    console.error("Error loading model or camera:", error);
    alert("Camera or model failed to load.");
  }
}

// =====================
// CONFIRM BUTTON
// =====================
document.getElementById("confirm-btn").addEventListener("click", async () => {

  if (!model || videoElement.readyState !== 4) {
    alert("Camera or model not ready.");
    return;
  }

  const prediction = await model.predict(videoElement);
  prediction.sort((a, b) => b.probability - a.probability);

  const best = prediction[0];

  if (best.probability >= minConfidence) {

    const detectedWord = best.className;

    // Show English
    const englishOutput = document.getElementById("english-output");
    if (englishOutput) {
      englishOutput.innerText = detectedWord;
    }

    const selectedLang = document.getElementById("languageSelect").value;
    translateText(detectedWord, selectedLang);
  }
});

// =====================
// CLEAR BUTTON
// =====================
document.getElementById("clear-btn").addEventListener("click", () => {

  const english = document.getElementById("english-output");
  if (english) english.innerText = "...";

  const translated = document.getElementById("translated-output");
  if (translated) translated.innerText = "...";

});

// =====================
// TRANSLATION
// =====================
async function translateText(text, targetLang) {

  if (targetLang === "en") {
    document.getElementById("translated-output").innerText = text;
    return;
  }

  try {
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${targetLang}`
    );

    const data = await response.json();
    const translated = data.responseData.translatedText;

    document.getElementById("translated-output").innerText = translated;

  } catch (error) {
    console.error("Translation error:", error);
  }
}

// Start everything
init();