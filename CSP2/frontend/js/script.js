let selectedLanguage = "en";
let userLocation = { latitude: null, longitude: null };

const i18n = {
  en: {
    welcomeSubtitle: "Please select your preferred language to begin.\nదయచేసి మీరు మొదలుపెట్టడానికి భాషను ఎంచుకోండి.",
    selectLanguageLabel: "Select Language / భాషను ఎంచుకోండి:",
    startButton: "Start Survey / సర్వే ప్రారంభించండి",
    userInfoTitle: "User Information",
    nameLabel: "Name",
    ageLabel: "Age",
    genderLabel: "Gender",
    genderMale: "Male",
    genderFemale: "Female",
    genderOther: "Other",
    emailLabel: "Email (optional)",
    gpsLabel: "GPS Location",
    gpsFetching: "Fetching location…",
    refreshGps: "Refresh GPS",
    photoLabel: "Upload Photo",
    back: "Back",
    next: "Next",
    surveyTitle: "Survey Questions",
    q1: "1. Do you have access to clean drinking water?",
    q2: "2. What is your main source of water?",
    sourcePiped: "Piped",
    sourceBorewell: "Borewell",
    sourceHandpump: "Handpump",
    sourceTanker: "Tanker",
    sourceOther: "Other",
    q3: "3. Do you treat water before drinking?",
    q4: "4. Do you have access to a toilet facility?",
    q5: "5. Do you wash your hands with soap regularly?",
    q6: "6. Have you faced any water-related illnesses?",
    q7: "7. What challenges do you face in accessing clean water?",
    yes: "Yes",
    no: "No",
    submit: "Submit",
    thankYouTitle: "✅ Thank you for completing the survey!",
    thankYouText: "Your response has been recorded.",
    goHome: "Go Home"
  },
  te: {
    welcomeSubtitle: "ప్రారంభించడానికి మీకు ఇష్టమైన భాషను ఎంచుకోండి.\nదయచేసి మీరు మొదలుపెట్టడానికి భాషను ఎంచుకోండి.",
    selectLanguageLabel: "భాషను ఎంచుకోండి / Select Language:",
    startButton: "సర్వే ప్రారంభించండి / Start Survey",
    userInfoTitle: "వినియోగదారు సమాచారం",
    nameLabel: "పేరు",
    ageLabel: "వయస్సు",
    genderLabel: "లింగం",
    genderMale: "పురుషుడు",
    genderFemale: "స్త్రీ",
    genderOther: "ఇతరులు",
    emailLabel: "ఇమెయిల్ (ఐచ్చికం)",
    gpsLabel: "స్థాన సమాచారం (GPS)",
    gpsFetching: "స్థానాన్ని పొందుతున్నాము…",
    refreshGps: "GPS రిఫ్రెష్",
    photoLabel: "ఫోటో అప్‌లోడ్ చేయండి",
    back: "వెనక్కి",
    next: "తదుపరి",
    surveyTitle: "సర్వే ప్రశ్నలు",
    q1: "1. శుద్ధమైన తాగునీరు అందుబాటులో ఉందా?",
    q2: "2. మీ ప్రధాన నీటి వనరు ఏది?",
    sourcePiped: "పైప్ ద్వారా",
    sourceBorewell: "బోర్‌వెల్",
    sourceHandpump: "హ్యాండ్‌పంప్",
    sourceTanker: "ట్యాంకర్",
    sourceOther: "ఇతర",
    q3: "3. తాగేముందు నీటిని శుద్ధి చేస్తారా?",
    q4: "4. మరుగుదొడ్డి సౌకర్యం ఉందా?",
    q5: "5. క్రమం తప్పకుండా సబ్బుతో చేతులు కడుగుతారా?",
    q6: "6. నీటితో సంబంధిత అనారోగ్యాలు ఎదురయ్యాయా?",
    q7: "7. శుద్ధమైన నీరు పొందడంలో ఎలాంటి ఇబ్బందులు ఎదురవుతున్నాయి?",
    yes: "అవును",
    no: "కాదు",
    submit: "సబ్మిట్",
    thankYouTitle: "✅ సర్వే పూర్తి చేసినందుకు ధన్యవాదాలు!",
    thankYouText: "మీ స్పందన నమోదు చేయబడింది.",
    goHome: "హోమ్"
  }
};

function applyLanguage(lang) {
  selectedLanguage = lang;
  const dict = i18n[lang];
  document.querySelectorAll('[data-i18n]').forEach(node => {
    const key = node.getAttribute('data-i18n');
    if (dict[key] !== undefined) node.textContent = dict[key];
  });
}

function startSurvey() {
  const lang = document.getElementById("languageSelectStart").value;
  applyLanguage(lang);
  document.getElementById("welcomePage").classList.add("hidden");
  document.getElementById("userInfoPage").classList.remove("hidden");
  getGps();
}

function goBackToWelcome() {
  document.getElementById("userInfoPage").classList.add("hidden");
  document.getElementById("welcomePage").classList.remove("hidden");
}

function backToUserInfo() {
  document.getElementById("surveyPage").classList.add("hidden");
  document.getElementById("userInfoPage").classList.remove("hidden");
}

function goToSurvey() {
  document.getElementById("userInfoPage").classList.add("hidden");
  document.getElementById("surveyPage").classList.remove("hidden");
}

function getGps() {
  const gpsStatus = document.getElementById('gpsStatus');
  gpsStatus.textContent = i18n[selectedLanguage].gpsFetching;
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition((pos) => {
      userLocation.latitude = pos.coords.latitude;
      userLocation.longitude = pos.coords.longitude;
      gpsStatus.textContent = `${userLocation.latitude.toFixed(5)}, ${userLocation.longitude.toFixed(5)}`;
    }, (err) => {
      gpsStatus.textContent = `GPS unavailable`;
      console.warn("⚠️ GPS not available:", err.message);
    });
  } else {
    gpsStatus.textContent = `GPS unsupported`;
  }
}

document.getElementById('refreshGpsBtn').addEventListener('click', getGps);
document.getElementById('languageSelectStart').addEventListener('change', (e) => applyLanguage(e.target.value));

document.getElementById("surveyForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const userForm = document.getElementById("userInfoForm");
  const formData = new FormData(userForm);

  const surveyData = new FormData(this);
  for (let [key, value] of surveyData.entries()) {
    formData.append(key, value);
  }

  if (userLocation.latitude && userLocation.longitude) {
    formData.append("latitude", userLocation.latitude);
    formData.append("longitude", userLocation.longitude);
  }

  fetch("/submit-survey", {
    method: "POST",
    body: formData
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        document.getElementById("surveyPage").classList.add("hidden");
        document.getElementById("thankYouPage").classList.remove("hidden");
      } else {
        alert("Submission failed: " + (data.message || 'Unknown error'));
      }
    })
    .catch(err => {
      console.error("❌ Error submitting survey:", err);
      alert("Error submitting survey.");
    });
});

function goHome() {
  document.getElementById("thankYouPage").classList.add("hidden");
  document.getElementById("welcomePage").classList.remove("hidden");
}

