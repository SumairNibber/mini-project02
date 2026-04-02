const emailInput = document.getElementById("emailInput");
const checkButton = document.getElementById("checkButton");
const resetButton = document.getElementById("resetButton");
const modeSelect = document.getElementById("modeSelect");
const domainCheck = document.getElementById("domainCheck");
const result = document.getElementById("result");

const suspiciousDomains = [
  "mail-temp.com",
  "temp-mail.org",
  "guerrillamail.com",
  "10minutemail.com"
];

function analyzeEmail(email, mode, checkDisposableDomains) {
  const trimmedEmail = email.trim().toLowerCase();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!trimmedEmail) {
    return {
      level: "warning",
      message: "Please enter an email address."
    };
  }

  if (!emailPattern.test(trimmedEmail)) {
    return {
      level: "danger",
      message: "This is not a valid email format."
    };
  }

  const [localPart, domain] = trimmedEmail.split("@");
  let score = 0;
  const reasons = [];

  if (localPart.length > 24) {
    score += 1;
    reasons.push("very long name before the @");
  }

  if (/\d{4,}/.test(localPart)) {
    score += 1;
    reasons.push("contains a long block of numbers");
  }

  if (/[^a-z0-9._-]/.test(localPart)) {
    score += 1;
    reasons.push("contains unusual characters");
  }

  if ((localPart.match(/[._-]/g) || []).length > 3) {
    score += 1;
    reasons.push("uses many separators like dots or dashes");
  }

  if (checkDisposableDomains && suspiciousDomains.includes(domain)) {
    score += 2;
    reasons.push("uses a disposable email domain");
  }

  if (mode === "strict") {
    if (localPart.length > 16) {
      score += 1;
      reasons.push("strict mode flags long usernames sooner");
    }

    if (/\d{2,}/.test(localPart)) {
      score += 1;
      reasons.push("strict mode flags numbers more easily");
    }
  }

  if (score >= 3) {
    return {
      level: "danger",
      message: `Likely spam or disposable email. Reasons: ${reasons.join(", ")}.`
    };
  }

  if (score >= 1) {
    return {
      level: "warning",
      message: `Possibly suspicious email. Reasons: ${reasons.join(", ")}.`
    };
  }

  return {
    level: "safe",
    message: "This email looks normal based on simple rules."
  };
}

function showResult() {
  const analysis = analyzeEmail(
    emailInput.value,
    modeSelect.value,
    domainCheck.checked
  );
  result.className = `result ${analysis.level}`;
  result.textContent = analysis.message;
}

function resetTool() {
  emailInput.value = "";
  modeSelect.value = "normal";
  domainCheck.checked = true;
  result.className = "result";
  result.textContent = "Enter an email address to begin.";
  emailInput.focus();
}

checkButton.addEventListener("click", showResult);
resetButton.addEventListener("click", resetTool);

emailInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    showResult();
  }
});

modeSelect.addEventListener("change", () => {
  if (emailInput.value.trim()) {
    showResult();
  }
});

domainCheck.addEventListener("change", () => {
  if (emailInput.value.trim()) {
    showResult();
  }
});
